<script lang="ts">
  import Associees from '$lib/components/Associees.svelte';
  import ChoixHarmonie from '$lib/components/ChoixHarmonie.svelte';
  import FicheCouleur from '$lib/components/FicheCouleur.svelte';
  import Recherche from '$lib/components/Recherche.svelte';
  import Resultats from '$lib/components/Resultats.svelte';
  import Roue from '$lib/components/Roue.svelte';
  import { couleurDuFeutre } from '$lib/couleur/catalogue';
  import { composer, libelle } from '$lib/couleur/fiche';
  import type { Harmonie } from '$lib/couleur/harmonies';
  import { rechercher } from '$lib/couleur/recherche';
  import type { Couleur } from '$lib/couleur/types';

  let base = $state.raw<Couleur>(couleurDuFeutre('ohuhu:B111')!);
  let harmonie = $state<Harmonie>('opposee');
  let saisie = $state('');

  const fiche = $derived(composer(base, harmonie));
  const resultats = $derived(rechercher(saisie));

  let annonceDuChoix = $state('');
  /** Lu par les lecteurs d'écran, qui ne voient pas la fiche ou les résultats changer. */
  const annonce = $derived.by(() => {
    if (!saisie.trim()) return annonceDuChoix;
    const n = resultats.length;
    return n === 0 ? 'Aucun résultat' : n === 1 ? '1 résultat affiché' : `${n} résultats affichés`;
  });

  let roue: HTMLElement;

  function choisir(couleur: Couleur) {
    base = couleur;
    saisie = '';
    annonceDuChoix = `Couleur choisie : ${libelle(couleur)}`;
  }

  /** Une couleur associée se touche en bas de page : remonter à la roue si elle est sortie de l'écran. */
  function choisirAssociee(couleur: Couleur) {
    choisir(couleur);
    if (roue.getBoundingClientRect().top >= 0) return;
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    roue.scrollIntoView({ behavior: calme ? 'auto' : 'smooth', block: 'start' });
  }
</script>

<div class="flex min-h-dvh flex-col gap-3 px-[clamp(12px,3vw,40px)] pt-3 pb-10">
  <header class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
    <h1 class="font-titre flex flex-none items-center gap-2 text-[26px] leading-none font-semibold">
      <img src="./icone.svg" alt="" width="36" height="36" />
      Color Compass
    </h1>
    <Recherche bind:saisie />
  </header>

  <p class="sr-only" role="status">{annonce}</p>

  {#if saisie.trim()}
    <Resultats {resultats} {choisir} />
  {/if}

  <main class="plan">
    <section
      bind:this={roue}
      class="min-w-0 scroll-mt-3 [grid-area:roue]"
      aria-label="Roue des couleurs"
    >
      <Roue {base} marques={fiche.marques} tons={fiche.tons} {choisir} />
    </section>
    <div class="min-w-0 [grid-area:choix]">
      <ChoixHarmonie bind:harmonie />
    </div>
    <section
      class="box-border flex min-w-0 flex-col gap-4 rounded-xl bg-white p-4 [grid-area:fiche]"
      aria-label="Couleur choisie"
    >
      <FicheCouleur {base} tons={fiche.tonsDeBase} {choisir} />
    </section>
    <section
      class="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-x-8 gap-y-[18px] rounded-xl bg-white p-4 [grid-area:accords]"
      aria-label="Couleurs associées"
    >
      <Associees groupes={fiche.groupes} gris={fiche.gris} choisir={choisirAssociee} />
    </section>
  </main>

  <p class="text-discret text-sm">
    Correspondances entre gammes estimées d'après les nuanciers, et d'après une photo pour Crafty
    Co.
  </p>
</div>

<style>
  .plan {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: 'roue' 'choix' 'fiche' 'accords';
    gap: 12px 24px;
  }

  @media (min-width: 900px) {
    .plan {
      grid-template-columns: minmax(0, 560px) minmax(0, 1fr);
      grid-template-areas: 'roue fiche' 'choix choix' 'accords accords';
    }
  }
</style>

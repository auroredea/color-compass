<script lang="ts">
  import { tick } from 'svelte';
  import AjoutParRoue from '$lib/components/AjoutParRoue.svelte';
  import Associees from '$lib/components/Associees.svelte';
  import Bouton from '$lib/components/Bouton.svelte';
  import ChoixHarmonie from '$lib/components/ChoixHarmonie.svelte';
  import Feuille from '$lib/components/Feuille.svelte';
  import FicheCouleur from '$lib/components/FicheCouleur.svelte';
  import MesPalettes from '$lib/components/MesPalettes.svelte';
  import Nuancier from '$lib/components/Nuancier.svelte';
  import Onglets, { type Vue } from '$lib/components/Onglets.svelte';
  import PaletteOuverte from '$lib/components/PaletteOuverte.svelte';
  import Propositions from '$lib/components/Propositions.svelte';
  import Reglages from '$lib/components/Reglages.svelte';
  import Recherche from '$lib/components/Recherche.svelte';
  import Resultats from '$lib/components/Resultats.svelte';
  import Roue from '$lib/components/Roue.svelte';
  import { couleurDuFeutre } from '$lib/couleur/catalogue';
  import { composer, libelle } from '$lib/couleur/fiche';
  import type { Harmonie } from '$lib/couleur/harmonies';
  import {
    nomParDefaut,
    nouveauBrouillon,
    sauvegarder,
    type Brouillon,
    type Palette,
  } from '$lib/couleur/palette';
  import { rechercher } from '$lib/couleur/recherche';
  import type { Couleur } from '$lib/couleur/types';
  import { charger, garder } from '$lib/stockage';

  let base = $state.raw<Couleur>(couleurDuFeutre('ohuhu:B111')!);
  let harmonie = $state<Harmonie>('opposee');
  let saisie = $state('');

  const fiche = $derived(composer(base, harmonie));
  const resultats = $derived(rechercher(saisie));

  let vue = $state<Vue>('roue');
  let palettes = $state.raw<Palette[]>(charger());
  let numeroOuvert = $state<number | null>(null);
  const ouverte = $derived(palettes.find((p) => p.numero === numeroOuvert));
  /** La palette affichée dans la feuille. */
  let brouillon = $state.raw<Brouillon | null>(null);
  /** Les palettes d'avant la dernière suppression, tant qu'elle peut être annulée. */
  let avantSuppression = $state.raw<Palette[] | null>(null);
  let echec = $state(false);

  let annonceDuChoix = $state('');
  /** Lu par les lecteurs d'écran, qui ne voient pas la fiche ou les résultats changer. */
  const annonce = $derived.by(() => {
    if (!saisie.trim()) return annonceDuChoix;
    const n = resultats.length;
    return n === 0 ? 'Aucun résultat' : n === 1 ? '1 résultat affiché' : `${n} résultats affichés`;
  });

  let roue = $state<HTMLElement>();
  let reglages = $state(false);
  /** La vue « Tous les feutres » remplace l'onglet en cours. */
  let tousLesFeutres = $state(false);

  async function montrerNuancier(montrer: boolean) {
    reglages = false;
    tousLesFeutres = montrer;
    await tick();
    document.documentElement.scrollTop = 0;
  }

  function voirSurLaRoue(couleur: Couleur) {
    choisir(couleur);
    aller('roue');
  }

  function choisir(couleur: Couleur) {
    base = couleur;
    saisie = '';
    annonceDuChoix = `Couleur choisie : ${libelle(couleur)}`;
  }

  /** Une couleur associée se touche en bas de page : remonter à la roue si elle est sortie de l'écran. */
  function choisirAssociee(couleur: Couleur) {
    choisir(couleur);
    if (!roue || roue.getBoundingClientRect().top >= 0) return;
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    roue.scrollIntoView({ behavior: calme ? 'auto' : 'smooth', block: 'start' });
  }

  async function aller(destination: Vue) {
    vue = destination;
    tousLesFeutres = false;
    numeroOuvert = null;
    avantSuppression = null;
    await tick();
    document.documentElement.scrollTop = 0;
  }

  function enregistrer(nouvelles: Palette[]) {
    palettes = nouvelles;
    avantSuppression = null;
    echec = !garder(nouvelles);
  }

  function sauver() {
    const { palettes: nouvelles, numero } = sauvegarder(palettes, brouillon!);
    enregistrer(nouvelles);
    brouillon = null;
    vue = 'palettes';
    numeroOuvert = numero;
  }

  function renommer(palette: Palette, nom: string) {
    const renommee = { ...palette, nom: nom.trim() || nomParDefaut(palette.numero) };
    enregistrer(palettes.map((p) => (p === palette ? renommee : p)));
  }

  function supprimer(palette: Palette) {
    const avant = palettes;
    enregistrer(palettes.filter((p) => p !== palette));
    avantSuppression = avant;
    numeroOuvert = null;
  }
</script>

<div class="flex min-h-dvh flex-col">
  <div class="flex flex-1 flex-col gap-3 px-[clamp(12px,3vw,40px)] pt-3 pb-6">
    <header class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
      <h1
        class="font-titre flex flex-none items-center gap-2 text-[26px] leading-none font-semibold"
      >
        <img src="./icone.svg" alt="" width="36" height="36" />
        Color Compass
      </h1>
      {#if vue === 'roue' && !tousLesFeutres}
        <Bouton
          class="min-h-11 flex-none px-3.5"
          onclick={() => (brouillon = nouveauBrouillon(palettes))}
        >
          Créer une palette
        </Bouton>
      {/if}
    </header>

    <p class="sr-only" role="status">{annonce}</p>

    {#if tousLesFeutres}
      <main class="mx-auto flex w-full max-w-[1100px] flex-col gap-3">
        <Nuancier retour={() => montrerNuancier(false)} {voirSurLaRoue} />
      </main>
    {:else if vue === 'roue'}
      <main class="plan">
        <section
          bind:this={roue}
          class="min-w-0 scroll-mt-3 [grid-area:roue]"
          aria-label="Roue des couleurs"
        >
          <Roue {base} marques={fiche.marques} tons={fiche.tons} {choisir} />
        </section>
        <div class="flex min-w-0 flex-col gap-1.5 [grid-area:recherche]">
          <Recherche bind:saisie />
          {#if saisie.trim()}
            <Resultats {resultats} {choisir} />
          {/if}
        </div>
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
        Correspondances entre gammes estimées d'après les nuanciers, et d'après une photo pour
        Crafty Co.
      </p>
    {:else}
      <main class="mx-auto flex w-full max-w-[960px] flex-col gap-3">
        {#if ouverte}
          <PaletteOuverte
            palette={ouverte}
            retour={() => (numeroOuvert = null)}
            renommer={(nom) => renommer(ouverte, nom)}
            modifier={() => (brouillon = ouverte)}
            supprimer={() => supprimer(ouverte)}
          />
        {:else}
          <MesPalettes
            {palettes}
            ouvrir={(numero) => {
              avantSuppression = null;
              numeroOuvert = numero;
            }}
            versLaRoue={() => aller('roue')}
          />
        {/if}
      </main>
    {/if}
  </div>

  {#if echec || avantSuppression}
    <div
      class="bg-encre sticky bottom-[68px] mx-3 mb-2 flex min-h-11 items-center justify-between gap-3 rounded-[10px] py-1 pr-1.5 pl-3.5 text-white"
      role="status"
    >
      <span>
        {echec ? 'Impossible d’enregistrer sur cet appareil.' : 'Palette supprimée'}
      </span>
      {#if avantSuppression}
        <button
          type="button"
          class="min-h-11 px-3 font-semibold underline"
          onclick={() => enregistrer(avantSuppression!)}
        >
          Annuler
        </button>
      {/if}
    </div>
  {/if}

  <Onglets {vue} nombre={palettes.length} {aller} regler={() => (reglages = true)} />

  {#if reglages}
    <Reglages fermer={() => (reglages = false)} ouvrirNuancier={() => montrerNuancier(true)} />
  {/if}

  {#if brouillon}
    <Feuille
      bind:brouillon={() => brouillon!, (b) => (brouillon = b)}
      {sauver}
      fermer={() => (brouillon = null)}
    >
      {#snippet children(choisis, toucher)}
        <!-- à la création, les feutres qui vont avec la page ; ensuite, toute la roue -->
        {#if brouillon?.numero === null}
          <Propositions {base} {harmonie} {choisis} {toucher} />
        {:else}
          <AjoutParRoue depart={base} {choisis} {toucher} />
        {/if}
      {/snippet}
    </Feuille>
  {/if}
</div>

<style>
  .plan {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: 'roue' 'recherche' 'choix' 'fiche' 'accords';
    gap: 12px 24px;
  }

  @media (min-width: 900px) {
    .plan {
      grid-template-columns: minmax(0, 560px) minmax(0, 1fr);
      grid-template-areas: 'roue fiche' 'recherche fiche' 'choix choix' 'accords accords';
    }
  }
</style>

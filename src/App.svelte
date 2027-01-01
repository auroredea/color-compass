<script lang="ts">
  import { tick } from 'svelte';
  import ActionsPalettes from '$lib/components/ActionsPalettes.svelte';
  import Associees from '$lib/components/Associees.svelte';
  import Bouton from '$lib/components/Bouton.svelte';
  import ChoixHarmonie from '$lib/components/ChoixHarmonie.svelte';
  import Feuille from '$lib/components/Feuille.svelte';
  import Loupe from '$lib/components/Loupe.svelte';
  import MesPalettes from '$lib/components/MesPalettes.svelte';
  import Nuancier from '$lib/components/Nuancier.svelte';
  import Nuances from '$lib/components/Nuances.svelte';
  import Onglets, { type Vue } from '$lib/components/Onglets.svelte';
  import Rang from '$lib/components/Rang.svelte';
  import Resultats from '$lib/components/Resultats.svelte';
  import Roue from '$lib/components/Roue.svelte';
  import { couleurDuFeutre } from '$lib/couleur/catalogue';
  import { composer, libelle, nuances } from '$lib/couleur/fiche';
  import type { Harmonie } from '$lib/couleur/harmonies';
  import {
    importerPalettes,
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
  let loupe = $state(false);
  let messageImport = $state('');

  const fiche = $derived(composer(base, harmonie));
  const trouves = $derived(rechercher(saisie));

  let vue = $state<Vue>('roue');
  let palettes = $state.raw<Palette[]>(charger());
  /** La palette affichée dans la feuille. */
  let brouillon = $state.raw<Brouillon | null>(null);
  /** Les palettes d'avant la dernière suppression, tant qu'elle peut être annulée. */
  let avantSuppression = $state.raw<Palette[] | null>(null);
  let echec = $state(false);

  let annonceDuChoix = $state('');
  /** Lu par les lecteurs d'écran, qui ne voient pas la fiche ou les résultats changer. */
  const annonce = $derived.by(() => {
    if (!saisie.trim()) return annonceDuChoix;
    const n = trouves.length;
    return n === 0 ? 'Aucun résultat' : n === 1 ? '1 résultat affiché' : `${n} résultats affichés`;
  });

  let roue = $state<HTMLElement>();
  function voirSurLaRoue(couleur: Couleur) {
    choisir(couleur);
    aller('roue');
  }

  function choisir(couleur: Couleur) {
    base = couleur;
    saisie = '';
    loupe = false;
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
    avantSuppression = null;
    saisie = '';
    loupe = false;
    messageImport = '';
    await tick();
    document.documentElement.scrollTop = 0;
  }

  function enregistrer(nouvelles: Palette[]) {
    palettes = nouvelles;
    avantSuppression = null;
    echec = !garder(nouvelles);
  }

  /** Une création mène à la liste, où une modification se trouve déjà. */
  function sauver() {
    const creation = brouillon!.numero === null;
    enregistrer(sauvegarder(palettes, brouillon!).palettes);
    brouillon = null;
    if (creation) aller('palettes');
  }

  /** Renvoie le message à montrer sous les boutons. */
  function importerFichier(texte: string): string {
    const resultat = importerPalettes(palettes, texte);
    if (!resultat) return 'Aucune palette lisible dans ce fichier.';
    const { ajoutees } = resultat;
    if (ajoutees === 0) return 'Ces palettes sont déjà là.';
    enregistrer(resultat.palettes);
    return ajoutees === 1 ? '1 palette importée.' : `${ajoutees} palettes importées.`;
  }

  function supprimer(numero: number) {
    const avant = palettes;
    enregistrer(palettes.filter((p) => p.numero !== numero));
    avantSuppression = avant;
  }
</script>

<div class="flex min-h-dvh flex-col">
  <header
    class="border-filet flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b bg-white px-[clamp(12px,3vw,40px)] py-2"
  >
    <h1
      class="font-titre text-accent flex min-h-12 flex-none items-center gap-2 text-[26px] leading-none font-semibold"
    >
      <img src="./icone.svg" alt="" width="36" height="36" />
      Color Compass
    </h1>
    {#if vue === 'roue'}
      <Bouton
        petit
        class="ml-auto flex-none"
        onclick={() => (brouillon = nouveauBrouillon(palettes))}
      >
        Créer une palette
      </Bouton>
    {:else if vue === 'palettes'}
      <ActionsPalettes
        {palettes}
        importer={importerFichier}
        annoncer={(message) => (messageImport = message)}
      />
    {/if}
  </header>

  <div class="flex flex-1 flex-col gap-3 px-[clamp(12px,3vw,40px)] pt-3 pb-6">
    <p class="sr-only" role="status">{annonce}</p>

    {#if vue === 'feutres'}
      <main class="mx-auto flex w-full max-w-[1100px] flex-col gap-3">
        <Nuancier {voirSurLaRoue} />
      </main>
    {:else if vue === 'roue'}
      <!-- sur téléphone, la seconde colonne suit la première -->
      <main
        class="grid grid-cols-1 items-start gap-3 min-[900px]:grid-cols-[minmax(0,560px)_minmax(0,1fr)] min-[900px]:gap-x-6"
      >
        <div class="flex min-w-0 flex-col gap-3">
          <Loupe bind:saisie bind:ouverte={loupe} libelle="Chercher un feutre par code ou par nom">
            <section
              bind:this={roue}
              class="mx-auto w-full max-w-[290px] min-w-0 scroll-mt-3 min-[900px]:max-w-[560px]"
              aria-label="Roue des couleurs"
            >
              <Roue {base} marques={fiche.marques} tons={fiche.tons} {choisir} />
            </section>
            {#snippet resultats()}
              <Resultats resultats={trouves} {choisir} />
            {/snippet}
          </Loupe>
          <Nuances {base} couleurs={nuances(base)} {choisir} surFond />
        </div>
        <div class="flex min-w-0 flex-col gap-3">
          <ChoixHarmonie bind:harmonie />
          <div class="flex min-w-0 flex-col gap-2.5 rounded-xl bg-white p-3">
            <section aria-label="Couleur choisie">
              <Rang
                titre={base.nom}
                sous="choisie"
                vignettes={[
                  fiche.tonsDeBase[0],
                  { role: 'Base', couleur: base },
                  fiche.tonsDeBase[1],
                ]}
                {base}
                {choisir}
              />
            </section>
            <section class="flex min-w-0 flex-col gap-2.5" aria-label="Couleurs associées">
              <Associees groupes={fiche.groupes} gris={fiche.gris} choisir={choisirAssociee} />
            </section>
          </div>
        </div>
      </main>
    {:else}
      <main class="mx-auto flex w-full max-w-[960px] flex-col gap-3">
        <MesPalettes
          {palettes}
          ouvrir={(numero) => {
            avantSuppression = null;
            brouillon = palettes.find((p) => p.numero === numero)!;
          }}
          {supprimer}
          message={messageImport}
        />
      </main>
    {/if}
  </div>

  {#if echec || avantSuppression}
    <div
      class="bg-encre sticky bottom-[68px] z-10 mx-3 mb-2 flex min-h-11 items-center justify-between gap-3 rounded-[10px] py-1 pr-1.5 pl-3.5 text-white"
      role="status"
    >
      <span>
        {echec ? 'Impossible d’enregistrer sur cet appareil.' : 'Palette supprimée'}
      </span>
      {#if avantSuppression}
        <button
          type="button"
          class="focus-visible:outline-accent min-h-11 px-3 font-semibold underline"
          onclick={() => enregistrer(avantSuppression!)}
        >
          Annuler
        </button>
      {/if}
    </div>
  {/if}

  <Onglets {vue} nombre={palettes.length} {aller} />

  {#if brouillon}
    <Feuille
      bind:brouillon={() => brouillon!, (b) => (brouillon = b)}
      depart={base}
      {harmonie}
      {sauver}
      fermer={() => (brouillon = null)}
    />
  {/if}
</div>

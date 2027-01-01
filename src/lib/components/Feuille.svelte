<script lang="ts">
  import { untrack } from 'svelte';
  import AjoutParCode from '$lib/components/AjoutParCode.svelte';
  import AjoutParHarmonie from '$lib/components/AjoutParHarmonie.svelte';
  import AjoutParRoue from '$lib/components/AjoutParRoue.svelte';
  import Bouton from '$lib/components/Bouton.svelte';
  import { ToggleGroup, ToggleGroupItem } from '$lib/components/ui/toggle-group';
  import { FEUTRES_PAR_PALETTE, NOMS_GAMMES } from '$lib/couleur/constantes';
  import type { Harmonie } from '$lib/couleur/harmonies';
  import { basculer, estPleine, feutre, type Brouillon } from '$lib/couleur/palette';
  import type { Couleur } from '$lib/couleur/types';

  interface Props {
    brouillon: Brouillon;
    sauver: () => void;
    fermer: () => void;
    /** La couleur de la page, sur laquelle la roue s'ouvre. */
    depart: Couleur;
    /** L'harmonie choisie sur la page. */
    harmonie: Harmonie;
  }

  let { brouillon = $bindable(), sauver, fermer, depart, harmonie }: Props = $props();

  const emplacements = $derived(
    Array.from({ length: FEUTRES_PAR_PALETTE }, (_, i) => {
      const id = brouillon.feutres[i];
      return id ? feutre(id) : null;
    }),
  );
  const choisis = $derived(new Set(brouillon.feutres));
  const nombre = $derived(brouillon.feutres.length);
  const creation = $derived(brouillon.numero === null);

  let refus = $state(false);

  type Mode = 'roue' | 'code' | 'harmonie';
  let mode = $state<Mode>(untrack(() => (creation ? 'harmonie' : 'roue')));
  let zone = $state<HTMLDivElement>();

  function changer(m: string) {
    if (!m || m === mode) return;
    mode = m as Mode;
    if (zone) zone.scrollTop = 0;
  }

  function toucher(id: string) {
    refus = !choisis.has(id) && estPleine(brouillon);
    brouillon = basculer(brouillon, id);
  }

  /** Le navigateur gère le piège à focus, la touche Échap et le retour du focus. */
  function modale(dialogue: HTMLDialogElement) {
    dialogue.showModal();
    // pas sur le champ du nom : le clavier du téléphone masquerait les feutres
    dialogue.focus();
    return () => dialogue.close();
  }
</script>

<dialog
  {@attach modale}
  class="feuille text-encre bg-white"
  aria-labelledby="titre-feuille"
  tabindex="-1"
  oncancel={(e) => {
    e.preventDefault();
    fermer();
  }}
>
  <div class="border-filet flex flex-col gap-2 border-b px-4 pt-3.5 pb-2.5">
    <h2 id="titre-feuille" class="titre text-2xl">
      {creation ? 'Nouvelle palette' : 'Modifier la palette'}
    </h2>
    <input
      class="border-encre placeholder:text-discret focus-visible:outline-encre h-11 w-full rounded-lg border-[1.5px] px-3 text-base focus-visible:outline-2"
      aria-label="Nom de la palette"
      placeholder="Nom de la palette"
      autocomplete="off"
      value={brouillon.nom}
      oninput={(e) => (brouillon = { ...brouillon, nom: e.currentTarget.value })}
      onfocus={(e) => e.currentTarget.select()}
    />
    <p class="text-discret text-sm" role="status">
      {refus
        ? 'Palette pleine : retirer un feutre pour en ajouter un autre.'
        : `${nombre} sur ${FEUTRES_PAR_PALETTE} feutres`}
    </p>
    <div class="grid grid-cols-6 gap-1.5">
      {#each emplacements as f, i (i)}
        {#if f}
          <button
            type="button"
            class="focus-visible:outline-accent min-w-0 rounded-lg text-center text-[11px] leading-tight focus-visible:outline-2"
            aria-label="Retirer {NOMS_GAMMES[f.gamme]} {f.code}"
            onclick={() => toucher(f.id)}
          >
            <span class="lisere relative block h-11 rounded-lg" style:background={f.hex}>
              <span
                class="absolute top-[3px] right-[3px] box-border flex size-[18px] items-center justify-center rounded-full border border-[rgba(21,24,27,.35)] bg-white"
              >
                <svg class="block size-2" viewBox="0 0 8 8" aria-hidden="true">
                  <path
                    d="M1 1L7 7M7 1L1 7"
                    stroke="currentColor"
                    stroke-width="1.6"
                    stroke-linecap="round"
                  />
                </svg>
              </span>
            </span>
            <strong class="block text-[13px] font-semibold">{f.code}</strong>
            <span class="block overflow-hidden whitespace-nowrap">
              {NOMS_GAMMES[f.gamme]}
            </span>
          </button>
        {:else}
          <button
            type="button"
            class="focus-visible:outline-accent text-discret box-border block h-11 self-start rounded-lg border-[1.5px] border-dashed border-[#7A8187] text-xl focus-visible:outline-2"
            aria-label="Chercher un feutre par numéro ou nom"
            onclick={() => changer('code')}
          >
            +
          </button>
        {/if}
      {/each}
    </div>
    <ToggleGroup type="single" aria-label="Manière d’ajouter" bind:value={() => mode, changer}>
      <ToggleGroupItem value="roue">Roue</ToggleGroupItem>
      <ToggleGroupItem value="code">Code ou nom</ToggleGroupItem>
      {#if creation}
        <ToggleGroupItem value="harmonie">Harmonie</ToggleGroupItem>
      {/if}
    </ToggleGroup>
  </div>

  <!-- tous restent montés : changer d'onglet garde la couleur parcourue et la saisie -->
  <div bind:this={zone} class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3">
    <div class="flex flex-col gap-4" hidden={mode !== 'roue'}>
      <AjoutParRoue {depart} {choisis} {toucher} />
    </div>
    <div class="flex flex-col gap-2" hidden={mode !== 'code'}>
      <AjoutParCode {choisis} {toucher} />
    </div>
    {#if creation}
      <div class="flex flex-col gap-5" hidden={mode !== 'harmonie'}>
        <AjoutParHarmonie base={depart} {harmonie} {choisis} {toucher} />
      </div>
    {/if}
  </div>

  <div class="border-filet flex gap-2 border-t px-4 pt-2.5 pb-3.5">
    <Bouton secondaire class="min-w-0 flex-1" onclick={fermer}>Fermer</Bouton>
    <Bouton class="min-w-0 flex-1" disabled={nombre === 0} onclick={sauver}>Sauvegarder</Bouton>
  </div>
</dialog>

<style>
  /* en bas sur téléphone, à droite sur grand écran ; la page reste visible derrière */
  .feuille[open] {
    display: flex;
    flex-direction: column;
    width: 100%;
    max-width: 100%;
    height: calc(100dvh - 56px);
    max-height: none;
    margin: auto 0 0;
    padding: 0;
    border: 0;
    outline: none;
    border-radius: 16px 16px 0 0;
    overflow: hidden;
  }

  /* écran bas : toute la hauteur, pour laisser voir la roue */
  @media (max-height: 700px) {
    .feuille[open] {
      height: 100dvh;
      border-radius: 0;
    }
  }

  .feuille::backdrop {
    background: rgba(21, 24, 27, 0.35);
  }

  @media (min-width: 900px) {
    .feuille[open] {
      width: 440px;
      height: 100dvh;
      margin: 0 0 0 auto;
      border-radius: 16px 0 0 16px;
    }
  }

  :global(html:has(dialog[open])) {
    overflow: hidden;
  }
</style>

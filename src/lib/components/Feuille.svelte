<script lang="ts">
  import { tick, untrack } from 'svelte';
  import AjoutParHarmonie from '$lib/components/AjoutParHarmonie.svelte';
  import AjoutParRoue from '$lib/components/AjoutParRoue.svelte';
  import Bouton from '$lib/components/Bouton.svelte';
  import { ToggleGroup, ToggleGroupItem } from '$lib/components/ui/toggle-group';
  import { FEUTRES_PAR_PALETTE, NOMS_GAMMES } from '$lib/couleur/constantes';
  import type { Harmonie } from '$lib/couleur/harmonies';
  import { basculer, deplacer, estPleine, feutre, type Brouillon } from '$lib/couleur/palette';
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

  type Mode = 'roue' | 'harmonie';
  let loupe = $state(false);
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

  /** Au toucher, retirer prend deux temps : la corbeille, puis un second toucher. */
  let retrait = $state.raw<string | null>(null);
  const aRetirer = $derived(retrait && choisis.has(retrait) ? retrait : null);
  /** Le dernier appui venait d'un doigt ou d'un stylet. */
  let tactile = false;
  /** Et il visait la croix : à la souris, elle seule retire. */
  let surCroix = false;

  function appuyerEmplacement(id: string, clavier: boolean) {
    if (!tactile) {
      if (clavier || surCroix) toucher(id);
      return;
    }
    tactile = false;
    if (aRetirer === id) {
      retrait = null;
      toucher(id);
    } else {
      retrait = id;
      annonce = `Toucher de nouveau pour retirer ${feutre(id).code}`;
    }
  }

  /** Le feutre tenu : sa place, celle qu'il vise et le chemin parcouru. */
  let tenu = $state.raw<{ de: number; vers: number; dx: number; dy: number } | null>(null);
  let depuis = { x: 0, y: 0 };
  /** Les emplacements remplis à la saisie : pendant le glissement, les feutres s'écartent. */
  let places: DOMRect[] = [];
  /** Le navigateur envoie un clic après un glissement : il ne doit pas retirer le feutre. */
  let glisse = false;
  let grille = $state<HTMLDivElement>();
  let annonce = $state('');

  /** En deçà, c'est un toucher. */
  const SEUIL = 8;

  function saisir(e: PointerEvent & { currentTarget: HTMLElement }, de: number) {
    glisse = false;
    tactile = !!e.pointerType && e.pointerType !== 'mouse';
    // la capture du pointeur ramène le clic sur la case : la cible se lit ici
    surCroix = !!(e.target as Element).closest('[data-croix]');
    if (e.button !== 0 || nombre < 2) return;
    depuis = { x: e.clientX, y: e.clientY };
    places = [...grille!.children].slice(0, nombre).map((p) => p.getBoundingClientRect());
    tenu = { de, vers: de, dx: 0, dy: 0 };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }

  /** L'emplacement rempli le plus proche du pointeur ; hors d'eux, celui de départ. */
  function vise(x: number, y: number, de: number): number {
    const debut = places[0];
    const fin = places[places.length - 1];
    if (x < debut.left || x > fin.right || y < debut.top || y > debut.bottom) return de;
    const distances = places.map((r) => Math.abs(x - (r.left + r.right) / 2));
    return distances.indexOf(Math.min(...distances));
  }

  function glisser(e: PointerEvent) {
    if (!tenu) return;
    const dx = e.clientX - depuis.x;
    const dy = e.clientY - depuis.y;
    if (!glisse && Math.hypot(dx, dy) < SEUIL) return;
    glisse = true;
    retrait = null;
    tenu = { de: tenu.de, vers: vise(e.clientX, e.clientY, tenu.de), dx, dy };
  }

  /** Le feutre tenu suit le pointeur ; ceux qu'il passe lui font une place. */
  function decalage(i: number): string | undefined {
    if (!tenu) return undefined;
    const { de, vers, dx, dy } = tenu;
    if (i === de) return `translate(${dx}px, ${dy}px)`;
    const sens = i > de && i <= vers ? -1 : i < de && i >= vers ? 1 : 0;
    return sens ? `translateX(${places[i + sens].left - places[i].left}px)` : undefined;
  }

  function lacher() {
    if (tenu && glisse) ranger(tenu.de, tenu.vers);
    tenu = null;
  }

  async function ranger(de: number, vers: number) {
    const suivant = deplacer(brouillon, de, vers);
    if (suivant === brouillon) return;
    brouillon = suivant;
    annonce = `${feutre(suivant.feutres[vers]).code} en position ${vers + 1}`;
    await tick();
    (grille?.children[vers] as HTMLElement | undefined)?.focus();
  }

  /** Au clavier, les flèches font ce que fait le glissement. */
  function surFleche(e: KeyboardEvent, de: number) {
    const sens = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!sens) return;
    e.preventDefault();
    ranger(de, de + sens);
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
  class={['feuille text-encre bg-white', !creation && 'ajustee']}
  aria-label={creation ? 'Nouvelle palette' : 'Modifier la palette'}
  tabindex="-1"
  oncancel={(e) => {
    e.preventDefault();
    if (aRetirer) retrait = null;
    else fermer();
  }}
  onpointerdown={(e) => {
    // toucher ailleurs range la corbeille
    if (!(e.target as Element).closest('[data-retrait]')) retrait = null;
  }}
>
  <div class="border-filet flex flex-col gap-2 border-b px-4 pt-3.5 pb-2.5">
    <input
      class="titre border-encre placeholder:text-discret focus-visible:outline-encre h-11 w-full border-b-[1.5px] text-[28px] focus-visible:outline-2"
      aria-label="Nom de la palette"
      placeholder="Nom de la palette"
      autocomplete="off"
      value={brouillon.nom}
      oninput={(e) => (brouillon = { ...brouillon, nom: e.currentTarget.value })}
      onfocus={(e) => e.currentTarget.select()}
    />
    <div class="text-discret flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
      <p role="status">
        {refus ? 'Palette pleine : retirer un feutre pour en ajouter un autre.' : ''}
      </p>
      {#if nombre > 1}
        <!-- les lecteurs d’écran ont l’aide complète, sur chaque feutre -->
        <p class="text-xs italic" aria-hidden="true">Déplacer le feutre pour réorganiser</p>
      {/if}
    </div>
    <p id="aide-ordre" class="sr-only">
      Glisser un feutre, ou utiliser les flèches gauche et droite, pour changer l’ordre.
    </p>
    <p class="sr-only" aria-live="polite">{annonce}</p>
    <div bind:this={grille} class="grid grid-cols-6 gap-1.5">
      {#each emplacements as f, i (f?.id ?? i)}
        {#if f}
          <button
            type="button"
            class={[
              'focus-visible:outline-accent min-w-0 cursor-default touch-none rounded-lg text-center text-[11px] leading-tight select-none focus-visible:outline-2',
              // la glissade n'existe que pendant le geste : au lâcher, tout est déjà en place
              tenu && tenu.de !== i && 'motion-safe:transition-transform',
              tenu?.de === i && 'relative z-10 opacity-85',
            ]}
            style:transform={decalage(i)}
            aria-label="Retirer {NOMS_GAMMES[f.gamme]} {f.code}"
            aria-describedby="aide-ordre"
            data-retrait
            onpointerdown={(e) => saisir(e, i)}
            onpointermove={glisser}
            onpointerup={lacher}
            onpointercancel={() => (tenu = null)}
            onkeydown={(e) => surFleche(e, i)}
            onclick={(e) => {
              if (!glisse) appuyerEmplacement(f.id, e.detail === 0);
              glisse = false;
            }}
          >
            <span class="lisere relative block h-[72px] rounded-lg" style:background={f.hex}>
              <span
                class="absolute top-[3px] right-[3px] box-border cursor-pointer flex size-[18px] items-center justify-center rounded-full border border-[rgba(21,24,27,.35)] bg-white pointer-coarse:hidden"
                data-croix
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
              {#if aRetirer === f.id}
                <span
                  class="absolute inset-0 flex items-center justify-center rounded-lg bg-black/35"
                  data-corbeille
                >
                  <span class="flex size-9 items-center justify-center rounded-full bg-white">
                    <svg class="size-5" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.8"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                    </svg>
                  </span>
                </span>
              {/if}
            </span>
            <strong class="block text-[13px] font-semibold">{f.code}</strong>
            <span class="block overflow-hidden whitespace-nowrap">
              {NOMS_GAMMES[f.gamme]}
            </span>
          </button>
        {:else}
          <div
            class="box-border h-[72px] self-start rounded-lg border-[1.5px] border-dashed border-[#7A8187]"
            data-vide
          ></div>
        {/if}
      {/each}
    </div>
    {#if creation}
      <ToggleGroup type="single" aria-label="Manière d’ajouter" bind:value={() => mode, changer}>
        <ToggleGroupItem value="harmonie">Harmonie</ToggleGroupItem>
        <ToggleGroupItem value="roue">Roue</ToggleGroupItem>
      </ToggleGroup>
    {/if}
  </div>

  <!-- tous restent montés : changer d'onglet garde la couleur parcourue et la saisie -->
  <div
    bind:this={zone}
    class={[
      'min-h-0 overflow-y-auto overscroll-contain px-4 py-2.5',
      creation ? 'flex-1' : 'flex-initial min-[900px]:flex-1',
    ]}
  >
    <div class="flex flex-col gap-2.5" hidden={mode !== 'roue'}>
      <AjoutParRoue {depart} {choisis} {toucher} bind:loupe />
    </div>
    {#if creation}
      <div class="flex flex-col gap-3" hidden={mode !== 'harmonie'}>
        <AjoutParHarmonie base={depart} {harmonie} {choisis} {toucher} />
      </div>
    {/if}
  </div>

  <div class="border-filet flex gap-2 border-t px-4 pt-2.5 pb-3.5">
    <Bouton secondaire class="min-w-0 flex-1" onclick={fermer}>Fermer</Bouton>
    <Bouton class="min-w-0 flex-1" disabled={nombre === 0} onclick={sauver}>
      {creation ? 'Sauvegarder' : 'Modifier'}
    </Bouton>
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

  /* la modification n'a pas d'onglets : la feuille prend la hauteur de son contenu */
  .feuille.ajustee[open] {
    height: fit-content;
    max-height: calc(100dvh - 56px);
  }

  /* écran bas : toute la hauteur, pour laisser voir la roue */
  @media (max-height: 700px) {
    .feuille[open] {
      height: 100dvh;
      border-radius: 0;
    }

    .feuille.ajustee[open] {
      height: fit-content;
      max-height: 100dvh;
    }
  }

  .feuille::backdrop {
    background: rgba(21, 24, 27, 0.35);
  }

  @media (min-width: 900px) {
    .feuille[open],
    .feuille.ajustee[open] {
      width: 440px;
      height: 100dvh;
      max-height: none;
      margin: 0 0 0 auto;
      border-radius: 16px 0 0 16px;
    }
  }

  :global(html:has(dialog[open])) {
    overflow: hidden;
  }
</style>

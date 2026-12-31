<script lang="ts">
  import { tick } from 'svelte';
  import Bouton from '$lib/components/Bouton.svelte';
  import { Input } from '$lib/components/ui/input';
  import { ToggleGroup, ToggleGroupItem } from '$lib/components/ui/toggle-group';
  import { couleurDuFeutre } from '$lib/couleur/catalogue';
  import { GAMMES, NOMS_GAMMES } from '$lib/couleur/constantes';
  import { auPlusPres, correspond, nuancier, RAYON } from '$lib/couleur/nuancier';
  import { GRADUATIONS, TAILLE } from '$lib/couleur/roue';
  import type { Couleur, Feutre, Gamme } from '$lib/couleur/types';

  interface Props {
    retour: () => void;
    voirSurLaRoue: (c: Couleur) => void;
  }

  let { retour, voirSurLaRoue }: Props = $props();

  let gamme = $state<Gamme>('ohuhu');
  let saisie = $state('');
  let choisi = $state.raw<Feutre | null>(null);

  const vue = $derived(nuancier(gamme));
  const total = $derived(vue.couleurs.length + vue.neutres.length);
  const trouves = $derived(
    [...vue.couleurs.map((p) => p.feutre), ...vue.neutres].filter((f) => correspond(f, saisie)),
  );
  const visibles = $derived(new Set(trouves));
  const position = $derived(vue.couleurs.find((p) => p.feutre === choisi));
  const couleur = $derived(choisi && !choisi.neutre ? couleurDuFeutre(choisi.id) : undefined);

  const ZOOM_MAX = 4;
  let zoom = $state(1);
  let fenetre = $state<HTMLDivElement>();

  /** Change le zoom en laissant sur place le point (x, y) de la fenêtre, son centre par défaut. */
  async function zoomer(voulu: number, x?: number, y?: number) {
    const nouveau = Math.min(ZOOM_MAX, Math.max(1, voulu));
    if (!fenetre || nouveau === zoom) return;
    const cx = x ?? fenetre.clientWidth / 2;
    const cy = y ?? fenetre.clientHeight / 2;
    const rapport = nouveau / zoom;
    const gauche = (fenetre.scrollLeft + cx) * rapport - cx;
    const haut = (fenetre.scrollTop + cy) * rapport - cy;
    zoom = nouveau;
    await tick();
    fenetre.scrollLeft = gauche;
    fenetre.scrollTop = haut;
  }

  /** Pincer à deux doigts ; un seul doigt fait défiler, comme d'habitude. */
  function pincement(element: HTMLDivElement) {
    let ecartement = 0;
    const mesurer = ([a, b]: TouchList) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    const debut = (e: TouchEvent) => {
      if (e.touches.length === 2) ecartement = mesurer(e.touches);
    };
    const geste = (e: TouchEvent) => {
      if (e.touches.length !== 2 || !ecartement) return;
      e.preventDefault();
      const distance = mesurer(e.touches);
      const [a, b] = e.touches;
      const cadre = element.getBoundingClientRect();
      zoomer(
        (zoom * distance) / ecartement,
        (a.clientX + b.clientX) / 2 - cadre.left,
        (a.clientY + b.clientY) / 2 - cadre.top,
      );
      ecartement = distance;
    };
    element.addEventListener('touchstart', debut);
    element.addEventListener('touchmove', geste, { passive: false });
    return () => {
      element.removeEventListener('touchstart', debut);
      element.removeEventListener('touchmove', geste);
    };
  }

  function changer(g: string) {
    if (!g) return;
    gamme = g as Gamme;
    choisi = null;
  }

  function toucher(e: MouseEvent & { currentTarget: HTMLElement }) {
    const cadre = e.currentTarget.getBoundingClientRect();
    const echelle = TAILLE / cadre.width;
    const trouve = auPlusPres(
      vue.couleurs,
      (e.clientX - cadre.left) * echelle,
      (e.clientY - cadre.top) * echelle,
    );
    if (trouve) choisi = trouve;
  }

  /** Au clavier : d'un feutre à l'autre, en tournant autour de la roue. */
  function parcourir(e: KeyboardEvent) {
    const sens = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!sens) return;
    e.preventDefault();
    const liste = vue.couleurs.map((p) => p.feutre).sort((a, b) => a.angle - b.angle);
    const i = choisi ? liste.indexOf(choisi) : -1;
    choisi = liste[i < 0 ? 0 : (i + sens + liste.length) % liste.length];
    montrer(choisi);
  }

  /** Agrandie, la roue défile jusqu'au feutre choisi au clavier. */
  function montrer(f: Feutre) {
    const p = vue.couleurs.find((q) => q.feutre === f);
    if (!fenetre || !p || zoom === 1) return;
    const echelle = (fenetre.clientWidth * zoom) / TAILLE;
    fenetre.scrollLeft = p.x * echelle - fenetre.clientWidth / 2;
    fenetre.scrollTop = p.y * echelle - fenetre.clientHeight / 2;
  }
</script>

<div class="flex items-center justify-between">
  <button
    type="button"
    class="focus-visible:outline-encre min-h-11 pr-3 font-semibold focus-visible:outline-2"
    onclick={retour}
  >
    ‹ Retour
  </button>
</div>
<h2 class="titre -mt-2 text-[26px]">Tous les feutres</h2>

<ToggleGroup type="single" aria-label="Gamme" bind:value={() => gamme, changer}>
  {#each GAMMES as g (g)}
    <ToggleGroupItem value={g}>{NOMS_GAMMES[g]}</ToggleGroupItem>
  {/each}
</ToggleGroup>

<div class="plan">
  <div class="flex min-w-0 flex-col gap-3 [grid-area:roue]">
    <div class="mx-auto w-full max-w-[560px]">
      <div
        bind:this={fenetre}
        {@attach pincement}
        class={[
          'aspect-square touch-pan-x touch-pan-y overflow-auto',
          zoom > 1 && 'rounded-xl bg-white',
        ]}
      >
        <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
        <div
          class="focus-visible:outline-encre cursor-pointer rounded-full focus-visible:outline-2"
          style:width="{zoom * 100}%"
          role="application"
          tabindex="0"
          aria-label="Roue {NOMS_GAMMES[gamme]} : flèches pour passer d’un feutre à l’autre"
          onclick={toucher}
          onkeydown={parcourir}
        >
          <svg
            viewBox="0 0 {TAILLE} {TAILLE}"
            aria-hidden="true"
            class="block aspect-square w-full"
          >
            <circle cx="300" cy="300" r="299" fill="#FFFFFF" />
            <path d={GRADUATIONS} stroke="#15181B" stroke-width="1" fill="none" opacity=".25" />
            {#each vue.couleurs as p (p.feutre.id)}
              <circle
                cx={p.x}
                cy={p.y}
                r={RAYON}
                fill={p.feutre.hex}
                stroke="rgba(21,24,27,.18)"
                opacity={visibles.has(p.feutre) ? 1 : 0.1}
              />
            {/each}
            {#if position}
              <circle
                cx={position.x}
                cy={position.y}
                r="15"
                fill={position.feutre.hex}
                stroke="#FFFFFF"
                stroke-width="7"
              />
              <circle
                cx={position.x}
                cy={position.y}
                r="18"
                fill="none"
                stroke="#15181B"
                stroke-width="3"
              />
            {/if}
          </svg>
        </div>
      </div>
      <div class="mt-2 flex items-center justify-end gap-2 min-[900px]:hidden">
        <Bouton
          secondaire
          class="size-11 min-h-11 !px-0 text-xl"
          aria-label="Réduire la roue"
          disabled={zoom === 1}
          onclick={() => zoomer(zoom / 1.6)}
        >
          −
        </Bouton>
        <Bouton
          secondaire
          class="size-11 min-h-11 !px-0 text-xl"
          aria-label="Agrandir la roue"
          disabled={zoom === ZOOM_MAX}
          onclick={() => zoomer(zoom * 1.6)}
        >
          +
        </Bouton>
      </div>
    </div>
    <Input
      aria-label="Chercher un feutre de cette gamme par code ou par nom"
      placeholder="Code ou nom"
      autocomplete="off"
      bind:value={saisie}
    />
    <p class="text-discret text-sm" role="status">
      {saisie.trim()
        ? `${trouves.length} sur ${total} feutres`
        : `${total} feutres · centre clair, bord foncé`}
    </p>
  </div>

  <div class="flex min-w-0 flex-col gap-3 [grid-area:gris]">
    <section class="rounded-xl bg-white p-4" aria-label="Gris et neutres">
      <h3 class="titre mb-2">
        Gris et neutres <span class="text-discret text-base">{vue.neutres.length}</span>
      </h3>
      <div class="grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))] gap-1.5">
        {#each vue.neutres as f (f.id)}
          <button
            type="button"
            class={[
              'lisere focus-visible:outline-encre h-11 rounded-md outline-offset-2 focus-visible:outline-2',
              !visibles.has(f) && 'opacity-10',
              choisi === f && 'choisi',
            ]}
            style:background={f.hex}
            aria-label="{f.code} {f.nom}"
            aria-pressed={choisi === f}
            onclick={() => (choisi = f)}
          ></button>
        {/each}
      </div>
    </section>
  </div>

  <!-- toujours en vue : en bas sur téléphone, à côté de la roue sur grand écran -->
  <div class="fiche [grid-area:fiche]" role="status" aria-label="Feutre choisi">
    {#if choisi}
      <div class="flex gap-3 rounded-xl bg-white p-3 shadow-[0_2px_14px_rgba(21,24,27,.22)]">
        <span class="lisere min-h-24 flex-[0_0_28%] rounded-lg" style:background={choisi.hex}
        ></span>
        <div class="flex min-w-0 flex-1 flex-col gap-1">
          <p class="flex items-baseline justify-between gap-2">
            <span>{NOMS_GAMMES[choisi.gamme]}</span>
            <strong class="font-titre text-2xl leading-tight font-semibold">{choisi.code}</strong>
          </p>
          <p class="text-discret border-filet border-t pt-1 text-sm">
            {choisi.nom || couleur?.nom || 'Gris ou neutre'} · {choisi.hex}
            {#if choisi.gamme === 'crafty'}<em class="block">teinte relevée sur photo</em>{/if}
          </p>
          {#if couleur}
            <Bouton secondaire class="mt-auto min-h-11" onclick={() => voirSurLaRoue(couleur)}>
              Voir ses accords
            </Bouton>
          {/if}
        </div>
      </div>
    {:else}
      <p class="text-discret hidden rounded-xl bg-white p-4 min-[900px]:block">
        Toucher un feutre pour le voir en grand.
      </p>
    {/if}
  </div>
</div>

<style>
  .plan {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: 'roue' 'gris' 'fiche';
    gap: 12px 24px;
  }

  .fiche {
    position: sticky;
    bottom: 68px;
  }

  .choisi {
    box-shadow:
      inset 0 0 0 3px #15181b,
      inset 0 0 0 6px #ffffff;
  }

  @media (min-width: 900px) {
    .plan {
      grid-template-columns: minmax(0, 560px) minmax(0, 1fr);
      grid-template-rows: auto 1fr;
      grid-template-areas: 'roue fiche' 'roue gris';
    }

    .fiche {
      position: static;
    }
  }
</style>

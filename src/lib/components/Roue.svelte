<script lang="ts">
  import { libelle } from '$lib/couleur/fiche';
  import {
    aiguilles,
    CASES_VIDES,
    casesDeLaRoue,
    CENTRE,
    contour,
    contours,
    GRADUATIONS,
    pointe,
    points,
    TAILLE,
  } from '$lib/couleur/roue';
  import type { Couleur } from '$lib/couleur/types';

  interface Props {
    base: Couleur;
    /** La base en premier, puis les couleurs associées. */
    marques: Couleur[];
    tons: Couleur[];
    choisir: (c: Couleur) => void;
  }

  let { base, marques, tons, choisir }: Props = $props();

  const cases = $derived(casesDeLaRoue(marques));
  // la découpe masque le contour natif : le focus est dessiné dans le calque du dessus
  let focus = $state<{ secteur: number; anneau: number } | null>(null);

  function surFocus(bouton: HTMLButtonElement, secteur: number, anneau: number) {
    focus = bouton.matches(':focus-visible') ? { secteur, anneau } : null;
  }
  const traceFocus = $derived(focus && contour(focus.secteur, focus.anneau));
  const boite = `0 0 ${TAILLE} ${TAILLE}`;
</script>

<div class="relative mx-auto aspect-square w-full max-w-[560px]">
  <svg viewBox={boite} aria-hidden="true" class="absolute inset-0 h-full w-full">
    <circle cx={CENTRE} cy={CENTRE} r="296" fill="#FFFFFF" />
    <path d={GRADUATIONS} stroke="#15181B" stroke-width="1.5" fill="none" />
    <path d={CASES_VIDES} fill="#F1F2F3" stroke="#C9CDD0" stroke-width="1" />
  </svg>
  {#each cases as c (c.cle)}
    <button
      type="button"
      class="case absolute"
      style={c.style}
      style:background-color={c.couleur.hex}
      aria-label={libelle(c.couleur)}
      aria-current={c.couleur === base ? 'true' : undefined}
      data-case={c.cle}
      onclick={() => choisir(c.couleur)}
      onfocus={(e) => surFocus(e.currentTarget, c.secteur, c.anneau)}
      onblur={() => (focus = null)}
    ></button>
  {/each}
  <svg
    viewBox={boite}
    aria-hidden="true"
    class="pointer-events-none absolute inset-0 h-full w-full"
  >
    <path
      d={contours(marques)}
      fill="none"
      stroke="#FFFFFF"
      stroke-width="9"
      stroke-linejoin="round"
    />
    <path
      d={contours(marques)}
      fill="none"
      stroke="#15181B"
      stroke-width="3"
      stroke-linejoin="round"
    />
    <path
      d={contours([base])}
      fill="none"
      stroke="#15181B"
      stroke-width="7"
      stroke-linejoin="round"
    />
    <path d={points(tons)} fill="#FFFFFF" stroke="#15181B" stroke-width="2.5" />
    <path
      d={aiguilles(marques)}
      fill="none"
      stroke="#15181B"
      stroke-width="4"
      stroke-linecap="round"
    />
    <path d={pointe(base)} fill="#15181B" />
    <circle cx={CENTRE} cy={CENTRE} r="22" fill={base.hex} stroke="#15181B" stroke-width="3" />
    {#if traceFocus}
      <path
        d={traceFocus}
        data-focus
        fill="none"
        stroke="#FFFFFF"
        stroke-width="11"
        stroke-linejoin="round"
      />
      <path d={traceFocus} fill="none" stroke="#15181B" stroke-width="5" stroke-dasharray="10 7" />
    {/if}
  </svg>
</div>

<style>
  .case {
    padding: 0;
    border: 0;
    border-radius: 0;
    outline: none;
  }
</style>

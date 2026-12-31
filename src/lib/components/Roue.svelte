<script lang="ts">
  import { libelle } from '$lib/couleur/fiche';
  import {
    aiguilles,
    CASES_VIDES,
    caseSuivante,
    casesDeLaRoue,
    CENTRE,
    contour,
    contours,
    GRADUATIONS,
    pointe,
    points,
    TAILLE,
    type PositionCase,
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
  let focus = $state<PositionCase | null>(null);

  // la roue ne compte que pour un arrêt de tabulation : la case parcourue, sinon celle de la base
  let parcourue = $state.raw<PositionCase | null>(null);
  const arret = $derived(parcourue ?? base);

  let cadre: HTMLDivElement;

  function surFocus(bouton: HTMLButtonElement, position: PositionCase) {
    parcourue = position;
    focus = bouton.matches(':focus-visible') ? position : null;
  }

  function quitter() {
    parcourue = null;
    focus = null;
  }

  function surTouche(e: KeyboardEvent, position: PositionCase) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const suivante = caseSuivante(position, e.key);
    if (e.key.startsWith('Arrow')) e.preventDefault();
    if (!suivante) return;
    cadre
      .querySelector<HTMLElement>(`[data-case="${suivante.secteur}-${suivante.anneau}"]`)
      ?.focus();
  }

  const traceFocus = $derived(focus && contour(focus.secteur, focus.anneau));
  const boite = `0 0 ${TAILLE} ${TAILLE}`;
</script>

<p id="aide-roue" class="sr-only">
  Flèches gauche et droite pour changer de teinte, haut pour aller vers le foncé, bas vers le clair.
</p>
<div
  bind:this={cadre}
  class="relative mx-auto aspect-square w-full max-w-[560px]"
  role="group"
  aria-label="Cases de la roue"
  aria-describedby="aide-roue"
>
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
      tabindex={c.secteur === arret.secteur && c.anneau === arret.anneau ? 0 : -1}
      onfocus={(e) => surFocus(e.currentTarget, c)}
      onblur={quitter}
      onkeydown={(e) => surTouche(e, c)}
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

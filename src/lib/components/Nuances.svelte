<script lang="ts">
  import { libelle } from '$lib/couleur/fiche';
  import type { Couleur } from '$lib/couleur/types';

  interface Props {
    base: Couleur;
    couleurs: Couleur[];
    choisir: (c: Couleur) => void;
    /** Posée sur le fond gris de la page plutôt que sur du blanc. */
    surFond?: boolean;
    /** Rectangles plus hauts, dans la feuille de palette. */
    hautes?: boolean;
  }

  let { base, couleurs, choisir, surFond = false, hautes = false }: Props = $props();

  let bande = $state<HTMLDivElement>();
  let avant = $state(false);
  let apres = $state(false);

  // estompe un bord seulement s'il reste des nuances de ce côté
  function mesurer() {
    if (!bande) return;
    avant = bande.scrollLeft > 4;
    apres = bande.scrollLeft + bande.clientWidth < bande.scrollWidth - 4;
  }

  // à chaque nouvelle base, la ramener au centre de la bande (sans animation)
  $effect(() => {
    void base;
    const choisie = bande?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (bande && choisie) {
      bande.scrollLeft = choisie.offsetLeft - (bande.clientWidth - choisie.offsetWidth) / 2;
    }
    mesurer();
  });
</script>

<svelte:window onresize={mesurer} />

{#if couleurs.length > 1}
  <div
    class="min-w-0"
    role="group"
    aria-label="{couleurs.length} nuances dans cette zone de la roue"
  >
    <div class="relative">
      <div
        class="bande relative flex gap-1.5 overflow-x-auto min-[900px]:flex-wrap min-[900px]:overflow-visible"
        bind:this={bande}
        onscroll={mesurer}
      >
        {#each couleurs as couleur (couleur.id)}
          <button
            type="button"
            class={[
              'nuance rounded-lg',
              hautes ? 'h-[88px] flex-[0_0_46px]' : 'h-11 flex-[0_0_40px]',
            ]}
            style:background={couleur.hex}
            aria-label={libelle(couleur)}
            aria-pressed={couleur === base}
            onclick={() => choisir(couleur)}
          ></button>
        {/each}
      </div>
      {#if avant}
        <div
          class={[
            'pointer-events-none absolute inset-y-0 left-0 w-16 bg-linear-to-l min-[900px]:hidden',
            surFond ? 'from-fond/0 to-fond' : 'from-white/0 to-white',
          ]}
          data-estompe="avant"
        ></div>
      {/if}
      {#if apres}
        <div
          class={[
            'pointer-events-none absolute inset-y-0 right-0 w-16 bg-linear-to-r min-[900px]:hidden',
            surFond ? 'from-fond/0 to-fond' : 'from-white/0 to-white',
          ]}
          data-estompe="apres"
        ></div>
      {/if}
    </div>
  </div>
{/if}

<style>
  .bande {
    scrollbar-width: none;
  }

  .bande::-webkit-scrollbar {
    display: none;
  }

  /* les anneaux sont intérieurs : la bande défilante rognerait un contour extérieur */
  .nuance {
    box-shadow: inset 0 0 0 1px rgba(21, 24, 27, 0.18);
  }

  .nuance[aria-pressed='true'] {
    box-shadow:
      inset 0 0 0 3px #15181b,
      inset 0 0 0 6px #ffffff;
  }

  .nuance:focus-visible {
    outline: 3px solid #15181b;
    outline-offset: -3px;
    box-shadow: inset 0 0 0 5px #ffffff;
  }
</style>

<script lang="ts">
  export type Vue = 'roue' | 'palettes';

  interface Props {
    vue: Vue;
    nombre: number;
    aller: (vue: Vue) => void;
    regler: () => void;
  }

  let { vue, nombre, aller, regler }: Props = $props();

  const onglets = $derived([
    { vue: 'roue', nom: 'Roue' },
    { vue: 'palettes', nom: `Palettes (${nombre})` },
  ] as const);
</script>

<nav class="border-filet sticky bottom-0 flex border-t bg-white" aria-label="Onglets">
  {#each onglets as onglet (onglet.vue)}
    <button
      type="button"
      class={[
        'focus-visible:outline-encre min-h-[60px] flex-1 border-t-[3px] font-semibold -outline-offset-4 focus-visible:outline-2',
        vue === onglet.vue ? 'border-encre' : 'text-discret border-transparent',
      ]}
      aria-current={vue === onglet.vue ? 'page' : undefined}
      onclick={() => aller(onglet.vue)}
    >
      {onglet.nom}
    </button>
  {/each}
  <button
    type="button"
    class="focus-visible:outline-encre border-filet text-discret flex min-h-[60px] w-16 flex-none items-center justify-center border-l -outline-offset-4 focus-visible:outline-2"
    aria-label="Réglages"
    onclick={regler}
  >
    <svg class="size-6" viewBox="0 0 24 24" aria-hidden="true" fill="none">
      <path
        d="M4 7h9M19 7h1M4 17h1M11 17h9"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
      />
      <circle cx="16" cy="7" r="2.6" stroke="currentColor" stroke-width="2" />
      <circle cx="8" cy="17" r="2.6" stroke="currentColor" stroke-width="2" />
    </svg>
  </button>
</nav>

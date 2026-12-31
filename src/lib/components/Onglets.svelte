<script lang="ts">
  export type Vue = 'roue' | 'palettes';

  interface Props {
    vue: Vue;
    nombre: number;
    aller: (vue: Vue) => void;
  }

  let { vue, nombre, aller }: Props = $props();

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
</nav>

<script lang="ts">
  export type Vue = 'roue' | 'feutres' | 'palettes';

  interface Props {
    vue: Vue;
    nombre: number;
    aller: (vue: Vue) => void;
  }

  let { vue, nombre, aller }: Props = $props();

  const onglets = $derived([
    { vue: 'roue', nom: 'Roue' },
    { vue: 'feutres', nom: 'Feutres' },
    { vue: 'palettes', nom: `Palettes (${nombre})` },
  ] as const);
</script>

<nav
  class="border-filet sticky bottom-0 z-10 flex gap-1 border-t bg-white p-1.5"
  aria-label="Onglets"
>
  {#each onglets as onglet (onglet.vue)}
    <button
      type="button"
      class={[
        'focus-visible:outline-accent min-h-12 min-w-0 flex-1 rounded-[10px] font-semibold outline-offset-1 focus-visible:outline-2',
        vue === onglet.vue ? 'bg-accent text-white' : 'text-discret',
      ]}
      aria-current={vue === onglet.vue ? 'page' : undefined}
      onclick={() => aller(onglet.vue)}
    >
      {onglet.nom}
    </button>
  {/each}
</nav>

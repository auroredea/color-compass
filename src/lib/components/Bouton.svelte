<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLButtonAttributes } from 'svelte/elements';

  interface Props extends HTMLButtonAttributes {
    secondaire?: boolean;
    /** Plus petit à l’œil, pour l’en-tête ; la zone à toucher garde 44 px de haut. */
    petit?: boolean;
    children: Snippet;
  }

  let { secondaire = false, petit = false, class: classe, children, ...reste }: Props = $props();
</script>

<button
  type="button"
  class={[
    'focus-visible:outline-accent rounded-[10px] border-[1.5px] font-semibold outline-offset-2 focus-visible:outline-2',
    'disabled:border-fond disabled:bg-fond disabled:text-discret disabled:cursor-default',
    // le pseudo-élément déborde de 4 px en haut et en bas (36 + 8 = 44)
    petit
      ? 'relative min-h-9 px-2.5 text-sm after:absolute after:inset-x-0 after:-inset-y-1'
      : 'min-h-12 px-4',
    secondaire ? 'border-accent text-accent bg-white' : 'border-accent bg-accent text-white',
    classe,
  ]}
  {...reste}
>
  {@render children()}
</button>

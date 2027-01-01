<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLButtonAttributes } from 'svelte/elements';

  interface Props extends HTMLButtonAttributes {
    secondaire?: boolean;
    children: Snippet;
  }

  let { secondaire = false, class: classe, children, ...reste }: Props = $props();
</script>

<button
  type="button"
  class={[
    'focus-visible:outline-accent min-h-12 rounded-[10px] border-[1.5px] px-4 font-semibold outline-offset-2 focus-visible:outline-2',
    'disabled:border-fond disabled:bg-fond disabled:text-discret disabled:cursor-default',
    secondaire ? 'border-accent text-accent bg-white' : 'border-accent bg-accent text-white',
    classe,
  ]}
  {...reste}
>
  {@render children()}
</button>

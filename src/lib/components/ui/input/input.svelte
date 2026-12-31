<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';
  import { cn, type WithElementRef } from '$lib/utils.js';

  let {
    ref = $bindable(null),
    value = $bindable(),
    class: className,
    type = 'text',
    ...restProps
  }: WithElementRef<HTMLInputAttributes, HTMLInputElement> = $props();
</script>

<input
  bind:this={ref}
  data-slot="input"
  class={cn(
    'border-encre text-encre placeholder:text-discret focus-visible:outline-encre box-border h-11 w-full min-w-0 rounded-lg border-[1.5px] bg-white px-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2',
    className,
  )}
  {type}
  bind:value
  {...restProps}
/>

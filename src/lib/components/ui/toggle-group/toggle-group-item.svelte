<script lang="ts">
  import { ToggleGroup as ToggleGroupPrimitive } from 'bits-ui';
  import { cn } from '$lib/utils.js';

  let {
    ref = $bindable(null),
    class: className,
    ...restProps
  }: ToggleGroupPrimitive.ItemProps = $props();
</script>

<ToggleGroupPrimitive.Item
  bind:ref
  data-slot="toggle-group-item"
  class={cn(
    'text-discret data-[state=on]:text-accent focus-visible:outline-accent min-h-11 min-w-0 flex-1 cursor-pointer rounded-[9px] bg-transparent text-base font-semibold outline-offset-2 focus-visible:outline-2 data-[state=on]:bg-white data-[state=on]:shadow-[0_1px_3px_rgba(21,24,27,.28)]',
    className,
  )}
  {...restProps}
/>

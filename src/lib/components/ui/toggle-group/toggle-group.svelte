<script lang="ts">
  import { ToggleGroup as ToggleGroupPrimitive } from 'bits-ui';
  import { cn } from '$lib/utils.js';

  let {
    ref = $bindable(null),
    value = $bindable(),
    class: className,
    ...restProps
  }: ToggleGroupPrimitive.RootProps = $props();
</script>

<!--
  L'union discriminée « single | multiple » ne survit pas à la déstructuration
  imposée par $bindable, d'où la conversion en `never`.
-->
<ToggleGroupPrimitive.Root
  bind:value={value as never}
  bind:ref
  data-slot="toggle-group"
  class={cn('bg-rail flex w-full gap-1 rounded-xl p-1', className)}
  {...restProps}
/>

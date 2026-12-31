<script lang="ts">
  import { Input } from '$lib/components/ui/input';

  let { saisie = $bindable() }: { saisie: string } = $props();
</script>

<Input
  class="max-w-[280px] flex-[1_1_116px]"
  aria-label="Chercher un feutre par code ou par nom"
  placeholder="Code ou nom"
  autocomplete="off"
  bind:value={saisie}
/>

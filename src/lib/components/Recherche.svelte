<script lang="ts">
  import { Input } from '$lib/components/ui/input';

  let { saisie = $bindable() }: { saisie: string } = $props();
</script>

<Input
  aria-label="Chercher un feutre par code ou par nom"
  placeholder="Code ou nom"
  autocomplete="off"
  bind:value={saisie}
/>

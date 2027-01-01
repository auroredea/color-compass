<script lang="ts">
  import { ToggleGroup, ToggleGroupItem } from '$lib/components/ui/toggle-group';
  import { HARMONIES, type Harmonie } from '$lib/couleur/harmonies';

  let { harmonie = $bindable() }: { harmonie: Harmonie } = $props();

  const options = Object.entries(HARMONIES) as [Harmonie, { nom: string }][];
</script>

<!-- retoucher l'option choisie ne la désélectionne pas -->
<ToggleGroup
  type="single"
  aria-label="Harmonie"
  bind:value={() => harmonie, (v: string) => v && (harmonie = v as Harmonie)}
>
  {#each options as [valeur, { nom }] (valeur)}
    <ToggleGroupItem value={valeur} class="basis-auto max-[399px]:text-[13px]">
      {nom}
    </ToggleGroupItem>
  {/each}
</ToggleGroup>

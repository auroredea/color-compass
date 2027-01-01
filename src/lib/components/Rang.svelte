<script lang="ts">
  import Codes from '$lib/components/Codes.svelte';
  import Vignette from '$lib/components/Vignette.svelte';
  import type { Vignette as TVignette } from '$lib/couleur/fiche';
  import type { Couleur } from '$lib/couleur/types';

  interface Props {
    titre: string;
    sous: string;
    vignettes: TVignette[];
    /** Absent : vignettes en lecture seule. */
    choisir?: (c: Couleur) => void;
    /** La vignette qui montre déjà la couleur choisie ne se touche pas. */
    base?: Couleur;
    /** Ne lister que les feutres exacts (les gris). */
    exacts?: boolean;
  }

  let { titre, sous, vignettes, choisir, base, exacts = false }: Props = $props();
</script>

<div class="flex flex-col gap-1" role="group" aria-label={titre}>
  <div class="flex flex-wrap items-baseline gap-x-2">
    <h2 class="titre text-[19px]">{titre}</h2>
    <span class="text-discret text-[13px]">{sous}</span>
  </div>
  <div class="grid grid-cols-3 gap-1.5">
    {#each vignettes as vignette (vignette.role)}
      <Vignette {...vignette} choisir={vignette.couleur === base ? undefined : choisir} />
    {/each}
  </div>
  <Codes {vignettes} {exacts} />
</div>

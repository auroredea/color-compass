<script lang="ts">
  import Vignette from '$lib/components/Vignette.svelte';
  import type { composer } from '$lib/couleur/fiche';
  import type { Couleur } from '$lib/couleur/types';

  type Fiche = ReturnType<typeof composer>;

  interface Props {
    groupes: Fiche['groupes'];
    gris: Fiche['gris'];
    choisir: (c: Couleur) => void;
  }

  let { groupes, gris, choisir }: Props = $props();
</script>

{#each groupes as groupe (groupe.titre)}
  <div class="flex flex-col gap-1.5" role="group" aria-label={groupe.titre}>
    <div class="flex flex-wrap items-baseline gap-x-2.5">
      <h2 class="titre">{groupe.titre}</h2>
      <span class="text-discret text-sm">{groupe.teinte}</span>
    </div>
    <div class="grid grid-cols-3 gap-2">
      {#each groupe.vignettes as vignette (vignette.role)}
        <Vignette {...vignette} {choisir} />
      {/each}
    </div>
  </div>
{/each}

<div class="flex flex-col gap-1.5" role="group" aria-label="Gris assorti">
  <div class="flex flex-wrap items-baseline gap-x-2.5">
    <h2 class="titre">Gris assorti</h2>
    <span class="text-discret text-sm">gris {gris.temperature}s, pour ombrer sans salir</span>
  </div>
  <div class="grid grid-cols-3 gap-2">
    {#each gris.vignettes as vignette (vignette.role)}
      <Vignette {...vignette} />
    {/each}
  </div>
</div>

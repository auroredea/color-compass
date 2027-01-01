<script lang="ts">
  import Rang from '$lib/components/Rang.svelte';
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
  <Rang titre={groupe.titre} sous={groupe.teinte} vignettes={groupe.vignettes} {choisir} />
{/each}

<Rang titre="Gris assorti" sous="gris {gris.temperature}s" vignettes={gris.vignettes} exacts />

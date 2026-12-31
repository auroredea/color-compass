<script lang="ts">
  import OptionFeutre from '$lib/components/OptionFeutre.svelte';
  import Pastille from '$lib/components/Pastille.svelte';
  import { disponibilites } from '$lib/couleur/fiche';
  import type { Harmonie } from '$lib/couleur/harmonies';
  import { propositions } from '$lib/couleur/palette';
  import type { Couleur } from '$lib/couleur/types';

  interface Props {
    base: Couleur;
    harmonie: Harmonie;
    choisis: ReadonlySet<string>;
    toucher: (id: string) => void;
  }

  let { base, harmonie, choisis, toucher }: Props = $props();

  const groupes = $derived(propositions(base, harmonie));
</script>

{#each groupes as groupe (groupe.titre)}
  <div class="flex flex-col gap-1.5" role="group" aria-label={groupe.titre}>
    <div class="flex flex-wrap items-baseline gap-x-2.5">
      <h3 class="titre">{groupe.titre}</h3>
      <span class="text-discret text-sm">{groupe.note}</span>
    </div>
    <div class="grid grid-cols-3 items-start gap-2">
      {#each groupe.vignettes as { role, couleur } (role)}
        <div class="flex min-w-0 flex-col gap-1">
          {#if couleur}
            <div class="lisere box-border h-[52px] rounded-lg p-1" style:background={couleur.hex}>
              <Pastille {role} />
            </div>
            {#each disponibilites(couleur) as disponibilite (disponibilite.gamme)}
              <OptionFeutre {disponibilite} {choisis} {toucher} contexte={role} />
            {/each}
          {:else}
            <div
              class="box-border h-[52px] rounded-lg border-[1.5px] border-dashed border-[#7A8187] p-[3px]"
            >
              <Pastille {role} />
            </div>
            <span class="text-discret text-sm">Aucun feutre</span>
          {/if}
        </div>
      {/each}
    </div>
  </div>
{/each}

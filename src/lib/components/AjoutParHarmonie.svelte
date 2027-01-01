<script lang="ts">
  import Pastille from '$lib/components/Pastille.svelte';
  import OptionFeutre from '$lib/components/OptionFeutre.svelte';
  import { composer, disponibilites, type Vignette } from '$lib/couleur/fiche';
  import type { Harmonie } from '$lib/couleur/harmonies';
  import type { Couleur } from '$lib/couleur/types';

  interface Props {
    base: Couleur;
    harmonie: Harmonie;
    choisis: ReadonlySet<string>;
    toucher: (id: string) => void;
  }

  let { base, harmonie, choisis, toucher }: Props = $props();

  const groupes = $derived.by(() => {
    const { tonsDeBase, groupes, gris } = composer(base, harmonie);
    const [lumiere, ombre] = tonsDeBase;
    const choisie: Vignette[] = [lumiere, { role: 'Base', couleur: base }, ombre];
    return [
      { titre: 'Couleur choisie', vignettes: choisie },
      ...groupes,
      { titre: 'Gris assorti', vignettes: gris.vignettes },
    ];
  });
</script>

{#each groupes as groupe (groupe.titre)}
  <div class="flex flex-col gap-1.5" role="group" aria-label={groupe.titre}>
    <h3 class="titre text-[19px]">{groupe.titre}</h3>
    <div class="grid grid-cols-3 gap-2">
      {#each groupe.vignettes as { role, couleur } (role)}
        <div class="flex min-w-0 flex-col gap-1" role="group" aria-label={role}>
          <div
            class={[
              'box-border h-24 rounded-lg p-[5px]',
              couleur ? 'lisere' : 'text-discret border-[1.5px] border-dashed border-[#7A8187]',
            ]}
            style:background={couleur?.hex}
            role={couleur ? 'img' : undefined}
            aria-label={couleur?.nom}
          >
            <Pastille {role} />
            {#if !couleur}<span class="block text-xs">Aucun feutre</span>{/if}
          </div>
          {#if couleur}
            {#each disponibilites(couleur) as disponibilite (disponibilite.gamme)}
              <OptionFeutre {disponibilite} {choisis} {toucher} />
            {/each}
          {/if}
        </div>
      {/each}
    </div>
  </div>
{/each}

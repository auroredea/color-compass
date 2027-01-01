<script lang="ts">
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
  <div class="flex flex-col gap-2" role="group" aria-label={groupe.titre}>
    <h3 class="titre">{groupe.titre}</h3>
    {#each groupe.vignettes as { role, couleur } (role)}
      <div class="flex flex-col gap-1" role="group" aria-label={role}>
        <div class="flex items-center gap-2 text-sm">
          <span
            class={[
              'size-6 flex-none rounded',
              couleur ? 'lisere' : 'border-[1.5px] border-dashed border-[#7A8187]',
            ]}
            style:background={couleur?.hex}
          ></span>
          <span class="font-semibold">{role}</span>
          <span class="text-discret min-w-0">{couleur?.nom ?? 'Aucun feutre'}</span>
        </div>
        {#if couleur}
          <div class="grid grid-cols-3 gap-2">
            {#each disponibilites(couleur) as disponibilite (disponibilite.gamme)}
              <OptionFeutre {disponibilite} {choisis} {toucher} />
            {/each}
          </div>
        {/if}
      </div>
    {/each}
  </div>
{/each}

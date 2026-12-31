<script lang="ts">
  import { untrack } from 'svelte';
  import Nuances from '$lib/components/Nuances.svelte';
  import OptionFeutre from '$lib/components/OptionFeutre.svelte';
  import Roue from '$lib/components/Roue.svelte';
  import { disponibilites, nuances } from '$lib/couleur/fiche';
  import type { Couleur } from '$lib/couleur/types';

  interface Props {
    /** Couleur montrée à l'ouverture. */
    depart: Couleur;
    choisis: ReadonlySet<string>;
    toucher: (id: string) => void;
  }

  let { depart, choisis, toucher }: Props = $props();

  // parcourir la roue ici ne change pas la couleur de la page
  let couleur = $state.raw(untrack(() => depart));
  const choisir = (c: Couleur) => (couleur = c);
</script>

<!-- les feutres restent en vue pendant qu'on parcourt la roue -->
<div
  class="sticky -top-3 z-10 -my-3 flex flex-col gap-1.5 bg-white py-3"
  role="group"
  aria-label="Feutres de la couleur"
>
  <h3 class="titre flex items-center gap-2" aria-live="polite">
    <span class="lisere size-6 flex-none rounded" style:background={couleur.hex}></span>
    {couleur.nom}
  </h3>
  <div class="grid grid-cols-3 gap-2">
    {#each disponibilites(couleur) as disponibilite (disponibilite.gamme)}
      <OptionFeutre {disponibilite} {choisis} {toucher} />
    {/each}
  </div>
</div>

<section class="flex-none" aria-label="Roue des couleurs">
  <Roue base={couleur} marques={[couleur]} tons={[]} {choisir} />
</section>

<div class="flex-none">
  <Nuances base={couleur} couleurs={nuances(couleur)} {choisir} />
</div>

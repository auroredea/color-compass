<script lang="ts">
  import Nuances from '$lib/components/Nuances.svelte';
  import Vignette from '$lib/components/Vignette.svelte';
  import { NOMS_GAMMES } from '$lib/couleur/constantes';
  import { disponibilites, nuances, type Vignette as TVignette } from '$lib/couleur/fiche';
  import type { Couleur } from '$lib/couleur/types';

  interface Props {
    base: Couleur;
    tons: TVignette[];
    choisir: (c: Couleur) => void;
  }

  let { base, tons, choisir }: Props = $props();
</script>

<div class="flex flex-[1_0_auto] gap-4">
  <div class="lisere min-h-[132px] flex-[0_0_30%] rounded-lg" style:background={base.hex}></div>
  <div class="min-w-0 flex-1">
    <h2 class="titre mb-1.5">{base.nom}</h2>
    {#each disponibilites(base) as d (d.gamme)}
      <div
        class={[
          'border-filet flex min-h-[34px] items-baseline justify-between gap-2 border-t pb-1',
          d.etat !== 'presente' && 'text-estompe italic',
        ]}
        data-gamme={d.gamme}
      >
        <span class="flex-none not-italic">{NOMS_GAMMES[d.gamme]}</span>
        <span class="min-w-0 text-right">
          {#if d.etat === 'approchant'}<span class="text-sm">approchant</span>{/if}
          <span
            class={['font-titre leading-tight font-semibold', d.feutre ? 'text-2xl' : 'text-base']}
          >
            {d.feutre?.code ?? 'absente'}
          </span>
          {#if d.feutre?.nom}<span class="block text-sm leading-tight">{d.feutre.nom}</span>{/if}
        </span>
      </div>
    {/each}
  </div>
</div>

<div class="grid grid-cols-2 gap-2">
  {#each tons as vignette (vignette.role)}
    <Vignette {...vignette} {choisir} />
  {/each}
</div>

<Nuances {base} couleurs={nuances(base)} {choisir} />

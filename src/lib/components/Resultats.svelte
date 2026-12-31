<script lang="ts">
  import { libelle, refs } from '$lib/couleur/fiche';
  import type { Couleur } from '$lib/couleur/types';

  let { resultats, choisir }: { resultats: Couleur[]; choisir: (c: Couleur) => void } = $props();
</script>

<div class="flex flex-col gap-1.5" role="region" aria-label="Résultats de la recherche">
  {#each resultats as couleur (couleur.id)}
    <button
      type="button"
      class="focus-visible:outline-encre flex min-h-[52px] items-center gap-3 rounded-lg bg-white py-1.5 pr-3 pl-1.5 text-left leading-tight font-semibold focus-visible:outline-2"
      aria-label={libelle(couleur)}
      onclick={() => choisir(couleur)}
    >
      <span class="lisere h-10 flex-[0_0_40px] rounded" style:background={couleur.hex}></span>
      <span>
        {couleur.nom}
        <span class="block text-sm font-normal">{refs(couleur).join(' · ')}</span>
      </span>
    </button>
  {:else}
    <p role="status">Aucun feutre de couleur ne correspond.</p>
  {/each}
</div>

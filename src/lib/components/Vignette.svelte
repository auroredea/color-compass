<script lang="ts">
  import Pastille from '$lib/components/Pastille.svelte';
  import { libelle, type Vignette } from '$lib/couleur/fiche';
  import type { Couleur } from '$lib/couleur/types';

  interface Props extends Vignette {
    /** Absent : vignette en lecture seule. */
    choisir?: (c: Couleur) => void;
  }

  let { role, couleur, choisir }: Props = $props();

  const cadre = 'lisere box-border flex h-[52px] w-full flex-col items-start rounded-lg p-1';
</script>

<div class="min-w-0" data-role={role}>
  {#if !couleur}
    <div
      class="text-discret box-border h-[52px] rounded-lg border-[1.5px] border-dashed border-[#7A8187] p-[3px] text-xs"
    >
      <Pastille {role} />
      <span class="block">Aucun feutre</span>
    </div>
  {:else if choisir}
    <button
      type="button"
      class="{cadre} focus-visible:outline-accent outline-offset-2 focus-visible:outline-2"
      style:background={couleur.hex}
      aria-label={libelle(couleur)}
      onclick={() => choisir(couleur)}
    >
      <Pastille {role} />
    </button>
  {:else}
    <div
      class={cadre}
      style:background={couleur.hex}
      role="img"
      aria-label="{role}, {libelle(couleur)}"
    >
      <Pastille {role} />
    </div>
  {/if}
</div>

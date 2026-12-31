<script lang="ts">
  import { NOMS_GAMMES } from '$lib/couleur/constantes';
  import { libelle, type Vignette } from '$lib/couleur/fiche';
  import type { Couleur } from '$lib/couleur/types';

  interface Props extends Vignette {
    /** Absent : vignette en lecture seule. */
    choisir?: (c: Couleur) => void;
  }

  let { role, couleur, choisir }: Props = $props();
</script>

{#snippet contenu(c: Couleur)}
  <span class="lisere mb-[5px] block h-14 rounded-md" style:background={c.hex}></span>
  <span class="text-discret block">{role}</span>
  {#each c.feutres as f (f.id)}
    <span class="block">
      {NOMS_GAMMES[f.gamme]} <strong class="font-semibold">{f.code}</strong>
    </span>
  {/each}
{/snippet}

<div class="min-w-0 text-sm" data-role={role}>
  {#if !couleur}
    <div class="text-discret">
      <div
        class="mb-[5px] box-border h-14 rounded-md border-[1.5px] border-dashed border-[#7A8187]"
      ></div>
      {role}<br />Aucun feutre
    </div>
  {:else if choisir}
    <button
      type="button"
      class="focus-visible:outline-encre block w-full rounded-md text-left outline-offset-2 focus-visible:outline-2"
      aria-label={libelle(couleur)}
      onclick={() => choisir(couleur)}
    >
      {@render contenu(couleur)}
    </button>
  {:else}
    <div>{@render contenu(couleur)}</div>
  {/if}
</div>

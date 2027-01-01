<script lang="ts">
  import Bouton from '$lib/components/Bouton.svelte';
  import { NOMS_GAMMES } from '$lib/couleur/constantes';
  import { feutre, type Palette } from '$lib/couleur/palette';

  interface Props {
    palette: Palette;
    retour: () => void;
    renommer: (nom: string) => void;
    modifier: () => void;
    supprimer: () => void;
  }

  let { palette, retour, renommer, modifier, supprimer }: Props = $props();
</script>

<button
  type="button"
  class="text-accent focus-visible:outline-accent min-h-11 self-start font-semibold focus-visible:outline-2"
  onclick={retour}
>
  ‹ Mes palettes
</button>

<label class="text-discret flex flex-col gap-1 text-sm">
  Nom de la palette
  <input
    class="border-encre text-encre font-titre focus-visible:outline-encre h-12 w-full rounded-lg border-[1.5px] bg-white px-3 text-[22px] font-semibold focus-visible:outline-2"
    autocomplete="off"
    value={palette.nom}
    onchange={(e) => {
      renommer(e.currentTarget.value);
      // un nom vidé reprend le nom par défaut, même si la palette le portait déjà
      e.currentTarget.value = palette.nom;
    }}
  />
</label>

<ul class="grid grid-cols-2 gap-2 min-[900px]:grid-cols-6" aria-label="Feutres de la palette">
  {#each palette.feutres as id (id)}
    {const f = $derived(feutre(id))}
    <li class="min-w-0 overflow-hidden rounded-xl bg-white pb-2 text-sm leading-tight">
      <div class="lisere mb-1.5 h-[104px]" style:background={f.hex}></div>
      <div class="text-discret px-2.5">{NOMS_GAMMES[f.gamme]}</div>
      <div class="font-titre px-2.5 text-2xl font-semibold">{f.code}</div>
      <div class="text-discret min-h-[18px] px-2.5">{f.nom}</div>
    </li>
  {/each}
</ul>

<Bouton onclick={modifier}>Modifier la palette</Bouton>
<Bouton secondaire onclick={supprimer}>Supprimer la palette</Bouton>

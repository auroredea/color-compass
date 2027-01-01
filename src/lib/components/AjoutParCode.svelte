<script lang="ts">
  import { Input } from '$lib/components/ui/input';
  import { ToggleGroup, ToggleGroupItem } from '$lib/components/ui/toggle-group';
  import { GAMMES, NOMS_GAMMES, RESULTATS_FEUTRES_MAX } from '$lib/couleur/constantes';
  import { chercherFeutres } from '$lib/couleur/recherche';
  import type { Gamme } from '$lib/couleur/types';

  interface Props {
    choisis: ReadonlySet<string>;
    toucher: (id: string) => void;
  }

  let { choisis, toucher }: Props = $props();

  let saisie = $state('');
  let gamme = $state<Gamme | 'toutes'>('toutes');

  const trouves = $derived(chercherFeutres(saisie, gamme === 'toutes' ? null : gamme));
  const compte = $derived.by(() => {
    const n = trouves.length;
    if (!saisie.trim()) return 'Saisir le numéro du feutre, ou une partie de son nom.';
    if (n === 0) return 'Aucun feutre ne correspond.';
    if (n > RESULTATS_FEUTRES_MAX) return `${RESULTATS_FEUTRES_MAX} premiers sur ${n} feutres`;
    return n === 1 ? '1 feutre' : `${n} feutres`;
  });
</script>

<Input
  aria-label="Numéro ou nom du feutre"
  placeholder="Numéro ou nom"
  autocomplete="off"
  class="flex-none"
  bind:value={saisie}
/>

<ToggleGroup
  type="single"
  aria-label="Gamme cherchée"
  class="flex-none"
  bind:value={() => gamme, (g: string) => g && (gamme = g as Gamme | 'toutes')}
>
  <ToggleGroupItem value="toutes" class="text-sm whitespace-nowrap">Toutes</ToggleGroupItem>
  {#each GAMMES as g (g)}
    <ToggleGroupItem value={g} class="text-sm whitespace-nowrap">{NOMS_GAMMES[g]}</ToggleGroupItem>
  {/each}
</ToggleGroup>

<p class="text-discret flex-none text-sm" aria-live="polite">{compte}</p>

<ul class="flex flex-none flex-col gap-1.5" aria-label="Feutres trouvés">
  {#each trouves.slice(0, RESULTATS_FEUTRES_MAX) as { feutre, nom } (feutre.id)}
    {const choisi = $derived(choisis.has(feutre.id))}
    <li>
      <button
        type="button"
        class={[
          'focus-visible:outline-accent flex min-h-14 w-full items-center gap-3 rounded-lg border-[1.5px] py-1.5 pr-2.5 pl-1.5 text-left leading-tight outline-offset-2 focus-visible:outline-2',
          choisi ? 'border-accent bg-accent text-white' : 'border-filet bg-white',
        ]}
        aria-label="{NOMS_GAMMES[feutre.gamme]} {feutre.code}, {nom}"
        aria-pressed={choisi}
        onclick={() => toucher(feutre.id)}
      >
        <span class="lisere h-11 flex-[0_0_44px] rounded-md" style:background={feutre.hex}></span>
        <span class="min-w-0 flex-1">
          <span class="flex items-baseline gap-2">
            <strong class="font-titre text-[22px] font-semibold">{feutre.code}</strong>
            <span class="text-sm">{NOMS_GAMMES[feutre.gamme]}</span>
          </span>
          <span class="block text-sm">{nom}</span>
        </span>
        <span class="flex-[0_0_28px] text-center text-[22px]" aria-hidden="true">
          {choisi ? '✓' : '+'}
        </span>
      </button>
    </li>
  {/each}
</ul>

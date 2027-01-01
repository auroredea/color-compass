<script lang="ts">
  import Bouton from '$lib/components/Bouton.svelte';
  import { FEUTRES_PAR_PALETTE, NOMS_GAMMES } from '$lib/couleur/constantes';
  import { feutre, type Palette } from '$lib/couleur/palette';

  interface Props {
    palettes: Palette[];
    ouvrir: (numero: number) => void;
    versLaRoue: () => void;
  }

  let { palettes, ouvrir, versLaRoue }: Props = $props();

  const cartes = $derived(
    palettes.map(({ numero, nom, feutres: ids }) => {
      const feutres = ids.map(feutre);
      const compte = `${feutres.length} ${feutres.length > 1 ? 'feutres' : 'feutre'}`;
      return {
        numero,
        nom,
        compte,
        libelle: [nom, compte, ...feutres.map((f) => `${NOMS_GAMMES[f.gamme]} ${f.code}`)].join(
          ', ',
        ),
        cases: Array.from({ length: FEUTRES_PAR_PALETTE }, (_, i) => feutres[i] ?? null),
      };
    }),
  );
</script>

<h2 class="titre text-[26px]">Mes palettes</h2>

{#if palettes.length === 0}
  <div class="flex flex-col gap-3 rounded-xl bg-white px-4 py-6">
    <strong class="font-semibold">Aucune palette pour l’instant.</strong>
    <span class="text-discret"> Choisir une couleur sur la roue, puis « Créer une palette ». </span>
    <Bouton onclick={versLaRoue}>Aller à la roue</Bouton>
  </div>
{:else}
  <div class="grid grid-cols-1 gap-3 min-[900px]:grid-cols-2">
    {#each cartes as carte (carte.numero)}
      <button
        type="button"
        class="focus-visible:outline-accent flex w-full min-w-0 flex-col gap-2 rounded-xl bg-white p-3 text-left text-sm outline-offset-2 focus-visible:outline-2"
        aria-label={carte.libelle}
        onclick={() => ouvrir(carte.numero)}
      >
        <span class="flex items-baseline justify-between gap-2">
          <span class="titre min-w-0 break-words">{carte.nom}</span>
          <span class="text-discret flex-none">{carte.compte}</span>
        </span>
        <span class="grid h-16 grid-cols-6 overflow-hidden rounded-lg">
          {#each carte.cases as f, i (i)}
            <span
              class={f ? '' : 'bg-[#F1F2F3] shadow-[inset_0_0_0_1px_#C9CDD0]'}
              style:background={f?.hex}
            ></span>
          {/each}
        </span>
        <span class="grid grid-cols-6 text-center text-[11px]">
          {#each carte.cases as f, i (i)}
            <span class="min-w-0 overflow-hidden whitespace-nowrap">
              {#if f}
                <strong class="block text-sm font-semibold">{f.code}</strong>
                {NOMS_GAMMES[f.gamme]}
              {/if}
            </span>
          {/each}
        </span>
      </button>
    {/each}
  </div>
  <p class="text-discret text-sm">Palettes enregistrées sur cet appareil seulement.</p>
{/if}

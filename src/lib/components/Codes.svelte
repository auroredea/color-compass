<script lang="ts">
  import { NOMS_GAMMES } from '$lib/couleur/constantes';
  import { disponibilites, type Vignette } from '$lib/couleur/fiche';

  interface Props {
    vignettes: Vignette[];
    /** Les gris n'ont pas d'approchant : seuls leurs feutres sont listés. */
    exacts: boolean;
  }

  let { vignettes, exacts }: Props = $props();

  let ouvert = $state(false);
</script>

<details class="group hidden min-[900px]:block" bind:open={ouvert}>
  <summary
    class="text-discret focus-visible:outline-accent flex h-11 cursor-pointer list-none items-center gap-1.5 rounded-md text-sm focus-visible:outline-2 [&::-webkit-details-marker]:hidden"
  >
    <svg class="size-3 group-open:rotate-90" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" />
    </svg>
    Codes des feutres
  </summary>
  {#if ouvert}
    <div class="grid grid-cols-3 gap-1.5 pb-2 text-sm">
      {#each vignettes as { role, couleur } (role)}
        <ul class="min-w-0 px-1" aria-label="Codes, {role}">
          {#each couleur ? disponibilites(couleur) : [] as d (d.gamme)}
            {#if !exacts || d.etat === 'presente'}
              <li class={[d.etat !== 'presente' && 'text-estompe italic']}>
                {NOMS_GAMMES[d.gamme]}
                {#if d.etat === 'approchant'}<span aria-hidden="true">≈</span><span class="sr-only">
                    approchant
                  </span>{/if}
                <strong class="font-semibold">{d.feutre?.code ?? 'absente'}</strong>
              </li>
            {/if}
          {/each}
        </ul>
      {/each}
    </div>
  {/if}
</details>

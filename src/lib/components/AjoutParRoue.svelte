<script lang="ts">
  import { untrack } from 'svelte';
  import Loupe from '$lib/components/Loupe.svelte';
  import Nuances from '$lib/components/Nuances.svelte';
  import OptionFeutre from '$lib/components/OptionFeutre.svelte';
  import Roue from '$lib/components/Roue.svelte';
  import { couleurDuFeutre } from '$lib/couleur/catalogue';
  import { NOMS_GAMMES, RESULTATS_FEUTRES_MAX } from '$lib/couleur/constantes';
  import { disponibilites, nuances } from '$lib/couleur/fiche';
  import { chercherFeutres } from '$lib/couleur/recherche';
  import type { Couleur } from '$lib/couleur/types';

  interface Props {
    /** Couleur montrée à l'ouverture. */
    depart: Couleur;
    choisis: ReadonlySet<string>;
    toucher: (id: string) => void;
    /** La recherche, qu'un emplacement libre ouvre aussi. */
    loupe: boolean;
  }

  let { depart, choisis, toucher, loupe = $bindable() }: Props = $props();

  // parcourir la roue ici ne change pas la couleur de la page
  let couleur = $state.raw(untrack(() => depart));
  const choisir = (c: Couleur) => (couleur = c);

  let saisie = $state('');
  const trouves = $derived(chercherFeutres(saisie));
  const compte = $derived.by(() => {
    const n = trouves.length;
    if (n === 0) return 'Aucun feutre ne correspond.';
    if (n > RESULTATS_FEUTRES_MAX) return `${RESULTATS_FEUTRES_MAX} premiers sur ${n} feutres`;
    return n === 1 ? '1 feutre' : `${n} feutres`;
  });

  /** Un feutre de couleur est montré sur la roue ; un gris n'y est pas et s'ajoute aussitôt. */
  function prendre(id: string) {
    const trouvee = couleurDuFeutre(id);
    if (!trouvee) return toucher(id);
    couleur = trouvee;
    loupe = false;
    saisie = '';
  }
</script>

<!-- les feutres restent en vue pendant qu'on parcourt la roue -->
<div
  class="sticky -top-2.5 z-10 -my-2.5 grid flex-none grid-cols-3 gap-2 bg-white py-2.5"
  role="group"
  aria-label="Feutres de la couleur"
>
  {#each disponibilites(couleur) as disponibilite (disponibilite.gamme)}
    <OptionFeutre {disponibilite} {choisis} {toucher} />
  {/each}
</div>

<div class="flex-none">
  <Loupe
    bind:saisie
    bind:ouverte={loupe}
    libelle="Chercher un feutre par numéro ou nom"
    placeholder="Numéro ou nom"
  >
    <section class="mx-auto w-full max-w-[260px]" aria-label="Roue des couleurs">
      <Roue base={couleur} marques={[couleur]} tons={[]} {choisir} />
    </section>
    {#snippet resultats()}
      <p class="text-discret px-2 py-1 text-[13px]" aria-live="polite">{compte}</p>
      <ul class="flex flex-col" aria-label="Feutres trouvés">
        {#each trouves.slice(0, RESULTATS_FEUTRES_MAX) as { feutre, nom } (feutre.id)}
          {const choisi = $derived(choisis.has(feutre.id))}
          <li>
            <button
              type="button"
              class="focus-visible:outline-accent flex min-h-12 w-full items-center gap-3 rounded-lg py-1 pr-2 pl-1 text-left focus-visible:outline-2"
              aria-label="{NOMS_GAMMES[feutre.gamme]} {feutre.code}, {nom}"
              aria-pressed={feutre.neutre ? choisi : undefined}
              onclick={() => prendre(feutre.id)}
            >
              <span class="lisere size-10 flex-none rounded-md" style:background={feutre.hex}
              ></span>
              <span class="flex min-w-0 flex-1 items-baseline gap-2">
                <strong class="font-titre text-[21px] font-semibold">{feutre.code}</strong>
                <span class="text-sm">{NOMS_GAMMES[feutre.gamme]}</span>
              </span>
              {#if feutre.neutre}
                <span class="text-discret text-[13px]">gris {choisi ? '✓' : '+'}</span>
              {/if}
            </button>
          </li>
        {/each}
      </ul>
    {/snippet}
  </Loupe>
</div>

<div class="flex-none">
  <Nuances base={couleur} couleurs={nuances(couleur)} {choisir} hautes />
</div>

<script lang="ts">
  import { NOMS_GAMMES } from '$lib/couleur/constantes';
  import type { Disponibilite } from '$lib/couleur/fiche';

  interface Props {
    disponibilite: Disponibilite;
    choisis: ReadonlySet<string>;
    toucher: (id: string) => void;
  }

  let { disponibilite, choisis, toucher }: Props = $props();

  const gamme = $derived(NOMS_GAMMES[disponibilite.gamme]);
  const feutre = $derived(disponibilite.feutre);
  const approchant = $derived(disponibilite.etat === 'approchant');
  const choisi = $derived(feutre !== null && choisis.has(feutre.id));
  const libelle = $derived(
    [
      feutre ? `${gamme} ${feutre.code} ${feutre.nom}`.trim() : `${gamme}, absente`,
      approchant ? 'approchant' : '',
    ]
      .filter(Boolean)
      .join(', '),
  );
</script>

<button
  type="button"
  class={[
    'focus-visible:outline-accent flex min-h-12 w-full items-center gap-1.5 rounded-lg border-[1.5px] p-1 text-left text-xs leading-tight outline-offset-2 focus-visible:outline-2',
    choisi ? 'border-accent bg-accent text-white' : 'border-filet bg-white',
    disponibilite.etat !== 'presente' && 'italic',
    !feutre && 'text-estompe cursor-default',
  ]}
  aria-label={libelle}
  aria-pressed={choisi}
  disabled={!feutre}
  onclick={() => feutre && toucher(feutre.id)}
>
  <span
    class={['flex-[0_0_14px] self-stretch rounded', feutre && 'lisere']}
    style:background={feutre?.hex}
  ></span>
  <span class="min-w-0">
    {gamme}{approchant ? ' ≈' : ''}
    <strong class="block text-[15px] font-semibold">{feutre?.code ?? 'absente'}</strong>
  </span>
</button>

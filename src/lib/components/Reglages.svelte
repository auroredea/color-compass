<script lang="ts">
  import Bouton from '$lib/components/Bouton.svelte';

  let { fermer, ouvrirNuancier }: { fermer: () => void; ouvrirNuancier: () => void } = $props();

  function modale(dialogue: HTMLDialogElement) {
    dialogue.showModal();
    dialogue.focus();
    return () => dialogue.close();
  }
</script>

<dialog
  {@attach modale}
  class="reglages text-encre bg-white"
  aria-labelledby="titre-reglages"
  tabindex="-1"
  oncancel={(e) => {
    e.preventDefault();
    fermer();
  }}
>
  <div class="flex flex-col gap-3 px-4 py-4">
    <h2 id="titre-reglages" class="titre text-2xl">Réglages</h2>
    <button
      type="button"
      class="border-filet focus-visible:outline-encre flex min-h-16 items-center justify-between gap-3 rounded-[10px] border-[1.5px] px-3.5 py-2 text-left outline-offset-2 focus-visible:outline-2"
      onclick={ouvrirNuancier}
    >
      <span>
        <strong class="block font-semibold">Tous les feutres</strong>
        <span class="text-discret text-sm">Une roue par gamme, gris compris</span>
      </span>
      <span aria-hidden="true" class="text-2xl">›</span>
    </button>
    <Bouton secondaire onclick={fermer}>Fermer</Bouton>
  </div>
</dialog>

<style>
  .reglages[open] {
    width: 100%;
    max-width: 100%;
    margin: auto 0 0;
    padding: 0;
    border: 0;
    outline: none;
    border-radius: 16px 16px 0 0;
  }

  .reglages::backdrop {
    background: rgba(21, 24, 27, 0.35);
  }

  @media (min-width: 900px) {
    .reglages[open] {
      width: 440px;
      height: 100dvh;
      max-height: none;
      margin: 0 0 0 auto;
      border-radius: 16px 0 0 16px;
    }
  }

  :global(html:has(dialog[open])) {
    overflow: hidden;
  }
</style>

<script lang="ts">
  import Bouton from '$lib/components/Bouton.svelte';
  import { ecrirePalettes, type Palette } from '$lib/couleur/palette';

  interface Props {
    palettes: Palette[];
    /** Renvoie le message à montrer. */
    importer: (texte: string) => string;
    annoncer: (message: string) => void;
  }

  let { palettes, importer, annoncer }: Props = $props();

  let champ = $state<HTMLInputElement>();

  function exporter() {
    const fichier = new Blob([ecrirePalettes(palettes)], { type: 'application/json' });
    const lien = document.createElement('a');
    lien.href = URL.createObjectURL(fichier);
    lien.download = 'color-compass-palettes.json';
    lien.click();
    URL.revokeObjectURL(lien.href);
  }

  async function lire(entree: HTMLInputElement) {
    const fichier = entree.files?.[0];
    if (!fichier) return;
    try {
      annoncer(importer(await fichier.text()));
    } catch {
      annoncer('Impossible de lire ce fichier.');
    }
    // pour pouvoir reprendre le même fichier
    entree.value = '';
  }
</script>

<div class="ml-auto flex gap-2">
  {#if palettes.length > 0}
    <Bouton class="min-h-11 px-3.5" onclick={exporter}>Exporter</Bouton>
  {/if}
  <Bouton class="min-h-11 px-3.5" onclick={() => champ!.click()}>Importer</Bouton>
  <input
    bind:this={champ}
    type="file"
    accept=".json,application/json"
    class="hidden"
    aria-label="Fichier de palettes à importer"
    onchange={(e) => lire(e.currentTarget)}
  />
</div>

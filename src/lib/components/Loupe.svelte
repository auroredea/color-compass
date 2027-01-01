<script lang="ts">
  import type { Snippet } from 'svelte';
  import { Input } from '$lib/components/ui/input';

  interface Props {
    saisie: string;
    ouverte?: boolean;
    libelle: string;
    placeholder?: string;
    /** La roue, dans le coin de laquelle la loupe se place. */
    children: Snippet;
    /** Montré sous le champ, par-dessus la roue. */
    resultats?: Snippet;
  }

  let {
    saisie = $bindable(),
    ouverte = $bindable(false),
    libelle,
    placeholder = 'Code ou nom',
    children,
    resultats,
  }: Props = $props();

  let bouton = $state<HTMLButtonElement>();

  function basculer() {
    ouverte = !ouverte;
    saisie = '';
  }

  /** Échap ferme la recherche, sans fermer la feuille qui la contient. */
  function surTouche(e: KeyboardEvent) {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    basculer();
    bouton?.focus();
  }

  const viser = (champ: HTMLElement) => champ.focus();
</script>

<div class="relative z-[5]">
  {@render children()}
  <button
    bind:this={bouton}
    type="button"
    class="border-filet focus-visible:outline-accent absolute top-0 right-0 z-10 flex size-11 items-center justify-center rounded-full border bg-white focus-visible:outline-2"
    aria-label={libelle}
    aria-expanded={ouverte}
    onclick={basculer}
  >
    <svg
      class="size-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  </button>
  {#if ouverte}
    <div class="absolute inset-x-0 top-0 flex flex-col gap-1">
      <div class="pr-13">
        <Input
          aria-label={libelle}
          {placeholder}
          autocomplete="off"
          onkeydown={surTouche}
          bind:value={saisie}
          {@attach viser}
        />
      </div>
      {#if resultats && saisie.trim()}
        <div
          class="max-h-[250px] overflow-y-auto overscroll-contain rounded-[10px] bg-white p-1 shadow-[0_6px_24px_rgba(21,24,27,.28)]"
        >
          {@render resultats()}
        </div>
      {/if}
    </div>
  {/if}
</div>

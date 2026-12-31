import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { svelteTesting } from '@testing-library/svelte/vite';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/** Aperçu de partage : il exige des adresses complètes, connues seulement au déploiement (SITE_URL). */
function apercuDePartage(site = process.env.SITE_URL): Plugin {
  return {
    name: 'apercu-de-partage',
    transformIndexHtml() {
      if (!site) return [];
      const proprietes = {
        'og:type': 'website',
        'og:locale': 'fr_FR',
        'og:title': 'Color Compass',
        'og:description': 'Trouve les feutres qui vont ensemble : Ohuhu, Decotime et Crafty Co.',
        'og:url': site,
        'og:image': new URL('apercu.png', site).href,
        'og:image:width': '1200',
        'og:image:height': '630',
        'og:image:alt': 'Color Compass, une roue des couleurs avec une aiguille de boussole',
      };
      return [
        ...Object.entries(proprietes).map(([property, content]) => ({
          tag: 'meta',
          attrs: { property, content },
          injectTo: 'head' as const,
        })),
        {
          tag: 'meta',
          attrs: { name: 'twitter:card', content: 'summary_large_image' },
          injectTo: 'head' as const,
        },
      ];
    },
  };
}

export default defineConfig({
  // chemins relatifs : le site est servi sous /<nom-du-repo>/
  base: './',
  plugins: [tailwindcss(), svelte(), svelteTesting(), apercuDePartage()],
  resolve: {
    alias: { $lib: fileURLToPath(new URL('./src/lib', import.meta.url)) },
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
});

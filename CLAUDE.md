# Color Compass

Roue d'harmonie des couleurs pour trois gammes de feutres (Ohuhu, Decotime, Crafty Co). Application statique, en français, pensée d'abord pour le téléphone, hébergée sur GitHub Pages.

Avant de toucher au comportement ou à l'écran, lire `specs/README.md`. Les règles métier de `specs/02-regles-metier.md` font foi. Si une demande les change, mettre la spec à jour dans le même changement.

## Socle technique

- **Svelte 5** (runes) + **TypeScript** strict, compilé par **Vite**. Pas de SvelteKit : une seule page, sans routeur ni serveur.
- **Tailwind CSS 4** via `@tailwindcss/vite`.
- **shadcn-svelte** : n'ajouter que les composants utilisés, dans `src/lib/components/ui/`.
- **Vitest** pour les tests, **ESLint** + **Prettier** pour le style, **svelte-check** pour les types.
- **mise** installe Node et lance toutes les tâches (`mise.toml`). **npm** ne sert qu'aux dépendances (`package-lock.json` versionné).

À savoir avant de toucher aux dépendances :

- **TypeScript reste en 6.0** : `typescript-eslint` 8 exige une version inférieure à 6.1. Passer à la 7 quand il l'acceptera, sans `--force` ni `--legacy-peer-deps`.
- **Les composants shadcn-svelte sont allégés à la main** : `cn` se limite à `clsx`, sans `tailwind-merge` ni `tailwind-variants`. Un composant ajouté par la CLI peut les réclamer ; l'adapter plutôt que les réinstaller.
- `@internationalized/date` n'est là que parce que `bits-ui` l'exige.

L'application doit rester la plus légère possible. Avant d'ajouter une dépendance d'exécution, vérifier que Svelte, le CSS ou le navigateur ne suffisent pas. Budget : 90 Ko de JavaScript compressé (gzip), catalogues compris.

## Commandes

| Commande | Rôle |
|---|---|
| `mise install` | installe la version de Node du projet |
| `mise run install` | dépendances (`npm ci`) |
| `mise run dev` | serveur local |
| `mise run lint` | ESLint et Prettier |
| `mise run check` | types (svelte-check) |
| `mise run test` | tests, une seule passe |
| `mise run build` | site statique dans `dist/` |
| `mise run preview` | sert `dist/` en local |
| `mise run ci` | lint, check, test et build, en parallèle |

Avant chaque commit, `mise run ci` doit passer. Les tâches sont définies uniquement dans `mise.toml` : pas de `scripts` dans `package.json`.

## Conventions

- `src/lib/couleur/` contient la logique métier en TypeScript pur, sans import Svelte ni accès au DOM. Chaque règle métier y a son test.
- Les composants affichent et transmettent les actions ; ils ne calculent pas d'harmonie.
- Les catalogues de `src/lib/data/` sont des données relevées : ne pas les corriger à la main sans le signaler.
- Textes d'interface et vocabulaire métier en français, tels que définis dans le glossaire des specs.
- `base: './'` dans Vite, et aucun chemin absolu : le site est servi sous `/<nom-du-repo>/`.
- Aucun appel réseau à l'exécution, polices comprises.

## Commits

Format [Conventional Commits](https://www.conventionalcommits.org/fr/) : `type(portée): description`, avec `feat`, `fix`, `docs`, `refactor`, `test`, `build`, `ci` ou `chore`. Description en français, à l'infinitif, sans majuscule ni point final. Un commit par changement cohérent.

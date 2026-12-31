# Color Compass

Roue d'harmonie des couleurs pour les feutres Ohuhu, Decotime et Crafty Co : on choisit une couleur parmi ses feutres et on voit lesquels vont avec. Application statique, pensée d'abord pour le téléphone. Détails dans [specs/](specs/README.md).

## Stack

Svelte 5, TypeScript, Vite, Tailwind CSS 4 et shadcn-svelte ; tests avec Vitest. Pas de serveur ni d'appel réseau à l'exécution. Contraintes de versions et conventions : [CLAUDE.md](CLAUDE.md).

| Dossier               | Contenu                                                     |
| --------------------- | ----------------------------------------------------------- |
| `src/lib/data/`       | catalogues des trois gammes                                 |
| `src/lib/couleur/`    | règles métier (fusion des gammes, harmonies) et leurs tests |
| `src/lib/components/` | composants de l'écran                                       |
| `specs/`              | spécifications et maquette de référence                     |
| `legacy/`             | anciennes pages, non déployées                              |

Les teintes viennent des nuanciers, et d'une photo des capuchons pour Crafty Co : elles restent approximatives.

## Commandes

[mise](https://mise.jdx.dev) installe Node et lance les tâches (`mise.toml`).

| Commande           | Rôle                                     |
| ------------------ | ---------------------------------------- |
| `mise install`     | installe la version de Node du projet    |
| `mise run install` | dépendances (`npm ci`)                   |
| `mise run dev`     | serveur local                            |
| `mise run lint`    | ESLint et Prettier                       |
| `mise run check`   | types (svelte-check)                     |
| `mise run test`    | tests, une seule passe                   |
| `mise run build`   | site statique dans `dist/`               |
| `mise run preview` | sert `dist/` en local                    |
| `mise run ci`      | lint, check, test et build, en parallèle |

Au premier usage, mise peut demander d'approuver la configuration : `mise trust`.

## GitHub Pages, à faire une fois

1. Créer le dépôt GitHub et y pousser la branche `main`.
2. Dans Settings › Pages, choisir la source « GitHub Actions ».

Le workflow `.github/workflows/pages.yml` vérifie chaque pull request et publie le site à chaque mise à jour de `main`, ou à la demande.

# Technique

Le socle et les conventions sont dans `CLAUDE.md`.

## Structure

```
mise.toml                     version de Node et tâches
.github/workflows/pages.yml
index.html                    point d'entrée Vite
src/
  main.ts, app.css, App.svelte
  lib/
    data/                     ohuhu.json, decotime.json, crafty.json
    couleur/                  logique pure et ses tests
    components/               Roue, FicheCouleur, Associees, Nuances, Recherche…
    components/ui/            composants shadcn-svelte
legacy/                       anciennes pages index.html et wheel.html, non déployées
```

Les trois catalogues passent de la racine à `src/lib/data/` sans changer de contenu. Les anciennes pages sont déplacées telles quelles.

## Choix

- **État** : base, harmonie et recherche, en runes dans `App.svelte`. Tout le reste en est dérivé.
- **Calculs** : la fusion se fait une fois au chargement ; elle doit rester sous 200 ms sur un téléphone courant.
- **Roue** : géométrie calculée dans un module pur. Un SVG unique est possible, tant que chaque case reste un bouton accessible au clavier.
- **Composants shadcn-svelte** : `input` et `toggle-group` suffisent a priori.
- **Polices** : Barlow (400, 500, 600) et Barlow Condensed (600), embarquées via `@fontsource`, sous-ensemble latin.
- **Couleurs** : fond gris neutre `#E8EAEB`, panneaux blancs, encre `#15181B`. L'interface n'a aucune couleur d'accent, pour ne pas fausser la lecture des feutres.

## Tests

- Toutes les valeurs de contrôle de `02-regles-metier.md`.
- Pour toutes les couleurs et les trois harmonies : aucune exception ni valeur `NaN`.
- Analogues : toujours dans le secteur voisin, jamais plus de 0,05 d'écart de clarté.
- Neutres : absents de la roue et de la recherche.
- Composants : choisir une case, changer d'harmonie, rechercher un feutre, vignette « Aucun feutre », gris non cliquables.

## Déploiement

`pages.yml` :

- Node et les tâches viennent de `mise.toml`, via `jdx/mise-action` (pas de `setup-node`) : les mêmes commandes en local et en CI ;
- sur une pull request : `mise run install` puis `mise run ci` ;
- sur `main`, ou à la demande : les mêmes étapes, puis publication de `dist/` avec les actions officielles GitHub Pages ;
- permissions minimales, `pages: write` et `id-token: write` limitées au job de déploiement ; un seul déploiement à la fois.

À faire une fois, à la main : créer le dépôt GitHub, puis Settings › Pages › Source : « GitHub Actions ».

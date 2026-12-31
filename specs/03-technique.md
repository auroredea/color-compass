# Technique

Le socle, les contraintes de versions et les conventions sont dans `CLAUDE.md`. Les versions exactes sont dans `package.json` et `mise.toml`.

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
    stockage.ts               palettes dans localStorage
    components/               Roue, FicheCouleur, Associees, Feuille, MesPalettes, PaletteOuverte…
    components/ui/            composants shadcn-svelte
public/                       icône (SVG et iOS) et image de partage
legacy/                       anciennes pages index.html et wheel.html, non déployées
```

Les réglages chiffrés des règles métier sont réunis dans `src/lib/couleur/constantes.ts`.

`public/icone.svg` est la source de l'icône. `apple-touch-icon.png` (180 × 180) et `apercu.png` (1200 × 630) en sont des rendus : les refaire si l'icône ou le nom change.

## Choix

- **État** : base, harmonie, recherche, onglet et palettes, en runes dans `App.svelte`. Tout le reste en est dérivé. Pas de routeur : le bouton retour du navigateur ne change pas d'onglet.
- **Palettes** : règles dans `couleur/palette.ts`. Clé `color-compass:palettes`, valeur `{ "version": 1, "palettes": [...] }` ; changer la forme demande de changer la version et de relire l'ancienne. Rien n'est écrit tant que les palettes ne changent pas.
- **Feuille** : élément `<dialog>` natif (`showModal`), qui fournit le piège à focus et la touche Échap. jsdom ne l'implémente pas : les tests le simulent.
- **Calculs** : la fusion se fait une fois au chargement ; elle doit rester sous 200 ms sur un téléphone courant.
- **Roue** : géométrie calculée dans un module pur. Chaque case est un bouton HTML découpé par `clip-path` ; un SVG par-dessus porte contours, points, aiguilles et focus.
- **Composants shadcn-svelte** : `input` et `toggle-group`, allégés.
- **Polices** : Barlow (400, 500, 600) et Barlow Condensed (600), embarquées via `@fontsource`, sous-ensemble latin.
- **Couleurs** : fond gris neutre `#E8EAEB`, panneaux blancs, encre `#15181B`. L'interface n'a aucune couleur d'accent, pour ne pas fausser la lecture des feutres.

## Tests

- Toutes les valeurs de contrôle de `02-regles-metier.md`.
- Pour toutes les couleurs et les trois harmonies : aucune exception ni valeur `NaN`.
- Analogues : toujours dans le secteur voisin, jamais plus de 0,05 d'écart de clarté.
- Neutres : absents de la roue et de la recherche.
- Palettes : limite de six, numérotation, relecture du stockage, gris approchants ; création, renommage, suppression annulée, ajout par la roue et par code ou nom, refus d'enregistrement.
- « Tous les feutres » : chaque feutre placé une fois, toucher le plus proche, recherche, accès par son onglet, « Voir ses accords », zoom.
- Composants : choisir une case, changer d'harmonie, rechercher un feutre, vignette « Aucun feutre », gris non cliquables, parcours de la roue aux flèches, annonces aux lecteurs d'écran, remontée vers la roue.

## Déploiement

`pages.yml` :

- Node et les tâches viennent de `mise.toml`, via `jdx/mise-action` (pas de `setup-node`) : les mêmes commandes en local et en CI ;
- sur une pull request : `mise run install` puis `mise run ci` ;
- sur `main`, ou à la demande : les mêmes étapes, puis publication de `dist/` avec les actions officielles GitHub Pages ;
- permissions minimales, `pages: write` et `id-token: write` limitées au job de déploiement ; un seul déploiement à la fois.

L'aperçu de partage (Open Graph) exige des adresses complètes : le workflow les fournit au build par la variable `SITE_URL`. Sans elle, en local, ces balises sont omises.

Avec un nom de domaine personnalisé, adapter `SITE_URL` dans le workflow.

À faire une fois, à la main : créer le dépôt GitHub, puis Settings › Pages › Source : « GitHub Actions ».

## Pistes, non engagées

- Tests de bout en bout sur mobile dans un vrai navigateur, avec contrôle d'accessibilité.
- Retirer du paquet les données de relevé d'Ohuhu que l'application n'utilise pas (`ranges`, `maxDeltaE`).
- Essais à faire : vrai téléphone, Safari, lecteur d'écran.

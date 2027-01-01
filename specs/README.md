# Spécifications de Color Compass

| Fichier | Contenu |
|---|---|
| [01-ecran.md](01-ecran.md) | Ce que voit et fait l'utilisateur |
| [02-regles-metier.md](02-regles-metier.md) | Calculs, fusion des gammes, harmonies |
| [03-technique.md](03-technique.md) | Architecture, tests, déploiement |
| [maquette/](maquette/) | Source de la maquette validée ([Claude Design](https://claude.ai/artifact/21cZYmqfwUPmwVFkVvkJeh)) : `ecran.html` (gabarit et styles) et `logique.js` (calculs) |

La disposition de la page et la feuille de palette ont ensuite été revues dans une [seconde maquette](https://claude.ai/artifact/E9BAcrZiH1YVAvtcjniXQu), puis épurées dans une [troisième](https://claude.ai/artifact/GG6u2Q3RryX66MvKuBpmxj).

En cas de contradiction, les specs l'emportent sur la maquette. `maquette/` est une référence de lecture : elle utilise un moteur de gabarit propre à l'outil de maquettage et n'est ni compilée ni importée.

## But

Choisir une couleur parmi ses feutres et voir aussitôt lesquels vont avec : complémentaire, fractionné, analogue ou triade, chacune avec sa lumière et son ombre, et un gris assorti. Garder les feutres retenus dans des palettes.

## Glossaire

- **Feutre** : une entrée d'un catalogue (gamme, code, teinte, nom éventuel).
- **Gamme** : Ohuhu, Decotime ou Crafty Co.
- **Couleur** : un groupe de feutres quasi identiques, au plus un par gamme.
- **Neutre** : gris, noir ou blanc sans vraie teinte.
- **Case** : une zone de la roue (secteur × anneau) qui regroupe plusieurs couleurs.
- **Secteur** : une des 12 teintes. **Anneau** : un des 5 niveaux de clarté.
- **Base** : la couleur choisie.
- **Palette** : jusqu'à six feutres nommés ensemble, gardés sur l'appareil.
- **Rôle** : Lumière, Base ou Ombre. Il situe les vignettes des couleurs associées ; la palette ne le connaît pas.
- **Lumière / Ombre** : même teinte que la couleur, plus claire / plus foncée.
- **Approchant** (à l'écran « ≈ ») : dans une gamme où la couleur n'existe pas, le feutre le plus proche.

## Hors périmètre

Choix d'une gamme pour les accords (y compris par palette), neutres comme base, affichage des degrés, thème sombre, favoris, synchronisation des palettes, partage par URL, mode hors ligne.

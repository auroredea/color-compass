# Règles métier

La référence de calcul est `maquette/logique.js`. Les constantes ci-dessous sont des réglages : les regrouper et les nommer dans le code.

## Couleur d'un feutre

- Hex → OKLab : clarté `L`, composantes `A` et `B`, saturation `C`, teinte.
- **Angle** : position sur la roue **des peintres** (rouge 0°, orange 60°, jaune 120°, vert 180°, bleu 240°, violet 300°), par interpolation linéaire entre les ancres du tableau ci-dessous. Donc rouge face au vert, bleu face à l'orange. Les degrés ne sont jamais affichés.

  | Teinte OKLCH | 25 | 40 | 58 | 78 | 102 | 125 | 148 | 195 | 250 | 280 | 305 | 350 |
  |---|---|---|---|---|---|---|---|---|---|---|---|---|
  | Angle peintre | 0 | 30 | 60 | 90 | 120 | 150 | 180 | 210 | 240 | 270 | 300 | 330 |

- **Secteur** : angle arrondi au multiple de 30° le plus proche.
- **Anneau**, du centre au bord : `L` > 0,86 ; > 0,75 ; > 0,64 ; > 0,52 ; le reste.
- L'**écart** entre deux couleurs est la distance euclidienne dans OKLab.

## Données écartées

Tout feutre `#FFFFFF` est ignoré (Decotime CG2 et CG3, erreurs de relevé).

## Neutres

Un feutre est neutre si l'une de ces conditions est vraie :

- son code commence par WG, CG, GG, YGY ou BGY ;
- son code commence par BG, sauf chez Ohuhu où BG signifie bleu-vert ;
- son code est `120` ou `BK` exactement (BK1, BK3… de Crafty Co sont des couleurs) ;
- `C` < 0,028, ou `C` < 0,012 si `L` > 0,85 (les pastels très pâles restent des couleurs).

Les neutres ne sont ni sur la roue, ni dans la recherche de la page, ni choisis comme base. WG (chauds) et CG (froids) servent au gris assorti. Tout neutre peut entrer dans une palette, par la recherche d'un feutre.

## Fusion des gammes

Réunit les feutres quasi identiques en une couleur :

- écart inférieur à 0,035 entre **tous** les feutres du groupe ;
- au plus un feutre par gamme ;
- les paires les plus proches sont réunies d'abord.

La teinte de la couleur est celle de son premier feutre, dans l'ordre Ohuhu, Decotime, Crafty Co. Les codes identiques d'une marque à l'autre ne prouvent rien et ne servent pas à la fusion. Les gris chauds et froids sont fusionnés séparément.

## Nom

- Titre : le nom de couleur CSS le plus proche, écrit en mots séparés (`SteelBlue` → « Steel Blue », `LightGoldenrodYellow` → « Light Goldenrod Yellow »). Plusieurs couleurs peuvent le partager. Les noms dont la saturation est ≤ 0,012 (Gray, Silver, White…) sont exclus.
- Le nom du feutre vient du catalogue. Ne jamais attribuer à un feutre celui d'une autre marque, ni celui d'un code voisin (R012 n'est pas R12).

## Approchant

Dans une gamme où la couleur est absente : le feutre non neutre de plus petit écart, s'il est inférieur à 0,1. Sinon « absente ».

Pour un gris assorti, l'approchant est cherché parmi les seuls gris de la même température, avec le même seuil.

## Harmonies

| Harmonie | Décalages |
|---|---|
| Complémentaire | 180° |
| Analogue | −30° et +30° |
| Triade | +120° et +240° |
| Fractionné | +150° et +210° (les deux voisines de la complémentaire) |

**Complémentaire, triade et fractionné** : la couleur qui minimise (Δangle / 12)² + (ΔL / 0,12)² + 1,5 × (ΔC / 0,07)² par rapport à l'angle visé et à la clarté et la saturation de la base.

**Analogue** : une analogue est la vraie voisine sur la roue, **jamais une plus claire ou plus foncée**.

1. Elle est toujours dans le secteur immédiatement voisin.
2. Parmi les candidates, minimiser (ΔL / 0,025)² + (Δangle / 15)² + (ΔC / 0,08)².
3. Prendre d'abord la meilleure du même anneau, si |ΔL| ≤ 0,04.
4. Sinon la meilleure de tout le secteur, si |ΔL| ≤ 0,05.
5. Sinon : « Aucun feutre », pour elle comme pour sa lumière et son ombre.

## Lumière et ombre

Même teinte (|Δangle| < 20°), clarté décalée d'au moins 0,05. Viser `L` ± 0,14 et 0,85 × `C`, avec la formule de la complémentaire. Sans candidate : « Aucun feutre ».

## Gris assorti

Chaud si l'angle de la base est < 150° ou > 315°, froid sinon. Trois gris de cette famille, au plus près de `L` 0,82 (lumière), 0,65 (base) et 0,48 (ombre).

## Palettes

- **Six feutres au plus**, toutes gammes mélangées. Une palette incomplète s'enregistre ; il faut au moins un feutre.
- On choisit des **feutres**, pas des couleurs. Un même feutre n'y entre qu'une fois.
- **À la création comme à la modification**, un feutre s'ajoute de deux façons (la création en a une troisième, par l'**harmonie** de la page : ses couleurs, leurs lumières et ombres et les gris assortis) :
  - par la **roue** : toute couleur, avec dans chaque gamme le feutre exact ou l'approchant ;
  - par son **code ou son nom** : tout feutre des catalogues, gris et neutres compris (hors données écartées). Début du code, ou partie du nom du catalogue ou du nom HTML, avec ou sans espaces, sans tenir compte de la casse.
- La palette ne garde que les feutres : ni base, ni harmonie.
- L'ordre des feutres est celui des ajouts, et se change : un feutre déplacé prend la place d'un autre, les autres se décalent. Les emplacements libres restent toujours à la fin.
- Nom proposé à la création, et repris si le nom est vidé : « Palette *n* », où *n* suit le plus grand numéro existant.
- L'export reprend toutes les palettes au format d'enregistrement (`{ "version": 1, "palettes": [...] }`). L'import **ajoute** en tête celles du fichier, renumérotées, sans effacer ni remplacer. Une palette de même nom et mêmes feutres est ignorée, comme une palette sans aucun feutre connu.
- Les palettes restent sur l'appareil. À la lecture, une donnée illisible ou un feutre disparu des catalogues est ignoré.

## Valeurs de contrôle

Obtenues avec les catalogues actuels ; à reprendre dans les tests.

| Mesure | Valeur |
|---|---|
| Feutres de couleur | 928 |
| Couleurs après fusion | 599 |
| Présentes dans 1 / 2 / 3 gammes | 317 / 235 / 47 |
| Cases remplies | 59 sur 60 |
| Gammes « absente », toutes couleurs confondues | 21 |
| Analogues sans feutre | 20 sur 1 198 |

Pour Ohuhu B111 :

- titre « Steel Blue » ; Decotime 64 « Indian Blue » ; Crafty Co *≈ 63 « Cerulean Blue »* ; 18 nuances ;
- lumière Decotime 144 / Crafty Co 76 ; ombre Ohuhu B015 ;
- complémentaire Ohuhu YR015 / Decotime 103 / Crafty Co BK42 ;
- analogues Decotime 60 / Crafty Co 55, et Ohuhu BV28 / Decotime 274 ;
- gris froids : Ohuhu CG24 / Crafty Co CG2, Decotime CG4, Decotime CG9.

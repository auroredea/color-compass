# Écran

Les codes et noms de feutre n'apparaissent que là où l'on choisit un feutre : palettes, résultats d'une recherche et onglet Feutres. L'onglet Roue ne montre que des couleurs.

Une seule page, à trois onglets : **Roue**, **Feutres** et **Palettes (n)**, dans une barre qui reste en bas de l'écran. L'onglet actif est une pastille sur fond gris chaud, au texte blanc. Le titre « Color Compass » et les boutons sont du même gris chaud (`#6F655E`), qui prime sur la maquette. Les valeurs de style exactes (couleurs, tailles, espacements) sont dans `maquette/ecran.html`.

## Disposition

- **Moins de 900 px**, dans cet ordre : en-tête, roue, nuances, choix de l'harmonie, couleurs.
- **À partir de 900 px** : roue et nuances à gauche (560 px au plus) ; à droite, sur le reste de la largeur, choix de l'harmonie et couleurs.

Aucun défilement horizontal de la page à partir de 320 px de large.

## État initial

Onglet Roue. Base : Ohuhu B111. Harmonie : Complémentaire. Recherche fermée. Une couleur est donc toujours choisie.

## En-tête

Icône (roue aux 12 teintes et aiguille de boussole) et titre « Color Compass », puis à droite l'action principale de l'onglet, dans une bande blanche sur toute la largeur de l'écran, soulignée d'une fine bordure :

- **Roue** : bouton « Créer une palette ».
- **Feutres** : aucune.
- **Palettes** : deux boutons principaux, de même style que « Créer une palette » : « Exporter » (absent sans palette) et « Importer ».

Les boutons de l'en-tête sont plus petits que les autres (36 px de haut, texte réduit), avec une zone à toucher de 44 px. À 393 px de large (iPhone 15), « Exporter » et « Importer » tiennent à côté du titre.

Le titre ne bouge pas quand on change d'onglet. Sur un écran étroit, l'action passe à la ligne sous le titre.

## Nuances

Juste sous la roue, dont elles précisent la sélection : toutes les couleurs de la case de la base, base comprise et marquée, de la plus claire à la plus foncée. Pas de titre visible ; le groupe se nomme « 18 nuances dans cette zone de la roue » pour les lecteurs d'écran. Masquées s'il n'y en a qu'une.

- Moins de 900 px : une ligne qui défile horizontalement. Le bord s'estompe du côté où il reste des nuances, et seulement de ce côté. Pas de flèche. Quand la base change, elle est ramenée au centre de la bande.
- À partir de 900 px : plusieurs lignes, sans défilement ni estompage.

## Recherche

Une **loupe** ronde dans le coin haut droit de la roue. La toucher ouvre le champ « Code ou nom » par-dessus le haut de la roue et y place le curseur ; la retoucher, ou Échap, le referme et vide la saisie.

- La recherche porte sur le début du code, ou sur une partie du nom du feutre ou du nom HTML, sans tenir compte de la casse. Les espaces autour sont ignorés, et le nom HTML se trouve avec ou sans espaces (« steel blue » ou « steelblue »).
- Sous le champ, par-dessus la roue, au plus 8 résultats : pastille, nom HTML, puis chaque gamme avec son code.
- Sans résultat : « Aucun feutre de couleur ne correspond. » Les neutres n'apparaissent jamais.
- Toucher un résultat en fait la base et referme la recherche.

## Roue

- Sur téléphone, 290 px de large au plus, pour que les couleurs en complémentaire tiennent dessous.
- 12 secteurs, 5 anneaux. Centre clair, bord foncé. Jaune en haut, sens horaire : jaune, vert, bleu, violet, rouge, orange.
- Chaque case montre une seule couleur : la base ou une couleur associée si elle s'y trouve, sinon la plus saturée de la case. La toucher en fait la base.
- Une case sans feutre reste gris très clair et n'est pas cliquable.
- La case de la base a un contour épais, celles des couleurs associées un contour fin (trait foncé bordé de blanc, pour rester visible partout).
- Un point blanc marque les cases des lumières et des ombres.
- Au centre : une pastille de la base et des aiguilles vers chaque couleur affichée, celle de la base terminée par une pointe.
- Graduations fines sur le pourtour, sans chiffres.

## Choix de l'harmonie

Quatre options exclusives : Complémentaire, Fractionné, Analogue, Triade, chacune large selon son libellé (texte réduit sous 400 px). Fond gris ; l'option choisie est un carré blanc aux bords arrondis avec une ombre légère, les autres restent grises. Changer d'harmonie garde la base.

## Couleurs

Un seul panneau blanc, fait de **rangs** : un titre, une précision, puis trois vignettes Lumière, Base, Ombre.

1. La couleur choisie : son **nom HTML**, « choisie ».
2. Un rang par couleur de l'harmonie, avec sa teinte cible en toutes lettres (« orange »). Titres : « Accent » (complémentaire) ; « Accent 1 » et « Accent 2 » (fractionné comme analogue) ; « Accent » et « Support » (triade).
3. « Gris assorti », « gris chauds » ou « gris froids », en **lecture seule**.

- Le rôle s'écrit dans une **pastille** posée sur la vignette : police condensée, petite, fond gris très clair.
- Aucun code ni nom de feutre visible d'emblée ; le libellé lu par les lecteurs d'écran les garde.
- À partir de **900 px**, sous chaque rang, un accordéon « Codes des feutres », fermé au départ : sous chaque vignette, chaque gamme avec son code, « ≈ » pour un approchant, « absente » sinon. Pour le gris assorti, seuls les feutres exacts. Absent sur téléphone.
- Toucher une vignette de couleur en fait la base. Pour les couleurs de l'harmonie, si le haut de la roue est sorti de l'écran, la page y remonte en douceur.
- Vignette sans feutre : cadre en pointillés et « Aucun feutre ».

## Feuille de palette

« Créer une palette » et le toucher d'une carte de l'onglet Palettes ouvrent une feuille modale : en bas sur téléphone, à droite (440 px, toute la hauteur) à partir de 900 px. La page reste visible derrière un voile léger. Elle n'a pas de croix.

Sur téléphone, la feuille de création laisse 56 px en haut et prend toute la hauteur sur un écran de moins de 700 px de haut ; la feuille de modification s'arrête à son contenu, dans les mêmes limites.

- **En haut, toujours visibles** : le nom de la palette, grand champ souligné qui sert de titre (pas de « Nouvelle palette » écrit), et six emplacements hauts, sans compte écrit. Un emplacement rempli montre la couleur, le code, la gamme et, à la souris, une croix dans un rond.
- À la création, le champ contient déjà « Palette *N* » ; le toucher sélectionne le texte.
- Un emplacement vide n'est qu'un rectangle en pointillés : ni « + », ni action.
- **Glisser** un feutre sur un autre change l'ordre, à la création comme à la modification : il prend sa place et les autres se décalent. Le décalage se voit pendant le geste : les feutres s'écartent et laissent libre la place d'arrivée. Dès deux feutres, « Déplacer le feutre pour réorganiser » s'écrit au-dessus des emplacements, petit et en italique. Il ne va pas sur un emplacement vide : relâché là, ou ailleurs, il revient. Au clavier, flèches gauche et droite.
- **Au doigt**, retirer prend deux temps, sans croix sur les emplacements : le premier toucher montre une **corbeille** sur le feutre, le second, sur la même case, le retire. Toucher ailleurs, ou Échap, abandonne. À la souris, la croix reste : un clic **sur elle** retire aussitôt, un clic ailleurs sur la case ne fait rien.
- À la **création**, sous les emplacements, deux façons d'ajouter, comme le choix de l'harmonie : **Harmonie** à gauche, choisie à l'ouverture, et **Roue** à droite. La **modification** montre la roue, sans onglets ni accords. Passer d'un onglet à l'autre garde la couleur parcourue et la saisie.
- Aucun nom de couleur ni de feutre dans la feuille : le code et la gamme suffisent. Les libellés lus par les lecteurs d'écran gardent les noms.
- Palette pleine : un septième feutre est refusé, avec « Palette pleine : retirer un feutre pour en ajouter un autre. »
- **En bas** : « Fermer » (secondaire) et « Sauvegarder » à la création ou « Modifier » à la modification (principal), de même largeur. Le bouton principal est désactivé sans feutre. « Fermer » et la touche Échap abandonnent les changements ; dans le champ de recherche, Échap ferme seulement la recherche.
- À l'ouverture, le focus va à la feuille et non au champ du nom, pour ne pas faire surgir le clavier.

### Roue

- En haut de la zone qui défile, et qui y restent : les **options de feutre** de la couleur montrée, une par gamme : le feutre exact ; l'approchant, en italique avec « ≈ » ; ou « absente », désactivée. On choisit un feutre, pas une couleur. L'option choisie est sur fond gris chaud.
- Dessous : la roue (260 px au plus), puis les nuances de la case en rectangles hauts, pour atteindre toutes les couleurs.
- La roue s'ouvre sur la couleur de la page ; la parcourir ne change pas la page.
- La même **loupe** que sur la page, champ « Numéro ou nom » : un résultat par **feutre**, gris et neutres compris (pastille, code, gamme), au plus 20, avec leur nombre, les codes exacts en tête.
  - Un feutre de couleur est **montré sur la roue**, sans être ajouté ; la recherche se referme.
  - Un gris ou un neutre n'est pas sur la roue : le toucher l'ajoute ou le retire (« gris + », « gris ✓ »), et la recherche reste ouverte.

### Harmonie (création seulement)

- La couleur de la page et l'harmonie choisie sur la page : « Couleur choisie », les couleurs de l'harmonie, puis « Gris assorti ».
- Pour chaque groupe, trois colonnes Lumière, Base, Ombre : un grand rectangle de la couleur avec la pastille du rôle, puis dessous les mêmes options de feutre que sur la roue. Sans couleur : « Aucun feutre ».
- Toucher un feutre l'ajoute, le retoucher le retire. Rien n'est ajouté d'office.

## Onglet Palettes

- **Liste**, la plus récente en premier : nom, nombre de feutres, bande de six cases (les libres en gris clair), code et gamme de chaque feutre. Deux colonnes à partir de 900 px. Sous la liste : « Palettes enregistrées sur cet appareil seulement. »
- **Vide** : « Aucune palette pour l'instant. » et la marche à suivre.
- Sauvegarder une **nouvelle** palette mène à la liste.
- « Exporter » et « Importer » sont dans l'en-tête. « Exporter » télécharge toutes les palettes dans `color-compass-palettes.json`. « Importer » lit un fichier de ce format, puis dit ce qui s'est passé : « 2 palettes importées. », « Ces palettes sont déjà là. » ou « Aucune palette lisible dans ce fichier. »
- Toucher une carte ouvre la feuille de palette pour la modifier. À côté du nom, « Supprimer » supprime la palette sans ouvrir la feuille.
- La suppression est immédiate ; « Palette supprimée » et « Annuler » restent affichés jusqu'à l'action suivante.
- Si l'appareil refuse d'enregistrer : « Impossible d'enregistrer sur cet appareil. » La palette reste utilisable jusqu'à la fermeture de la page.

## Onglet Feutres

Titre « Tous les feutres ».

- Choix de la gamme affichée (Ohuhu, Decotime, Crafty Co), comme le choix de l'harmonie.
- Roue : un point par feutre de couleur, placé par son angle sur la roue des peintres et sa clarté (centre clair, bord foncé), écarté de ses voisins pour ne pas les recouvrir. Toucher la roue choisit le point le plus proche ; les flèches passent d'un feutre à l'autre.
- La roue s'affiche entière à l'ouverture et à chaque changement de gamme. Sur écran tactile, le pincement à deux doigts l'agrandit jusqu'à 4 fois, sans bouton ; agrandie, elle défile au doigt dans son cadre, et le pincement inverse revient à la vue entière.
- Recherche (loupe dans le coin de la roue, comme sur l'onglet Roue) : début du code ou partie du nom du feutre ; les autres s'estompent.
- « Gris et neutres » : leurs pastilles, du clair au foncé.
- Feutre choisi : grande pastille, gamme, code, nom (à défaut, nom HTML), hex, mention « teinte relevée sur photo » pour Crafty Co. Pour une couleur, « Voir ses accords » en fait la base et revient à l'onglet Roue.

## Accessibilité

- Tout ce qui se touche est un vrai bouton (sauf les points de « Tous les feutres » : la roue entière est une zone parcourue aux flèches), utilisable au clavier, avec un focus visible (y compris sur les cases de la roue, dont la découpe masque le contour natif).
- Le libellé d'une couleur donne son nom HTML, puis ses gammes, codes et noms.
- La roue compte pour un seul arrêt de tabulation. Gauche et droite changent de teinte, haut va vers le foncé, bas vers le clair, en sautant les cases vides ; Entrée ou Espace choisit.
- Le changement de base et le nombre de résultats de recherche sont annoncés aux lecteurs d'écran.
- Cibles d'au moins 44 px, sauf les nuances (40 px de large, 44 px de haut), les cases de la roue (20 px au moins à 390 px de large) et les points de « Tous les feutres » (le toucher prend le plus proche, et le zoom les agrandit).
- Textes au contraste 4,5:1 au moins.
- Pas de défilement animé si l'utilisateur a demandé moins d'animations.

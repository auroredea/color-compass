# Écran

Une seule page, à trois onglets : **Roue**, **Feutres** et **Palettes (n)**, dans une barre qui reste en bas de l'écran. L'onglet actif est une pastille sur fond gris chaud, au texte blanc. Le titre « Color Compass » et les boutons sont du même gris chaud (`#6F655E`), qui prime sur la maquette. Les valeurs de style exactes (couleurs, tailles, espacements) sont dans `maquette/ecran.html`.

## Disposition

- **Moins de 900 px**, dans cet ordre : en-tête, roue, nuances, recherche, fiche de la couleur, choix de l'harmonie, couleurs associées, note.
- **À partir de 900 px** : roue, nuances et recherche à gauche (560 px au plus) ; à droite, sur le reste de la largeur, fiche de la couleur, choix de l'harmonie, couleurs associées et note.

Aucun défilement horizontal de la page à partir de 320 px de large.

## État initial

Onglet Roue. Base : Ohuhu B111. Harmonie : Complémentaire. Recherche vide. Une couleur est donc toujours choisie.

## En-tête

Icône (roue aux 12 teintes et aiguille de boussole) et titre « Color Compass », puis à droite l'action principale de l'onglet, dans une bande blanche sur toute la largeur de l'écran, soulignée d'une fine bordure :

- **Roue** : bouton « Créer une palette ».
- **Feutres** : champ « Code ou nom » de la recherche parmi les feutres.
- **Palettes** : deux boutons principaux, de même style que « Créer une palette » : « Exporter » (absent sans palette) et « Importer ».

Les boutons de l'en-tête sont plus petits que les autres (36 px de haut, texte réduit), avec une zone à toucher de 44 px. À 393 px de large (iPhone 15), « Exporter » et « Importer » tiennent à côté du titre.

Le titre ne bouge pas quand on change d'onglet. Sur un écran étroit, l'action passe à la ligne sous le titre.

## Nuances

Juste sous la roue, dont elles précisent la sélection : toutes les couleurs de la case de la base, base comprise et marquée, de la plus claire à la plus foncée. Titre « 18 nuances dans cette zone de la roue ». Masquées s'il n'y en a qu'une.

- Moins de 900 px : une ligne qui défile horizontalement. Le bord s'estompe du côté où il reste des nuances, et seulement de ce côté. Pas de flèche. Quand la base change, elle est ramenée au centre de la bande.
- À partir de 900 px : plusieurs lignes, sans défilement ni estompage.

## Recherche

Champ « Code ou nom », sous les nuances.

- La recherche porte sur le début du code, ou sur une partie du nom du feutre ou du nom HTML, sans tenir compte de la casse. Les espaces autour sont ignorés, et le nom HTML se trouve avec ou sans espaces (« steel blue » ou « steelblue »).
- Sous le champ, au plus 8 résultats : pastille, nom HTML, puis chaque gamme avec son code et son nom.
- Sans résultat : « Aucun feutre de couleur ne correspond. » Les neutres n'apparaissent jamais.
- Toucher un résultat en fait la base et vide la recherche.

## Roue

- 12 secteurs, 5 anneaux. Centre clair, bord foncé. Jaune en haut, sens horaire : jaune, vert, bleu, violet, rouge, orange.
- Chaque case montre une seule couleur : la base ou une couleur associée si elle s'y trouve, sinon la plus saturée de la case. La toucher en fait la base.
- Une case sans feutre reste gris très clair et n'est pas cliquable.
- La case de la base a un contour épais, celles des couleurs associées un contour fin (trait foncé bordé de blanc, pour rester visible partout).
- Un point blanc marque les cases des lumières et des ombres.
- Au centre : une pastille de la base et des aiguilles vers chaque couleur affichée, celle de la base terminée par une pointe.
- Graduations fines sur le pourtour, sans chiffres.

## Choix de l'harmonie

Quatre options exclusives : Complémentaire, Fractionné, Analogue, Triade, chacune large selon son libellé (texte réduit sous 400 px). Fond gris ; l'option choisie est un carré blanc aux bords arrondis avec une ombre légère, les autres restent grises. Changer d'harmonie garde la base.

Sous les options, la description de l'harmonie choisie :

- Complémentaire : « Rajoute une touche harmonieuse en ajoutant peu de l’accent. »
- Fractionné : « Rajoute une touche harmonieuse, avec autant de présence des deux accents. »
- Analogue : « Rajoute plus de douceur : bien varier la lumière et l’ombre de chacun pour donner de la profondeur. »
- Triade : « Rajoute autant de couleur de l’accent et peu du support, pour une touche harmonieuse et vive. »

## Fiche de la couleur

1. Grande pastille et **nom HTML** en titre.
2. Une ligne par gamme, toujours dans l'ordre Ohuhu, Decotime, Crafty Co :
   - la couleur existe : code, puis nom du feutre dessous s'il existe ;
   - sinon : « ≈ », code et nom du feutre le plus proche, **en italique** ;
   - sinon, si même le plus proche est trop éloigné : *absente*, en italique.
3. Lumière et Ombre de la base.
## Couleurs associées

- Un groupe par couleur de l'harmonie, avec sa teinte cible en toutes lettres (« orange »), et trois vignettes : Lumière, Base, Ombre.
- Partout où une couleur a un rôle (Lumière, Base, Ombre), il s'écrit dans une **pastille** posée sur le cadre de couleur : police condensée, petite, fond gris très clair.
- Titres : « Accent » (complémentaire) ; « Accent 1 » et « Accent 2 » (fractionné comme analogue) ; « Accent » et « Support » (triade).
- Un dernier groupe « Gris assorti » (« gris chauds, pour ombrer sans salir » ou « gris froids… »), trois vignettes **en lecture seule**.
- Chaque vignette liste les gammes où la couleur existe, avec le code. Pas de nom ni d'approchant ici.
- Toucher une vignette de couleur en fait la base. Si le haut de la roue est sorti de l'écran, la page y remonte en douceur.
- Vignette sans feutre : cadre en pointillés et « Aucun feutre ».

## Feuille de palette

« Créer une palette » et le toucher d'une carte de l'onglet Palettes ouvrent une feuille modale : en bas sur téléphone, à droite (440 px) à partir de 900 px. La page reste visible derrière un voile léger ; sur un écran de moins de 700 px de haut, la feuille prend toute la hauteur. Elle n'a pas de croix.

- **En haut, toujours visibles** : titre (« Nouvelle palette » ou « Modifier la palette »), champ « Nom de la palette », compte (« 3 sur 6 feutres ») et six emplacements. Un emplacement rempli montre la couleur, le code, la gamme et une croix dans un rond ; le toucher retire le feutre.
- À la création, le champ contient déjà « Palette *N* » ; le toucher sélectionne le texte.
- Toucher un emplacement vide ouvre l'onglet « Code ou nom ».
- Sous les emplacements, toujours visibles : deux façons d'ajouter, **Roue** (à l'ouverture d'une modification) et **Code ou nom**, comme le choix de l'harmonie. À la création seulement, une troisième façon : **Harmonie**, choisie à l'ouverture. La modification ne propose pas d'accords. Passer d'un onglet à l'autre garde la couleur parcourue et la saisie.
- Palette pleine : un septième feutre est refusé, avec « Palette pleine : retirer un feutre pour en ajouter un autre. »
- **En bas** : « Fermer » (secondaire) et « Sauvegarder » (principal), de même largeur. « Sauvegarder » est désactivé sans feutre. « Fermer » et la touche Échap abandonnent les changements.
- À l'ouverture, le focus va à la feuille et non au champ du nom, pour ne pas faire surgir le clavier.

### Onglet Roue

- En haut de la zone qui défile, et qui y reste : la couleur montrée (pastille et nom HTML) et ses **options de feutre**, une par gamme : le feutre exact ; l'approchant, en italique avec « ≈ » ; ou « absente », désactivée. On choisit un feutre, pas une couleur. L'option choisie est sur fond gris chaud.
- Dessous : la roue, puis les nuances de la case, pour atteindre toutes les couleurs.
- La roue s'ouvre sur la couleur de la page ; la parcourir ne change pas la page.

### Onglet Code ou nom

- Champ « Numéro ou nom », puis le choix de la gamme cherchée : Toutes, Ohuhu, Decotime, Crafty Co.
- Un résultat par **feutre**, gris et neutres compris : pastille, code, gamme, nom (à défaut, nom HTML, ou « Gris ou neutre »). Le toucher l'ajoute, le retoucher le retire ; un feutre choisi est sur fond gris chaud, avec « ✓ ».
- Au plus 20 résultats, avec leur nombre ; les codes exacts en tête.

### Onglet Harmonie (création seulement)

- La couleur de la page et l'harmonie choisie sur la page : « Couleur choisie », les couleurs de l'harmonie, puis « Gris assorti ».
- Pour chacun, Lumière, Base et Ombre : pastille, rôle, nom HTML, puis les mêmes options de feutre que sur l'onglet Roue. Sans couleur : « Aucun feutre ».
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
- Recherche (dans l'en-tête) : début du code ou partie du nom du feutre ; les autres s'estompent.
- « Gris et neutres » : leurs pastilles, du clair au foncé.
- Feutre choisi : grande pastille, gamme, code, nom (à défaut, nom HTML), hex, mention « teinte relevée sur photo » pour Crafty Co. Pour une couleur, « Voir ses accords » en fait la base et revient à l'onglet Roue.

## Note de bas de page

« Correspondances entre gammes estimées d'après des nuanciers, plus d'infos dans Feutres. »

## Accessibilité

- Tout ce qui se touche est un vrai bouton (sauf les points de « Tous les feutres » : la roue entière est une zone parcourue aux flèches), utilisable au clavier, avec un focus visible (y compris sur les cases de la roue, dont la découpe masque le contour natif).
- Le libellé d'une couleur donne son nom HTML, puis ses gammes, codes et noms.
- La roue compte pour un seul arrêt de tabulation. Gauche et droite changent de teinte, haut va vers le foncé, bas vers le clair, en sautant les cases vides ; Entrée ou Espace choisit.
- Le changement de base et le nombre de résultats de recherche sont annoncés aux lecteurs d'écran.
- Cibles d'au moins 44 px, sauf les cases de la roue (24 px au moins à 390 px de large) et les points de « Tous les feutres » (le toucher prend le plus proche, et le zoom les agrandit).
- Textes au contraste 4,5:1 au moins.
- Pas de défilement animé si l'utilisateur a demandé moins d'animations.

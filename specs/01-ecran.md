# Écran

Une seule page. Les valeurs de style exactes (couleurs, tailles, espacements) sont dans `maquette/ecran.html`.

## Disposition

- **Moins de 900 px**, dans cet ordre : en-tête, roue, choix de l'harmonie, fiche de la couleur, couleurs associées, note.
- **À partir de 900 px** : roue à gauche (560 px au plus), fiche à droite sur le reste de la largeur. Dessous, sur toute la largeur de l'écran : choix de l'harmonie, puis couleurs associées, puis note.

Aucun défilement horizontal de la page à partir de 320 px de large.

## État initial

Base : Ohuhu B111. Harmonie : Opposée. Recherche vide.

## En-tête

Icône (roue aux 12 teintes et aiguille de boussole), titre « Color Compass » et champ de recherche (« Code ou nom »).

- La recherche porte sur le début du code, ou sur une partie du nom du feutre ou du nom HTML, sans tenir compte de la casse. Les espaces autour sont ignorés, et le nom HTML se trouve avec ou sans espaces (« steel blue » ou « steelblue »).
- Sous l'en-tête, au plus 8 résultats : pastille, nom HTML, puis chaque gamme avec son code et son nom.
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

Trois options exclusives : Opposée, Analogues, Triade. Fond gris ; l'option choisie est un carré blanc aux bords arrondis avec une ombre légère, les autres restent grises. Changer d'harmonie garde la base.

## Fiche de la couleur

1. Grande pastille et **nom HTML** en titre.
2. Une ligne par gamme, toujours dans l'ordre Ohuhu, Decotime, Crafty Co :
   - la couleur existe : code, puis nom du feutre dessous s'il existe ;
   - sinon : *approchant*, code et nom du feutre le plus proche, **en italique** ;
   - sinon, si même le plus proche est trop éloigné : *absente*, en italique.
3. Lumière et Ombre de la base.
4. **Nuances** : toutes les couleurs de la case de la base, base comprise et marquée, de la plus claire à la plus foncée. Titre « 18 nuances dans cette zone de la roue ». Masqué s'il n'y en a qu'une.
   - Moins de 900 px : une ligne qui défile horizontalement. Le bord s'estompe du côté où il reste des nuances, et seulement de ce côté. Pas de flèche. Quand la base change, elle est ramenée au centre de la bande.
   - À partir de 900 px : plusieurs lignes, sans défilement ni estompage.

## Couleurs associées

- Un groupe par couleur de l'harmonie, avec sa teinte cible en toutes lettres (« orange »), et trois vignettes : Lumière, Base, Ombre.
- Titres : « Opposée » ; « Analogue, un cran avant » et « Analogue, un cran après » ; « Triade, deuxième couleur » et « Triade, troisième couleur ».
- Un dernier groupe « Gris assorti » (« gris chauds, pour ombrer sans salir » ou « gris froids… »), trois vignettes **en lecture seule**.
- Chaque vignette liste les gammes où la couleur existe, avec le code. Pas de nom ni d'approchant ici.
- Toucher une vignette de couleur en fait la base. Si le haut de la roue est sorti de l'écran, la page y remonte en douceur.
- Vignette sans feutre : cadre en pointillés et « Aucun feutre ».

## Note de bas de page

« Correspondances entre gammes estimées d'après les nuanciers, et d'après une photo pour Crafty Co. »

## Accessibilité

- Tout ce qui se touche est un vrai bouton, utilisable au clavier, avec un focus visible (y compris sur les cases de la roue, dont la découpe masque le contour natif).
- Le libellé d'une couleur donne son nom HTML, puis ses gammes, codes et noms.
- La roue compte pour un seul arrêt de tabulation. Gauche et droite changent de teinte, haut va vers le foncé, bas vers le clair, en sautant les cases vides ; Entrée ou Espace choisit.
- Le changement de base et le nombre de résultats de recherche sont annoncés aux lecteurs d'écran.
- Cibles d'au moins 44 px, sauf les cases de la roue (24 px au moins à 390 px de large).
- Textes au contraste 4,5:1 au moins.
- Pas de défilement animé si l'utilisateur a demandé moins d'animations.

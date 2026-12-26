# Le village des défunts (titre provisoire)

Jeu en pixel art façon Game Boy Advance, vu de dessus : exploration de donjons générés au hasard, action RPG et collection de personnages.

Une personne en burn-out quitte la grande ville pour le village de son enfance. Chaque nuit, elle part en rêve chercher les 4 valeurs du bonheur, aidée par les défunts qu'elle rencontre.

## Où en est le jeu

Première version jouable :

- le village, fait à la main, où vivent les défunts recrutés ;
- la maison du héros, avec le lit qui sert à choisir le donjon ;
- un donjon généré au hasard, la Grèce antique : une grande plage ouverte entre mer et falaises, avec des villages, des bateaux, des ateliers, des animaux et des habitants cachés chez eux tant que les monstres rôdent, puis l'arène du Minotaure au nord ;
- 8 ennemis tirés de la mythologie grecque (Spartoi, Satyre, Harpie, Jarre de Pandore, Gorgone, Centaure, Cyclope, Cerbère), chacun avec son attaque animée ;
- la faux spectrale du héros, qui apparaît à chaque attaque ;
- des temps de recharge (attaque 2 s, esquive 4 s, Réveil 10 s), réglables en haut de `donnees.js` ;
- 8 défunts sur les 85 prévus, 8 au maximum dans l'équipe ;
- un affichage plein écran, sur téléphone comme sur ordinateur, avec des boutons transparents illustrés et colorés ; vie, équipe et carte posées sur le jeu ; menu à onglets (Équipe, Héros, Collection, Options) ;
- un style visuel original inspiré des jeux de rôle Game Boy Advance : volumes ombrés, contours teintés, lumières de torches, ombres de nuages, et un portrait pour chaque personnage qui parle ;
- des déplacements fluides : marche et course en 8 images, au rythme de la vitesse réelle de chaque personnage, et une animation de plongeon à l'esquive ;
- les améliorations du héros, des défunts et de l'équipement.

Pas encore construits : les 3 autres mondes (moderne, extraterrestre, post-apocalyptique enneigé), les autres défunts et la musique.

## Lancer le jeu

Il n'y a rien à installer : télécharge le dossier et ouvre `index.html` dans un navigateur. La partie est sauvegardée dans ce navigateur.

| Action | Téléphone | Clavier |
| --- | --- | --- |
| Se déplacer | croix à l'écran | flèches |
| Frapper, parler, ramasser | bouton faux, bulle ou main (il change selon la situation) | Espace, Entrée ou J |
| Esquiver | bouton chaussure, bleu | Maj ou K |
| Réveil (touche le sol, relève et soigne les défunts) | bouton nécromancien, vert | E ou L |
| Menu | Menu | Échap |

## Les fichiers

| Fichier | Contenu |
| --- | --- |
| `donnees.js` | les défunts, les objets, le plan du village : ce qui se change le plus facilement |
| `pinceau.js` | le moteur de dessin : il transforme des volumes simples en pixel art ombré |
| `personnages.js` | le héros, les défunts et leurs portraits |
| `ennemis.js` | les ennemis, le Minotaure, la faux et la hache |
| `decors.js` | le village, les maisons, l'intérieur, les stèles et les coffres |
| `plage.js` | la plage grecque : carte aléatoire, sol, mer, objets, maisons, animaux, villageois |
| `sprites.js` | les petits dessins : âmes, coeurs, vignettes des rêves, boutons |
| `jeu.js` | les règles, les combats, les donjons, la sauvegarde |
| `index.html` et `style.css` | la page et son apparence |

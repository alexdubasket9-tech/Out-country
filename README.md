# Le village des défunts (titre provisoire)

Jeu en pixel art façon Game Boy Advance, vu de dessus : exploration de donjons générés au hasard, action RPG et collection de personnages.

Une personne en burn-out quitte la grande ville pour le village de son enfance. Chaque nuit, elle part en rêve chercher les 4 valeurs du bonheur, aidée par les défunts qu'elle rencontre.

## Où en est le jeu

Première version jouable :

- le village, fait à la main, où vivent les défunts recrutés ;
- le choix de l'apparence du héros, avant l'histoire : style homme ou femme, 4 coiffures pour chacun et 4 tenues (ville, futuriste, antique et médiéval, nécromancien). L'apparence ne change rien aux combats. Une partie commencée avant ce choix le propose une fois, sans rien perdre. On peut en changer quand on veut devant le miroir de la chambre. Réglages : `COIFFURES`, `TENUES` et `APPARENCE`, dans `donnees.js` ;
- la maison du héros, avec le lit qui sert à choisir le donjon ;
- un donjon généré au hasard, la Grèce antique : un grand territoire de 30 lieux espacés (acropoles en haut de grands escaliers, agora à portiques, port de pierre blanche, théâtre, stade, forge d'Héphaïstos, antre du Cyclope, jardin de Méduse, oliveraies...), séparés par des falaises percées de passages, avec la mer d'un côté ;
- une quête tirée au hasard au lancement de chaque rêve, pour ouvrir la porte du Minotaure, caché dans les falaises (jamais les deux ensemble) :
  - les flammes : 5 flammes sacrées à trouver, puis à défendre contre 3 vagues de gardiens ;
  - les escortes : 3 villageois à raccompagner d'un village à l'autre. Ils ont des points de vie, se roulent en boule pendant les 2 embuscades du trajet, et donnent chacun un fragment de clef. S'ils tombent à zéro, ils rentrent chez eux et on peut recommencer ;
- 2 fontaines par rêve, une assez près du départ et une loin : elles soignent l'équipe et sont le seul endroit pour rentrer au village ;
- un vrai risque : les défunts (doublons compris) et l'équipement trouvés pendant un rêve ne sont gardés qu'en rentrant par une fontaine ou en battant le Minotaure. Tomber, ou fermer le jeu en plein rêve, les fait perdre ; les lueurs restent, sauf en mode extrême. Les ennemis ne lâchent pas de vie ;
- 3 modes de difficulté pour le monde grec, choisis juste après le monde (tout se règle dans `MODES` et `FAILLE`, dans `donnees.js`) :
  - normal : ennemis au niveau du héros, 25 au maximum. Pensé pour les niveaux 1 à 25 ;
  - difficile : ennemis de niveau 26, à tenter à partir du niveau 25. Ils sont plus nombreux et plus forts, Minotaure renforcé, plus de lueurs et de meilleures chances de rareté pour l'équipement et les invocations ;
  - extrême : ennemis de niveau 58, à tenter à partir du niveau 50 avec de l'équipement légendaire. Encore plus dur et plus généreux, avec des failles (3 au maximum par rêve) qui s'ouvrent au hasard près du héros et déversent une horde de 14 ennemis. La battre rapporte 50 lueurs, fuir assez loin referme la faille. Tomber y fait perdre aussi toutes les lueurs du rêve ;
- des villageois cachés chez eux qui indiquent une flamme une fois sauvés, et une mini-carte qui se dévoile en explorant ;
- des lieux composés : chaque lieu a son plan (tombes en rangées, vergers, tentes autour du feu...), les chemins restent dégagés, et un objet posé avant chaque passage annonce le lieu suivant ;
- 3 coffres (équipement et lueurs) et 3 tombes (défunts et lueurs) par rêve, cachés loin les uns des autres, du plus proche au plus lointain ;
- 8 ennemis tirés de la mythologie grecque (Spartoi, Satyre, Harpie, Jarre de Pandore, Empuse, Centaure, Cyclope, Cerbère), chacun avec son attaque animée ;
- un boss secret, Méduse, dans chaque rêve en difficile et en extrême, jamais en normal. Sa quête est cachée : rien ne l'annonce, elle s'ouvre en examinant une première statue de pierre. Il faut alors en retrouver 2 autres, et la dernière ouvre un trou vers sa tanière. Rayon rouge qui change en pierre pendant 6 secondes, serpents venus des quatre coins, saut qui fait tomber des rochers et coup de queue. La battre donne un objet et une invocation épique ou légendaire. Réglages dans `MEDUSE` et `MODES` (`meduse`), dans `donnees.js` ;
- 17 tenues à trouver dans les rêves, clins d'oeil à Zelda, NieR, Drakengard, Fire Emblem, Diablo et Skyrim (`tenues-heros.js`). Petite chance dans chaque coffre, sur chaque ennemi et sur les boss, jamais de doublon. Comme le reste du butin, une tenue trouvée est perdue si on tombe avant de rentrer. Elles se portent au miroir de la chambre et ne changent rien aux combats. Réglages : `TENUES` et `BUTIN_TENUE`, dans `donnees.js` ;
- 17 armes pour le héros (7 communes, 5 rares, 3 épiques, 2 légendaires), chacune avec son dessin, visible dans sa main, au garage, sur le bouton d'attaque et pendant le coup (`armes-heros.js`). Plus l'arme est rare, plus elle est travaillée : commune simple, rare avec étincelles, épique très sombre aux flammes noires, légendaire avec un effet au sol à chaque attaque (le cadran de Cronos, le cercle magique d'Hécate). À +10, n'importe quelle arme gagne en plus un éclat à sa couleur. Tout cela est visuel : dégâts et portée ne changent pas ;
- des temps de recharge (attaque 2 s, esquive 4 s, Réveil 10 s au départ), réglables, comme les fontaines, les secondes chances (0 pour l'instant), la quête, les vagues, les embuscades, la vie des villageois, les coffres, les tombes et le prix des niveaux, en haut de `donnees.js` ;
- 4 caractéristiques pour le héros, de 0 à 50 points chacune, réglables dans `donnees.js` (`PAR_POINT` et `PALIERS_INVOCATEUR`) :
  - Puissance : +6 % de dégâts et 1 % d'attente en moins entre deux coups, par point ;
  - Vitalité : +10 points de vie par point ;
  - Esprit : 1 % d'attente en moins pour le Réveil et +4 % de soins aux invocations, par point. Le Réveil rend 1 point de vie au héros, +1 par point d'Esprit ;
  - Invocateur : 1 invocation en rêve au départ, 2 à 5 points, puis 3, 4, 5, 6, 7 et 8 à 13, 20, 28, 35, 43 et 50 points ;
- une arme et une armure, en 4 raretés. Chaque objet trouvé tire ses bonus et ses effets au hasard (tout se règle dans `donnees.js` : `RARETES_OBJET`, `OBJETS`, `BONUS`, `EFFETS`) :
  - en mode normal, commun (25 % des coffres) : 1 bonus ; rare (40 %) : 1 bonus et 1 effet ; épique (25 %) : 1 bonus et 2 effets ; légendaire (10 %) : 2 bonus et 3 effets. Le Minotaure ne lâche jamais de commun (55, 33 et 12 %) ;
  - explorer paie plus que tuer en boucle : un ennemi de base lâche rarement un objet (2,5 %, commun à 90 %, rare à 10 %) ou une invocation (2 %, toujours commune). L'épique et le légendaire ne viennent que des coffres, des tombes et des boss. Réglages dans `BUTIN_ENNEMI` et `MODES` ;
  - effets d'arme, tous lancés avec le coup de faux : grande faux, faux lancée, ronde de faux (1 à 3), pluie de faux (3 à 8) ;
  - effets d'armure : onde de choc, esquives en réserve (2 à 4), ossements (2 à 10), sang partagé, cercueil piégé (1 à 3) ;
  - au garage : équiper, améliorer, vendre contre des lueurs (une pièce, ou tous les communs en trop d'un coup) ;
  - amélioration jusqu'à +10. Réussite garantie jusqu'à +4, puis 90, 80, 70, 60, 50 et 40 %. Chaque niveau coûte plus cher : 30, 60, 100, 160, 260, 420, 700, puis 1 400, 2 500 et 4 500 lueurs pour +8, +9 et +10. Un raté coûte les lueurs, sans abîmer la pièce ; en visant +9 ou +10, il la fait redescendre d'un niveau. Réglages : `REUSSITE`, `CHUTE` et `PRIX_AMELIORATION` ;
- 13 invocations sur les 85 prévues, en 3 classes, 8 au maximum dans l'équipe. Chacune a son attaque, ses bonus et ses malus, réglables dans `donnees.js` (`DEFUNTS` et `POUVOIRS`) :

  | Classe | Commun | Rare | Épique | Légendaire |
  | --- | --- | --- | --- | --- |
  | Force | Guerrier, Barbare | Boxeur | Mercenaire | Marc Aurèle |
  | Vagabond | Assassin, Archer | Arbalétrier | Poseur de pièges | |
  | Magicien | Sorcier, Mage blanc | Mage noir | Nécromancien | |

- à la toute première tombe, le joueur choisit une classe et reçoit au hasard un de ses 2 communs ;
- en mode normal, une tombe donne un commun (40 %), un rare (36 %), un épique (18 %) ou un légendaire (6 %). Le Minotaure ne donne jamais de commun ;
- un affichage plein écran, sur téléphone comme sur ordinateur, avec des boutons transparents illustrés et colorés ; vie, équipe et carte posées sur le jeu ; menu à onglets (Équipe, Héros, Collection, Options) ;
- un habillage de l'écran propre à chaque lieu : céramique noire, frises dorées et ossements dans le rêve grec, appareil de poche rétro au village ;
- des bulles d'émotion (joie, tristesse, colère, peur, surprise...) au-dessus de ceux qui parlent, et du héros selon ce qui lui arrive ;
- un style visuel original inspiré des jeux de rôle Game Boy Advance : volumes ombrés, contours teintés, lumières de torches, ombres de nuages, et un portrait pour chaque personnage qui parle ;
- des déplacements fluides : marche et course en 8 images, au rythme de la vitesse réelle de chaque personnage, et une animation de plongeon à l'esquive ;
- pas d'expérience gagnée en combat : au village, on verse ses lueurs dans la barre du héros (salle de sport) pour monter de niveau, et chaque niveau donne 2 points de compétence, jusqu'au niveau 100. La force des ennemis dépend du niveau du héros et du mode, plus du nombre de victoires ; l'équipement s'améliore aussi avec des lueurs ;
- deux façons de renforcer un défunt : dépenser des lueurs, ou trouver son doublon en rêve (+1 niveau, sans limite).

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
| `donnees.js` | les défunts, l'équipement et ses raretés, le plan du village : ce qui se change le plus facilement |
| `pinceau.js` | le moteur de dessin : il transforme des volumes simples en pixel art ombré |
| `personnages.js` | le héros, les défunts et leurs portraits |
| `tenues-heros.js` | les tenues à trouver en rêve : leurs dessins, de face, de profil, de dos et en portrait |
| `armes-heros.js` | les armes du héros : dessins, effets par rareté et éclat du +10 |
| `ennemis.js` | les ennemis, le Minotaure et sa hache |
| `armes.js` | les armes des invocations : gestes d'attaque, projectiles, pièges, boue et zombies |
| `decors.js` | le village, les maisons, l'intérieur, les stèles et les coffres |
| `monde-grec.js` | le monde grec : lieux, carte aléatoire, sol, mer, vie des animaux et des villageois |
| `objets-grecs.js` | les dessins du monde grec et leurs variantes : maisons, ruines, rochers, arbres, bateaux |
| `hud.js` | l'habillage de l'écran : cadres, boutons, médaillon du héros. Un habillage par lieu, dans `HABITS` : ajouter une entrée pour un nouveau monde |
| `emotions.js` | les bulles d'émotion au-dessus des personnages ; `emo` dans `donnees.js` choisit celle de chaque réplique |
| `sprites.js` | les petits dessins : âmes, vignettes des rêves, boutons |
| `meduse.js` | Méduse, sa tanière, les statues, le trou, le rayon et les rochers |
| `jeu.js` | les règles, les combats, les donjons, la sauvegarde |
| `index.html` et `style.css` | la page et son apparence |

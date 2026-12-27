// ============================================================
// DONNÉES DU JEU : tout ce qui se change facilement est ici.
// ============================================================

// Temps de recharge des trois actions du héros, en secondes, et force d'un coup de faux.
const LATENCE = { attaque: 2, reveil: 10, esquive: 4 };
const FORCE_FAUX = 3; // chaque point de dégâts compte pour 3 : on frappe rarement, mais fort
const VAGUES = 3; // vagues de gardiens à repousser pour allumer une flamme sacrée
// La quête qui ouvre la porte du Minotaure : 'hasard' (tirée au lancement de chaque rêve, une chance sur deux), 'flammes' ou 'escortes'.
const QUETE = 'hasard';
const ESCORTES = 3; // villageois à raccompagner, chacun donne un fragment de clef
const EMBUSCADES = 2; // vagues d'ennemis pendant chaque trajet
const VIE_VILLAGEOIS = 75; // points de vie au premier rêve ; en boule, il ne prend que la moitié des dégâts
const FONTAINES = 2; // fontaines par rêve : elles soignent l'équipe et sont le seul endroit pour rentrer au village
const SECONDES_CHANCES = 0; // nombre de fois où le héros se relève à la dernière fontaine. À 0, la première chute met fin au rêve et fait perdre son butin
const COFFRES = 3; // coffres par rêve : de l'équipement et quelques lueurs
const TOMBES = 3; // tombes par rêve : un défunt à recruter et quelques lueurs
// L'expérience ne se gagne pas en combat : au village, on verse ses lueurs dans la barre pour passer un niveau.
const prixNiveau = n => 20 + n * 12; // lueurs pour passer du niveau n au suivant
const NIVEAU_MAX = 100;
const POINTS_NIVEAU = 2; // points de compétence donnés par niveau

// Les 4 caractéristiques du héros. Chacune va de 0 à POINTS_MAX, et voici ce que rapporte UN point.
const POINTS_MAX = 50;
const SOIN_HEROS = 1; // points de vie rendus au héros par le Réveil, sans aucun point d'Esprit
const PAR_POINT = {
  degats: .06,        // Puissance : +6 % de dégâts de faux (x4 à 50 points)
  attenteFaux: .01,   // Puissance : -1 % d'attente entre deux coups (2 s, puis 1 s à 50 points)
  vie: 10,            // Vitalité : +10 points de vie (+500 à 50 points)
  attenteReveil: .01, // Esprit : -1 % d'attente du Réveil (10 s, puis 5 s à 50 points)
  soin: .04,          // Esprit : +4 % de soins aux invocations (x3 à 50 points)
  soinHeros: 1,       // Esprit : le Réveil rend SOIN_HEROS point de vie au héros, +1 par point (51 à 50 points)
  releve: .008,       // Esprit : une invocation relevée revient avec 60 % de sa vie, puis 100 % à 50 points
  lien: .06,          // chaque défunt gagne 6 % de force par point dans la caractéristique à laquelle il est lié (aff)
};
// Invocateur : points à dépenser pour emmener 1, 2, 3... 8 invocations en rêve.
const PALIERS_INVOCATEUR = [0, 5, 13, 20, 28, 35, 43, 50];
const STATS = {
  puissance:  { nom: 'Puissance',  effet: 'Faux plus forte et plus rapide' },
  vitalite:   { nom: 'Vitalité',   effet: 'Plus de points de vie' },
  esprit:     { nom: 'Esprit',     effet: 'Réveil plus fréquent, qui soigne mieux tes invocations et toi' },
  invocateur: { nom: 'Invocateur', effet: 'Plus d\'invocations dans ton équipe' },
};

const RARETES = {
  commun:     { nom: 'Commun',     c: '#c9c4d8' },
  peu_commun: { nom: 'Peu commun', c: '#5cd97e' },
  rare:       { nom: 'Rare',       c: '#4db0f5' },
  epique:     { nom: 'Épique',     c: '#d58af2' },
};
const TOTAL_DEFUNTS = 85;   // la collection complète visée
const MAX_EQUIPE = PALIERS_INVOCATEUR.length; // 8

// Les défunts. aff = caractéristique du héros qui les rend plus forts.
// look = physique : tete ('casque', 'capuche') ou coif ('court', 'epis', 'boucles', 'queue', 'long'),
//   habit ('armure', 'tunique', 'toge', 'robe', 'tablier'), et accessoires. p = couleurs.
// role : tank, fleche, fronde, soin, course, chant, marteau, eclair
const DEFUNTS = [
  { id: 'lysandre', nom: 'Lysandre', metier: 'Hoplite', rarete: 'commun', aff: 'vitalite', role: 'tank',
    vie: 60, deg: 5, cad: .9, desc: 'Attire les ennemis sur lui et encaisse.',
    look: { tete: 'casque', habit: 'armure', dur: true, iris: '#7a5230' },
    p: { h: '#e8b23a', r: '#e5484d', c: '#f2ead2', d: '#c9803a', s: '#e8b48c' }, arme: 'lance',
    dit: ['J\'ai tenu une ligne toute ma vie. Ici, je tiens un banc. C\'est mieux.', 'Si tu as besoin de quelqu\'un devant, je suis devant.'] },
  { id: 'daphne', nom: 'Daphné', metier: 'Archère', rarete: 'commun', aff: 'puissance', role: 'fleche',
    vie: 30, deg: 6, cad: .95, desc: 'Tire des flèches de loin.',
    look: { coif: 'queue', habit: 'tunique', iris: '#3f9a5f', sourire: true },
    p: { h: '#b5542a', c: '#5cb978', d: '#2a7a55', s: '#f0c096' }, arme: 'arc',
    dit: ['J\'ai visé la boîte aux lettres. Le facteur a changé de tournée.', 'Respire, vise, lâche. Dans cet ordre, sinon ça pique.'] },
  { id: 'nikos', nom: 'Nikos', metier: 'Berger', rarete: 'commun', aff: 'invocateur', role: 'fronde',
    vie: 34, deg: 4, cad: 1.1, desc: 'Sa fronde ralentit les ennemis.',
    look: { coif: 'boucles', habit: 'tunique', chapeau: '#ecd08a', iris: '#6b4a2a' },
    p: { h: '#4a3426', c: '#d9bd86', d: '#8a5a3c', s: '#d99a6c' }, arme: 'baton',
    dit: ['Trois cents moutons, et jamais une réunion.', 'Un troupeau, ça avance à la vitesse du plus lent. Et ça arrive.'] },
  { id: 'theano', nom: 'Théano', metier: 'Prêtresse', rarete: 'peu_commun', aff: 'invocateur', role: 'soin',
    vie: 34, deg: 9, cad: 3.2, desc: 'Soigne le plus blessé de l\'équipe, toi compris.',
    look: { tete: 'capuche', habit: 'robe', iris: '#8a5a2a', sourire: true },
    p: { h: '#eef2ff', c: '#dbe8fa', d: '#ffd84a', s: '#a86f48' }, arme: 'baton',
    dit: ['Assieds-toi deux minutes. Le monde tiendra.', 'Tu dors mieux, ces temps-ci. Ça se voit.'] },
  { id: 'kallias', nom: 'Kallias', metier: 'Coureur', rarete: 'peu_commun', aff: 'vitalite', role: 'course',
    vie: 38, deg: 4, cad: .42, desc: 'Fonce et frappe très vite.',
    look: { coif: 'epis', habit: 'toge', bandeau: '#ffffff', iris: '#8a4a2a', sourire: true },
    p: { h: '#3a2a4a', c: '#f08a3c', d: '#9c4d1a', s: '#a86f48' }, arme: 'dague',
    dit: ['Quarante-deux kilomètres pour porter un message. Et toi, tu te plains du wifi.', 'Un tour du lac ? Tranquille. Enfin, tranquille pour moi.'] },
  { id: 'melitta', nom: 'Mélitta', metier: 'Poétesse', rarete: 'peu_commun', aff: 'esprit', role: 'chant',
    vie: 32, deg: 5, cad: 1.3, desc: 'Son chant donne 20 % de dégâts en plus à l\'équipe.',
    look: { coif: 'long', habit: 'robe', fleurs: '#ff9dc4', iris: '#7a3f9a' },
    p: { h: '#5a3466', c: '#ff7fb0', d: '#a3234f', s: '#f6c9a0' }, arme: 'lyre',
    dit: ['Je cherche une rime avec "burn-out". Rien ne va. C\'est bon signe.', 'Le silence, ici, il est presque en rythme.'] },
  { id: 'pyrrhos', nom: 'Pyrrhos', metier: 'Forgeron', rarete: 'rare', aff: 'puissance', role: 'marteau',
    vie: 56, deg: 13, cad: 1.7, desc: 'Son marteau frappe tous les ennemis autour de lui.',
    look: { coif: 'court', habit: 'tablier', barbe: true, bandeau: '#8a5a3c', dur: true, carrure: true, iris: '#4a5a8a' },
    p: { h: '#d9572f', r: '#d9572f', c: '#6a6a80', d: '#33334a', s: '#d99a6c' }, arme: 'marteau',
    dit: ['J\'ai réparé le portail. Et un peu cassé le mur.', 'Le fer trop chauffé casse. Les gens aussi. Va dormir.'] },
  { id: 'cassandra', nom: 'Cassandra', metier: 'Oracle', rarete: 'epique', aff: 'esprit', role: 'eclair',
    vie: 34, deg: 11, cad: 1.5, desc: 'Sa foudre rebondit sur trois ennemis.',
    look: { tete: 'capuche', habit: 'robe', bijou: true, yeux: '#1f9a98' },
    p: { h: '#8a3aa8', c: '#5c2880', d: '#ffd84a', s: '#e6d7ff' }, arme: 'orbe',
    dit: ['Je savais que tu viendrais me parler. Je l\'avais dit, mais bon, personne n\'écoute.', 'Demain il fera beau. Tu ne me crois pas, évidemment.'] },
];

// ------------------------------------------------------------
// ÉQUIPEMENT : une arme et une armure. Chaque objet trouvé tire ses bonus et ses effets au hasard.
// ------------------------------------------------------------
// bonus = nombre de bonus de statistiques, effets = nombre d'effets d'attaque ou de défense,
// recycle = lueurs rendues au garage.
const RARETES_OBJET = {
  commun:     { nom: 'Commun',     c: '#c9c4d8', bonus: 1, effets: 0, recycle: 8 },
  rare:       { nom: 'Rare',       c: '#4db0f5', bonus: 1, effets: 1, recycle: 20 },
  epique:     { nom: 'Épique',     c: '#d58af2', bonus: 1, effets: 2, recycle: 45 },
  legendaire: { nom: 'Légendaire', c: '#ffa53c', bonus: 2, effets: 3, recycle: 100 },
};
// Les pièces. depart = équipement de départ, sans bonus et jamais dans un coffre.
// avant = ce que devient une pièce trouvée avant les raretés : bonus, effets, améliorations offertes pour ne rien perdre.
const OBJETS = {
  baton:    { nom: 'Bâton de marche', type: 'arme', rarete: 'commun', depart: 'Trouvé dans l\'entrée. Aucun bonus.' },
  faucille: { nom: 'Faucille de bronze', type: 'arme', rarete: 'commun', avant: { s: ['degats'], m: [], n: 0 } },
  lance:    { nom: 'Lance fendue', type: 'arme', rarete: 'rare', avant: { s: ['portee'], m: ['droite'], n: 1 } },
  sceptre:  { nom: 'Sceptre d\'Hadès', type: 'arme', rarete: 'epique', avant: { s: ['reveil'], m: ['cercle', 'pluie'], n: 1 } },
  cronos:   { nom: 'Faux de Cronos', type: 'arme', rarete: 'legendaire' },
  pyjama:   { nom: 'Pyjama rayé', type: 'armure', rarete: 'commun', depart: 'Aucune défense, confort maximal.' },
  toge:     { nom: 'Toge épaisse', type: 'armure', rarete: 'commun', avant: { s: ['vie'], m: [], n: 0 } },
  cuirasse: { nom: 'Cuirasse de bronze', type: 'armure', rarete: 'rare', avant: { s: ['vie'], m: ['onde'], n: 0 } },
  cape:     { nom: 'Cape d\'Hermès', type: 'armure', rarete: 'epique', avant: { s: ['marche'], m: ['esquives', 'os'], n: 2 } },
  egide:    { nom: 'Égide d\'Athéna', type: 'armure', rarete: 'legendaire' },
};
// Les bonus de statistiques. v = valeur en commun, rare, épique, légendaire.
const BONUS = {
  degats:   { type: 'arme', v: [4, 6, 8, 10], dit: v => `+${v * FORCE_FAUX} dégâts` },
  vitesse:  { type: 'arme', v: [.06, .1, .14, .18], dit: v => `-${Math.round(v * 100)} % d'attente entre deux coups` },
  portee:   { type: 'arme', v: [6, 9, 11, 13], dit: v => `+${Math.round(v / 24 * 100)} % de portée` },
  reveil:   { type: 'arme', v: [8, 11, 14, 20], dit: v => `+${v} dégâts au Réveil` },
  vie:      { type: 'armure', v: [18, 34, 46, 60], dit: v => `+${v} vie` },
  marche:   { type: 'armure', v: [.05, .08, .12, .15], dit: v => `+${Math.round(v * 100)} % de vitesse de marche` },
  soin:     { type: 'armure', v: [.15, .25, .35, .5], dit: v => `+${Math.round(v * 100)} % de soins aux invocations` },
  esquive:  { type: 'armure', v: [.08, .12, .16, .2], dit: v => `-${Math.round(v * 100)} % d'attente de l'esquive` },
};
// Les effets. v = valeur en rare, épique, légendaire. force = part des dégâts de la faux infligée par chaque projectile.
// Tous les effets d'une arme partent en même temps que le coup de faux.
const SUITE = .25; // quand plusieurs projectiles d'une même salve touchent le même ennemi, les suivants font 25 % de leurs dégâts
const EFFETS = {
  large:    { type: 'arme', nom: 'Grande faux', v: [1.35, 1.55, 1.8], dit: v => `coup ${Math.round((v - 1) * 100)} % plus large` },
  droite:   { type: 'arme', nom: 'Faux lancée', v: [.5, .6, .7], dit: v => `une faux part tout droit et traverse les ennemis (${Math.round(v * 100)} % des dégâts)` },
  cercle:   { type: 'arme', nom: 'Ronde de faux', v: [1, 2, 3], force: .14, dit: v => `${v} faux tourne${v > 1 ? 'nt' : ''} en s'éloignant pendant 5 secondes` },
  pluie:    { type: 'arme', nom: 'Pluie de faux', v: [3, 5, 8], force: .25, dit: v => `${v} faux partent dans des directions au hasard` },
  onde:     { type: 'armure', nom: 'Onde de choc', v: [55, 70, 85], dit: () => 'chaque coup reçu repousse les ennemis proches' },
  esquives: { type: 'armure', nom: 'Esquives en réserve', v: [2, 3, 4], dit: v => `jusqu'à ${v} esquives d'affilée` },
  os:       { type: 'armure', nom: 'Ossements', v: [2, 6, 10], force: .2, dit: v => `chaque esquive projette ${v} os` },
  partage:  { type: 'armure', nom: 'Sang partagé', v: [.06, .09, .12], dit: v => `chaque coup reçu rend ${Math.round(v * 100)} % de vie à tes invocations` },
  cercueil: { type: 'armure', nom: 'Cercueil piégé', v: [1, 2, 3], force: .6, dit: v => `chaque esquive laisse ${v} cercueil${v > 1 ? 's' : ''} qui explose${v > 1 ? 'nt' : ''} au contact d'un ennemi` },
};

// Les modes de difficulté du monde grec, choisis au moment de dormir. 
// ennemis = [mini, maxi] : les ennemis ont le niveau du héros, sans sortir de ces bornes. Loin du départ, ils ont jusqu'à 5 niveaux de plus (moins au tout début de l'aventure).
// conseil = niveau du héros conseillé, risque = true : mourir fait perdre aussi les lueurs du rêve. nombre = ennemis en plus dans chaque groupe (.25 = un quart), vie et degats = ceux des ennemis, bossVie et bossDegats = ceux du Minotaure,
// lueurs = lueurs données par les ennemis et le Minotaure, coffre et boss = chances de rareté des objets, defunts = chances de rareté des invocations, en %.
const MODES = {
  normal:    { nom: 'Normal',    c: '#7dffa0', dit: 'Le rêve tel que tu le connais.', ennemis: [1, 25], conseil: 'niveau 1 à 25', nombre: 0, vie: 1, degats: .82, bossVie: 1, bossDegats: .8, lueurs: 1,
    coffre: { commun: 50, rare: 30, epique: 15, legendaire: 5 }, boss: { commun: 0, rare: 55, epique: 33, legendaire: 12 }, defunts: { commun: 60, peu_commun: 27, rare: 10, epique: 3 } },
  difficile: { nom: 'Difficile', c: '#ff9a3c', dit: 'Ennemis plus nombreux et plus forts, meilleur butin.', ennemis: [26, 26], conseil: 'à partir du niveau 25, bien équipé', nombre: .25, vie: 1.05, degats: .9, bossVie: 1, bossDegats: .83, lueurs: 1.4,
    coffre: { commun: 35, rare: 35, epique: 21, legendaire: 9 }, boss: { commun: 0, rare: 42, epique: 38, legendaire: 20 }, defunts: { commun: 46, peu_commun: 31, rare: 16, epique: 7 } },
  extreme:   { nom: 'Extrême',   c: '#ff5a6e', dit: 'Des failles s\'ouvrent n\'importe où et déversent des ennemis. Le plus beau butin.', ennemis: [58, 58], conseil: 'à partir du niveau 50, avec de l\'équipement légendaire', risque: true, nombre: .5, vie: 1.3, degats: 1.2, bossVie: 1.38, bossDegats: 1.23, lueurs: 1.7, failles: true,
    coffre: { commun: 20, rare: 36, epique: 29, legendaire: 15 }, boss: { commun: 0, rare: 28, epique: 42, legendaire: 30 }, defunts: { commun: 32, peu_commun: 33, rare: 23, epique: 12 } },
};
// Ce que chaque niveau ajoute aux ennemis et au Minotaure (.32 = +32 % de la valeur de départ par niveau).
// bossVie2 : le Minotaure gagne de plus en plus de vie par niveau, pour rester abordable au début.
const PAR_NIVEAU = { vie: .32, degatsDebut: .6, degats: .19, bossVie: .5, bossVie2: .0077, bossDebut: .8, bossDegats: .18 };
// Lueurs lâchées par un ennemi (environ un sur trois en lâche) et par le Minotaure, selon leur niveau. Elles montent moins vite que le prix des niveaux.
const LUEURS_ENNEMI = n => 2 + n ** .7;
const LUEURS_BOSS = n => 54 + n * 6;
// Les failles du mode extrême : une déchirure s'ouvre près du héros, à un moment au hasard, et une horde en sort.
// attente = secondes entre deux failles (au hasard entre les deux), max = failles par rêve, alerte = secondes pour se préparer, ennemis = taille de la horde, lueurs = récompense si elle est toute battue.
const FAILLE = { attente: [90, 210], max: 3, alerte: 2.5, ennemis: 14, lueurs: 50 };

// Les 4 rêves. Un seul est construit pour l'instant.
const REVES = [
  { id: 'grece', nom: 'Grèce antique', pret: true, boss: 'Le Minotaure', valeur: 'le courage' },
  { id: 'moderne', nom: 'Monde moderne' },
  { id: 'planete', nom: 'Planète extraterrestre' },
  { id: 'neige', nom: 'Terre enneigée' },
];

// Les ennemis de la Grèce antique, tirés de la mythologie.
// prep = temps de préparation visible avant le coup, att = animation de l'attaque,
// des = distance minimale du départ (en salles), poids = fréquence, haut = hauteur du dessin.
const ENNEMIS = {
  spartoi:  { nom: 'Spartoi', vie: 32, deg: 8, vit: 38, portee: 15, cad: 1.2, prep: .36, att: 'epee', des: 0, poids: 26, haut: 32, eclats: ['#f4eeda', '#d99a3c', '#241a2e'] },
  satyre:   { nom: 'Satyre', vie: 26, deg: 6, vit: 46, portee: 28, cad: 1.8, prep: .4, att: 'cornes', bond: true, des: 0, poids: 20, haut: 32, eclats: ['#8a4f2c', '#d99a6c', '#2a1410'] },
  harpie:   { nom: 'Harpie', vie: 26, deg: 7, vit: 44, portee: 36, cad: 2, prep: .42, att: 'serres', bond: true, vole: true, des: 1, poids: 16, haut: 34, eclats: ['#5f9ad0', '#8fc4e8', '#7b2d8e'] },
  jarre:    { nom: 'Jarre de Pandore', vie: 48, deg: 11, vit: 30, portee: 16, cad: 1.5, prep: .42, att: 'maux', des: 2, poids: 12, haut: 27, eclats: ['#d9702e', '#2b1408', '#d58af2'] },
  gorgone:  { nom: 'Gorgone', vie: 36, deg: 9, vit: 24, portee: 74, cad: 2.3, prep: .5, att: 'regard', tir: true, des: 2, poids: 13, haut: 33, eclats: ['#4fae3c', '#b9e08a', '#a3234f'] },
  centaure: { nom: 'Centaure', vie: 36, deg: 8, vit: 34, portee: 84, cad: 2.5, prep: .55, att: 'fleche', tir: true, des: 2, poids: 11, haut: 35, eclats: ['#a5673c', '#3a2216', '#ffd84a'] },
  cyclope:  { nom: 'Cyclope', vie: 72, deg: 12, vit: 22, portee: 24, cad: 2.3, prep: .75, att: 'massue', gros: true, des: 2, poids: 8, haut: 42, eclats: ['#c98a72', '#6b4a2e', '#fff'] },
  // Le gardien des Enfers : un seul par donjon, dans une salle éloignée.
  cerbere:  { nom: 'Cerbère', vie: 110, deg: 8, vit: 40, portee: 34, cad: 1.9, prep: .45, att: 'morsure', bond: true, feu: true, gros: true, haut: 40, eclats: ['#4a3a5e', '#e5484d', '#ffd84a'] },
};
const BOSS = { nom: 'Le Minotaure', vie: 800, deg: 16, vit: 30 };

// ------------------------------------------------------------
// LE VILLAGE, dessiné à la main. Une lettre = une case.
// T arbre  . herbe  , fleurs  = chemin  ~ eau  L lampadaire  B banc
// M boîte aux lettres  R route  S arrêt de bus  H mur de maison  D porte
// ------------------------------------------------------------
const VILLAGE = [
  'TTTTTTTTTTTTTTTTTTTTTTTTTT',
  'T........TT.......T......T',
  'T.HHH..,....HHH......,...T',
  'T.HHH.......HHH..,.HHH...T',
  'T.HDH.L..T..HDH..L.HHH.,.T',
  'T..=.M...T...=.....HDH...T',
  'T..=..,......=......=....T',
  'T..==================..,.T',
  'T.,=..B...L.....B.L.=....T',
  'T..=....~~~~~.......=..T.T',
  'TT.=.,.~~~~~~~..,...=....T',
  'T..=...~~~~~~~..HHH.=..,.T',
  'T..=....~~~~~...HHH.=....T',
  'T..=..,....B....HDH.=..T.T',
  'T..=.............=..=....T',
  'T..==================....T',
  'TT...,.L.....=S...,.....TT',
  'RRRRRRRRRRRRRRRRRRRRRRRRRR',
  'RRRRRRRRRRRRRRRRRRRRRRRRRR',
  'TTTTTTTTTTTTTTTTTTTTTTTTTT',
];
// x, y = coin haut gauche en cases (toujours 3 x 3 cases).
const MAISONS = [
  { id: 'chezmoi', nom: 'Ta maison', aide: 'ton lit t\'attend', x: 2, y: 2, mur: '#f2ead2', toit: '#d3402f' },
  { id: 'defunts', nom: 'Maison des défunts', aide: 'ton équipe', x: 12, y: 2, mur: '#cdbfe6', toit: '#5b3fc4' },
  { id: 'salle', nom: 'Salle de sport', aide: 'ton héros', x: 19, y: 3, mur: '#d8ecf5', toit: '#2673b8' },
  { id: 'garage', nom: 'Garage', aide: 'ton équipement', x: 16, y: 11, mur: '#d9d4c4', toit: '#56607a' },
];
const DEPART = { x: 12, y: 16 };

// L'intérieur de ta maison. # mur  . plancher  l lit  b bureau  t tapis  p plante  D sortie
const INTERIEUR = [
  '##########',
  '##########',
  '#ll....bb#',
  '#ll....bb#',
  '#ll.tt...#',
  '#...tt..p#',
  '#........#',
  '#........#',
  '####DD####',
];

const INTRO = [
  ['', 'La grande ville, les mails de minuit, le café froid. Et un matin, plus de batterie.'],
  ['', 'Alors tu as pris le bus jusqu\'au village de ton enfance.'],
  ['', 'Ta maison a le toit rouge. Ton vieux lit t\'attend. Et il paraît qu\'on y rêve beaucoup.'],
];

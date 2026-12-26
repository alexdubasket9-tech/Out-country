// ============================================================
// DONNÉES DU JEU : tout ce qui se change facilement est ici.
// ============================================================

// Les 4 caractéristiques du héros.
const STATS = {
  force:   { nom: 'Force',   effet: '+2 dégâts au corps à corps, +4 vie' },
  esprit:  { nom: 'Esprit',  effet: 'Réveil plus puissant, énergie plus rapide' },
  vitesse: { nom: 'Vitesse', effet: 'Marche et frappe plus vite' },
  lien:    { nom: 'Lien',    effet: '+4 % de puissance pour toute l\'équipe' },
};

const RARETES = {
  commun:     { nom: 'Commun',     c: '#c9c4d8', poids: 60 },
  peu_commun: { nom: 'Peu commun', c: '#5cd97e', poids: 27 },
  rare:       { nom: 'Rare',       c: '#4db0f5', poids: 10 },
  epique:     { nom: 'Épique',     c: '#d58af2', poids: 3 },
};
const TOTAL_DEFUNTS = 85;   // la collection complète visée
const MAX_EQUIPE = 8;

// Les défunts. aff = caractéristique du héros qui les rend plus forts.
// role : tank, fleche, fronde, soin, course, chant, marteau, eclair
const DEFUNTS = [
  { id: 'lysandre', nom: 'Lysandre', metier: 'Hoplite', rarete: 'commun', aff: 'force', role: 'tank',
    vie: 60, deg: 5, cad: .9, desc: 'Attire les ennemis sur lui et encaisse.',
    tete: 'helm', p: { h: '#e8b23a', r: '#e5484d', c: '#f2ead2', d: '#c9803a', s: '#e8b48c' }, arme: 'lance',
    dit: ['J\'ai tenu une ligne toute ma vie. Ici, je tiens un banc. C\'est mieux.', 'Si tu as besoin de quelqu\'un devant, je suis devant.'] },
  { id: 'daphne', nom: 'Daphné', metier: 'Archère', rarete: 'commun', aff: 'vitesse', role: 'fleche',
    vie: 30, deg: 6, cad: .95, desc: 'Tire des flèches de loin.',
    tete: 'hair', p: { h: '#b5542a', c: '#5cb978', d: '#2a7a55', s: '#f0c096' }, arme: 'arc',
    dit: ['J\'ai visé la boîte aux lettres. Le facteur a changé de tournée.', 'Respire, vise, lâche. Dans cet ordre, sinon ça pique.'] },
  { id: 'nikos', nom: 'Nikos', metier: 'Berger', rarete: 'commun', aff: 'lien', role: 'fronde',
    vie: 34, deg: 4, cad: 1.1, desc: 'Sa fronde ralentit les ennemis.',
    tete: 'hair', p: { h: '#4a3426', c: '#d9bd86', d: '#8a5a3c', s: '#d99a6c' }, arme: 'baton',
    dit: ['Trois cents moutons, et jamais une réunion.', 'Un troupeau, ça avance à la vitesse du plus lent. Et ça arrive.'] },
  { id: 'theano', nom: 'Théano', metier: 'Prêtresse', rarete: 'peu_commun', aff: 'lien', role: 'soin',
    vie: 34, deg: 9, cad: 3.2, desc: 'Soigne le plus blessé de l\'équipe, toi compris.',
    tete: 'hood', p: { h: '#ffffff', c: '#e6f3ff', d: '#ffd84a', s: '#a86f48' }, arme: 'baton',
    dit: ['Assieds-toi deux minutes. Le monde tiendra.', 'Tu dors mieux, ces temps-ci. Ça se voit.'] },
  { id: 'kallias', nom: 'Kallias', metier: 'Coureur', rarete: 'peu_commun', aff: 'vitesse', role: 'course',
    vie: 38, deg: 4, cad: .42, desc: 'Fonce et frappe très vite.',
    tete: 'hair', p: { h: '#17133a', c: '#f08a3c', d: '#9c4d1a', s: '#a86f48' }, arme: 'dague',
    dit: ['Quarante-deux kilomètres pour porter un message. Et toi, tu te plains du wifi.', 'Un tour du lac ? Tranquille. Enfin, tranquille pour moi.'] },
  { id: 'melitta', nom: 'Mélitta', metier: 'Poétesse', rarete: 'peu_commun', aff: 'esprit', role: 'chant',
    vie: 32, deg: 5, cad: 1.3, desc: 'Son chant donne 20 % de dégâts en plus à l\'équipe.',
    tete: 'hair', p: { h: '#2b1d3a', c: '#ff7fb0', d: '#a3234f', s: '#f6c9a0' }, arme: 'lyre',
    dit: ['Je cherche une rime avec "burn-out". Rien ne va. C\'est bon signe.', 'Le silence, ici, il est presque en rythme.'] },
  { id: 'pyrrhos', nom: 'Pyrrhos', metier: 'Forgeron', rarete: 'rare', aff: 'force', role: 'marteau',
    vie: 56, deg: 13, cad: 1.7, desc: 'Son marteau frappe tous les ennemis autour de lui.',
    tete: 'snow', p: { h: '#d9572f', w: '#8a5a3c', r: '#d9572f', c: '#6a6a80', d: '#33334a', s: '#d99a6c' }, arme: 'marteau',
    dit: ['J\'ai réparé le portail. Et un peu cassé le mur.', 'Le fer trop chauffé casse. Les gens aussi. Va dormir.'] },
  { id: 'cassandra', nom: 'Cassandra', metier: 'Oracle', rarete: 'epique', aff: 'esprit', role: 'eclair',
    vie: 34, deg: 11, cad: 1.5, desc: 'Sa foudre rebondit sur trois ennemis.',
    tete: 'hood', p: { h: '#7b2d8e', c: '#4a1a63', d: '#ffd84a', s: '#e6d7ff' }, arme: 'orbe',
    dit: ['Je savais que tu viendrais me parler. Je l\'avais dit, mais bon, personne n\'écoute.', 'Demain il fera beau. Tu ne me crois pas, évidemment.'] },
];

// Équipement : peu nombreux, les défunts restent le butin principal.
const OBJETS = {
  baton:    { nom: 'Bâton de marche', type: 'arme', deg: 0, desc: 'Trouvé dans l\'entrée.' },
  faucille: { nom: 'Faucille de bronze', type: 'arme', deg: 4, desc: '+4 dégâts' },
  lance:    { nom: 'Lance fendue', type: 'arme', deg: 2, portee: 9, desc: '+2 dégâts, frappe plus loin' },
  sceptre:  { nom: 'Sceptre d\'Hadès', type: 'arme', deg: 1, reveil: 14, desc: '+1 dégât, +14 dégâts au Réveil' },
  pyjama:   { nom: 'Pyjama rayé', type: 'armure', vie: 0, desc: 'Aucune défense, confort maximal.' },
  toge:     { nom: 'Toge épaisse', type: 'armure', vie: 18, desc: '+18 vie' },
  cuirasse: { nom: 'Cuirasse de bronze', type: 'armure', vie: 34, desc: '+34 vie' },
  cape:     { nom: 'Cape d\'Hermès', type: 'armure', vie: 10, vit: .12, desc: '+10 vie, marche 12 % plus vite' },
};

// Les 4 rêves. Un seul est construit pour l'instant.
const REVES = [
  { id: 'grece', nom: 'Grèce antique', pret: true, boss: 'Le Minotaure', valeur: 'le courage' },
  { id: 'moderne', nom: 'Monde moderne' },
  { id: 'planete', nom: 'Planète extraterrestre' },
  { id: 'neige', nom: 'Terre enneigée' },
];

const ENNEMIS = {
  ombre:   { nom: 'Ombre',   vie: 32, deg: 9, vit: 38, portee: 13, cad: 1.1, xp: 6 },
  amphore: { nom: 'Amphore', vie: 52, deg: 14, vit: 30, portee: 13, cad: 1.4, xp: 9 },
  gorgone: { nom: 'Gorgone', vie: 38, deg: 11, vit: 24, portee: 74, cad: 2.1, xp: 11, tir: true },
};
const BOSS = { nom: 'Le Minotaure', vie: 1500, deg: 24, vit: 30, xp: 90 };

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
  { id: 'chezmoi', nom: 'Ta maison', x: 2, y: 2, mur: '#f2ead2', toit: '#d3402f' },
  { id: 'defunts', nom: 'Maison des défunts', x: 12, y: 2, mur: '#cdbfe6', toit: '#5b3fc4' },
  { id: 'salle', nom: 'Salle de sport', x: 19, y: 3, mur: '#d8ecf5', toit: '#2673b8' },
  { id: 'garage', nom: 'Garage', x: 16, y: 11, mur: '#d9d4c4', toit: '#56607a' },
];
const DEPART = { x: 13, y: 16 };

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

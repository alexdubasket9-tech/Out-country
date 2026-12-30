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
  lien: .06,          // chaque invocation gagne 6 % de force par point dans la caractéristique à laquelle il est lié (aff)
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
  rare:       { nom: 'Rare',       c: '#4db0f5' },
  epique:     { nom: 'Épique',     c: '#d58af2' },
  legendaire: { nom: 'Légendaire', c: '#ffa53c' },
};
const TOTAL_DEFUNTS = 85;   // la collection complète visée
const MAX_EQUIPE = PALIERS_INVOCATEUR.length; // 8

// Les 3 classes d'invocations.
const CLASSES = {
  force:    { nom: 'Force',    c: '#ff8a6a', dit: 'Du corps à corps, en première ligne.' },
  vagabond: { nom: 'Vagabond', c: '#7dd87a', dit: 'Des coups rapides, de loin ou dans le dos.' },
  magicien: { nom: 'Magicien', c: '#b9a0ff', dit: 'Des éléments à distance, ou la lumière au corps à corps.' },
};
// Bonus et malus d'une invocation, en part de la valeur de base : .15 = +15 %, -.2 = -20 %.
const TRAITS = {
  vie: 'vie', att: 'dégâts', def: 'défense', rythme: 'vitesse d\'attaque', marche: 'vitesse de déplacement', crit: 'de chances de coup critique', dos: 'dégâts dans le dos',
};
const CRITIQUE = 1.8; // un coup critique fait 1,8 fois les dégâts
// Réglages des attaques et des capacités spéciales. Les durées sont en secondes.
const POUVOIRS = {
  gants: { nombre: 3, force: .45 },                        // boxeur : les gants qui partent, et leur part des dégâts du coup
  boue: { duree: 5, lenteur: .5, boss: .75 },              // mercenaire : vitesse (marche et attaque) des ennemis dans la boue
  arbalete: { parNiveau: .04, mini: 2 },                   // arbalétrier : recharge de 4 s, -0,04 s par niveau, jamais moins de 2 s
  pieges: { rate: .1, degats: .15, bombe: 1.6, filet: 3, filetBoss: 1.5, tourelle: 5, cadence: .45, fleche: .28 }, // poseur de pièges : rate = 1 piège sur 10 le blesse, de 15 % de sa vie
  sort: { chance: .3, chanceNiveau: .01, chanceMax: .75, duree: 2, dureeNiveau: .05, dureeMax: 6, force: .16 }, // sorcier : dégâts continus, force = part des dégâts toutes les demi-secondes
  sang: { cout: .15, duree: 5, recharge: 10, degats: .5, portee: 1.5 }, // mage noir : l'épée de sang
  vol: .6,                                                 // nécromancien : part des dégâts rendue en vie
  zombies: { nombre: 3, recharge: 15, vie: 14, deg: 2.4, cad: .45 },
  rayons: { nombre: 3, force: .7 },                        // Marc Aurèle : ses rayons de lumière
  discours: { duree: 5, recharge: 20, rayon: 85 },         // Marc Aurèle : tous les ennemis proches sont figés
};

// Les invocations. classe et rarete : voir plus haut. aff = caractéristique du héros qui la rend plus forte.
// vie, deg = valeurs de base, cad = secondes entre deux attaques, por = portée, loin = elle garde ses distances, mod = bonus et malus.
// look = physique : tete ('casque', 'capuche') ou coif ('court', 'epis', 'boucles', 'queue', 'long'),
//   habit ('armure', 'tunique', 'toge', 'robe', 'tablier', 'pagne', 'bouffon'), et accessoires. p = couleurs.
const DEFUNTS = [
  // dit = ses répliques, emo = pour chacune, l'émotion du défunt puis la réaction du héros (noms dans emotions.js)
  // ---- Force ----
  { id: 'guerrier', nom: 'Guerrier', classe: 'force', rarete: 'commun', aff: 'vitalite',
    vie: 72, deg: 7.5, cad: .95, por: 25, mod: { def: .15 }, desc: 'Pique droit devant avec sa lance, bien à l\'abri derrière son bouclier.',
    look: { tete: 'casque', habit: 'armure', bouclier: ['#e5484d', '#f2b93a'], dur: true, iris: '#7a5230' },
    p: { h: '#e8b23a', r: '#e5484d', c: '#f2ead2', d: '#c9803a', s: '#e8b48c' }, arme: 'lance',
    emo: [['joie', 'joie'], ['fier', 'joie']],
    dit: ['J\'ai tenu une ligne toute ma vie. Ici, je tiens un banc. C\'est mieux.', 'Si tu as besoin de quelqu\'un devant, je suis devant.'] },
  { id: 'barbare', nom: 'Barbare', classe: 'force', rarete: 'commun', aff: 'puissance',
    vie: 62, deg: 8.2, cad: .95, por: 17, mod: { att: .15 }, desc: 'Une hache dans chaque main, qu\'il croise au corps à corps.',
    look: { coif: 'epis', habit: 'pagne', barbe: true, fourrure: '#8a6a4c', bandeau: '#8f2f2f', dur: true, carrure: true, iris: '#4a5a3a' },
    p: { h: '#5a3420', r: '#5a3420', c: '#7a5232', d: '#3f2a20', s: '#d99a6c' }, arme: 'haches',
    emo: [['fier', 'joie'], ['gene', 'joie']],
    dit: ['Une hache, c\'est bien. Deux, c\'est l\'équilibre.', 'J\'ai fendu du bois pour tout le village. Et une table. Pardon pour la table.'] },
  { id: 'boxeur', nom: 'Boxeur', classe: 'force', rarete: 'rare', aff: 'puissance',
    vie: 58, deg: 10, cad: 1.35, por: 19, mod: { att: .2, crit: .12, def: -.1 }, desc: 'Trois gants surgissent, cognent, puis filent dans trois directions.',
    look: { coif: 'court', habit: 'pagne', gants: '#e0343c', bandeau: '#ffffff', dur: true, carrure: true, iris: '#5a3a24' },
    p: { h: '#2e2230', c: '#f2ead2', d: '#e0343c', s: '#c98458' }, arme: 'gants',
    emo: [['fier', 'joie'], ['triste', 'joie']],
    dit: ['Garde haute, souffle bas. Ça marche aussi pour les lundis.', 'J\'ai boxé un olivier. Il a gagné aux points.'] },
  { id: 'mercenaire', nom: 'Mercenaire', classe: 'force', rarete: 'epique', aff: 'vitalite',
    vie: 62, deg: 17, cad: 1.8, por: 36, mod: { vie: .15, att: .1, rythme: -.2 }, desc: 'Son espadon fend le sol sur toute sa longueur et laisse 5 secondes de boue, qui ralentit les pas et les coups des ennemis.',
    look: { coif: 'court', habit: 'armure', metal: '#c98f4a', cape: '#8a4f2c', barbe: true, bandeau: '#6f7a3a', dur: true, carrure: true, iris: '#6a5a2a' },
    p: { h: '#6a5238', r: '#6a5238', c: '#a8794a', d: '#5a4030', s: '#d99a6c' }, arme: 'espadon',
    emo: [['joie', 'coeur'], ['fier', 'question']],
    dit: ['On me payait pour partir en guerre. Personne ne m\'avait jamais payé pour rester.', 'La terre, tu la frappes, elle répond. Lentement, mais elle répond.'] },
  { id: 'marc', nom: 'Marc Aurèle', classe: 'force', rarete: 'legendaire', aff: 'invocateur',
    vie: 66, deg: 11, cad: 1.2, por: 88, loin: true, mod: { att: .35 }, desc: 'Son épée tire trois rayons de lumière. Toutes les 20 secondes, son discours fige les ennemis autour de lui pendant 5 secondes.',
    look: { coif: 'boucles', habit: 'toge', barbe: true, laurier: true, cape: '#7a2440', iris: '#5a4028' },
    p: { h: '#7a5638', r: '#80603f', c: '#f6f0e2', d: '#8f2a4c', s: '#e6b48c' }, arme: 'glaive',
    emo: [['question', 'joie'], ['joie', 'joie']],
    dit: ['Tu as du pouvoir sur ton esprit, pas sur les événements. Et encore moins sur la poule du voisin.', 'J\'ai gouverné un empire. Ce banc me demande moins, et me rend plus.'] },
  // ---- Vagabond ----
  { id: 'assassin', nom: 'Assassin', classe: 'vagabond', rarete: 'commun', aff: 'puissance',
    vie: 46, deg: 6, cad: .7, por: 15, mod: { dos: .6 }, desc: 'Se glisse derrière les ennemis et frappe avec ses deux dagues.',
    look: { tete: 'capuche', habit: 'tunique', voile: true, cape: '#cfd2dc', dur: true, iris: '#4a5a6a' },
    p: { h: '#eceef4', c: '#e4e6ee', d: '#b3283a', s: '#d9a27c' }, arme: 'dagues',
    emo: [['fier', 'surprise'], ['fier', 'question']],
    dit: ['Tu ne m\'as pas vu arriver. C\'est normal. Tu ne regardais pas non plus.', 'Je prends toujours le toit. La porte, c\'est d\'un banal.'] },
  { id: 'archer', nom: 'Archer', classe: 'vagabond', rarete: 'commun', aff: 'puissance',
    vie: 38, deg: 9, cad: .95, por: 92, loin: true, mod: { def: -.2 }, desc: 'Tire flèche sur flèche, de loin et sans pause.',
    look: { coif: 'queue', habit: 'tunique', carquois: true, laurier: true, iris: '#3f9a5f', sourire: true },
    p: { h: '#b5542a', c: '#5cb978', d: '#2a7a55', s: '#f0c096' }, arme: 'arc',
    emo: [['gene', 'surprise'], ['fier', 'joie']],
    dit: ['J\'ai visé la boîte aux lettres. Le facteur a changé de tournée.', 'Respire, vise, lâche. Dans cet ordre, sinon ça pique.'] },
  { id: 'arbaletrier', nom: 'Arbalétrier', classe: 'vagabond', rarete: 'rare', aff: 'vitalite',
    vie: 46, deg: 27, cad: 4, por: 108, loin: true, mod: { att: .15, def: .1 }, desc: 'Un énorme carreau traverse tous les ennemis jusqu\'au bord de l\'écran. Il recharge 4 secondes, un peu moins à chaque niveau.',
    look: { coif: 'court', habit: 'armure', metal: '#8fa0b8', lourd: true, cape: '#2f6a50', dur: true, iris: '#3f7a5a' },
    p: { h: '#8a5a34', r: '#2f6a50', c: '#5a6a80', d: '#3a4658', s: '#e2ac84' }, arme: 'arbalete',
    emo: [['question', 'question'], ['fier', 'joie']],
    dit: ['Quatre secondes pour recharger. C\'est le temps qu\'il faut pour bien y penser.', 'Un seul carreau, mais on s\'en souvient.'] },
  { id: 'poseur', nom: 'Poseur de pièges', classe: 'vagabond', rarete: 'epique', aff: 'invocateur',
    vie: 42, deg: 20, cad: 3, por: 110, loin: true, mod: { marche: .3, def: -.3 }, desc: 'Court n\'importe où et sème des bombes, des filets et des tourelles à flèches. Un piège sur dix lui saute au nez.',
    look: { coif: 'epis', habit: 'bouffon', maquillage: true, sourire: true, plume: '#ffd84a', iris: '#c9a02a' },
    p: { h: '#e8503c', c: '#8a3fc0', d: '#ffc83a', s: '#f8eef0' }, arme: 'bombe',
    emo: [['gene', 'peur'], ['joie', 'peur']],
    dit: ['Assieds-toi donc. Non, pas là. Là non plus. Bon, reste debout.', 'J\'ai oublié où je les ai posés. C\'est tout le charme.'] },
  // ---- Magicien ----
  { id: 'sorcier', nom: 'Sorcier', classe: 'magicien', rarete: 'commun', aff: 'esprit',
    vie: 52, deg: 8.2, cad: 1.15, por: 80, loin: true, mod: { def: -.3, vie: -.25 }, desc: 'Lance du feu, de la glace ou de la foudre au hasard. L\'ennemi touché peut continuer à en souffrir, plus souvent et plus longtemps à chaque niveau.',
    look: { coif: 'long', habit: 'robe', barbe: true, pointu: '#3f57c8', iris: '#4a7ac0' },
    p: { h: '#e8e6f0', r: '#f2f0f8', c: '#3f57c8', d: '#ffd84a', s: '#f0c8a4' }, arme: 'baguette',
    emo: [['surprise', 'joie'], ['fier', 'joie']],
    dit: ['Feu, glace, foudre. Je ne choisis pas, je découvre avec toi.', 'Mon chapeau est pointu pour que les idées ne stagnent pas.'] },
  { id: 'mageblanc', nom: 'Mage blanc', classe: 'magicien', rarete: 'commun', aff: 'esprit',
    vie: 64, deg: 7.4, cad: 1, por: 18, mod: { def: .1 }, desc: 'Un paladin : gourdin de lumière dans une main, bouclier dans l\'autre.',
    look: { coif: 'court', habit: 'armure', metal: '#f4f2fa', lourd: true, bouclier: ['#ffffff', '#ffd84a'], cape: '#8fb8f0', iris: '#4a8ad0', sourire: true },
    p: { h: '#f0c860', r: '#8fb8f0', c: '#dfe4f4', d: '#c8b070', s: '#f4cfa8' }, arme: 'gourdin',
    emo: [['joie', 'joie'], ['fier', 'joie']],
    dit: ['La lumière, ça commence par ouvrir les volets.', 'Mon gourdin est béni. Et lourd. Surtout lourd.'] },
  { id: 'magenoir', nom: 'Mage noir', classe: 'magicien', rarete: 'rare', aff: 'esprit',
    vie: 54, deg: 9.5, cad: 1.05, por: 20, mod: {}, desc: 'Se bat à l\'épée noire. Toutes les 10 secondes, il donne 15 % de sa vie à sa lame : pendant 5 secondes, elle frappe bien plus fort et plus loin.',
    look: { coif: 'epis', habit: 'tunique', cape: '#241a30', necrose: '#9a4fd0', yeux: '#c03af0', lueur: '#e08aff', dur: true },
    p: { h: '#d8d4e4', c: '#3a2f4a', d: '#6a2f8f', s: '#e4d0cc' }, arme: 'epee',
    emo: [['fier', 'triste'], ['joie', 'peur']],
    dit: ['Mon bras ? Un vieux pari. J\'ai perdu le bras, pas le pari.', 'Je donne beaucoup de moi-même. Quinze pour cent, en général.'] },
  { id: 'necromancien', nom: 'Nécromancien', classe: 'magicien', rarete: 'epique', aff: 'invocateur',
    vie: 48, deg: 8.5, cad: 1.2, por: 74, loin: true, mod: { def: -.2, vie: -.2 }, desc: 'Son livre démoniaque vole la vie des ennemis. Toutes les 15 secondes, il fait sortir de terre 3 petits zombies.',
    look: { tete: 'capuche', habit: 'robe', sang: true, yeux: '#e0263a', lueur: '#ff6a78' },
    p: { h: '#2a2030', c: '#30242f', d: '#a01c30', s: '#e8dce4' }, arme: 'livre',
    emo: [['surprise', 'joie'], ['gene', 'joie']],
    dit: ['Un confrère ! Tu préfères la faux ? Chacun son outil.', 'Mes zombies sont timides. Il faut leur parler doucement.'] },
];
// Les petits zombies du nécromancien. Ils ne se recrutent pas.
const ZOMBIE = { id: 'zombie', mini: true, por: 13, cad: POUVOIRS.zombies.cad, mod: {} };

// ------------------------------------------------------------
// ÉQUIPEMENT : une arme et une armure. Chaque objet trouvé tire ses bonus et ses effets au hasard.
// ------------------------------------------------------------
// bonus = nombre de bonus de statistiques, effets = nombre d'effets d'attaque ou de défense,
// vente = prix de vente au garage, en lueurs.
const RARETES_OBJET = {
  commun:     { nom: 'Commun',     c: '#c9c4d8', bonus: 1, effets: 0, vente: 8 },
  rare:       { nom: 'Rare',       c: '#4db0f5', bonus: 1, effets: 1, vente: 20 },
  epique:     { nom: 'Épique',     c: '#d58af2', bonus: 1, effets: 2, vente: 45 },
  legendaire: { nom: 'Légendaire', c: '#ffa53c', bonus: 2, effets: 3, vente: 100 },
};
// Améliorer une pièce : chances de réussite en %, du passage à +1 (première case) au passage à +10 (dernière case). Le nombre de cases fixe le niveau maximum.
// Un raté coûte les lueurs mais n'abîme jamais la pièce. À partir de CHUTE, il fait aussi redescendre la pièce d'un niveau.
const REUSSITE = [100, 100, 100, 100, 90, 80, 70, 60, 50, 40];
const CHUTE = 9; // niveau visé à partir duquel un raté fait perdre 1 niveau
const PRIX_AMELIORATION = [30, 60, 100, 160, 260, 420, 700, 1400, 2500, 4500]; // lueurs pour passer à +1, +2… +10 : de plus en plus cher, +8, +9 et +10 sont l'objectif de fin de jeu
// Les pièces. depart = équipement de départ, sans bonus et jamais dans un coffre.
// avant = ce que devient une pièce trouvée avant les raretés : bonus, effets, améliorations offertes pour ne rien perdre.
const OBJETS = {
  baton:    { nom: 'Bâton de marche', type: 'arme', rarete: 'commun', depart: 'Trouvé dans l\'entrée. Aucun bonus.' },
  faucille: { nom: 'Faucille de bronze', type: 'arme', rarete: 'commun', avant: { s: ['degats'], m: [], n: 0 } },
  lance:    { nom: 'Lance fendue', type: 'arme', rarete: 'rare', avant: { s: ['portee'], m: ['droite'], n: 1 } },
  sceptre:  { nom: 'Sceptre d\'Hadès', type: 'arme', rarete: 'epique', avant: { s: ['reveil'], m: ['cercle', 'pluie'], n: 1 } },
  cronos:   { nom: 'Faux de Cronos', type: 'arme', rarete: 'legendaire' },
  femur:    { nom: 'Fémur de géant', type: 'arme', rarete: 'commun' },
  pelle:    { nom: 'Pelle de fossoyeur', type: 'arme', rarete: 'commun' },
  cierge:   { nom: 'Cierge de veillée', type: 'arme', rarete: 'commun' },
  baguette: { nom: 'Baguette de sureau', type: 'arme', rarete: 'commun' },
  balai:    { nom: 'Balai de sorcière', type: 'arme', rarete: 'commun' },
  lanterne: { nom: 'Lanterne des égarés', type: 'arme', rarete: 'rare' },
  braise:   { nom: 'Bâton de braise', type: 'arme', rarete: 'rare' },
  passeur:  { nom: 'Faux du passeur', type: 'arme', rarete: 'rare' },
  corbeau:  { nom: 'Crosse au corbeau', type: 'arme', rarete: 'rare' },
  lune:     { nom: 'Sceptre de Séléné', type: 'arme', rarete: 'epique' },
  styx:     { nom: 'Faux du Styx', type: 'arme', rarete: 'epique' },
  hecate:   { nom: 'Bâton d\'Hécate', type: 'arme', rarete: 'legendaire' },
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
  normal:    { nom: 'Normal',    c: '#7dffa0', dit: 'Le rêve tel que tu le connais.', ennemis: [1, 25], conseil: 'niveau 1 à 25', nombre: 0, vie: 1, degats: .65, bossVie: 1, bossDegats: .57, lueurs: 1,
    coffre: { commun: 25, rare: 40, epique: 25, legendaire: 10 }, boss: { commun: 0, rare: 55, epique: 33, legendaire: 12 }, defunts: { commun: 40, rare: 36, epique: 18, legendaire: 6 } },
  difficile: { nom: 'Difficile', c: '#ff9a3c', dit: 'Ennemis plus nombreux et plus forts, meilleur butin.', ennemis: [26, 26], conseil: 'à partir du niveau 25, bien équipé', meduse: true, nombre: .25, vie: 1.05, degats: .7, bossVie: 1, bossDegats: .54, lueurs: 1.4,
    coffre: { commun: 15, rare: 38, epique: 31, legendaire: 16 }, boss: { commun: 0, rare: 42, epique: 38, legendaire: 20 }, defunts: { commun: 28, rare: 38, epique: 24, legendaire: 10 } },
  extreme:   { nom: 'Extrême',   c: '#ff5a6e', dit: 'Des failles s\'ouvrent n\'importe où et déversent des ennemis. Le plus beau butin.', ennemis: [58, 58], conseil: 'à partir du niveau 50, avec de l\'équipement légendaire', meduse: true, risque: true, nombre: .5, vie: 1.3, degats: .96, bossVie: 1.62, bossDegats: 1.11, lueurs: 1.7, failles: true,
    coffre: { commun: 5, rare: 33, epique: 38, legendaire: 24 }, boss: { commun: 0, rare: 28, epique: 42, legendaire: 30 }, defunts: { commun: 15, rare: 37, epique: 32, legendaire: 16 } },
};
// Le butin des ennemis de base, le même dans tous les modes. Le beau butin est dans les coffres, les tombes et chez les boss : explorer doit payer plus que tuer en boucle.
// objet et ame = chance par ennemi battu de lâcher une arme ou une armure, ou une invocation. raretes = chances de rareté de l'objet, en %. defunts = raretés d'invocation permises.
const BUTIN_ENNEMI = { objet: .025, ame: .02, raretes: { commun: 90, rare: 10, epique: 0, legendaire: 0 }, defunts: ['commun'] };
// Ce que chaque niveau ajoute aux ennemis et au Minotaure (.32 = +32 % de la valeur de départ par niveau).
// bossVie2 : le Minotaure gagne de plus en plus de vie par niveau, pour rester abordable au début.
const PAR_NIVEAU = { vie: .32, degatsDebut: .75, degats: .18, bossVie: .5, bossVie2: .005, bossDebut: 1.2, bossDegats: .15 };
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
  empuse:   { nom: 'Empuse', vie: 36, deg: 9, vit: 24, portee: 74, cad: 2.3, prep: .5, att: 'flamme', tir: true, des: 2, poids: 13, haut: 33, eclats: ['#ff7a3c', '#ffd84a', '#8a5ac8'] },
  // Ceux que Méduse appelle : on ne les croise que dans sa tanière.
  serpent:  { nom: 'Serpent', vie: 14, deg: 6, vit: 52, portee: 30, cad: 1.7, prep: .38, att: 'morsure', bond: true, des: 99, haut: 16, eclats: ['#5fae4a', '#c8e88a', '#2a4a2c'] },
  centaure: { nom: 'Centaure', vie: 36, deg: 8, vit: 34, portee: 84, cad: 2.5, prep: .55, att: 'fleche', tir: true, des: 2, poids: 11, haut: 35, eclats: ['#a5673c', '#3a2216', '#ffd84a'] },
  cyclope:  { nom: 'Cyclope', vie: 72, deg: 12, vit: 22, portee: 24, cad: 2.3, prep: .75, att: 'massue', gros: true, des: 2, poids: 8, haut: 42, eclats: ['#c98a72', '#6b4a2e', '#fff'] },
  // Le gardien des Enfers : un seul par donjon, dans une salle éloignée.
  cerbere:  { nom: 'Cerbère', vie: 110, deg: 8, vit: 40, portee: 34, cad: 1.9, prep: .45, att: 'morsure', bond: true, feu: true, gros: true, haut: 40, eclats: ['#4a3a5e', '#e5484d', '#ffd84a'] },
};
const BOSS = { nom: 'Le Minotaure', vie: 800, deg: 16, vit: 30, defunts: ['rare', 'epique', 'legendaire'] };
// Méduse, le boss secret. Sa quête est cachée dans chaque rêve des modes qui ont meduse: true (MODES), jamais en normal.
// statues = nombre à examiner, la première ouvre la quête et la dernière ouvre le trou (SECRETS, dans monde-grec.js, doit suivre). pierre = secondes changé en pierre, peau = part des dégâts reçus pendant ce temps.
// recharge = secondes entre deux usages de chaque pouvoir. serpents = nombre par coin de la grotte. rochers = nombre par saut, degatsRocher = force d'un rocher par rapport à un coup normal. defunts = raretés possibles de l'invocation gagnée.
const MEDUSE = { nom: 'Méduse', vie: 800, deg: 17, vit: 30, statues: 3, pierre: 6, peau: .5, recharge: { rayon: 10, serpents: 17, saut: 12 }, serpents: 1, rochers: 9, degatsRocher: 2, defunts: ['epique', 'legendaire'] };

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
  '#m.......#',
  '#........#',
  '####DD####',
];

// ---------- l'apparence du héros, choisie en début de partie ----------
// Elle ne change rien aux combats. h = couleur des cheveux ; p.c = couleur principale de la tenue, p.d = seconde couleur (jambes, bordures).
const GENRES = { homme: 'Homme', femme: 'Femme' };
const COIFFURES = {
  homme: {
    court:   { nom: 'Court', coif: 'court', h: '#6b4430' },
    pics:    { nom: 'En pics', coif: 'pics', h: '#e8b640' },
    boucles: { nom: 'Bouclé', coif: 'boucles', h: '#3a2c3c' },
    milong:  { nom: 'Mi-long', coif: 'milong', h: '#b0562c' },
  },
  femme: {
    long:    { nom: 'Long', coif: 'long', h: '#6b4430' },
    queue:   { nom: 'Queue de cheval', coif: 'queue', h: '#e8b640' },
    carre:   { nom: 'Carré', coif: 'carre', h: '#3a2c3c' },
    chignon: { nom: 'Chignon', coif: 'chignon', h: '#b0562c' },
  },
};
const TENUES = {
  ville:   { nom: 'Ville', p: { c: '#d8424c', d: '#3f5c9c' }, look: { habit: 'ville', pull: '#f4f0ff', bottes: '#e8e4f0' } },
  futur:   { nom: 'Futuriste', p: { c: '#dfe6f6', d: '#2c3a78' }, look: { habit: 'futur', neon: '#2ff0e0', bottes: '#3a4a94' } },
  antique: { nom: 'Antique et médiéval', p: { c: '#f2e6c8', d: '#7a5236' }, look: { habit: 'antique', cape: '#2f8a5c', bord: '#c23a3a', bottes: '#5a3826' } },
  necro:   { nom: 'Nécro\u00ADmancien', p: { c: '#5638b0', d: '#ff5c96' }, look: { habit: 'robe', echarpe: true, capuchon: true } },
  // Les tenues à trouver dans les rêves (celles qui ont une rareté), puis à porter au miroir. ref = le jeu auquel elles font un clin d'oeil. Dessins dans tenues-heros.js.
  bois:       { nom: 'Tunique des bois', rarete: 'commun', ref: 'Zelda', p: { c: '#5f8a3a', d: '#6a4a30' }, look: { habit: 'modele', modele: 'bois', manche: '#8a5a34', bottes: '#8a5230' } },
  temps:      { nom: 'Tunique du temps', rarete: 'rare', ref: 'Zelda', p: { c: '#2f4a8c', d: '#e8e0f0' }, look: { habit: 'modele', modele: 'temps', chapeautee: true, manche: '#f2ecdc', bottes: '#7a4a2a' } },
  plaines:    { nom: 'Tunique des plaines', rarete: 'rare', ref: 'Zelda', p: { c: '#3a9ad8', d: '#c8b088' }, look: { habit: 'modele', modele: 'plaines', manche: '#c8b088', bottes: '#7a4a2a' } },
  ciel:       { nom: 'Habit des îles du ciel', rarete: 'legendaire', ref: 'Zelda', p: { c: '#3f7f76', d: '#8a6a48' }, look: { habit: 'modele', modele: 'ciel', manche: '#f7cda6', necrose: '#2fa08c', lueur: '#9affd8', bottes: '#6a4a30' } },
  androide:   { nom: 'Noir d\'androïde', rarete: 'legendaire', ref: 'NieR', p: { c: '#24242e', d: '#1c1c26' }, look: { habit: 'modele', modele: 'androide', bottes: '#15151d' } },
  frere:      { nom: 'Habit du grand frère', rarete: 'commun', ref: 'NieR', p: { c: '#4a4a58', d: '#5a4a40' }, look: { habit: 'modele', modele: 'frere', manche: '#f7cda6', bottes: '#3a2c28' } },
  pacte:      { nom: 'Cape du pacte', rarete: 'epique', ref: 'Drakengard', p: { c: '#3a3442', d: '#4a3a34' }, look: { habit: 'modele', modele: 'pacte', cape: '#8a1a24', bottes: '#2a2024' } },
  fleur:      { nom: 'Blanc à la fleur', rarete: 'epique', ref: 'Drakengard', p: { c: '#f4f0f4', d: '#e4d8d8' }, look: { habit: 'modele', modele: 'fleur', bottes: '#c8bcc8' } },
  prince:     { nom: 'Cape du prince', rarete: 'rare', ref: 'Fire Emblem', p: { c: '#3a5fc0', d: '#e8ecf8' }, look: { habit: 'modele', modele: 'prince', cape: '#2a48a8', bottes: '#5a78c8' } },
  capitaine:  { nom: 'Cape du capitaine', rarete: 'commun', ref: 'Fire Emblem', p: { c: '#3a4a7a', d: '#8a7a5a' }, look: { habit: 'modele', modele: 'capitaine', cape: '#b8342c', bottes: '#6a4a30' } },
  stratege:   { nom: 'Manteau du stratège', rarete: 'epique', ref: 'Fire Emblem', p: { c: '#3f2d5a', d: '#d0c4b0' }, look: { habit: 'modele', modele: 'stratege', capuchon: true, bottes: '#5a4034' } },
  os:         { nom: 'Prêtre des os', rarete: 'rare', ref: 'Diablo', p: { c: '#34343a', d: '#3a3430' }, look: { habit: 'modele', modele: 'os', cape: '#3f5244', bottes: '#2a2422' } },
  traqueur:   { nom: 'Traqueur de démons', rarete: 'epique', ref: 'Diablo', p: { h: '#3f2f4c', c: '#3a2c44', d: '#2a2230' }, look: { habit: 'modele', modele: 'traqueur', tete: 'capuche', yeux: '#ff7a3c', lueur: '#ffb070', cape: '#8a1c2c', bottes: '#241a2a' } },
  ange:       { nom: 'Ange de justice', rarete: 'legendaire', ref: 'Diablo', p: { h: '#f0ead8', c: '#f0ead8', d: '#d8a848' }, look: { habit: 'robe', modele: 'ange', tete: 'capuche', bottes: '#c8a050' } },
  dragon:     { nom: 'Cri du dragon', rarete: 'rare', ref: 'Skyrim', p: { c: '#6a6a72', d: '#5a4634' }, look: { habit: 'modele', modele: 'dragon', chapeautee: true, manche: '#f7cda6', bottes: '#8a6a4c' } },
  ombre:      { nom: 'Main de l\'ombre', rarete: 'epique', ref: 'Skyrim', p: { h: '#33222a', c: '#33222a', d: '#3f2830' }, look: { habit: 'modele', modele: 'ombre', tete: 'capuche', bottes: '#241418' } },
  neiges:     { nom: 'Mage des neiges', rarete: 'commun', ref: 'Skyrim', p: { c: '#5a80a8', d: '#d8c49a' }, look: { habit: 'robe', modele: 'neiges', bottes: '#6a4a34' } },
};
// Chances de trouver une tenue : par coffre ouvert, par ennemi battu, et en battant le Minotaure ou Méduse. raretes = poids de chaque rareté. Jamais de doublon.
const BUTIN_TENUE = { coffre: .12, ennemi: .003, boss: .25, raretes: { commun: 45, rare: 32, epique: 17, legendaire: 6 } };
const APPARENCE = { genre: 'homme', coiffure: 'court', tenue: 'necro' }; // proposée au départ

const INTRO = [
  ['', 'La grande ville, les mails de minuit, le café froid. Et un matin, plus de batterie.', 'triste'],
  ['', 'Alors tu as pris le bus jusqu\'au village de ton enfance.', 'question'],
  ['', 'Ta maison a le toit rouge. Ton vieux lit t\'attend. Et il paraît qu\'on y rêve beaucoup.', 'joie'],
];

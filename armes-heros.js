// ============================================================
// LES ARMES DU HÉROS : un dessin et des effets pour chaque arme de OBJETS (donnees.js).
// La rareté fait la beauté : commun simple, rare plus travaillé, épique très sombre et animé, légendaire spectaculaire.
// Le +10 ne change pas le dessin : il ajoute un éclat par-dessus, le même principe pour toutes les armes.
// Rien ici ne touche aux dégâts ni à la portée.
// Pour ajouter une arme : une ligne dans OBJETS, une entrée dans STYLE et une dans PETITES. GRANDES (le dessin pendant le coup) agrandit PETITES si rien n'est prévu,
// et le dessin reçoit alors G = true pour ajouter des détails.
// ============================================================
{
const { R, forge, cache, mk, rot, white, RT } = PIX;
const BOIS = '#9a6238', OR = '#f2b93a', BRONZE = '#d08a3e', NUIT = '#2a1a3e';
// t = traînée du coup (bord, milieu, fond), large = épaisseur de la traînée, bouts = particules, lame = [manche, joint, lame] des faux lancées par les effets,
// plus = couleur du +10, motif = ce qui s'en échappe. sillon = seconde traînée fine. Épiques et légendaires : halo = couleur de la lueur, fantome = ce qui suit le coup, sol = effet au sol (SOLS).
const STYLE = {
  baton:    { t: ['#fff3d6', '#c79a62', '#7a5232'], large: .5, bouts: ['#d8b27a', '#fff3d6'], lame: [BOIS, '#7a5232', '#e8d4a8'], plus: '#a8f070', motif: 'feuille' },
  faucille: { t: ['#fff0c8', '#e0a050', '#8f5426'], large: .65, bouts: ['#e0a050', '#fff0c8'], lame: [BOIS, '#8f5426', '#f0bc70'], plus: '#ffa040', motif: 'braise' },
  lance:    { t: ['#ffffff', '#7fd0ff', '#2a5fc8'], large: .9, bouts: ['#7fd0ff', '#ffffff', '#2a5fc8'], lame: ['#4a5a8a', '#2a5fc8', '#cfeaff'], plus: '#6fe8ff', motif: 'foudre', sillon: true },
  sceptre:  { t: ['#e6b0ff', '#7a24b8', '#12081f'], large: 1.25, bouts: ['#c04aff', '#4a1470', '#12081f'], lame: ['#1c1228', '#c04aff', '#5a2a86'], plus: '#d06aff', motif: 'flamme', halo: '#9a3aff', fantome: 'crane', sol: 'flammes' },
  cronos:   { t: ['#fffbe0', '#ffd04a', '#d06a1e'], large: 1.4, bouts: ['#ffd04a', '#fffbe0', '#ff9a3c'], lame: ['#f4ead0', '#ff9a3c', '#ffe08a'], plus: '#fff0a0', motif: 'sable', halo: '#ffb83a', sol: 'cadran', rayons: '#ffe08a' },
  // communes
  femur:    { t: ['#fffaf0', '#d8ccb0', '#8a7e6a'], large: .5, bouts: ['#fff6dd', '#c8b890'], lame: ['#d8ccb0', '#8a7e6a', '#fff6dd'], plus: '#9affd0', motif: 'ame' },
  pelle:    { t: ['#eef2ff', '#a8b0c8', '#6a5a4a'], large: .55, bouts: ['#a8794a', '#c8d0e4'], lame: [BOIS, '#5a6078', '#c8d0e4'], plus: '#ffd860', motif: 'eclat' },
  cierge:   { t: ['#fff3c8', '#f0b860', '#7a5a4a'], large: .5, bouts: ['#ffd890', '#fff3c8'], lame: ['#6a6478', '#4a4458', '#ffe0a0'], plus: '#ffb040', motif: 'braise' },
  baguette: { t: ['#f8ecff', '#b89ad8', '#5a4080'], large: .45, bouts: ['#d8c0f0', '#ffffff'], lame: ['#7a4a34', '#5a4080', '#d8c0f0'], plus: '#e0a0ff', motif: 'etoile' },
  balai:    { t: ['#fff3d0', '#d8a850', '#8a6430'], large: .7, bouts: ['#d8a850', '#fff3d0'], lame: [BOIS, '#7a3a8a', '#e8c070'], plus: '#a8f070', motif: 'feuille' },
  // rares
  lanterne: { t: ['#f0fff8', '#6adfb0', '#1f6a5a'], large: .9, bouts: ['#6affc0', '#f0fff8', '#2a8a70'], lame: ['#4a3a34', '#1f6a5a', '#a0ffd8'], plus: '#6affc0', motif: 'ame' },
  braise:   { t: ['#fff0b0', '#ff8a3c', '#a8281c'], large: .95, bouts: ['#ffb84a', '#ff6a2c', '#fff0b0'], lame: ['#4a2a2a', '#a8281c', '#ffb070'], plus: '#ff7a30', motif: 'braise' },
  passeur:  { t: ['#ffffff', '#d85a70', '#6a1428'], large: 1, bouts: ['#e0405a', '#ffffff', '#8a1830'], lame: ['#3a2a34', '#a01c34', '#eef2ff'], plus: '#ff5a74', motif: 'goutte' },
  corbeau:  { t: ['#e4e8ff', '#5a6ac8', '#1c1c44'], large: .9, bouts: ['#5a6ac8', '#1c1c44', '#e4e8ff'], lame: ['#3a3458', '#1c1c44', '#8a9aec'], plus: '#8a9aff', motif: 'plume' },
  // épiques : l'une lumineuse, l'autre sombre
  lune:     { t: ['#ffffff', '#a4ccff', '#4a58d0'], large: 1.2, bouts: ['#ffffff', '#b8dcff', '#fff3b0'], lame: ['#e8ecfa', '#8a90f0', '#ffffff'], plus: '#e8f4ff', motif: 'etoile', halo: '#a8d0ff', fantome: 'lune', sol: 'lunes', fond: ['#7a9ae8', '#2c3a86'] },
  styx:     { t: ['#b0ffe0', '#1c8a74', '#04140f'], large: 1.3, bouts: ['#5affd0', '#0e4a40', '#04140f'], lame: ['#14222a', '#5affd0', '#1f7a6a'], plus: '#5affd0', motif: 'flamme', halo: '#1fd0a0', fantome: 'ame', sol: 'flammes', fond: ['#0f4a44', '#04140f'] },
  // légendaire
  hecate:   { t: ['#fff0ff', '#e04ae8', '#3a1a90'], large: 1.4, bouts: ['#ff6af0', '#4af0e8', '#ffffff'], lame: ['#2a1c44', '#4af0e8', '#f08aff'], plus: '#7afff4', motif: 'torche', halo: '#d04aff', sol: 'cercle', fond: ['#7a2aa0', '#141044'], rayons: '#7afff4' },
};
const style = id => STYLE[id] || STYLE.baton;

// Un repère posé le long de l'arme : u va du pied (0) à la pointe, v part sur le côté de la lame. s = -1 retourne la lame.
const repere = (P, x, y, a, s = 1, k = 1) => { const c = Math.cos(a), d = Math.sin(a), pt = (u, v) => [x + k * (u * c + s * v * d), y + k * (u * d - s * v * c)]; return {
  m: (a1, b1, a2, b2, r, r2, col, o) => P.m(...pt(a1, b1), ...pt(a2, b2), r * k, r2 * k, col, o), t: (l, col, o) => P.t(l.map(p => pt(...p)), col, o),
  e: (u, v, ru, rv, col, o = {}) => P.e(...pt(u, v), ru * k, rv * k, col, { ...o, a }), p: (u, v, col) => P.p(...pt(u, v), col), l: (a1, b1, a2, b2, col) => P.l(...pt(a1, b1), ...pt(a2, b2), col) }; };
// Une lame courbe : du point p0 à la pointe p2, bombée vers p1, creusée vers p3.
const croissant = (p0, p1, p2, p3, base) => { const q = (a, b, c, t) => [0, 1].map(i => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * b[i] + t * t * c[i]), l = []; for (let i = 0; i <= 10; i++) l.push(q(p0, p1, p2, i / 10)); for (let i = 9; i >= 0; i--) l.push(q(base, p3, p2, i / 10)); return l; };
// Une lune : un cercle de rayon r, mordu par un cercle de rayon r2 décalé de d (vers la pointe, ou de côté avec a).
const quartier = (cu, cv, r, d, r2, a = 0) => { const D = Math.abs(d), x = (D * D + r * r - r2 * r2) / (2 * D), z = Math.acos(Math.max(-1, Math.min(1, x / r))), z2 = Math.acos(Math.max(-1, Math.min(1, (x - D) / r2))), b = a + (d < 0 ? Math.PI : 0), l = [];
  for (let i = 0; i <= 18; i++) { const q = b + z + (6.2832 - 2 * z) * i / 18; l.push([cu + Math.cos(q) * r, cv + Math.sin(q) * r]); } for (let i = 0; i <= 14; i++) { const q = b - z2 - (6.2832 - 2 * z2) * i / 14; l.push([cu + Math.cos(b) * D + Math.cos(q) * r2, cv + Math.sin(b) * D + Math.sin(q) * r2]); } return l; };
const ACIER = { n: [-.4, -.6] }, B = { brille: 1, trait: 1 };

// ---------- dans la main, environ 26 pixels de long ----------
const PETITES = {
  baton: Q => { Q.m(0, 0, 21, .4, .9, 1.1, BOIS); Q.e(22.6, .4, 2, 2, '#a8703f', { brille: 1 }); Q.m(17, 0, 19.4, -2.2, .7, .5, BOIS); Q.p(11, 0, '#6b3f22'); },
  faucille: Q => { Q.m(3, 0, 13, 0, 1, 1, BOIS); Q.t(croissant([12, -1], [26, -3], [23, 9], [22, 0], [13, 1.4]), BRONZE, ACIER); Q.p(12, 0, '#7a4a22'); },
  lance: Q => { Q.m(0, 0, 18, 0, .9, .9, '#4a5a8a'); for (const u of [3, 9]) Q.m(u, 0, u + 1, 0, 1.2, 1.2, '#c8d4f0'); Q.m(17, 1, 12, 4, .8, .5, '#3a7af0'); Q.t([[18, -.6], [20, -3.2], [25, -2.8], [27, -.8], [21, -.4]], '#dcefff', ACIER); Q.t([[18, .6], [20, 3.4], [26, 3], [30, 1], [21, .6]], '#a8d4ff', ACIER); Q.e(18.6, 0, 1.7, 1.7, '#3a9aff', { brille: 1 }); Q.p(19, 0, '#ffffff'); },
  sceptre: Q => { Q.m(0, 0, 18, 0, 1.1, 1.1, NUIT); Q.p(6, 0, '#9a3ad8'); Q.p(12, 0, '#9a3ad8'); Q.e(0, 0, 1.4, 1.4, '#5a2a86');
    for (const s of [-1, 1]) Q.t(croissant([17, s], [19, s * 7.6], [28, s * 3], [20, s * 4], [19, s * .4]), '#3a2456', ACIER); Q.e(21.4, 0, 2.7, 2.6, '#a83aec', { brille: 1 }); Q.p(22, 0, '#ffe0ff'); Q.p(27, 3, '#d08aff'); Q.p(27, -3, '#d08aff'); },
  cronos: Q => { Q.m(0, 0, 25, 0, 1.1, 1.1, '#f0e2bc'); for (const u of [2, 8, 14]) Q.m(u, 0, u + 1, 0, 1.4, 1.4, OR); Q.t([[24, -1], [27.6, -2.4], [26, 0]], '#ffd04a', ACIER);
    Q.t(croissant([26, -1], [32, 13], [12, 16], [24, 11], [20.6, .6]), '#ffe9a8', ACIER); Q.t(croissant([23, 0], [26, 11], [13.4, 15.4], [23.4, 10.6], [20.6, .6]), '#f08a2c', { ton: 3 }); Q.e(22.4, 0, 2.5, 2.5, OR, { brille: 1 }); Q.p(22.4, 0, '#fffbe0'); },
  femur: (Q, G) => { const O = '#f0e6c8'; Q.m(2, 0, 20, 0, 1.2, 1.4, O, { brille: 1 }); for (const v of [-1.7, 1.7]) { Q.e(22, v, 2.3, 2, O, { brille: 1, trait: v > 0 }); Q.e(1.4, v * .7, 1.5, 1.3, O); } Q.l(12, -1, 14, 1, '#a89a78'); if (G) { Q.l(8, 0, 10, -1, '#a89a78'); Q.l(17, 1, 18, -1, '#a89a78'); Q.p(23, 2, '#c8b890'); } },
  pelle: (Q, G) => { Q.m(0, 0, 17, 0, .9, .9, BOIS); Q.m(0, -2, 0, 2, .9, .9, '#6b3f22'); Q.t([[16, -2.6], [23, -3], [26.6, 0], [23, 3], [16, 2.6]], '#98a2ba', ACIER); Q.l(17, 0, 22, 0, '#5a6078'); Q.p(25, 1, '#7a5232'); Q.p(24, 2, '#7a5232'); Q.p(25, -1, '#7a5232'); if (G) { Q.t([[24, -2.2], [26.6, 0], [24, 2.2], [23, 0]], '#7a5232', { ton: 2 }); Q.l(17, -2, 22, -2.4, '#eef2ff'); } },
  cierge: (Q, G) => { Q.m(0, 0, 17, 0, .9, .9, '#6a6478'); if (G) for (const u of [4, 10]) Q.e(u, 0, 1, 1.6, '#8a84a0'); Q.m(17.4, -2.6, 17.4, 2.6, .8, .8, '#8a84a0', { trait: 1 }); Q.m(18.6, 0, 22.6, 0, 1.6, 1.4, '#f4ead0'); Q.p(20, 1.4, '#d8c8a0'); Q.e(24.8, 0, 1.6, 1, '#ffb84a', { ton: 4 }); Q.p(24.4, 0, '#fffbe0'); },
  baguette: (Q, G) => { Q.m(1, 0, 24, 0, 1.6, .6, '#7a4a34'); Q.m(2, 0, 7, 0, 1.7, 1.5, '#5a4080'); for (const u of [10, 14, 18]) Q.p(u, G ? .6 : 0, '#c98d55'); Q.m(13, 0, 15, 2, .7, .4, '#7a4a34'); Q.p(24.6, 0, '#f8ecff'); if (G) { Q.e(8, 0, .8, 1.7, '#d8a850'); Q.l(3, -1, 6, 1, '#a88ad0'); } },
  balai: (Q, G) => { Q.m(0, 0, 15, 0, .9, .9, BOIS); Q.t([[14, -1], [17, -2.6], [26, -4], [27, -1], [25.4, 0], [27, 2], [26, 4], [17, 2.6], [14, 1]], '#d8a850', { trait: 1 }); for (const v of [-1, 0, 1]) Q.l(18, v, 25, v * 2.4, '#8a6430'); Q.m(16, -1.6, 16, 1.6, .8, .8, '#7a3a8a'); if (G) { Q.l(18, -1.8, 25, -3, '#ffe0a0'); Q.l(18, .6, 24, 1.4, '#ffe0a0'); } },
  lanterne: (Q, G) => { Q.m(0, 0, 25, 0, 1, .9, '#5a4238'); for (const u of [4, 12]) Q.p(u, 0, '#c8a070'); Q.m(25, 0, 25, -4, .8, .7, '#8a94b8'); Q.t([[24, -2], [23, -6.4], [17, -6.8], [16, -1.6]], '#2a5a54', { trait: 1 }); Q.e(20, -4.2, 2.4, 1.7, '#6affc0', { ton: 4 }); Q.p(20.4, -4.2, '#ffffff'); if (G) { Q.l(16.4, -2.4, 16.4, -6, '#d8a850'); Q.l(23.4, -2.4, 23.4, -6, '#d8a850'); Q.p(21, -3.6, '#ffffff'); } },
  braise: (Q, G) => { Q.m(0, 0, 18, 0, 1, 1.1, '#5a3430'); for (const u of [3, 8, 13]) Q.p(u, 0, '#ff8a3c'); Q.t([[18.4, 0], [22, -2.9], [28, 0], [22, 2.9]], '#ff6a2c', { trait: 1, brille: 1 }); Q.l(20, 0, 25, 0, '#ffe08a'); for (const v of [-1, 1]) { Q.m(17, v, 19.6, v * 3.4, .9, .8, '#4a2626'); Q.m(19.6, v * 3.4, 23, v * 3.2, .8, .4, '#4a2626'); } if (G) { Q.l(21, -1.6, 24, -1, '#fff0b0'); Q.e(1, 0, 1.3, 1.5, '#c8402a'); Q.l(6, -.6, 7, .6, '#ff8a3c'); Q.l(15, -.6, 16, .6, '#ff8a3c'); } },
  passeur: (Q, G) => { Q.m(0, 0, 25, 0, 1, 1, '#4a3440'); for (const u of [5, 15]) Q.p(u, 0, '#c83a54'); Q.t(croissant([25.6, -1.2], [31, 11], [14, 15], [24, 10], [21, .6]), '#dfe6f6', { ...ACIER, trait: G }); if (G) Q.t(croissant([23.6, 0], [26, 9.6], [15.4, 14.2], [23.6, 9.6], [21.6, .6]), '#b0283f', { ton: 3 }); Q.e(23, 0, 1.8, 1.8, '#c02a48', { brille: 1 }); Q.m(20, -.6, 15, -3, .8, .5, '#c02a48'); },
  corbeau: (Q, G) => { Q.m(0, 0, 19, 0, 1, 1, '#443c68'); for (const [u, v] of [[16, -4], [13.6, -3.4]]) Q.t([[18, -.6], [u + 1, v], [u - 2, v - .6], [16, 0]], '#4a5ab8', { trait: 1 }); Q.e(22, 0, 3, 2.8, '#f0e8d8', { trait: 1, brille: 1 }); Q.t([[24, 1.6], [21.6, 7.6], [20, 2]], '#d8c8a8', { trait: 1 }); Q.p(22.6, .8, '#1c1c44'); Q.p(22, .8, '#1c1c44'); if (G) { Q.e(22.4, .6, 1, .9, '#1c1c44'); Q.p(22.6, .4, '#8a9aff'); Q.l(21.4, 3, 21.6, 6, '#a89878'); for (const u of [4, 9]) Q.e(u, 0, .8, 1.5, '#8a9aec'); } },
  lune: (Q, G) => { Q.m(0, 0, 18, 0, 1, 1, '#e4e8fa', { brille: 1 }); for (const u of [3, 9, 15]) Q.e(u, 0, .8, 1.5, '#a8b4f0'); Q.t(quartier(22.4, 0, 6, 2.6, 4.7), '#f4f8ff', { ...ACIER, trait: 1 }); Q.e(23.6, 0, 1.9, 1.9, '#9ad0ff', { brille: 1 }); Q.p(24, 0, '#ffffff'); Q.p(0, 0, '#fff3b0'); if (G) { Q.t(quartier(22.4, 0, 5.4, 1.4, 4.9), '#fff3c0', { ton: 4 }); Q.l(16, -1.6, 13, -4, '#c8d8ff'); Q.l(16, 1.6, 13, 4, '#c8d8ff'); Q.p(13, -4, '#ffffff'); Q.p(13, 4, '#ffffff'); Q.e(28, 0, .8, .8, '#ffffff', { ton: 4 }); } },
  styx: (Q, G) => { Q.m(0, 0, 25, 0, 1.1, 1.1, '#1c3038'); for (const u of [3, 9, 15]) Q.p(u, 0, '#5affd0'); Q.t(croissant([26, -2], [33, 12], [12, 16], [24, 10], [20, .6]), '#1c4a4c', { ...ACIER, trait: 1 }); Q.t(croissant([23, 0], [26, 10.4], [13, 15.4], [24, 9.6], [20.6, .6]), '#5affd0', { ton: 4 }); for (const u of [24, 27]) Q.t([[u - 1, -1], [u + 2.4, -4.4], [u + 1, 0]], '#1c4a4c', { trait: G }); Q.e(22, 0, 2.4, 2.3, '#c8e8dc', { trait: 1 }); Q.p(22.4, 1, '#04140f'); Q.p(22.4, -1, '#04140f'); if (G) { Q.e(22.8, 1, .8, .7, '#04140f', { ton: 0 }); Q.e(22.8, -1, .8, .7, '#04140f', { ton: 0 }); Q.l(20.4, -1, 20.4, 1, '#04140f'); Q.l(6, -1, 8, 1, '#2a8a78'); Q.l(12, -1, 14, 1, '#2a8a78'); } },
  hecate: (Q, G) => { Q.m(0, 0, 18, 0, 1.1, 1.1, '#3a2a62', { brille: 1 }); for (const u of [3, 9, 15]) Q.e(u, 0, .8, 1.6, '#c8d0f0'); for (const v of [-1, 1]) { Q.t(quartier(22.4, v * (G ? 6 : 5), G ? 4.8 : 3.8, v * 2.4, G ? 4.2 : 3.4, Math.PI / 2), '#e8ecff', { ...ACIER, trait: 1 }); if (G) Q.e(22.4, v * 8.6, 1.1, 1.1, v > 0 ? '#4af0e8' : '#ff6af0', { brille: 1 }); } Q.e(22.4, 0, 3.4, 3.2, '#f0a0ff', { brille: 1, trait: 1 }); Q.p(23, 0, '#ffffff'); Q.t([[25.4, -1.2], [29, 0], [25.4, 1.2]], '#4af0e8', { trait: 1 });
    if (G) { Q.e(22.4, 0, 1.9, 1.8, '#4af0e8', { brille: 1 }); Q.e(22.6, 0, .8, 1.4, '#1a1044', { ton: 0 }); Q.l(5, -1, 7, 1, '#e04ae8'); Q.l(11, -1, 13, 1, '#4af0e8'); } },
};
const petite = id => PETITES[id] || PETITES.baton;
// Dans la main, bras levé ; dash = pendant l'esquive ; plante = fichée au sol pendant le Réveil.
const enMain = (P, id) => petite(id)(repere(P, 25.4, 30.4, -Math.PI / 2));
const enDash = (P, id, cote) => petite(id)(cote ? repere(P, 27, 27, Math.PI + .255) : repere(P, 29, 25, Math.PI + .43, -1));
const plante = (P, id) => petite(id)(repere(P, 9.4, 36, -Math.PI / 2, 1, .92));

// ---------- pendant le coup : à plat, pointe vers la droite, lame vers le bas. [largeur, hauteur, main x, main y, dessin] ----------
const GRANDES = {
  baton: [40, 14, 3, 7, P => { P.m(2, 7, 31, 7.4, 1.5, 1.9, BOIS, { brille: 1 }); P.m(23, 7, 27, 2.4, 1.1, .7, BOIS); P.e(34, 7.4, 4, 3.6, '#a8703f', B); P.p(33, 7, '#6b3f22'); P.p(35, 8, '#6b3f22'); for (const x of [6, 8, 10]) P.r(x, 6, 1, 3, '#e0c090'); P.r(1, 6, 2, 3, '#8a94b8'); }],
  faucille: [40, 28, 3, 7, P => { P.m(2, 7, 17, 7, 1.7, 1.5, BOIS, { brille: 1 }); for (const x of [5, 9]) P.r(x, 6, 1, 3, '#6b3f22'); P.t(croissant([16, 4.6], [40, 1], [33, 25], [33, 8], [17, 9.4]), BRONZE, B); P.r(15, 5, 2, 5, '#8f5426'); for (let i = 0; i < 9; i++) P.p(23 + i * 1.3, 8.4 + i * i * .1, '#ffe2a8'); }],
  lance: [44, 20, 3, 10, P => { P.m(1, 10, 26, 10, 1.4, 1.4, '#4a5a8a', { brille: 1 }); for (const x of [4, 12, 20]) { P.r(x, 8, 2, 5, '#c8d4f0'); P.r(x, 12, 2, 1, '#7a86b0'); }
    P.t([[24, 11], [18, 13], [13, 18], [17, 17], [20, 19], [25, 13]], '#3a7af0', { trait: 1 }); P.t([[26, 9], [28, 3.4], [35, 3], [39, 7.6], [30, 8.8]], '#dcefff', { ...B, ...ACIER }); P.t([[26, 11], [28, 17], [36, 16], [43, 10.6], [30, 11]], '#a8d4ff', { ...B, n: [-.2, -.2] }); P.l(29, 5, 35, 4.4, '#ffffff'); P.l(29, 15, 36, 14.4, '#ffffff'); for (const x of [31, 34, 37]) P.p(x, 9 + x % 2, '#6fe8ff'); P.e(26.4, 10, 2.9, 2.9, '#2a7af0', B); P.p(26, 9, '#ffffff'); }],
  sceptre: [44, 30, 3, 15, P => { P.m(1, 15, 25, 15, 1.6, 1.8, NUIT, { brille: 1 }); for (const x of [5, 11, 17]) { P.r(x, 13, 2, 5, '#4a2a6e'); P.p(x, 15, '#d08aff'); } P.e(1.6, 15, 1.6, 2, '#7a3ab0');
    for (const s of [-1, 1]) { P.t(croissant([22, 15 + s * 1.4], [25, 15 + s * 16], [42, 15 + s * 8], [29, 15 + s * 9], [26, 15 + s]), '#3a2060', { ...B, n: [-.2, -.5] }); P.l(28, 15 + s * 9.6, 38, 15 + s * 8, '#b060f0'); P.t([[25, 15 + s * 8], [22, 15 + s * 13], [28, 15 + s * 10.4]], '#241436', { trait: 1 }); P.p(41, 15 + s * 8, '#ffe0ff'); }
    P.e(29, 15, 4.8, 4.6, '#d8c8e8', B); P.r(30, 11, 2, 2, '#e84aff'); P.r(30, 17, 2, 2, '#e84aff'); P.r(32, 14, 1, 2, '#2a1a3e'); P.t([[32.6, 12.6], [36, 13], [36, 17.4], [32.6, 17.8]], '#b8a4cc', { trait: 1 }); P.l(35, 13, 35, 16, '#2a1a3e'); }],
  cronos: [44, 36, 3, 9, P => { P.m(1, 9, 32, 9, 1.6, 1.6, '#f0e2bc', { brille: 1 }); for (const x of [3, 10, 17, 24]) { P.r(x, 7, 2, 5, OR); P.p(x, 7, '#fff6cf'); } P.t([[31, 5], [38, 2], [36, 9]], '#ffd04a', B);
    P.t(croissant([35, 6], [50, 30], [10, 34.6], [34, 29], [26, 10]), '#ffe9a8', { ...B, n: [-.3, -.5] }); P.t(croissant([30, 9], [38, 28], [13, 33.6], [33, 28.4], [26, 10]), '#f08a2c', { ton: 3 }); for (let i = 0; i < 5; i++) P.p(37 - i * i * .5, 15 + i * 3, '#c8641e');
    P.e(30, 9, 5.2, 5.2, OR, B); P.e(30, 9, 3.6, 3.6, '#fffbe0', { ton: 3 }); P.l(30, 9, 30, 6, '#7a3a1a'); P.l(30, 9, 32, 10, '#7a3a1a'); }],
};
// Sans dessin prévu, le petit est agrandi, avec ses détails en plus.
const FAUCHE = ['passeur', 'styx'], agrandie = id => { const h = FAUCHE.includes(id) ? 36 : 28, y = FAUCHE.includes(id) ? 10 : 14; return [46, h, 3, y, P => petite(id)(repere(P, 1.5, y + .5, 0, -1, 1.42), true)]; };
const grande = id => GRANDES[id] ||= agrandie(PETITES[id] ? id : 'baton');
const plate = id => cache('grande' + id, () => forge(...grande(id).slice(0, 2), grande(id)[4]));
const tournee = (id, a, flip) => rot('grande' + id, plate(id), grande(id)[2], grande(id)[3], a, flip);
// Les faux lancées par les effets de l'arme, en 16 positions, aux couleurs de l'arme.
const lame = (n, id) => cache(['lame', id, n & 15].join(), () => { const [a, b, c] = style(id).lame, im = cache('lameplate' + id, () => forge(22, 18, P => { P.m(2, 5, 17, 5, 1.1, 1.1, a); P.t([[14, 3], [18, 3], [18, 7], [14, 7]], b, B); P.t([[17, 3], [21, 8], [18, 14], [11, 17], [15, 12], [16, 7]], c, { ...B, lum: .1 }); }));
  return mk(28, 28, q => q.drawImage(rot('lameplate' + id, im, 12, 7, (n & 15) / 16 * 6.2832), 14 - RT / 2, 14 - RT / 2)); });

// ---------- vignettes : le bouton d'attaque et les fiches du garage ----------
const cerne = (im, cle, c, r) => mk(im.width, im.height, q => { const w = white(im, cle, c); for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (Math.abs(i) + Math.abs(j) <= r) q.drawImage(w, i, j); });
const icone = id => cache('iconearme' + id, () => { const im = forge(28, 28, P => petite(id)(repere(P, 5, 23, -Math.PI / 4, 1, .9))); return mk(28, 28, q => { q.drawImage(cerne(im, 'ia' + id, '#17133a', 1), 0, 0); q.drawImage(im, 0, 0); }); });
// Le grand dessin, retracé en diagonale (sans pixels abîmés par une rotation) pour la fiche.
const diagonale = id => cache('diagonale' + id, () => forge(48, 48, P => { const [w, , hx, hy, f] = grande(id), k = 1.1, c = k * .7071, pt = (x, y) => { x -= hx; y = -(y - hy); return [8 + (x - (hy > 9 ? 0 : 1) + y * -1) * c, 41 - (x + y) * c]; };
  f({ m: (a, b, d, e, r, r2, col, o) => P.m(...pt(a, b), ...pt(d, e), r * k, r2 * k, col, o), t: (l, col, o) => P.t(l.map(p => pt(...p)), col, o), e: (x, y, a, b, col, o = {}) => P.e(...pt(x, y), a * k, b * k, col, { ...o, a: -.785 }),
    p: (x, y, col) => P.p(...pt(x + .5, y + .5), col), l: (a, b, d, e, col) => P.l(...pt(a + .5, b + .5), ...pt(d + .5, e + .5), col), r: (x, y, a, b, col) => P.t([[x, y], [x + a, y], [x + a, y + b], [x, y + b]].map(p => pt(...p)), col, { ton: 3 }) }); }));
const etoile = (g, x, y, r, c) => { x = Math.round(x); y = Math.round(y); r = Math.round(r); if (r < 1) return; R(g, x - r, y, r * 2 + 1, 1, c); R(g, x, y - r, 1, r * 2 + 1, c); if (r > 2) R(g, x - 1, y - 1, 3, 3, c); R(g, x, y, 1, 1, '#ffffff'); };
const vignette = (id, n) => cache(['vignettearme', id, n >= 10].join(), () => mk(48, 48, q => { const S = style(id), im = diagonale(id), k = OBJETS[id].rarete, x = 0, y = 0;
  const fond = { commun: ['#5a5f7a', '#3a3f58'], rare: ['#2f66a8', '#1d3a70'], epique: ['#3a1f58', '#150b24'], legendaire: ['#b8702a', '#4a2030'] }[k], [f1, f2] = S.fond || fond, d = q.createLinearGradient(0, 0, 0, 48); d.addColorStop(0, f1); d.addColorStop(1, f2); q.fillStyle = d; q.fillRect(0, 0, 48, 48);
  if (k === 'legendaire') for (let i = 0; i < 12; i++) for (let r = 12; r < 40; r += 2) { q.globalAlpha = .22; R(q, 26 + Math.cos(i * .5236) * r, 22 + Math.sin(i * .5236) * r, 2, 2, S.rayons); }
  if (k === 'epique') for (const [r, a] of [[19, .25], [14, .3], [9, .4]]) { q.globalAlpha = a; q.fillStyle = S.halo; for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); q.fillRect(30 - w, 18 + j, w * 2, 1); } }
  if (k === 'epique') for (let i = 0; i < 14; i++) { q.globalAlpha = .5; motif(q, S.motif, 6 + i * 17 % 38, 44 - i * 11 % 34, .2 + i % 4 * .15, i, S.t); }
  q.globalAlpha = 1; if (n >= 10) { q.globalAlpha = .45; q.drawImage(cerne(im, 'va' + id, S.plus, 3), x, y); q.globalAlpha = .9; q.drawImage(cerne(im, 'va' + id, S.plus, 1), x, y); q.globalAlpha = 1; } q.drawImage(im, x, y);
  if (k !== 'commun') etoile(q, 37, 9, k === 'rare' ? 2 : 3, k === 'rare' ? '#cfeaff' : S.t[0]); if (n >= 10) for (const [a, b, r] of [[10, 12, 4], [40, 34, 3], [22, 26, 2]]) etoile(q, a, b, r, S.plus); }));

// ---------- ce qui s'échappe des armes ----------
// q = âge de la particule, de 0 à 1. c = 3 couleurs, de la plus claire à la plus sombre.
const FLAMMES = [['...k...', '..kk...', '..kmk..', '.kkmkk.', '.kmmmk.', 'kkmlmkk', 'kmmllmk', 'kmlllmk', '.kmmmk.', '..kkk..'], ['..k..', '.kk..', '.kmk.', 'kmmkk', 'kmlmk', '.kmk.'], ['.k.', 'kmk', '.k.']];
const flammeche = (n, m, c) => cache(['flammeche', n, m, c[1]].join(), () => { const f = FLAMMES[n], w = f[0].length; return mk(w, f.length, q => f.forEach((l, j) => [...l].forEach((z, i) => { if (z !== '.') R(q, m ? w - 1 - i : i, j, 1, 1, c['lmk'.indexOf(z)]); }))); });
const motif = (g, k, x, y, q, i, c) => { x = Math.round(x); y = Math.round(y);
  if (k === 'feuille') { const f = (i + (q * 6 | 0)) % 2; R(g, x, y, f ? 3 : 2, f ? 1 : 2, i % 2 ? '#7fd04a' : '#c8ff90'); R(g, x + 1, y + (f ? 1 : 0), 1, 1, '#4a9a3a'); }
  else if (k === 'braise') { const r = q < .5 ? 2 : 1; R(g, x, y, r, r, q < .35 ? '#fff0b0' : q < .7 ? '#ffa040' : '#e0482a'); }
  else if (k === 'foudre') { let a = x; for (let j = 0; j < 7; j++) { a += (i * 7 + j * 5 + (q * 9 | 0)) % 3 - 1; R(g, a, y + j - 3, 1, 1, j % 3 ? '#8ff0ff' : '#ffffff'); } }
  else if (k === 'flamme') { const n = q < .3 ? 0 : q < .65 ? 1 : 2, im = flammeche(n, i % 2, c); g.drawImage(im, x - (im.width >> 1), y - im.height + 2); }
  else if (k === 'torche') { const n = q < .3 ? 0 : q < .65 ? 1 : 2, im = flammeche(n, i % 2, i % 2 ? ['#ffffff', '#ff5af0', '#4a1a90'] : ['#ffffff', '#3ae0e0', '#1a3a90']); g.drawImage(im, x - (im.width >> 1), y - im.height + 2); }
  else if (k === 'etoile') { const r = q < .5 && i % 3 === 0 ? 2 : 1; if (q < .8) { R(g, x - r, y, r * 2 + 1, 1, i % 2 ? '#7aa4ff' : '#ffd860'); R(g, x, y - r, 1, r * 2 + 1, i % 2 ? '#7aa4ff' : '#ffd860'); } R(g, x, y, 1, 1, '#ffffff'); }
  else if (k === 'ame') { const s = Math.round(Math.sin(q * 9 + i)); R(g, x - 1, y - 2, 3, 3, '#d8fff0'); R(g, x + s, y + 1, 2, 2, '#6affc0'); if (q < .6) R(g, x + s * 2, y + 3, 1, 2, '#3ac898'); R(g, x - 1 + i % 2, y - 1, 1, 1, '#1f6a5a'); }
  else if (k === 'goutte') { R(g, x, y, 2, 2, '#c8203c'); R(g, x, y - 1, 1, 1, '#ff8a9a'); if (q < .5) R(g, x, y + 2, 1, 1, '#8a1430'); }
  else if (k === 'plume') { const f = (i + (q * 5 | 0)) % 2; R(g, x - 2, y + (f ? 1 : -1), 2, 1, '#5a6ac8'); R(g, x, y, 3, 1, '#24245a'); R(g, x + 3, y + (f ? -1 : 1), 1, 1, '#8a9aff'); }
  else if (k === 'eclat') R(g, x, y, i % 2 ? 1 : 2, i % 2 ? 1 : 2, i % 3 ? '#ffd860' : '#ffffff');
  else { const r = i % 3 ? 1 : 2; R(g, x, y, r, r, q < .4 ? '#fffbe0' : i % 2 ? '#ffd04a' : '#ff9a3c'); } };
// Autour de l'arme tenue en main. (x, y) = la pointe, s = 1 si l'arme est à droite du héros. Commun : rien. +10 : l'éclat s'ajoute.
const autour = (g, id, n, x, y, s, t) => { const S = style(id), k = OBJETS[id].rarete, P = S.motif;
  if (k === 'rare') { const q = t % 2.4; if (q < .4) etoile(g, x, y + 6, Math.sin(q / .4 * 3.14) * 2.4, S.t[0]); }
  if (k === 'epique') { PIX.halo(g, x, y + 5, 20, S.halo, .035 + Math.round(Math.sin(t * 3) * 2) * .006); for (let i = 0; i < 7; i++) { const q = (t * .9 + i / 7) % 1; g.globalAlpha = .85 * (1 - q); motif(g, S.motif, x + (i % 2 ? 4 : -4) + Math.sin(i * 2.4 + t * 2) * 2, y + 6 - q * 17, .25 + q * .75, i, S.t); } g.globalAlpha = 1; }
  if (k === 'legendaire') { PIX.halo(g, x, y + 6, 24, S.halo, .035 + Math.round(Math.sin(t * 2.4) * 2) * .006); for (let i = 0; i < 8; i++) { const q = (t * .7 + i / 8) % 1; S.motif === 'torche' ? i < 5 && motif(g, 'torche', x + [6, -6, 7, -4, 2][i] + Math.sin(t * 3 + i), y + 6 - q * 14, .3 + q * .7, i) : motif(g, S.motif, x - s * (i * 5 % 13) + Math.sin(t * 3 + i) * 1.5, y + 4 + q * 24, q, i); } const a = t % 1.6; if (a < .5) etoile(g, x - s * 9, y + 6, Math.sin(a / .5 * 3.14) * 3.4, S.t[0]); }
  if (n >= 10) { for (let i = 0; i < 4; i++) { const q = (t * .8 + i / 4) % 1; g.globalAlpha = Math.min(1, 2 - q * 2); motif(g, P, x + Math.sin(i * 2.1 + t * 1.7) * 6, y + 16 - q * 20, P === 'flamme' ? .55 + q * .45 : q, i, S.t); } g.globalAlpha = 1; for (let i = 0; i < 2; i++) { const q = (t * 1.1 + i * .5) % 1, z = Math.floor(t * 1.1 + i * .5) * 7 + i * 5; if (q < .55) etoile(g, x + z % 5 - 2, y + z * 3 % 20, Math.sin(q / .55 * 3.14) * 3, S.plus); } } };
// Ce qui suit le coup d'une épique : un crâne, une lune ou une âme. Toile de 13 x 14.
const SPECTRES = { crane: P => { P.e(6.5, 5.5, 4.4, 4, '#e6c8ff', { ton: 4 }); P.r(4, 8, 5, 3, '#e6c8ff'); P.r(4, 5, 2, 2, '#2a0a40'); P.r(7, 5, 2, 2, '#2a0a40'); P.r(5, 9, 1, 2, '#2a0a40'); P.r(7, 9, 1, 2, '#2a0a40'); },
  lune: P => { P.t(quartier(6.5, 6.5, 5.4, 2.4, 4.4, -.6), '#fff8d8', { ton: 4 }); P.p(9, 5, '#ffffff'); P.p(10, 9, '#a8c8ff'); },
  ame: P => { P.e(6.5, 4.8, 3.8, 3.8, '#c8ffe8', { ton: 4 }); P.t([[3, 5], [10, 5], [9, 10], [11, 13], [6, 11], [4, 13]], '#8affd8', { ton: 3 }); P.r(5, 4, 1, 2, '#04302a'); P.r(8, 4, 1, 2, '#04302a'); P.r(6, 7, 2, 2, '#04302a'); } };
const spectre = k => cache('spectre' + k, () => forge(13, 14, SPECTRES[k]));
// Pendant le coup, par-dessus la traînée. C = { x, y, bout, debut, z, q, sens, ech } : centre, portée, angles de départ et actuel, avancée de 0 à 1.
const coup = (g, id, n, C) => { const S = style(id), k = OBJETS[id].rarete, { x, y, bout, debut, z, q, ech } = C, fini = q > .6 ? (q - .6) / .4 : 0, an = p => debut + (z - debut) * p, sur = (a, r) => [x + Math.cos(a) * r, y + Math.sin(a) * r];
  if (k === 'rare') { if (S.sillon) for (let i = 0; i < 26; i++) { const p = i / 26; if (p < fini) continue; const [a, b] = sur(an(p), bout - 15 * ech + Math.sin(i * 1.7) * 1.5); R(g, a, b, 2, 1, i % 3 ? S.t[1] : '#ffffff'); } // la pointe fendue laisse un second sillon
    else for (let i = 0; i < 8; i++) { const [a, b] = sur(an(.25 + i / 11), bout - 3 - i * 5 % 9 + fini * 6); if (fini < .9) motif(g, S.motif, a, b, .2 + fini * .7, i, S.t); }
    for (let i = 0; i < 7; i++) { const [a, b] = sur(an(.3 + i / 10), bout + (i * 5 % 7) - 3 + fini * 8); if (fini < .9) etoile(g, a, b, i % 3 ? 1 : 2, i % 2 ? '#ffffff' : S.t[1]); } }
  if (k === 'epique') { for (let i = 0; i < 18; i++) { const p = .1 + i / 20, v = Math.min(1, fini + (1 - p) * .5 + i % 3 * .16), [a, b] = sur(an(p) + Math.sin(i * 5) * .1, bout - 1 - (Math.sin(i * 2.3) + 1) * 7 * ech); g.globalAlpha = 1 - fini; motif(g, S.motif, a, b - v * 9, v * .75, i, S.t); }
    for (const [d, r] of [[.5, .72], [.95, .5]]) { const [a, b] = sur(z - C.sens * d, bout * r), X = Math.round(a), Y = Math.round(b - fini * 8); g.globalAlpha = .85 * (1 - fini); g.drawImage(spectre(S.fantome), X - 6, Y - 6); } g.globalAlpha = 1; }
  if (k === 'legendaire') { for (let i = 0; i < 28; i++) { const p = i / 28, [a, b] = sur(an(p), bout - 4 + fini * 14 + Math.sin(i * 2.7) * 5); if (p >= fini * .6) motif(g, S.motif, a, b, p > .7 ? .2 : .6, i, S.t); } const [a, b] = sur(z, bout); PIX.halo(g, a, b, 40, S.halo, .14); etoile(g, a, b, 6 * (1 - fini), S.t[0]); }
  if (n >= 10) { for (let i = 0; i < 12; i++) { const p = i / 12, [a, b] = sur(an(p), bout + 3 + (i * 5 % 9) + fini * 10); g.globalAlpha = 1 - fini * .8; motif(g, S.motif, a, b, p < .5 ? .5 : .1, i, S.t); if (i % 4 === 3) etoile(g, a, b, 3, S.plus); } g.globalAlpha = 1; } };
const disque = (g, x, y, r, c, a) => { g.fillStyle = c; g.globalAlpha = a; for (let j = -r * .8 | 0; j <= r * .8; j++) { const w = Math.sqrt(Math.max(0, r * r - (j / .8) ** 2)) | 0; g.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2, 1); } };
// Au sol, sous les personnages, au moment du coup. p va de 1 (début) à 0 (fin).
const SOLS = {
  flammes: (g, x, y, r, p, S) => { const q = 1 - p; for (let i = 0; i < 22; i++) { const a = i * .2856 + q * 1.6, d = r * (.35 + .65 * Math.min(1, q * 2)) + Math.sin(i * 3) * 4; g.globalAlpha = p * .6; motif(g, 'flamme', x + Math.cos(a) * d, y + Math.sin(a) * d * .8, q * .8, i, S.t); } g.globalAlpha = 1; },
  // Le cadran de Cronos : les heures s'allument et les aiguilles remontent le temps.
  cadran: (g, x, y, r, p) => { const q = 1 - p, e = r * (1 - (1 - Math.min(1, q * 3)) ** 2), pt = (a, d, s, c) => R(g, x + Math.cos(a) * d - s / 2, y + Math.sin(a) * d * .8 - s / 2, s, s, c); disque(g, x, y, e, '#3a1230', Math.min(.42, p)); g.globalAlpha = Math.min(1, p * 2.2);
    for (const [d, c] of [[e, '#ffd04a'], [e - 3, '#fffbe0'], [e * .62, '#ff9a3c']]) for (let i = 0, n = Math.max(12, d * 2.4 | 0); i < n; i++) pt(i / n * 6.2832, d, d === e ? 2 : 1, c);
    for (let i = 0; i < 12; i++) { const a = i * .5236 - 1.571, on = q * 16 > i; for (let k = 0; k < (i % 3 ? 3 : 6); k++) pt(a, e - 6 - k, i % 3 ? 1 : 2, on ? '#ffffff' : '#ffb83a'); }
    for (const [v, l, s] of [[-9, .78, 2], [-2.4, .5, 3]]) for (let d = 2; d < e * l; d += 1.5) pt(-1.571 + q * v, d, s, s > 2 ? '#ffe08a' : '#ffffff'); pt(0, 0, 5, '#fffbe0'); g.globalAlpha = 1; },
  // Séléné : une flaque de clair de lune, et les phases de la lune qui tournent autour.
  lunes: (g, x, y, r, p) => { const q = 1 - p, e = r * (1 - (1 - Math.min(1, q * 3)) ** 2); disque(g, x, y, e, '#16226a', Math.min(.55, p)); g.globalAlpha = Math.min(1, p * 2); for (let i = 0; i < 26; i++) { const a = i * 2.4, d = e * Math.sqrt((i + .5) / 26) * .96; if ((i + (q * 12 | 0)) % 4) R(g, x + Math.cos(a) * d, y + Math.sin(a) * d * .8, 1, 1, i % 3 ? '#ffffff' : '#fff3b0'); } g.globalAlpha = Math.min(1, p * 2); for (let i = 0, n = e * 2 | 0; i < n; i++) { const a = i / n * 6.2832; R(g, x + Math.cos(a) * e, y + Math.sin(a) * e * .8, 2, 1, i % 5 ? '#ffffff' : '#8a90f0'); }
    for (let i = 0; i < 8; i++) { const a = i * .7854 + q * 1.4, X = Math.round(x + Math.cos(a) * e * .74), Y = Math.round(y + Math.sin(a) * e * .6), m = (i - 4) * 1.8; for (let j = -3; j <= 3; j++) { const w = Math.round(Math.sqrt(11 - j * j)); for (let k = -w; k <= w; k++) R(g, X + k, Y + j, 1, 1, Math.hypot(k - m, j) < 3.4 && i !== 0 ? '#4452b0' : '#fff8d8'); } } g.globalAlpha = 1; },
  // Hécate : un cercle magique à deux triangles tourne, trois torches s'allument, et des mains d'os sortent de terre.
  cercle: (g, x, y, r, p) => { const q = 1 - p, e = r * (1 - (1 - Math.min(1, q * 3)) ** 2), at = (a, d) => [x + Math.cos(a) * d, y + Math.sin(a) * d * .8], trait = (a, b, c) => { const n = Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5 | 0; for (let i = 0; i <= n; i++) R(g, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, 2, 1, c); };
    disque(g, x, y, e, '#1a0a3c', Math.min(.5, p)); g.globalAlpha = Math.min(1, p * 2.2); for (const [d, c] of [[e, '#ff5af0'], [e - 4, '#ffffff'], [e * .5, '#4af0e8']]) for (let i = 0, n = Math.max(12, d * 2.2 | 0); i < n; i++) { const [a, b] = at(i / n * 6.2832, d); R(g, a, b, d === e ? 2 : 1, 1, c); }
    for (const [s, c] of [[0, '#4af0e8'], [Math.PI, '#ff5af0']]) { const l = [0, 1, 2].map(i => at(s + q * 1.6 + i * 2.0944 - 1.571, e - 5)); l.forEach((a, i) => trait(a, l[(i + 1) % 3], c)); }
    for (let i = 0; i < 12; i++) { const [a, b] = at(i * .5236 - q, e - 9); R(g, a - 1, b - 1, i % 2 ? 1 : 3, i % 2 ? 3 : 1, '#f0d0ff'); R(g, a, b, 1, 2, '#ffffff'); }
    if (q > .12) for (let i = 0; i < 3; i++) { const [a, b] = at(i * 2.0944 - 1.571, e * .98); for (let j = 0; j < 3; j++) motif(g, 'torche', a + (j - 1) * 3, b - 3 - (j === 1 ? 5 : 0), .1 + (q * 3 + j * .3) % .5, i + j); }
    const h = Math.round(Math.sin(Math.min(1, q * 1.15) * 3.14) * 8); if (h > 1) for (let i = 0; i < 7; i++) { const [a, b] = at(i * .8976 + .5, r * (.55 + i % 2 * .25)); PIX.mainOs(g, Math.round(a), Math.round(b), h); R(g, a - 3, b, 7, 1, '#c04af0'); } g.globalAlpha = 1; },
};
const sol = (g, id, x, y, r, p) => SOLS[style(id).sol](g, x, y, r, p, style(id));
// L'onde du +10 : elle s'ajoute au coup, à la couleur de l'arme.
const onde10 = (g, id, x, y, r, p) => { const S = style(id), q = 1 - p, d = r * (.4 + q * .8); g.globalAlpha = p; for (let i = 0, n = d * 1.8 | 0; i < n; i++) { const a = i / n * 6.2832; R(g, x + Math.cos(a) * d, y + Math.sin(a) * d * .8, 2, 1, i % 4 ? S.plus : '#ffffff'); } g.globalAlpha = 1; };
Object.assign(PIX, { lame, etoile, armes: { STYLE, style, enMain, enDash, plante, tournee, icone, vignette, autour, coup, sol, onde10 } });
}

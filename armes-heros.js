// ============================================================
// LES ARMES DU HÉROS : un dessin et des effets pour chaque arme de OBJETS (donnees.js).
// La rareté fait la beauté : commun simple, rare plus travaillé, épique très sombre et animé, légendaire spectaculaire.
// Le +10 ne change pas le dessin : il ajoute un éclat par-dessus, le même principe pour toutes les armes.
// Rien ici ne touche aux dégâts ni à la portée.
// Pour ajouter une arme : une entrée dans STYLE, une dans PETITES (dans la main), une dans GRANDES (pendant le coup).
// ============================================================
{
const { R, forge, cache, mk, rot, white, RT } = PIX;
const BOIS = '#9a6238', OR = '#f2b93a', BRONZE = '#d08a3e', NUIT = '#2a1a3e';
// t = traînée du coup (bord, milieu, fond), large = épaisseur de la traînée, bouts = particules, lame = [manche, joint, lame] des faux lancées par les effets,
// plus = couleur du +10, motif = ce qui s'en échappe.
const STYLE = {
  baton:    { t: ['#fff3d6', '#c79a62', '#7a5232'], large: .5, bouts: ['#d8b27a', '#fff3d6'], lame: [BOIS, '#7a5232', '#e8d4a8'], plus: '#a8f070', motif: 'feuille' },
  faucille: { t: ['#fff0c8', '#e0a050', '#8f5426'], large: .65, bouts: ['#e0a050', '#fff0c8'], lame: [BOIS, '#8f5426', '#f0bc70'], plus: '#ffa040', motif: 'braise' },
  lance:    { t: ['#ffffff', '#7fd0ff', '#2a5fc8'], large: .9, bouts: ['#7fd0ff', '#ffffff', '#2a5fc8'], lame: ['#4a5a8a', '#2a5fc8', '#cfeaff'], plus: '#6fe8ff', motif: 'foudre' },
  sceptre:  { t: ['#e6b0ff', '#7a24b8', '#12081f'], large: 1.25, bouts: ['#c04aff', '#4a1470', '#12081f'], lame: ['#1c1228', '#c04aff', '#5a2a86'], plus: '#d06aff', motif: 'flamme' },
  cronos:   { t: ['#fffbe0', '#ffd04a', '#d06a1e'], large: 1.4, bouts: ['#ffd04a', '#fffbe0', '#ff9a3c'], lame: ['#f4ead0', '#ff9a3c', '#ffe08a'], plus: '#fff0a0', motif: 'sable' },
};
const style = id => STYLE[id] || STYLE.baton;

// Un repère posé le long de l'arme : u va du pied (0) à la pointe, v part sur le côté de la lame. s = -1 retourne la lame.
const repere = (P, x, y, a, s = 1, k = 1) => { const c = Math.cos(a), d = Math.sin(a), pt = (u, v) => [x + k * (u * c + s * v * d), y + k * (u * d - s * v * c)]; return {
  m: (a1, b1, a2, b2, r, r2, col, o) => P.m(...pt(a1, b1), ...pt(a2, b2), r * k, r2 * k, col, o), t: (l, col, o) => P.t(l.map(p => pt(...p)), col, o),
  e: (u, v, ru, rv, col, o = {}) => P.e(...pt(u, v), ru * k, rv * k, col, { ...o, a }), p: (u, v, col) => P.p(...pt(u, v), col), l: (a1, b1, a2, b2, col) => P.l(...pt(a1, b1), ...pt(a2, b2), col) }; };
// Une lame courbe : du point p0 à la pointe p2, bombée vers p1, creusée vers p3.
const croissant = (p0, p1, p2, p3, base) => { const q = (a, b, c, t) => [0, 1].map(i => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * b[i] + t * t * c[i]), l = []; for (let i = 0; i <= 10; i++) l.push(q(p0, p1, p2, i / 10)); for (let i = 9; i >= 0; i--) l.push(q(base, p3, p2, i / 10)); return l; };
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
const grande = id => GRANDES[id] || GRANDES.baton;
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
  const fond = { commun: ['#5a5f7a', '#3a3f58'], rare: ['#2f66a8', '#1d3a70'], epique: ['#3a1f58', '#150b24'], legendaire: ['#b8702a', '#4a2030'] }[k], d = q.createLinearGradient(0, 0, 0, 48); d.addColorStop(0, fond[0]); d.addColorStop(1, fond[1]); q.fillStyle = d; q.fillRect(0, 0, 48, 48);
  if (k === 'legendaire') for (let i = 0; i < 12; i++) for (let r = 12; r < 40; r += 2) { q.globalAlpha = .22; R(q, 26 + Math.cos(i * .5236) * r, 22 + Math.sin(i * .5236) * r, 2, 2, '#ffe08a'); }
  if (k === 'epique') for (const [r, a] of [[19, .25], [14, .3], [9, .4]]) { q.globalAlpha = a; q.fillStyle = '#a044f0'; for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); q.fillRect(30 - w, 18 + j, w * 2, 1); } }
  if (k === 'epique') for (let i = 0; i < 14; i++) { q.globalAlpha = .5; motif(q, 'flamme', 6 + i * 17 % 38, 44 - i * 11 % 34, .2 + i % 4 * .15, i, S.t); }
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
  else { const r = i % 3 ? 1 : 2; R(g, x, y, r, r, q < .4 ? '#fffbe0' : i % 2 ? '#ffd04a' : '#ff9a3c'); } };
// Autour de l'arme tenue en main. (x, y) = la pointe, s = 1 si l'arme est à droite du héros. Commun : rien. +10 : l'éclat s'ajoute.
const autour = (g, id, n, x, y, s, t) => { const S = style(id), k = OBJETS[id].rarete, P = STYLE[id] ? S.motif : 'braise';
  if (k === 'rare') { const q = t % 2.4; if (q < .4) etoile(g, x, y + 6, Math.sin(q / .4 * 3.14) * 2.4, '#cfeaff'); }
  if (k === 'epique') { PIX.halo(g, x, y + 5, 20, '#9a3aff', .035 + Math.round(Math.sin(t * 3) * 2) * .006); for (let i = 0; i < 7; i++) { const q = (t * .9 + i / 7) % 1; g.globalAlpha = .85 * (1 - q); motif(g, 'flamme', x + (i % 2 ? 4 : -4) + Math.sin(i * 2.4 + t * 2) * 2, y + 6 - q * 17, .25 + q * .75, i, S.t); } g.globalAlpha = 1; }
  if (k === 'legendaire') { PIX.halo(g, x, y + 6, 24, '#ffb83a', .035 + Math.round(Math.sin(t * 2.4) * 2) * .006); for (let i = 0; i < 8; i++) { const q = (t * .7 + i / 8) % 1; motif(g, 'sable', x - s * (i * 5 % 13) + Math.sin(t * 3 + i) * 1.5, y + 4 + q * 24, q, i); } const a = t % 1.6; if (a < .5) etoile(g, x - s * 9, y + 6, Math.sin(a / .5 * 3.14) * 3.4, '#fffbe0'); }
  if (n >= 10) { for (let i = 0; i < 4; i++) { const q = (t * .8 + i / 4) % 1; g.globalAlpha = Math.min(1, 2 - q * 2); motif(g, P, x + Math.sin(i * 2.1 + t * 1.7) * 6, y + 16 - q * 20, P === 'flamme' ? .55 + q * .45 : q, i, S.t); } g.globalAlpha = 1; for (let i = 0; i < 2; i++) { const q = (t * 1.1 + i * .5) % 1, z = Math.floor(t * 1.1 + i * .5) * 7 + i * 5; if (q < .55) etoile(g, x + z % 5 - 2, y + z * 3 % 20, Math.sin(q / .55 * 3.14) * 3, S.plus); } } };
// Pendant le coup, par-dessus la traînée. C = { x, y, bout, debut, z, q, sens, ech } : centre, portée, angles de départ et actuel, avancée de 0 à 1.
const coup = (g, id, n, C) => { const S = style(id), k = OBJETS[id].rarete, { x, y, bout, debut, z, q, ech } = C, fini = q > .6 ? (q - .6) / .4 : 0, an = p => debut + (z - debut) * p, sur = (a, r) => [x + Math.cos(a) * r, y + Math.sin(a) * r];
  if (k === 'rare') { for (let i = 0; i < 26; i++) { const p = i / 26; if (p < fini) continue; const [a, b] = sur(an(p), bout - 15 * ech + Math.sin(i * 1.7) * 1.5); R(g, a, b, 2, 1, i % 3 ? '#7fd0ff' : '#ffffff'); } // la pointe fendue laisse un second sillon
    for (let i = 0; i < 7; i++) { const [a, b] = sur(an(.3 + i / 10), bout + (i * 5 % 7) - 3 + fini * 8); if (fini < .9) etoile(g, a, b, i % 3 ? 1 : 2, i % 2 ? '#ffffff' : '#7fd0ff'); } }
  if (k === 'epique') { for (let i = 0; i < 18; i++) { const p = .1 + i / 20, v = Math.min(1, fini + (1 - p) * .5 + i % 3 * .16), [a, b] = sur(an(p) + Math.sin(i * 5) * .1, bout - 1 - (Math.sin(i * 2.3) + 1) * 7 * ech); g.globalAlpha = 1 - fini; motif(g, 'flamme', a, b - v * 9, v * .75, i, S.t); }
    for (const [d, r] of [[.5, .72], [.95, .5]]) { const [a, b] = sur(z - C.sens * d, bout * r), X = Math.round(a), Y = Math.round(b - fini * 8); g.globalAlpha = .85 * (1 - fini); R(g, X - 4, Y - 4, 8, 6, '#e6c8ff'); R(g, X - 3, Y - 5, 6, 9, '#e6c8ff'); R(g, X - 3, Y - 2, 2, 2, '#2a0a40'); R(g, X + 1, Y - 2, 2, 2, '#2a0a40'); R(g, X - 1, Y + 2, 1, 2, '#2a0a40'); R(g, X + 1, Y + 2, 1, 2, '#2a0a40'); } g.globalAlpha = 1; }
  if (k === 'legendaire') { for (let i = 0; i < 28; i++) { const p = i / 28, [a, b] = sur(an(p), bout - 4 + fini * 14 + Math.sin(i * 2.7) * 5); if (p >= fini * .6) motif(g, 'sable', a, b, p > .7 ? .2 : .6, i); } const [a, b] = sur(z, bout); PIX.halo(g, a, b, 40, '#ffc84a', .14); etoile(g, a, b, 6 * (1 - fini), '#fffbe0'); }
  if (n >= 10) { for (let i = 0; i < 12; i++) { const p = i / 12, [a, b] = sur(an(p), bout + 3 + (i * 5 % 9) + fini * 10); g.globalAlpha = 1 - fini * .8; motif(g, S.motif, a, b, p < .5 ? .5 : .1, i, S.t); if (i % 4 === 3) etoile(g, a, b, 3, S.plus); } g.globalAlpha = 1; } };
// Au sol, sous les personnages, au moment du coup. p va de 1 (début) à 0 (fin).
const SOLS = {
  epique: (g, x, y, r, p) => { const S = style('sceptre').t, q = 1 - p; for (let i = 0; i < 22; i++) { const a = i * .2856 + q * 1.6, d = r * (.35 + .65 * Math.min(1, q * 2)) + Math.sin(i * 3) * 4; g.globalAlpha = p * .6; motif(g, 'flamme', x + Math.cos(a) * d, y + Math.sin(a) * d * .8, q * .8, i, S); } g.globalAlpha = 1; },
  // Le cadran de Cronos : les heures s'allument et les aiguilles remontent le temps.
  legendaire: (g, x, y, r, p) => { const q = 1 - p, e = r * (1 - (1 - Math.min(1, q * 3)) ** 2), pt = (a, d, s, c) => R(g, x + Math.cos(a) * d - s / 2, y + Math.sin(a) * d * .8 - s / 2, s, s, c); g.fillStyle = '#3a1230'; g.globalAlpha = Math.min(.42, p); for (let j = -e * .8 | 0; j <= e * .8; j++) { const w = Math.sqrt(Math.max(0, e * e - (j / .8) ** 2)) | 0; g.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2, 1); } g.globalAlpha = Math.min(1, p * 2.2);
    for (const [d, c] of [[e, '#ffd04a'], [e - 3, '#fffbe0'], [e * .62, '#ff9a3c']]) for (let i = 0, n = Math.max(12, d * 2.4 | 0); i < n; i++) pt(i / n * 6.2832, d, d === e ? 2 : 1, c);
    for (let i = 0; i < 12; i++) { const a = i * .5236 - 1.571, on = q * 16 > i; for (let k = 0; k < (i % 3 ? 3 : 6); k++) pt(a, e - 6 - k, i % 3 ? 1 : 2, on ? '#ffffff' : '#ffb83a'); }
    for (const [v, l, s] of [[-9, .78, 2], [-2.4, .5, 3]]) for (let d = 2; d < e * l; d += 1.5) pt(-1.571 + q * v, d, s, s > 2 ? '#ffe08a' : '#ffffff'); pt(0, 0, 5, '#fffbe0'); g.globalAlpha = 1; },
};
// L'onde du +10 : elle s'ajoute au coup, à la couleur de l'arme.
const onde10 = (g, id, x, y, r, p) => { const S = style(id), q = 1 - p, d = r * (.4 + q * .8); g.globalAlpha = p; for (let i = 0, n = d * 1.8 | 0; i < n; i++) { const a = i / n * 6.2832; R(g, x + Math.cos(a) * d, y + Math.sin(a) * d * .8, 2, 1, i % 4 ? S.plus : '#ffffff'); } g.globalAlpha = 1; };
Object.assign(PIX, { lame, etoile, armes: { STYLE, style, enMain, enDash, plante, tournee, icone, vignette, autour, coup, SOLS, onde10 } });
}

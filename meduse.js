// ============================================================
// MÉDUSE, le boss secret : ses dessins, les statues de sa quête, le trou et sa tanière.
// Son combat est dans jeu.js, ses réglages dans donnees.js (MEDUSE).
// ============================================================
const ANTRE = (() => {
const { forge, cache, mk, N, doux, h2, peindre, halo, ombreSol, R } = PIX;
const O = '#1a1230', OR = '#f2b93a', o = { trait: 1 }, B = { trait: 1, brille: 1 };

// Tout personnage peut devenir une statue : ses couleurs passent en gris pierre.
const pierre = (im, cle) => cache('pierre' + cle, () => mk(im.width, im.height, c => { const t = im.getContext('2d').getImageData(0, 0, im.width, im.height), D = t.data; for (let i = 0; i < D.length; i += 4) { const l = (D[i] * .3 + D[i + 1] * .59 + D[i + 2] * .11) / 255; D[i] = 66 + l * 150; D[i + 1] = 64 + l * 148; D[i + 2] = 84 + l * 142; } c.putImageData(t, 0, 0); }));

// ---------- Méduse ----------
// Toile de 96 x 96, le bas de ses anneaux en (48, 88). n = image du mouvement, de 0 à 7.
// pose : marche, rayon (elle fixe), tir (elle change en pierre), appel (les bras levés), ramasse (avant le saut), air, queue (elle fouette).
const POSES = { ramasse: 7, air: -4 };
const meduse = (n, pose, rage) => cache(['meduse', n, pose, !!rage].join(), () => forge(96, 96, P => { const V = rage ? '#7a9a3c' : '#4f9a5a', V2 = rage ? '#5f7a34' : '#3a7a4c', D = '#d8e8a0', peau = rage ? '#b8d08a' : '#bcdca0', x = 48, t = n / 8 * 6.2832, on = Math.sin(t) * 2.4, y = (POSES[pose] || 0) + (pose === 'marche' ? Math.round(Math.sin(t * 2) * .8) : 0), yeux = pose === 'rayon' || pose === 'tir' ? '#ff2a2a' : rage ? '#ff6a3a' : '#ffd84a';
  const ecaille = (cx, cy, rx) => { for (let i = -2; i < 3; i++) P.t([[cx + i * rx * .34 - 2.4, cy], [cx + i * rx * .34 + 2.4, cy], [cx + i * rx * .34, cy + 2.6]], D, { ton: 3, sur: 1 }); };
  // la queue et les anneaux
  if (pose === 'air') { P.m(x, 60, x + 6, 72, 8, 6, V, B); P.m(x + 6, 72, x - 2, 82, 6, 3.6, V, o); P.m(x - 2, 82, x - 12, 85, 3.6, 1.2, V2, o); }
  else { P.m(x - 22 + on, 84, x - 38 + on * 1.6, 78 - Math.abs(on), 5, 1.6, V2, o); P.m(x - 38 + on * 1.6, 78 - Math.abs(on), x - 41 + on * 1.6, 70, 1.6, .9, D, o);
    P.e(x - on * .6, 81, 27, 7.4, V, B); ecaille(x - on * .6, 83, 27); P.e(x + 3 + on * .7, 73 + y * .4, 20, 7, V, B); ecaille(x + 3 + on * .7, 75 + y * .4, 20); P.e(x - 1 - on * .4, 66 + y * .7, 13.4, 6.6, V, B); ecaille(x - 1 - on * .4, 68 + y * .7, 13); }
  // le buste : cuirasse d'or et voile pourpre
  P.t([[x - 8, 50 + y], [x + 8, 50 + y], [x + 11, 64 + y], [x, 67 + y], [x - 11, 64 + y]], '#8a2a5c', o); P.t([[x - 8.6, 36 + y], [x + 8.6, 36 + y], [x + 7, 52 + y], [x - 7, 52 + y]], peau, o);
  P.t([[x - 8, 37 + y], [x + 8, 37 + y], [x + 8.6, 43 + y], [x + 5, 48 + y], [x - 5, 48 + y], [x - 8.6, 43 + y]], OR, B); P.l(x, 39 + y, x, 47 + y, '#a8691f'); P.l(x - 6, 45 + y, x + 6, 45 + y, '#a8691f'); P.e(x, 39 + y, 2, 2, '#e0405a', o); P.t([[x - 9, 50 + y], [x + 9, 50 + y], [x + 9, 53 + y], [x - 9, 53 + y]], OR, B); P.e(x, 51.6 + y, 2.6, 2.6, '#5fe0d8', B);
  // les bras
  const bras = { marche: [[13, 46], [15, 55]], rayon: [[13, 40], [10, 29]], tir: [[16, 42], [23, 50]], appel: [[16, 34], [20, 20]], ramasse: [[14, 47], [18, 57]], air: [[17, 40], [24, 33]], queue: [[15, 42], [22, 37]] }[pose];
  for (const s of [-1, 1]) { const [[a, b], [c, d]] = bras, w = pose === 'marche' ? on * .5 * s : 0; P.e(x + s * 9.6, 38 + y, 4, 3.8, peau, o); P.m(x + s * 9.6, 38 + y, x + s * a, b + y, 3, 2.5, peau, o); P.m(x + s * a, b + y, x + s * c, d + y + w, 2.5, 2, peau, o); P.m(x + s * (a + (c - a) * .4), b + (d - b) * .4 + y + w * .4, x + s * (a + (c - a) * .65), b + (d - b) * .65 + y + w * .6, 3, 2.8, OR, o); for (const i of [-1.6, 0, 1.6]) P.l(x + s * c + i, d + y + w, x + s * (c + 1.4) + i, d + y + w + (d < b ? -4 : 4), '#e8f0c0'); if (pose === 'appel') P.e(x + s * c, d - 5 + y, 3.4, 3.4, '#9aff6a', { ton: 4 }); }
  P.m(x, 36 + y, x, 32 + y, 3.4, 3.4, peau, o);
  // la chevelure de serpents, qui ondule
  const T = 25 + y, vif = pose === 'marche' ? 0 : 3; for (const rang of [0, 1]) for (let i = 0; i < 6 + rang; i++) { const q = 6 + rang, a = Math.PI * (.93 + i / (q - 1) * 1.14), L = (rang ? 14 : 20) + vif + (i % 2) * 2, m = Math.sin(t + i * 1.7 + rang) * 2.6, x1 = x + Math.cos(a) * 7, y1 = T + Math.sin(a) * 6, xm = x + Math.cos(a) * L * .66 + m, ym = T + Math.sin(a) * L * .62, x2 = x + Math.cos(a) * L - m * .7, y2 = T + Math.sin(a) * L * .9, c = (i + rang) % 2 ? V : V2; P.m(x1, y1, xm, ym, 2.8, 2.2, c, o); P.m(xm, ym, x2, y2, 2.2, 1.7, c, o); P.e(x2, y2, 2.7, 2.2, c, B); P.p(x2 + (Math.cos(a) > 0 ? 1 : -1), y2, '#ff5a4a'); }
  // le visage, le diadème
  P.e(x, T + 1, 8.6, 9, V2, o); P.e(x, T + 3, 7.2, 7.8, peau, B); P.t([[x - 7, T - 2], [x, T - 5], [x + 7, T - 2], [x + 6, T], [x, T - 2], [x - 6, T]], OR, B); P.p(x, T - 3, '#e0405a');
  for (const s of [-1, 1]) { const a = x + s * 3.4 - 1.4; P.r(a, T + 2, 3, 2.4, yeux); P.r(a + 1, T + 2, 1, 2, pose === 'tir' ? '#ffffff' : O); P.l(x + s * 1.6, T + 1.6, x + s * 5.6, T + .4, O); if (pose === 'tir' || pose === 'rayon') P.p(a + 1, T + 5, '#ff7a6a'); }
  P.p(x, T + 6, '#7a9a6a'); if (pose === 'tir' || pose === 'air' || pose === 'appel') { P.r(x - 2, T + 7.6, 5, 3, '#5a1838'); P.p(x - 2, T + 7.6, '#fff'); P.p(x + 2, T + 7.6, '#fff'); } else P.l(x - 2, T + 8, x + 2, T + 8, '#a02a4c');
}));
const visage = () => cache('visageMeduse', () => mk(64, 64, c => { c.imageSmoothingEnabled = false; c.fillStyle = '#2a3a34'; c.fillRect(0, 0, 64, 64); c.drawImage(meduse(0, 'marche'), 24, 2, 48, 48, 0, 4, 64, 64); }));

// ---------- la quête ----------
// Une statue de la quête : un villageois changé en pierre, avec une lueur rouge dans les yeux. Il reprend ses couleurs si Méduse tombe.
const statue = (g, s, t, libre, vue) => { const x = Math.round(s.x), y = Math.round(s.y), G = OBJETS_GRECS.GENS[s.v % OBJETS_GRECS.GENS.length]; ombreSol(g, x, y + 2, 11, 3); if (libre) { g.drawImage(PIX.person(G, G.cle, 'd', 'r' + (Math.sin(t * 4) > 0 ? 0 : 1)), x - PIX.PX, y - PIX.PY + 1); return; }
  g.drawImage(OBJETS_GRECS.image('petrifie', s.v), x - 16, y - 37); if (vue) return; halo(g, x, y - 20, 24, '#ff3a3a', .05 + Math.round(Math.sin(t * 3) * 2) * .01); };
const trou = (g, x, y, k, t) => { x = Math.round(x); y = Math.round(y); for (const [p, c] of [[4, '#5a4a4c'], [2, '#8a7468'], [0, '#0c0816']]) for (let j = -8; j < 9; j++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - (j / 8.6) ** 2)) * 17 * k + p * k + (h2(j, p, 5) - .5) * 3); if (w > 0) R(g, x - w, y + j * k + (p ? 0 : 1), w * 2, 2, c); } if (k > .9) for (let i = 0; i < 5; i++) { const q = (t * .35 + i / 5) % 1; g.globalAlpha = (1 - q) * .8; R(g, x - 9 + i * 4 + Math.sin(t * 2 + i) * 2, y - q * 24, 2, 2, '#9aff6a'); g.globalAlpha = 1; } };

// ---------- la tanière ----------
const TS = 16, LG = 28, HT = 26, FAL = 34, COINS = [[6, 7], [21, 7], [6, 20], [21, 20]];
const dedans = (x, y) => ((x - 14) / 11.4) ** 4 + ((y - 14) / 9.8) ** 4 + (doux(x * 16, y * 16, 30, 501) - .5) * .5 < 1; // en cases
const genere = () => { const m = Array.from({ length: HT }, (_, y) => Array.from({ length: LG }, (_, x) => dedans(x + .5, y + .5) ? 1 : 0)), decor = [];
  for (const [k, x, y] of [['petrifie', 5, 11], ['petrifie', 22, 12], ['petrifie', 9, 5], ['petrifie', 18, 22], ['stalagmite', 4, 15], ['stalagmite', 23, 16], ['stalagmite', 12, 5], ['stalagmite', 8, 22], ['cristal', 17, 5], ['cristal', 4, 18], ['cristal', 23, 9], ['cristal', 12, 23]]) if (m[y][x] === 1) { m[y][x] = 5; decor.push({ k, x, y, v: decor.length }); }
  return { antre: true, m, w: LG, h: HT, decor, coins: COINS.map(([x, y]) => ({ x: x * TS + 8, y: y * TS + 8 })), arrivee: { x: 14 * TS + 8, y: 20 * TS }, boss: { x: 2, y: 3, w: 24, h: 22, cx: 14, cy: 10 }, cells: [], flammes: [], sources: [], gens: [], betes: [], maisons: [] }; };
const SOL = N('#2c2a40', '#3c3a54', '#4a4864', '#585672', '#706c88'), MOUSSE = N('#26383a', '#2f4a42', '#3c5e4a', '#557a54'), PAROI = N('#1c1830', '#332e4a', '#48425f', '#625a78', '#8a80a0');
const fond = () => cache('antre', () => { const plein = new Uint8Array(LG * TS * (HT * TS + FAL + 2)); for (let y = 0; y < HT * TS + FAL + 2; y++) for (let x = 0; x < LG * TS; x++) plein[x + y * LG * TS] = +!(y < HT * TS && dedans((x + .5) / TS, (y + .5) / TS));
  return peindre(LG * TS, HT * TS, (x, y) => { const at = (a, b) => plein[Math.max(0, Math.min(LG * TS - 1, a)) + Math.max(0, b) * LG * TS], bruit = doux(x, y, 9, 502) * .6 + doux(x, y, 3, 503) * .4;
    if (at(x, y)) { let f = 0; while (f <= FAL && at(x, y + f)) f++; // la paroi du fond, puis la roche noire au-dessus
      if (f > FAL) return bruit > .62 ? 0x17132a : 0x100d20; if (f > FAL - 2) return PAROI[4]; if (f === 1) return PAROI[0]; const b = f + (doux(x, 0, 12, 504) * 9 | 0), l = b % 13; if (l === 0) return PAROI[0]; if (l === 12) return PAROI[4]; if (Math.abs(doux(x, (b / 13 | 0) * 40, 5, 505) - .5) < .03) return PAROI[1]; if (doux(x, y, 11, 506) > .7) return MOUSSE[bruit > .5 ? 2 : 1]; return PAROI[bruit > .55 ? 3 : 2]; }
    const ombre = at(x, y - 7) || at(x - 6, y), d = Math.hypot(x - 14.5 * TS, (y - 20 * TS) * 1.5); // la lumière tombe du trou
    const u = Math.floor(x / 15), v = Math.floor(y / 13); let d1 = 1e9, d2 = 1e9, n = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const a = u + i, b = v + j, q = h2(a, b, 507), e = Math.hypot((a + .15 + q * .7) * 15 - x, ((b + .15 + h2(a, b, 508) * .7) * 13 - y) * 1.2); if (e < d1) { d2 = d1; d1 = e; n = q; } else if (e < d2) d2 = e; }
    if (doux(x, y, 26, 509) * .75 + bruit * .25 > .68) return MOUSSE[ombre ? 0 : bruit > .6 ? 3 : bruit > .4 ? 2 : 1];
    let k = d2 - d1 < 1.4 ? 0 : d2 - d1 < 2.6 ? 3 : n > .6 ? 1 : 2; if (ombre) k = Math.max(0, k - 1); let c = SOL[k]; if (d < 58) c = PIX.mele(c, '#fff0c0', .32 * (1 - d / 58)); return c; }); });
const objet = (k, v) => k === 'petrifie' ? OBJETS_GRECS.image('petrifie', v) : cache('antre' + k + v % 3, () => forge(28, 40, P => { if (k === 'cristal') { for (const [a, h, w] of [[9, 16, 3], [14, 27, 4], [20, 19, 3.4]]) P.t([[a, 38 - h], [a + w, 38 - h + 6], [a + w * .8, 37], [a - w * .8, 37], [a - w, 38 - h + 6]], v % 2 ? '#6ad88a' : '#5fc8b8', B); return; }
  for (const [a, h, w] of [[8, 14, 4], [15, 32 - v % 3 * 4, 6], [22, 18, 4]]) P.t([[a, 38 - h], [a + w * .5, 38 - h * .5], [a + w, 38], [a - w, 38], [a - w * .6, 38 - h * .45]], '#6a6284', o); }));
const scene = (g, G, add, t, lumiere) => { for (const d of G.decor) { const im = objet(d.k, d.v), x = d.x * TS + 8, y = d.y * TS + 15; add(y - 3, () => { ombreSol(g, x, y, 11, 3, .3); g.drawImage(im, x - im.width / 2, y - im.height + 2); if (d.k === 'cristal') halo(g, x, y - 14, 40, '#6affa0', .07 + Math.round(Math.sin(t * 2 + d.v) * 2) * .01); }); }
  if (lumiere) { const { x, y } = G.arrivee; g.globalAlpha = .1 + Math.sin(t * 1.3) * .015; g.fillStyle = '#fff0c0'; g.beginPath(); g.moveTo(x - 12, y - 260); g.lineTo(x + 12, y - 260); g.lineTo(x + 34, y + 6); g.lineTo(x - 34, y + 6); g.fill(); g.globalAlpha = 1; } };
// Un rocher qui tombe : son ombre grandit, puis il arrive. p va de 1 (annoncé) à 0 (au sol).
const ROCHER = v => cache('rocher' + v, () => forge(34, 32, P => { P.e(17, 17, 13.4, 12, '#7a7292', B); P.e(10 + v * 3, 12, 6, 5, '#8c84a4', { trait: 0 }); P.l(8, 20, 15, 24, '#3a3450'); P.l(20, 8, 24, 16, '#3a3450'); P.e(24, 23, 4, 3, '#5e5678'); }));
const rocher = (g, r) => { const h = Math.min(260, r.t * 420), im = ROCHER(r.v); g.drawImage(im, Math.round(r.x) - 17, Math.round(r.y - h) - 24); };
// Le rayon : de ses yeux jusqu'à la paroi.
const rayon = (g, x, y, a, l, t, fort) => { const c = Math.cos(a), s = Math.sin(a), T = fort ? [[7, '#8a0a24'], [5, '#ff2a3a'], [3, '#ff8a7a'], [1.4, '#ffffff']] : [[1, '#ff3a3a']]; for (const [e, f] of T) for (let i = 0; i < l; i += fort ? 3 : 7) { const w = e + (fort ? Math.sin(t * 40 + i * .4) * .8 : 0), z = Math.max(1, Math.round(w * 2)); R(g, Math.round(x + c * i - w), Math.round(y + s * i - w), z, z, f); } };
Object.assign(PIX, { pierre, meduse, visageMeduse: visage });
return { genere, fond, scene, statue, trou, rocher, rayon, dedans };
})();

// ============================================================
// LES DÉCORS : le village, l'intérieur de la maison, le donjon grec.
// Les sols sont peints une seule fois, au pixel, en regardant les cases voisines
// (bords de chemin arrondis, berges, ombres au pied des murs).
// ============================================================
{
const { forge, cache, mk, R, rampe, mele, coul } = PIX;
const TS = 16, o = { trait: 1 }, B = { trait: 1, brille: 1 }, OR = '#f2b93a', BOIS = '#9a6238';
// bruit : hasard fixe par case, et version lissée pour des taches douces
const h2 = (x, y, s = 0) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + s * 1274126177 | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const rng = s => { let i = 0; return () => h2(++i, s, 7); };
const doux = (x, y, k, s = 0) => { x /= k; y /= k; const a = Math.floor(x), b = Math.floor(y), l = t => t * t * (3 - 2 * t), u = l(x - a), v = l(y - b); return (h2(a, b, s) * (1 - u) + h2(a + 1, b, s) * u) * (1 - v) + (h2(a, b + 1, s) * (1 - u) + h2(a + 1, b + 1, s) * u) * v; };
const N = (...l) => l.map(coul);
const peindre = (w, h, f) => mk(w, h, c => { const im = c.createImageData(w, h), D = im.data; let i = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const n = f(x, y); if (n === null) continue; D[i] = n >> 16; D[i + 1] = n >> 8 & 255; D[i + 2] = n & 255; D[i + 3] = 255; } c.putImageData(im, 0, 0); });
const ombreSol = (c, x, y, rx, ry, a = .26) => { c.fillStyle = `rgba(28,24,74,${a})`; for (let j = -ry; j < ry; j++) { const w = Math.round(rx * Math.sqrt(1 - ((j + .5) / ry) ** 2)); c.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2, 1); } };

// ------------------------------------------------------------ village : le sol
const HERBE = N('#4f9f58', '#5fb35f', '#71c468', '#8bd576', '#a9e486'), TERRE = N('#a87848', '#c79a62', '#e0bd84', '#eccf9b', '#f7e2b4'), EAU = N('#2a62b4', '#3a80cc', '#4f9fe0', '#74c0f0', '#b4e6fb', '#ffffff'), ROUTE = N('#4a4c66', '#585b76', '#666a86', '#8d92ac', '#c9cde0');
const herbe = (x, y) => { const t = doux(x, y, 38, 1) * .7 + doux(x, y, 13, 2) * .3; const k = t > .47 ? 2 : 1;
  // touffes en V, une par carré de 8
  const a = x >> 3, b = y >> 3, r = h2(a, b, 3); if (r < .34) { const u = (x & 7) - 2 - (r * 60 & 1), v = (y & 7) - 2 - (r * 97 & 1); if ((v === 2 && u === 1) || (v === 1 && (u === 0 || u === 2)) || (v === 0 && u === 3)) return HERBE[0]; if ((v === 0 && u === 0) || (v === 1 && u === 1) || (v === 0 && u === 2)) return HERBE[r < .17 ? 4 : 3]; }
  return HERBE[k]; };
const MARGE = 18 * TS; // la prairie continue sous la forêt autour du village
const solVillage = map => { const mh = map.length, mw = map[0].length, W = mw * TS + MARGE * 2, H = mh * TS + MARGE * 2;
  const est = (l, x, y) => +(!!map[y] && map[y][x] !== undefined && l.includes(map[y][x]));
  // part de chemin (ou d'eau) autour d'un pixel, adoucie : c'est elle qui arrondit les coins
  const part = (l, x, y) => { const u = x / TS - .5, v = y / TS - .5, a = Math.floor(u), b = Math.floor(v), p = u - a, q = v - b; return (est(l, a, b) * (1 - p) + est(l, a + 1, b) * p) * (1 - q) + (est(l, a, b + 1) * (1 - p) + est(l, a + 1, b + 1) * p) * q; };
  const route = map.findIndex(r => r[1] === 'R') * TS, finR = route + 32;
  const img = peindre(W, H, (X, Y) => { const x = X - MARGE, y = Y - MARGE, n = (doux(x, y, 5, 5) - .5) * .22;
    if (y >= route && y < finR) { const v = y - route, g = h2(x, y, 6); if (v < 5) return v === 0 ? ROUTE[3] : v === 4 ? ROUTE[0] : (x % 24 === 0 ? ROUTE[3] : N('#d9dcec', '#c9cde0', '#b9bed4')[v - 1]); if (v > 29) return ROUTE[0]; if ((v === 17 || v === 18) && (x & 31) < 18 && x >= -MARGE) return g < .06 ? ROUTE[3] : coul('#f4f1e0'); return g < .05 ? ROUTE[0] : g > .95 ? ROUTE[2] : ROUTE[1]; }
    if (y >= finR && y < finR + 2) return HERBE[0];
    const e = part('~', x, y) + n * .5;
    if (e > .3) { const nord = part('~', x, y - 7) + n * .5 < .42; if (e < .4) return HERBE[0]; if (e < .46) return TERRE[3]; if (nord) return part('~', x, y - 2) + n * .5 < .4 ? TERRE[1] : e < .9 && part('~', x, y - 6) + n * .5 < .42 ? TERRE[0] : EAU[0]; if (e < .55) return EAU[4]; if (e < .66) return EAU[3]; const d = doux(x, y * 2, 15, 7) * .7 + doux(x, y * 2, 6, 71) * .3; return d > .66 ? EAU[3] : d < .4 && e > .85 ? EAU[1] : EAU[2]; }
    const c = part('=DS', x, y) + n;
    if (c > .5) { const g = h2(x, y, 8), a = x >> 3, b = y >> 3, r = h2(a, b, 9), u = x & 7, v = y & 7; if (c < .57) return TERRE[1]; if (r < .1 && c > .7 && v > 2 && v < 5 && u > 2 && u < 6) return v === 3 ? TERRE[4] : TERRE[1]; if (g < .02) return TERRE[1]; return doux(x, y, 14, 10) > .56 ? TERRE[3] : c < .64 ? TERRE[2] : doux(x, y, 9, 11) > .5 ? TERRE[3] : TERRE[2]; }
    if (c > .4) return HERBE[0];
    return herbe(x, y); });
  const c = img.getContext('2d'); c.translate(MARGE, MARGE);
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) { const q = map[y][x], X = x * TS, Y = y * TS, r = h2(x, y, 12);
    if (q === 'T') ombreSol(c, X + 9, Y + 13, 13, 5); if (q === 'L' || q === 'M' || q === 'S') ombreSol(c, X + 10, Y + 14, 6, 2); if (q === 'B') ombreSol(c, X + 9, Y + 14, 10, 3);
    if (q === ',') { for (let i = 0; i < 6; i++) { const a = X + 1 + h2(x, y, 20 + i) * 12 | 0, b = Y + 2 + h2(x, y, 30 + i) * 11 | 0, f = ['#ff7fb0', '#ffffff', '#ffd95a', '#a58cf0'][(r * 40 + i * (r > .5 ? 1 : 2) | 0) % 4]; R(c, a, b + 2, 1, 2, '#3f8a4c'); R(c, a - 1, b, 3, 1, f); R(c, a, b - 1, 1, 3, f); R(c, a, b, 1, 1, f === '#ffd95a' ? '#e07a2a' : '#ffd95a'); } }
    if (q === '.' && r < .025) c.drawImage(caillou(), X + 2, Y + 4); if (q === '.' && r > .96) c.drawImage(buisson(), X - 1, Y - 2);
    if (q === '~') { const bord = '~' !== map[y][x - 1] || '~' !== map[y][x + 1]; if (r < .16 && !bord && map[y - 1][x] === '~') c.drawImage(nenuphar(r < .08), X, Y + 3); if (map[y + 1][x] !== '~' && r > .35) c.drawImage(roseau(), X + r * 6 | 0, Y - 5); } }
  return img; };
const caillou = () => cache('caillou', () => forge(12, 9, P => { P.e(6, 5, 4.4, 3, '#a9a6bc', B); P.e(9, 6.4, 2, 1.6, '#8f8ca6', o); }));
const buisson = () => cache('buisson', () => forge(18, 14, P => { for (const [x, y, r] of [[5, 9, 3.6], [13, 9, 3.6], [9, 7, 4.6]]) P.e(x, y, r, r * .9, '#4aa052', B); for (const [x, y] of [[6, 7], [11, 6], [13, 9], [8, 10]]) P.p(x, y, '#ff8aa8'); }));
const nenuphar = f => cache('nen' + f, () => forge(16, 11, P => { P.e(6, 6, 5, 3, '#4fae62', B); P.l(6, 6, 10, 5, '#2f7fae'); P.e(12, 8, 2.6, 1.7, '#5fbe6a', o); if (f) { P.e(6, 4.4, 2.2, 1.8, '#ffb8d8', B); P.p(6, 4, OR); } }));
const roseau = () => cache('roseau', () => forge(12, 18, P => { for (const [x, h, k] of [[2, 6, 0], [5, 1, 1], [8, 4, 1], [10, 8, 0]]) { P.l(x, h, x, 16, k ? '#5aa858' : '#3f8a4c'); if (k) P.r(x, h, 1, 4, '#8a5232'); } }, { cerne: false }));

// ------------------------------------------------------------ arbres et objets du village (dessinés à chaque image, donc gardés prêts)
const arbre = k => cache('arbre' + k, () => forge(40, 50, P => { const r = rng(k * 77 + 5), pin = k === 3, F = ['#3f9a50', '#4fa84e', '#2f8a5a', '#2f7f5e'][k];
  P.m(20, 36, 20, 45, 2.8, 3.4, '#8a5638', o); P.e(16, 46, 2.4, 1.4, '#8a5638'); P.e(24, 46, 2.4, 1.4, '#8a5638'); P.l(19, 38, 19, 44, '#5f3830');
  if (pin) { for (const [y, w] of [[38, 14], [30, 12], [22, 9.6], [14, 7]]) { P.t([[20 - w, y], [20 - w * .5, y + 2], [20, y + 1], [20 + w * .5, y + 2], [20 + w, y], [21, y - 14], [19, y - 14]], F, B); for (let i = -w + 2; i < w - 1; i += 3) P.l(20 + i, y - 1, 20 + i * .7, y - 4, rampe(F)[i < 0 ? 4 : 2]); } return; }
  P.e(20, 21, 15.6, 15.4, F, { lum: -.45 }); const l = []; // bouquets de feuilles posés du fond vers la lumière
  for (const [n, d] of [[13, 13], [9, 8.4], [5, 4]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + d + r() * .5; l.push([20 + Math.cos(a) * d * 1.05 - (13 - d) * .16, 21 + Math.sin(a) * d - (13 - d) * .3]); }
  for (const [x, y] of l) { const g = (20 - x) / 34 + (18 - y) / 30; P.e(x, y, 4.4, 3.9, F, { lum: g * .5 - .1 }); for (let q = 0; q < 5; q++) { const a = .5 + q * .55; P.p(x + Math.cos(a) * 3.9, y + Math.sin(a) * 3.4, rampe(F)[g > .1 ? 2 : 1]); } if (g > -.1) { P.p(x - 2, y - 2, rampe(F)[g > .42 ? 5 : 4]); P.p(x - 1, y - 3, rampe(F)[g > .42 ? 5 : 4]); } }
  if (k === 1) for (let i = 0; i < 7; i++) { const [x, y] = l[i * 3 + 1]; P.e(x, y + 1, 1.7, 1.7, '#f0583c', B); }
}));
const PROP = {
  L: () => forge(16, 40, P => { P.r(7, 10, 2, 28, '#4a4e70'); P.r(7, 10, 1, 28, '#7f86b4'); P.e(8, 37, 3.4, 1.6, '#4a4e70', o); P.r(6, 24, 4, 2, '#5f648c'); P.t([[4, 4], [12, 4], [11, 11], [5, 11]], '#ffe9a0', { ton: 4, trait: 1 }); P.r(7, 5, 2, 5, '#ffffff'); P.t([[8, 0], [13, 4.6], [3, 4.6]], '#4a4e70', o); P.r(5, 11, 6, 1, '#4a4e70'); }),
  B: () => forge(22, 18, P => { for (const x of [3, 17]) { P.r(x, 7, 2, 9, '#4a4e70'); } P.t([[1, 2], [21, 2], [21, 5], [1, 5]], '#c07a48', { ...o, n: [-.3, -.4] }); P.t([[1, 6], [21, 6], [21, 8], [1, 8]], '#c07a48', { n: [-.1, -.2] }); P.t([[0, 10], [22, 10], [22, 13], [0, 13]], '#d8925a', { ...o, n: [-.3, -.6] }); P.l(1, 12, 20, 12, '#8a5238'); }),
  M: () => forge(18, 22, P => { P.r(8, 10, 2, 11, BOIS); P.t([[2, 3], [15, 3], [15, 11], [2, 11]], '#f2b93a', { ...o, n: [-.2, -.3] }); P.e(8.4, 3.4, 6.6, 2.4, '#f2b93a', { lum: .2 }); P.r(4, 6, 6, 1, '#7a4a20'); P.r(12, 5, 2, 3, '#d8384a'); P.l(15, 2, 15, 6, '#d8384a'); }),
  S: () => forge(26, 38, P => { P.r(12, 12, 2, 25, '#6a6f98'); P.r(12, 12, 1, 25, '#a4aace'); P.e(13, 36, 4, 1.6, '#4a4e70', o); P.t([[3, 1], [23, 1], [23, 14], [3, 14]], '#3a80cc', { ...o, n: [-.3, -.4] }); P.r(6, 4, 14, 6, '#ffffff'); P.r(7, 5, 4, 2, '#3a80cc'); P.r(12, 5, 3, 2, '#3a80cc'); P.r(16, 5, 3, 2, '#3a80cc'); P.r(8, 10, 2, 2, '#2a2040'); P.r(16, 10, 2, 2, '#2a2040'); P.t([[7, 18], [19, 18], [19, 26], [7, 26]], '#f4f1e0', o); P.l(9, 20, 16, 20, '#8a8fb0'); P.l(9, 22, 14, 22, '#8a8fb0'); }),
};
const OFF = { L: [0, -24], B: [-3, -1], M: [-1, -6], S: [-5, -23] };
const prop = {}; for (const k in PROP) prop[k] = (c, x, y) => c.drawImage(cache('prop' + k, PROP[k]), x + OFF[k][0], y + OFF[k][1]);
prop.T = (c, x, y) => { const r = h2(x >> 4, y >> 4, 40), q = h2(x >> 4, y >> 4, 41); c.drawImage(arbre(r < .4 ? 0 : r < .5 ? 1 : r < .76 ? 2 : 3), x - 12 + (q * 7 | 0) - 3, y - 33 - (q * 37 % 4 | 0)); };
// Haie basse, au bord de la route : de grands arbres la cacheraient.
prop.haie = (c, x, y) => c.drawImage(cache('haie' + (h2(x >> 4, y >> 4, 42) * 3 | 0), () => forge(24, 24, P => { const F = '#3f9a50'; for (const [a, b, q] of [[6, 16, 5.4], [18, 16, 5.4], [12, 12, 6.4], [5, 12, 4], [19, 11, 4.4], [12, 18, 5]]) { P.e(a, b, q, q * .9, F, { lum: (12 - b) / 30, brille: 1 }); for (let i = 0; i < 4; i++) P.p(a + Math.cos(.6 + i * .6) * q * .85, b + Math.sin(.6 + i * .6) * q * .75, rampe(F)[1]); P.p(a - 2, b - 3, rampe(F)[5]); } })), x - 4, y - 7);

// Lueur chaude posée par-dessus la scène (lampes, torches), en paliers nets comme sur console.
const lueur = (r, col, a = .1) => cache(['lueur', r, col, a].join(), () => mk(r * 2, r * 2, c => { const [R0, G0, B0] = [16, 8, 0].map(d => coul(col) >> d & 255); c.fillStyle = `rgba(${R0},${G0},${B0},${a})`; for (const k of [1, .74, .48, .26]) for (let j = -r * k | 0; j < r * k; j++) { const w = Math.round(Math.sqrt(Math.max(0, (r * k) ** 2 - (j + .5) ** 2))); c.fillRect(r - w, r + j, w * 2, 1); } }));
const halo = (c, x, y, r, col, a) => { c.globalCompositeOperation = 'lighter'; c.drawImage(lueur(r, col, a), Math.round(x) - r, Math.round(y) - r); c.globalCompositeOperation = 'source-over'; };
// Ombres de nuages qui glissent sur le village.
// Bruit lissé qui se répète tous les 256 pixels, pour les motifs posés en carreaux.
const boucle = (a, b, k, s) => { const w = 256 / k, l = t => t * t * (3 - 2 * t), i = Math.floor(a / k), j = Math.floor(b / k), u = l(a / k - i), v = l(b / k - j), q = (m, n) => h2((m % w + w) % w, (n % w + w) % w, s); return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; };
const nuages = () => cache('nuages', () => { const l = []; for (const [x, y, t] of [[60, 50, 1], [190, 120, .8], [70, 200, .7]]) for (const [a, b, r] of [[-34, 4, 15], [-16, -5, 21], [6, -9, 25], [28, 0, 19], [42, 7, 12], [0, 8, 20]]) l.push([x + a * t, y + b * t, r * t]);
  return peindre(256, 256, (x, y) => l.some(([a, b, r]) => { const u = (x - a + 640) % 256 - 128, v = ((y - b + 640) % 256 - 128) * 1.35; return u * u + v * v < r * r; }) ? 0x1c2a6a : null); });
// Le jardin de nuit continue tout autour du donjon.
const jardin = () => cache('jardin', () => peindre(256, 256, (x, y) => { const n = boucle(x, y, 8, 56) * .55 + boucle(x, y, 16, 57) * .45; return FEUILLE[n > .62 ? 3 : n > .45 ? 2 : 1]; }));

// ------------------------------------------------------------ maisons : toile de 64 x 82, coin haut gauche de la parcelle en (8, 33)
const HX = 8, HY = 33;
const house = m => cache('maison' + m.id, () => forge(64, 82, P => { const mur = rampe(m.mur), toit = rampe(m.toit), bois = rampe('#8a5a3c'), plat = { n: [0, -.1] }, sol = 81;
  const plate = m.id === 'salle', h0 = plate ? 40 : 50;
  // façade
  P.t([[10, h0 - 4], [54, h0 - 4], [54, sol], [10, sol]], m.mur, plat);
  for (let y = h0; y < sol; y++) for (let x = 10; x < 54; x++) { const l = (y - h0) >> 2, j = (x + (l & 1) * 4) & 7; if (m.id === 'defunts' || m.id === 'garage') { if (((y - h0) & 3) === 3 || j === 0) P.p(x, y, mur[2]); else if (((y - h0) & 3) === 0 && h2(x >> 3, l, 60) > .6) P.p(x, y, mur[4]); } else if (h2(x, y, 61) < .03) P.p(x, y, mur[2]); }
  P.r(10, sol - 5, 44, 5, '#9a94ac'); for (let x = 10; x < 54; x += 6) { P.r(x, sol - 5, 1, 5, '#6f6a88'); } P.r(10, sol - 5, 44, 1, '#c4bfd2');
  if (m.id === 'chezmoi') for (const x of [10, 52]) P.r(x, h0, 2, sol - h0 - 5, bois[3]);
  P.voile((x, y) => y > h0 && y < h0 + 5, '#2a1c60', .3); P.voile((x, y) => x > 49, '#2a1c60', .14);
  const fen = (x, y, w = 9, h = 10, c = '#ffe08a') => { P.r(x - 1, y - 1, w + 2, h + 2, bois[2]); P.r(x, y, w, h, c); P.r(x, y, w, 2, mele(c, '#ffffff', .6)); P.r(x + (w >> 1), y, 1, h, bois[2]); P.r(x, y + (h >> 1), w, 1, bois[2]); P.p(x + 1, y + 3, '#ffffff'); P.r(x - 2, y + h + 1, w + 4, 2, bois[4]); };
  const porte = c => { P.r(24, 60, 16, 21, bois[1]); P.t([[26, 62], [38, 62], [38, 81], [26, 81]], c, { n: [-.2, -.2] }); for (const x of [29, 34]) P.r(x, 63, 1, 18, rampe(c)[2]); P.r(28, 64, 8, 4, '#ffe9a0'); P.p(36, 72, '#fff3b0'); P.p(36, 73, OR); P.r(23, 79, 18, 2, '#c4bfd2'); };
  // toit en tuiles, avec un pan arrondi vers la lumière
  const tuiles = (x0, x1, haut, bas, pente) => { for (let y = haut; y < bas; y++) { const e = Math.max(0, (bas - y) * pente), a = Math.round(x0 + e), b = Math.round(x1 - e), l = (y - haut) / 5 | 0, v = (y - haut) % 5; for (let x = a; x < b; x++) { const j = (x + (l & 1) * 3) % 6, r = h2((x + (l & 1) * 3) / 6 | 0, l, 62); let k = v === 4 ? 1 : (v === 3 && (j === 0 || j === 5)) ? 1 : j === 0 ? 2 : v === 0 && j < 4 ? 4 : r > .78 ? 4 : r < .2 ? 2 : 3; if (x > b - 9 && k > 1) k--; P.p(x, y, toit[k]); } } P.r(x0, bas, x1 - x0, 2, toit[1]); P.r(x0, bas, x1 - x0, 1, toit[4]); const e = (bas - haut) * pente; P.r(x0 + e - 1, haut - 2, x1 - x0 - e * 2 + 2, 3, toit[4]); P.r(x0 + e - 1, haut, x1 - x0 - e * 2 + 2, 1, toit[1]); };
  if (m.id === 'chezmoi') { P.t([[42, 4], [51, 4], [51, 24], [42, 24]], '#b98a78', B); for (const y of [8, 12, 16]) P.r(42, y, 9, 1, '#8a5c58'); P.t([[40, 2], [53, 2], [53, 6], [40, 6]], '#d8b0a0', o); tuiles(3, 61, 16, 51, .22);
    P.t([[20, 41], [44, 41], [44, 53], [20, 53]], m.mur, plat); P.t([[32, 25], [49, 42], [47, 45], [32, 30], [17, 45], [15, 42]], m.toit, { trait: 1, lum: .15 }); P.t([[32, 30], [45, 43], [45, 53], [19, 53], [19, 43]], m.mur, { n: [0, 0] }); P.e(32, 43, 4.6, 4.6, bois[2], { ton: 3 }); P.e(32, 43, 3.4, 3.4, '#ffe08a', { ton: 4 }); P.l(32, 40, 32, 46, bois[2]); P.l(29, 43, 35, 43, bois[2]);
    fen(13, 60); fen(43, 60); porte('#c4583c'); for (const x of [12, 42]) { P.r(x, 72, 12, 3, bois[3]); for (let i = 0; i < 6; i++) { P.r(x + i * 2, 70 + (i & 1), 2, 2, i % 3 ? '#ff7fa8' : '#ffffff'); P.p(x + i * 2, 72, '#4aa052'); } } }
  if (m.id === 'defunts') { tuiles(3, 61, 14, 51, .3); for (const x of [9, 55]) { P.m(x, 44, x, 52, 2, 2, m.toit, o); } P.t([[25, 20], [39, 20], [41, 46], [23, 46]], m.mur, plat); P.t([[32, 5], [43, 22], [41, 25], [32, 12], [23, 25], [21, 22]], m.toit, { trait: 1, lum: .2 }); P.t([[32, 12], [40, 24], [40, 46], [24, 46], [24, 24]], m.mur, { n: [0, 0] }); P.e(32, 31, 6.4, 6.4, bois[1], { ton: 1 }); P.e(32, 31, 5, 5, '#5fd8d8', { brille: 1 }); for (let i = 0; i < 4; i++) P.l(32 - Math.cos(i * .785) * 5, 31 - Math.sin(i * .785) * 5, 32 + Math.cos(i * .785) * 5, 31 + Math.sin(i * .785) * 5, bois[1]); P.e(32, 31, 1.6, 1.6, '#ffffff'); P.m(32, 1, 32, 5, .7, .7, OR); P.e(32, 2, 1.6, 1.6, OR, B);
    fen(13, 58, 8, 12, '#a8f0ea'); fen(43, 58, 8, 12, '#a8f0ea'); porte('#6a48b0'); for (let i = 0; i < 46; i++) { const x = 46 + h2(i, 1, 63) * 9, y = 40 + h2(i, 2, 63) * 34; if (h2(i, 3, 63) < (y - 34) / 40) { P.r(x, y, 2, 2, ['#3f8a4c', '#58a858', '#86cc6a'][i % 3]); } } }
  if (plate) { P.t([[5, 14], [59, 14], [59, 36], [5, 36]], '#b9cfe4', { n: [-.1, -.5] }); P.t([[5, 34], [59, 34], [59, 41], [5, 41]], m.toit, { ...o, n: [-.2, -.3] }); P.r(5, 34, 54, 1, toit[5]); P.r(5, 14, 54, 2, '#e8f2fb'); // toit plat avec panneaux solaires
    for (const x of [9, 26, 43]) { P.t([[x, 18], [x + 13, 18], [x + 13, 31], [x, 31]], '#2f58a8', { ...o, n: [-.3, -.4] }); for (const i of [4, 8]) P.r(x + i, 18, 1, 13, '#7fb0e8'); for (const j of [22, 26]) P.r(x, j, 13, 1, '#7fb0e8'); P.l(x + 1, 21, x + 4, 18, '#cfe6ff'); }
    P.t([[17, 43], [47, 43], [47, 54], [17, 54]], '#ffffff', { ...o, n: [0, -.2] }); P.r(24, 48, 16, 2, '#4a4e70'); for (const x of [21, 40]) { P.r(x, 45, 3, 8, m.toit); P.r(x + (x < 30 ? 2 : -1), 46, 2, 6, toit[2]); }
    for (const x of [12, 42]) { P.r(x - 1, 57, 12, 19, '#4a4e70'); P.r(x, 58, 10, 17, '#86c8ee'); P.r(x, 58, 10, 3, '#c4ecff'); for (let i = 0; i < 8; i++) { P.p(x + 1 + i, 70 - i, '#e6f8ff'); P.p(x + 2 + i, 70 - i, '#e6f8ff'); } } P.r(24, 57, 16, 24, '#4a4e70'); P.r(26, 59, 5, 22, '#a8dcf4'); P.r(33, 59, 5, 22, '#86c8ee'); P.r(30, 69, 1, 4, '#ffffff'); P.r(33, 69, 1, 4, '#ffffff'); }
  if (m.id === 'garage') { tuiles(3, 61, 18, 47, .12); P.m(47, 12, 47, 20, .8, .8, '#8d92ac', o); P.e(45, 11, 5, 4, '#dfe4f4', { ...B, a: -.6 }); P.p(41, 8, '#d8384a');
    P.t([[20, 38], [44, 38], [44, 51], [20, 51]], '#f4f1e0', { ...o, n: [0, -.2] }); P.m(27, 47, 36, 42, 1.4, 1.4, '#6a6f98'); P.e(37, 41.6, 3, 3, '#6a6f98'); P.r(38, 39, 2, 3, '#f4f1e0'); P.e(26, 47.4, 2.2, 2.2, '#6a6f98');
    P.r(16, 55, 32, 26, '#4a4e70'); for (let y = 57; y < 81; y++) P.r(18, y, 28, 1, ['#c9cde0', '#b4b9d2', '#a6abc8', '#7f86aa'][(y - 57) % 4]); P.r(29, 74, 6, 2, '#4a4e70'); P.r(18, 57, 28, 2, '#6a6f98'); for (const [x, y] of [[12, 76], [12, 70]]) { P.e(x, y, 4.6, 4.6, '#3a3850', B); P.e(x, y, 2, 2, '#8d92ac'); } P.t([[50, 70], [57, 70], [57, 81], [50, 81]], '#d8503c', { ...B }); P.r(50, 74, 7, 1, '#8a2838'); }
}));

// ------------------------------------------------------------ intérieur de ta maison (160 x 144)
const solMaison = map => { const mh = map.length, mw = map[0].length, PL = N('#8a5238', '#a86c44', '#bf8452', '#d09a62');
  const img = peindre(mw * TS, mh * TS, (x, y) => { const q = map[y >> 4][x >> 4]; if (q === '#') { if (y < 32 && x >= 16 && x < 144) { if (y < 2) return coul('#4a3458'); if (y > 28) return coul(y === 29 ? '#e8d0a8' : '#a87850'); if (y > 26) return coul('#7c98a4'); const u = (x + (y >> 3 & 1) * 6) % 12, v = y % 8; return coul(u === 5 && v === 3 ? '#e8f0dc' : (u === 4 || u === 6) && v === 3 || u === 5 && (v === 2 || v === 4) ? '#bcd8d0' : x % 12 < 6 ? '#9cc4c4' : '#a8cecb'); }
      const b = (y >= 32 && (x === 15 || x === 144)) || (y === 128 && (x < 64 || x >= 96)) || (y > 127 && (x === 63 || x === 96)); return coul(b ? '#a87850' : y < 144 && (x > 11 && x < 16 || x > 143 && x < 148 || y > 128 && y < 133) ? '#5a3a48' : '#17133a'); }
    const l = y >> 3, j = (x + (l * 37 % 64)) % 40, r = h2((x + (l * 37 % 64)) / 40 | 0, l, 70); let k = (y & 7) === 7 || j === 0 ? 0 : (y & 7) === 0 ? 3 : r > .6 ? 2 : r > .25 ? 2 : 1; if (k === 2 && h2(x >> 2, y, 71) < .1) k = 1; if (q === 'D' && y > 136) return coul(y % 2 ? '#e8b84a' : '#c8923a'); return PL[y < 37 && k ? k - 1 : k]; });
  const c = img.getContext('2d'), pose = (w, h, x, y, f) => c.drawImage(forge(w, h, f), x, y);
  c.fillStyle = 'rgba(190,216,255,.16)'; for (let i = 0; i < 40; i++) { c.fillRect(66 - i * .3 | 0, 34 + i, 12, 1); c.fillRect(82 - i * .3 | 0, 34 + i, 12, 1); } // clair de lune
  pose(44, 28, 58, 1, P => { P.r(4, 3, 36, 21, '#f4ead0'); P.r(6, 5, 32, 17, '#1c2458'); P.r(6, 14, 32, 8, '#2c3a7c'); P.e(31, 10, 3.6, 3.6, '#fff3c0', B); for (const [x, y] of [[9, 8], [14, 12], [19, 7], [24, 14], [12, 17]]) P.p(x, y, '#fff'); P.t([[6, 22], [12, 17], [18, 20], [26, 16], [38, 22]], '#1a4a48', { ton: 3 }); P.r(21, 5, 2, 17, '#f4ead0'); for (const s of [0, 1]) P.t(s ? [[33, 2], [43, 2], [43, 25], [38, 25], [37, 12]] : [[1, 2], [11, 2], [7, 12], [6, 25], [1, 25]], '#d8506a', { trait: 1 }); P.r(0, 1, 44, 2, BOIS); });
  pose(18, 16, 114, 6, P => { P.r(1, 1, 16, 13, BOIS); P.r(3, 3, 12, 9, '#fff3d8'); P.e(7, 7, 2, 2, '#e8486a'); P.e(10.6, 7, 2, 2, '#e8486a'); P.t([[5, 7.6], [13, 7.6], [9, 11.6]], '#e8486a'); });
  ombreSol(c, 34, 80, 18, 3, .2);
  pose(36, 58, 14, 23, P => { P.t([[1, 1], [35, 1], [35, 14], [1, 14]], '#9a5a3a', { ...B, n: [-.2, -.3] }); P.r(4, 4, 28, 1, '#d8965e'); P.t([[1, 12], [35, 12], [35, 57], [1, 57]], '#7a4430', { ...o, n: [0, 0] }); P.t([[3, 11], [33, 11], [33, 53], [3, 53]], '#eef0ff', { n: [0, -.1] }); P.e(18, 17, 11, 5, '#ffffff', { trait: 1 }); P.t([[2, 25], [34, 25], [34, 54], [2, 54]], '#d8406a', { trait: 1 }); P.t([[2, 25], [34, 25], [34, 30], [2, 30]], '#ff9cb8', { trait: 1 }); for (let y = 34; y < 54; y += 7) for (let x = 5; x < 33; x += 7) { P.r(x, y, 3, 1, '#ffd0dc'); P.p(x + 1, y - 1, '#ffd0dc'); P.p(x + 1, y + 1, '#ffd0dc'); } P.t([[1, 53], [35, 53], [35, 57], [1, 57]], '#9a5a3a', { n: [-.2, -.3] }); });
  pose(40, 46, 108, 21, P => { P.t([[2, 16], [38, 16], [38, 32], [2, 32]], '#c07a48', { ...o, n: [-.1, -.4] }); P.r(3, 17, 34, 1, '#e8b07a'); P.t([[2, 32], [38, 32], [38, 43], [2, 43]], '#8a5238', { n: [0, .1], trait: 1 }); P.r(5, 34, 13, 7, '#a86c44'); P.r(22, 34, 13, 7, '#a86c44'); P.p(11, 37, OR); P.p(28, 37, OR); P.t([[11, 2], [29, 2], [29, 15], [11, 15]], '#4a4e70', B); P.r(13, 4, 14, 9, '#1c2040'); P.l(14, 7, 17, 4, '#3a4478'); P.r(18, 15, 4, 3, '#4a4e70'); P.t([[10, 20], [27, 20], [28, 25], [9, 25]], '#c9cde0', o); for (let i = 0; i < 7; i++) P.r(11 + i * 2, 22, 1, 1, '#8d92ac'); P.r(31, 19, 4, 5, '#e8f0ff'); P.r(31, 19, 4, 1, '#7a4430'); P.p(35, 21, '#e8f0ff'); });
  pose(40, 36, 60, 62, P => { P.e(20, 18, 19, 16, '#2f9a88', { n: 0, ton: 3 }); P.forme(0, 0, 40, 36, (x, y) => { const d = ((x - 20) / 19) ** 2 + ((y - 18) / 16) ** 2; return d < .8 && d > .62 ? [0, 0] : null; }, '#f4d890'); P.e(20, 18, 7, 5.6, '#d8506a', { ton: 3 }); P.e(20, 18, 4, 3, '#f4d890', { ton: 4 }); for (let i = 0; i < 12; i++) P.e(20 + Math.cos(i * .524) * 11.4, 18 + Math.sin(i * .524) * 9.4, 1.3, 1.2, '#a8e8d0'); });
  pose(26, 36, 124, 63, P => { for (const [a, l] of [[-2.5, 11], [-2, 14], [-1.57, 15], [-1.1, 14], [-.6, 11], [-2.9, 8], [-.25, 8]]) P.m(13, 23, 13 + Math.cos(a) * l * .8, 22 + Math.sin(a) * l, 1.6, 2.4, '#4aa052', B); P.t([[7, 23], [19, 23], [17, 34], [9, 34]], '#d8703a', B); P.r(6, 22, 14, 2, '#f09a5a'); });
  pose(34, 28, 24 + 84 - 70, 1, P => { P.r(2, 12, 18, 2, BOIS); for (const [x, h, k] of [[3, 8, '#d8506a'], [6, 9, '#3a80cc'], [9, 7, '#f2b93a'], [12, 9, '#58a858'], [15, 6, '#8a5cc0']]) P.r(x, 12 - h, 2, h, k); });
  return img; };

// ------------------------------------------------------------ donjon : sanctuaire grec en ruine, au milieu d'un jardin de nuit
const DALLE = N('#a8845c', '#c4a274', '#d8ba88', '#e4ca9a', '#f0dcb0'), MARBRE = N('#6f6794', '#9a93ba', '#bdb8d4', '#dcd8e8', '#f6f3fa'), FEUILLE = N('#122a3c', '#18384a', '#1f4a54', '#2c6260', '#3f7d6a'), ROUGE = N('#8a4048', '#b05c50', '#c8745c', '#d88c6c'), GREC = ['#######.', '#.....#.', '#.###.#.', '#.#.#.#.', '###.#.##'];
const solDonjon = (map, bossR) => { const mh = map.length, mw = map[0].length, v = (x, y) => map[y] ? map[y][x] : undefined, plein = (x, y) => { const q = v(x, y); return q === undefined || q === 0; };
  const cx = (bossR.x + bossR.w / 2) * TS, cy = (bossR.y + bossR.h / 2) * TS;
  const img = peindre(mw * TS, mh * TS, (x, y) => { const X = x >> 4, Y = y >> 4, u = x & 15, w = y & 15, q = map[Y][X], r = h2(X, Y, 80);
    if (q === 3) return coul(u % 5 === 1 ? '#ffffff' : u % 5 < 4 && u % 5 > 0 ? '#6fe6e0' : '#1c2a50');
    if (q) { // sol
      const omb = (plein(X, Y - 1) ? Math.max(0, 6 - w) : 0) + (plein(X - 1, Y) && u < 4 ? 2 : 0), S = c => omb > 0 ? mele(c, '#3a2468', omb > 4 ? .5 : .32) : c;
      if (X >= bossR.x && X < bossR.x + bossR.w && Y >= bossR.y && Y < bossR.y + bossR.h) { // arène : marbre et terre cuite, labyrinthe au centre
        const dx = x + .5 - cx, dy = (y + .5 - cy) * 1.08, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx); if (d < 46) { const k = d / 6 | 0; if (d > 43) return S(ROUGE[0]); if (d < 5) return coul(OR); const joint = d % 6 < 1.6, trou = Math.abs(((a + k * 2.1) % 6.283 + 6.283) % 6.283 - 3.1) < 5 / d; const mur = !joint && d % 6 < 3.6 ? !trou : (joint ? false : Math.abs(((a + k * 2.1) % 6.283 + 6.283) % 6.283 - 3.9) < 1.6 / d); return S(mur ? ROUGE[1] : MARBRE[d % 6 > 5 ? 3 : 4]); }
        const bx = Math.min(x - bossR.x * TS, (bossR.x + bossR.w) * TS - 1 - x), by = Math.min(y - bossR.y * TS, (bossR.y + bossR.h) * TS - 1 - y), b = Math.min(bx, by); if (b >= 6 && b < 13) { if (b === 6 || b === 12) return S(ROUGE[0]); const g = GREC[b - 7]; return S(g[(bx < by ? y : x) & 7] === '#' ? MARBRE[4] : ROUGE[1]); }
        const P = (X + Y) & 1 ? MARBRE : ROUGE, M = (X + Y) & 1 ? [2, 3, 3, 4] : [0, 1, 2, 3]; if (u === 15 || w === 15) return S(P[M[0]]); if (u === 0 || w === 0) return S(P[M[3]]); return S(P[doux(x, y, 9, 81) > .62 ? M[1] : M[2]]); }
      // dalles : une grande, deux moitiés ou quatre petites selon la case
      const t = r < .5 ? 0 : r < .72 ? 1 : r < .9 ? 2 : 3, a = t === 1 || t === 3 ? u & 7 : u, b = t === 2 || t === 3 ? w & 7 : w, fa = t === 1 || t === 3 ? 7 : 15, fb = t === 2 || t === 3 ? 7 : 15, ton = h2(x - a, y - b, 82);
      const herb = doux(x, y, 7, 83) + doux(x, y, 40, 84) * .5; if (herb > 1.08 && !omb) return coul(herb > 1.16 ? h2(x, y, 85) > .7 ? '#a4cc78' : '#86b466' : '#6c9458');
      let k = ton > .75 ? 3 : ton > .2 ? 2 : 1.5; if (a === fa || b === fb) return S(DALLE[0]); if (a === 0 || b === 0) return S(DALLE[Math.min(4, Math.ceil(k) + 1)]); if (a === fa - 1 || b === fb - 1) return S(DALLE[1]);
      if (ton > .9 && Math.abs(a - b * .6 - 3 - (h2(0, b >> 1, x - a) * 3 | 0)) < .7 && b > 2) return S(DALLE[0]); if (h2(x, y, 86) < .025) return S(DALLE[1]); return S(k === 1.5 ? (doux(x, y, 6, 87) > .5 ? DALLE[2] : DALLE[1]) : DALLE[k]); }
    const F1 = Y + 1 < mh && !plein(X, Y + 1), F2 = !F1 && Y + 2 < mh && !plein(X, Y + 2);
    if (F1 || F2) { const haut = F2 ? w : w + 16, seul = F1 && !plein(X, Y - 1), H = seul ? w : haut, fond = seul ? 16 : 32; // mur de face : corniche, frise grecque, blocs, plinthe
      const bord = (!plein(X - 1, F1 ? Y : Y) && u === 0) || (!plein(X + 1, Y) && u === 15); let c;
      if (H < 2) c = MARBRE[4]; else if (H < 3) c = MARBRE[1]; else if (H < 5 && !seul) c = MARBRE[3]; else if (H < 11 && !seul) c = H === 5 || H === 10 ? coul('#3a4a8c') : GREC[Math.min(4, H - 6)] && H < 11 && GREC[H - 6][x & 7] === '#' ? coul('#f4d890') : coul('#4a62b0'); else if (H < 12 && !seul) c = MARBRE[0];
      else if (H > fond - 4) c = MARBRE[H === fond - 3 ? 4 : H === fond - 1 ? 0 : 2]; else { const l = (H - 12) / 6 | 0, z = (H - 12 + 60) % 6, j = (x + (l & 1) * 8) & 15; const e = h2((x + (l & 1) * 8) >> 4, Y * 5 + l, 88); c = z === 5 || j === 15 ? MARBRE[0] : z === 0 || j === 0 ? MARBRE[4] : MARBRE[e > .6 ? 3 : 2]; const li = doux(x, 0, 6, 89 + X % 7) * 22; if (r > .66 && H < 11 + li) c = h2(x, y, 90) > .55 ? FEUILLE[4] : h2(x, y, 91) > .5 ? coul('#5aa070') : FEUILLE[3]; }
      return bord ? MARBRE[1] : c; }
    // dessus des murs : rebord de marbre, puis le jardin
    const g = !plein(X - 1, Y) ? u : 99, dr = !plein(X + 1, Y) ? 15 - u : 99, up = !plein(X, Y - 1) ? w : 99, e = Math.min(g, dr, up); const co = Math.min(!plein(X - 1, Y - 1) ? Math.max(u, w) : 99, !plein(X + 1, Y - 1) ? Math.max(15 - u, w) : 99), z = Math.min(e, co);
    if (z < 5) return z === 0 ? MARBRE[0] : z === 4 ? MARBRE[0] : z === 1 ? MARBRE[4] : MARBRE[(x + y) % 9 === 0 ? 2 : 3];
    const n = doux(x, y, 6, 92) * .6 + doux(x, y, 19, 93) * .4, d = z < 9 ? -1 : 0, a = x >> 2, b = y >> 2, p = h2(a, b, 94); let k = n > .62 ? 3 : n > .45 ? 2 : 1; if (p < .2 && (x & 3) + (y & 3) < 3 && (x & 3) && (y & 3)) k = Math.min(4, k + 1); return FEUILLE[Math.max(0, k + d)]; });
  const c = img.getContext('2d'); // cyprès et oliviers, seulement là où ils ne cachent rien
  for (let y = 2; y < mh; y++) for (let x = 1; x < mw - 1; x++) { let ok = true; for (let j = -3; j < 3; j++) for (let i = -1; i < 2; i++) if (map[y + j] && !plein(x + i, y + j)) ok = false; if (ok && h2(x, y, 95) < .34) c.drawImage(h2(x, y, 96) < .6 ? cypres() : olivier(), x * TS - 6, y * TS - 28); }
  return img; };
const cypres = () => cache('cypres', () => forge(28, 46, P => { P.m(14, 38, 14, 44, 1.6, 2, '#5a4458', o); P.t([[14, 0], [18, 10], [20.6, 24], [19, 37], [14, 40], [9, 37], [7.4, 24], [10, 10]], '#2f6a5e', { trait: 1 }); const r = rng(9); for (let i = 0; i < 46; i++) { const y = 6 + r() * 31, w = Math.min(6, (y - 1) * .32), x = 14 + (r() * 2 - 1) * w; P.l(x, y, x, y - 2, rampe('#2f6a5e')[x < 13 ? 4 : x < 16 ? 3 : 1]); } }));
const olivier = () => cache('olivier', () => forge(28, 46, P => { P.m(14, 36, 13, 44, 1.8, 2.4, '#6a5464', o); const r = rng(21); P.e(14, 28, 11, 9, '#3f7a6a', { lum: -.2 }); for (let i = 0; i < 22; i++) { const x = 14 + (r() * 2 - 1) * 8, y = 34 - i * .55; P.e(x, y, 3.4, 2.6, '#4a8a74', { lum: (14 - x) / 24 + (26 - y) / 22 }); } }));
// Colonnes : entière, couverte de lierre, brisée, ou un grand brasier. Toile de 24 x 52, pied de case en (12, 50).
const colonne = k => cache('col' + k, () => forge(24, 52, P => { const M = '#d4cfe4', haut = k === 2 ? 26 : 10; P.t([[2, 44], [22, 44], [22, 50], [2, 50]], M, { ...o, n: [-.2, -.3] }); P.r(2, 44, 20, 1, '#ffffff');
  if (k === 3) { P.m(12, 30, 12, 43, 2.4, 3.4, '#c8923a', B); P.t([[2, 22], [22, 22], [18, 31], [6, 31]], OR, B); P.r(2, 22, 20, 2, '#ffe08a'); P.e(12, 22, 8, 2, '#8a3028', { ton: 2 }); return; }
  P.t([[5, haut], [19, haut], [19.6, 44], [4.4, 44]], M, { trait: 1 }); for (const x of [7, 10, 13, 16]) { P.l(x, haut + 1, x, 43, rampe(M)[x > 12 ? 1 : 2]); } P.t([[4, 41], [20, 41], [20, 44], [4, 44]], M, { ...o, n: [-.3, -.4] });
  if (k === 2) { P.t([[5, 22], [9, 27], [12, 24], [15, 29], [19, 25], [19, 31], [5, 31]], M); P.e(20, 47, 3, 2.4, M, B); }
  else { P.t([[4, 7], [20, 7], [18, 12], [6, 12]], M, { ...o, n: [-.3, -.2] }); P.t([[2, 2], [22, 2], [22, 7], [2, 7]], M, { ...o, n: [-.3, -.4] }); P.r(2, 2, 20, 1, '#ffffff'); }
  if (k === 1) { const r = rng(4); for (let i = 0; i < 44; i++) { const y = 8 + i * .8, x = 12 + Math.sin(y * .24) * 6; P.r(x + r() * 3 - 1, y, 2, 2, ['#3f8a4c', '#58a858', '#86cc6a'][i % 3]); } } }));
const styleColonne = (X, Y) => { const r = h2(X, Y, 97); return r < .4 ? 0 : r < .66 ? 1 : r < .86 ? 2 : 3; };
const flamme = (c, x, y, t, k = 1) => { const im = cache(['flamme', (t * 9 | 0) % 4, k].join(), () => { const f = (t * 9 | 0) % 4, d = [0, 1, 0, -1][f] * .8, h = [0, 1, 2, 1][f]; return forge(18, 22, P => { P.t([[9 + d * 2, 3 - h + 2], [13, 10], [14, 16], [11, 20], [7, 20], [4, 16], [5 + d, 10]], '#f0583c', { ton: 3 }); P.t([[9 - d * 2, 8 - h + 2], [12, 14], [11, 19], [7, 19], [6, 14]], '#ffb03a', { ton: 3 }); P.e(9, 17.4, 2.2, 2.6, '#fff3b0', { ton: 4 }); }, { cerne: false }); }); c.drawImage(im, x - 9, y - 20); };
const pillar = (c, x, y, t) => { const k = styleColonne(x >> 4, y >> 4); ombreSol(c, x + 10, y + 13, 11, 4, .3); c.drawImage(colonne(k), x - 4, y - 36); if (k === 3) flamme(c, x + 8, y - 13, t + x); };
const torche = () => cache('torche', () => forge(12, 14, P => { P.m(6, 6, 6, 12, 1, .8, '#6b4030', o); P.t([[2, 3], [10, 3], [8, 7], [4, 7]], OR, B); }));

const grave = (c, x, y, fait) => { ombreSol(c, x + 9, y + 14, 10, 3, .3); c.drawImage(cache('stele' + !!fait, () => forge(22, 28, P => { const M = fait ? '#9a94ac' : '#d8d2ec'; P.t([[2, 22], [20, 22], [20, 27], [2, 27]], M, { ...o, n: [-.2, -.3] }); P.t([[4, 6], [18, 6], [18, 22], [4, 22]], M, { trait: 1 }); P.t([[11, 0], [20, 7], [2, 7]], M, { ...o, n: [-.3, -.4] }); P.e(11, 4.6, 1.4, 1.4, fait ? '#6f6a88' : OR); const g = fait ? '#6f6a88' : '#4fd8d0'; P.t([[11, 8], [14, 13], [13, 18], [9, 18], [8, 13]], g, { ton: 3 }); P.r(10, 14, 2, 3, fait ? g : '#e8fffc'); P.r(6, 20, 10, 1, rampe(M)[1]); for (let i = 0; i < 7; i++) P.r(2 + i * 3, 25 - (i * 7 % 3), 2, 2, ['#58a858', '#3f8a4c'][i & 1]); })), x - 3, y - 13); };
const chest = (c, x, y, ouvert) => { ombreSol(c, x + 9, y + 14, 10, 3, .3); c.drawImage(cache('coffre' + !!ouvert, () => forge(22, 22, P => { const b = '#b06a3c'; if (ouvert) { P.t([[2, 2], [20, 2], [20, 9], [2, 9]], '#8a4a30', { ...o, n: [0, -.2] }); P.r(2, 2, 18, 1, OR); P.r(3, 9, 16, 4, '#2a1836'); P.r(6, 10, 3, 2, '#ffe08a'); P.r(11, 9, 4, 2, OR); } else { P.t([[4, 4], [18, 4], [20, 8], [20, 12], [2, 12], [2, 8]], b, { ...o, n: [-.3, -.5] }); P.r(4, 5, 14, 1, '#e8a468'); } P.t([[2, 12], [20, 12], [20, 20], [2, 20]], b, { ...o, n: [0, -.05] }); P.r(3, 16, 16, 1, '#7a4430'); for (const u of [3, 17]) P.r(u, ouvert ? 12 : 5, 2, ouvert ? 8 : 15, OR); P.r(2, 12, 18, 1, OR); P.r(9, 11, 4, 5, OR); P.r(10, 13, 2, 2, '#5a3040'); })), x - 3, y - 7); };
Object.assign(PIX, { MARGE_VILLAGE: MARGE, solVillage, solMaison, solDonjon, prop, house, HX, HY, halo, nuages, jardin, pillar, styleColonne, torche, flamme, grave, chest, ombreSol, h2 });
}

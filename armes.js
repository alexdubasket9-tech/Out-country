// ============================================================
// LES ARMES DES INVOCATIONS : leurs gestes d'attaque, leurs projectiles, les pièges et les zombies.
// Les armes sont dessinées à plat, pointe vers la droite, puis tournées vers l'ennemi.
// ============================================================
{
const { R, forge, cache, mk, rot, RT, rampe } = PIX;
const BOIS = '#9a6238', FER = '#c6d2ec', OR = '#f2b93a', M = RT / 2;
// Chaque arme : [largeur, hauteur, main x, main y, dessin].
const A = {
  lance: [46, 10, 12, 5, P => { P.m(1, 5, 36, 5, .9, .9, BOIS); P.r(33, 4, 2, 3, '#e5484d'); P.t([[35, 1.4], [45, 5], [35, 8.6], [37, 5]], FER, { trait: 1, brille: 1, n: [-.3, -.5] }); }],
  hache: [22, 18, 2, 9, P => { P.m(1, 9, 19, 9, 1, 1, BOIS); P.t([[12, 9], [11, 15], [16, 17.4], [21, 15], [18.6, 9]], FER, { trait: 1, n: [-.3, .1] }); P.t([[13, 9], [13, 5.4], [18, 5.4], [18, 9]], '#8a94b8'); P.l(12, 16, 20, 15, '#ffffff'); }],
  espadon: [52, 14, 4, 7, P => { P.m(1, 7, 8, 7, 1.2, 1.2, '#4a2f22'); P.t([[9, 1], [11, 1], [11, 13], [9, 13]], '#8d6a3c', { trait: 1 }); P.t([[11, 3], [45, 3], [51, 7], [45, 11], [11, 11]], '#cfc8ba', { trait: 1, brille: 1, n: [-.3, -.5] }); P.l(12, 7, 44, 7, '#7a7266'); P.l(12, 4, 45, 4, '#ffffff'); }],
  dague: [18, 8, 2, 4, P => { P.m(1, 4, 5, 4, 1, 1, '#3a2a3a'); P.r(5, 2, 1, 5, OR); P.t([[6, 2.4], [13, 2.4], [17, 4], [13, 6], [6, 5.6]], FER, { trait: 1, n: [-.3, -.5] }); }],
  gourdin: [26, 12, 2, 6, P => { P.m(1, 6, 22, 6, 1.1, 4, '#c89048', { brille: 1 }); for (const x of [13, 17, 21]) P.r(x, 3 - (x > 15), 1, 7 + (x > 15) * 2, '#fff3b0'); }],
  epee: [32, 10, 3, 5, P => { P.m(1, 5, 6, 5, 1, 1, '#241a30'); P.r(6, 1, 2, 8, '#8a5ac0'); P.t([[8, 3], [27, 3], [31, 5], [27, 7.4], [8, 7.4]], '#4a4060', { trait: 1, n: [-.3, -.5] }); P.l(9, 4, 27, 4, '#a898d0'); }],
  epeeSang: [48, 14, 4, 7, P => { P.m(1, 7, 8, 7, 1.2, 1.2, '#241a30'); P.r(8, 2, 2, 10, '#e0263a'); P.t([[10, 3], [40, 2], [47, 7], [40, 12], [10, 11]], '#7a1f9a', { trait: 1, brille: 1, n: [-.3, -.5] }); P.l(11, 7, 42, 7, '#1a0f24'); for (const x of [14, 22, 30, 37]) P.r(x, 5, 3, 1, '#e0263a'); P.l(12, 4, 40, 3, '#e08aff'); }],
  glaive: [32, 10, 3, 5, P => { P.m(1, 5, 6, 5, 1, 1, '#7a2440'); P.r(6, 1, 2, 8, OR); P.t([[8, 2.6], [27, 2.6], [31, 5], [27, 7.6], [8, 7.6]], '#fff6dc', { trait: 1, brille: 1, n: [-.3, -.5] }); P.l(9, 5, 28, 5, '#ffd84a'); }],
  arbalete: [24, 22, 5, 11, P => { P.m(1, 11, 20, 11, 1.8, 1.3, BOIS); for (const s of [-1, 1]) { P.m(18, 11, 14, 11 + s * 9, 1.2, .9, '#7a8aa6', { trait: 1 }); P.l(14, 11 + s * 8, 9, 11, '#f4f0ff'); } P.r(9, 10, 12, 1, FER); }],
  arc: [14, 28, 4, 14, P => { for (let i = -11; i <= 11; i++) { P.p(11 - i * i / 16, 14 + i, BOIS); P.p(10 - i * i / 16, 14 + i, '#c98d55'); } P.l(3, 4, 0, 14, '#f4f0ff'); P.l(3, 24, 0, 14, '#f4f0ff'); }],
  baguette: [20, 10, 2, 5, P => { P.m(1, 5, 13, 5, .9, .9, '#6a4030'); P.e(15.4, 5, 2.6, 2.6, '#ffd84a', { brille: 1 }); }],
  gant: [16, 14, 8, 7, P => { P.e(9.6, 6.6, 5.4, 5.2, '#e0343c', { trait: 1, brille: 1 }); P.e(8, 10, 2.6, 2, '#c02430', { trait: 1 }); P.r(1, 4, 4, 6, '#ffffff'); P.r(1, 6, 4, 1, '#e0343c'); }],
  carreau: [34, 12, 20, 6, P => { P.m(3, 6, 25, 6, 1.6, 1.6, '#6b3f22', { trait: 1 }); P.t([[24, 1], [33, 6], [24, 11], [26, 6]], FER, { trait: 1, brille: 1 }); P.t([[1, 1], [8, 5], [8, 7], [1, 11], [4, 6]], '#2f9a70', { trait: 1 }); }],
  fleche: [18, 8, 10, 4, P => { P.l(3, 4, 13, 4, '#ffe8b0'); P.t([[12, 1], [17, 4], [12, 7]], FER, { trait: 1 }); P.t([[0, 1], [5, 4], [0, 7]], '#4fd07a'); }],
  rayon: [36, 10, 20, 5, P => { P.t([[0, 5], [20, 1.4], [35, 5], [20, 8.6]], '#ffd84a', { ton: 4 }); P.t([[6, 5], [22, 3], [33, 5], [22, 7]], '#ffffff', { ton: 4 }); }],
  livre: [26, 20, 13, 10, P => { P.t([[1, 3], [13, 6], [25, 3], [25, 16], [13, 19], [1, 16]], '#7a1424', { trait: 1 }); P.t([[3, 2], [13, 5], [13, 17], [3, 14]], '#efe2cc'); P.t([[13, 5], [23, 2], [23, 14], [13, 17]], '#e0cdb0'); for (const y of [6, 9, 12]) { P.r(5, y, 6, 1, '#a01c30'); P.r(15, y, 6, 1, '#a01c30'); } P.r(17, 8, 2, 3, '#e0263a'); }],
};
const arme = (g, n, x, y, ang, flip) => { const [w, h, px, py, f] = A[n]; g.drawImage(rot('arme' + n, cache('plat' + n, () => forge(w, h, f)), px, py, ang, flip), Math.round(x) - M, Math.round(y) - M); };
// La traînée d'une arme qui balaie : elle s'épaissit vers la lame, puis se dissipe.
const trainee = (g, x, y, debut, z, r, large, cs, q) => { const n = Math.max(1, Math.abs(z - debut) * r / 1.6 | 0), reste = q > .6 ? (q - .6) / .4 : 0;
  for (let i = 0; i <= n; i++) { const p = i / n; if (p < reste) continue; const a = debut + (z - debut) * p, e = large * p * (1 - reste * .6); for (let k = 0; k < e; k += 1.6) R(g, x + Math.cos(a) * (r - k), y + Math.sin(a) * (r - k), 2, 2, k < 2 ? cs[0] : k < e * .55 ? cs[1] : cs[2]); } };
const balaie = (n, amp, r, large, cs) => (g, x, y, G, q) => { const p = Math.min(1, q / .6), e = 1 - (1 - p) ** 2, s = G.sens, a = G.ang - s * amp, z = G.ang + s * amp * (2 * e - 1); trainee(g, x, y, a, z, r, large, cs, q); if (q < .9) arme(g, n, x, y, z, s < 0); };
// Les gestes : q va de 0 (début) à 1 (fin), G.ang est la direction de l'ennemi.
const GESTES = {
  guerrier: (g, x, y, G, q) => { const c = Math.cos(G.ang), s = Math.sin(G.ang), k = q < .35 ? -5 * Math.sin(q / .35 * 3.14) + 14 * Math.max(0, q - .2) / .15 : 14 * (1 - (q - .35) / .65); if (q > .25 && q < .7) for (const d of [-3, 0, 3]) for (let i = 8; i < 30; i += 2) R(g, x + c * (i + k) - s * d, y + s * (i + k) + c * d, 2, 1, d ? '#ffe8b0' : '#ffffff'); arme(g, 'lance', x + c * k, y + s * k, G.ang); },
  barbare: (g, x, y, G, q) => { const p = 1 - (1 - Math.min(1, q / .6)) ** 2; for (const s of [-1, 1]) { const a = G.ang - s * 1.9, z = a + s * 2.7 * p; trainee(g, x, y, a, z, 22, 7, ['#ffffff', '#ffb08a', '#b3402c'], q); arme(g, 'hache', x, y, z, s < 0); } },
  boxeur: () => {},
  mercenaire: (g, x, y, G, q) => { // l'espadon se lève, retombe d'un coup, puis reste planté dans la terre
    const cote = Math.cos(G.ang) < 0 ? -1 : 1, d = Math.sin(G.ang) < -.8 ? G.ang + cote * 2.4 : cote > 0 ? -1.9 : -1.24, ecart = Math.atan2(Math.sin(G.ang - d), Math.cos(G.ang - d)), p = q < .3 ? 0 : Math.min(1, (q - .3) / .12) ** 2, z = d + ecart * p; if (q > .3 && q < .7) trainee(g, x, y, d, z, 49, 12, ['#ffffff', '#e9c98a', '#8a5a34'], (q - .3) / .4); arme(g, 'espadon', x, y - (q < .3 ? 4 * q / .3 : 0), z, cote < 0); },
  assassin: (g, x, y, G, q) => { const c = Math.cos(G.ang), s = Math.sin(G.ang); for (const [d, f] of [[-4, 0], [4, .35]]) { const u = Math.max(0, Math.min(1, (q - f) / .5)), k = Math.sin(u * 3.14) * 11; arme(g, 'dague', x - s * d + c * k, y + c * d + s * k, G.ang); if (u > .2 && u < .8) for (let i = 0; i < 9; i++) R(g, x - s * d + c * (k + i) + s * (i - 4) * .5, y + c * d + s * (k + i) - c * (i - 4) * .5, 1, 1, '#ffffff'); } },
  archer: (g, x, y, G, q) => { const c = Math.cos(G.ang), s = Math.sin(G.ang); arme(g, 'arc', x + c * 7, y + s * 7, G.ang); if (q < .3) arme(g, 'fleche', x + c * (6 + q * 10), y + s * (6 + q * 10), G.ang); },
  arbaletrier: (g, x, y, G, q) => { const k = q > .3 ? 7 - 6 * (1 - (q - .3) / .7) : 7, c = Math.cos(G.ang), s = Math.sin(G.ang); arme(g, 'arbalete', x + c * k, y + s * k, G.ang); if (q < .3) arme(g, 'carreau', x + c * 16, y + s * 16, G.ang); },
  poseur: (g, x, y, G, q) => { for (let i = 0; i < 5; i++) { const a = i * 1.26 + q * 5, r = 6 + q * 12; R(g, x + Math.cos(a) * r, y - 4 + Math.sin(a) * r, 3, 3, ['#8a3fc0', '#ffc83a', '#e0343c'][i % 3]); } },
  sorcier: (g, x, y, G, q) => { const c = Math.cos(G.ang), s = Math.sin(G.ang); arme(g, 'baguette', x + c * 5, y + s * 5, G.ang); if (q < .6) for (let i = 0; i < 6; i++) { const a = i * 1.05 + q * 6, r = 3 + q * 11; R(g, x + c * 20 + Math.cos(a) * r, y + s * 20 + Math.sin(a) * r, 2, 2, G.c[i % 2]); } },
  mageblanc: (g, x, y, G, q) => { if (q > .3 && q < .8) { const r = (q - .3) * 26, c = x + Math.cos(G.ang) * 20, d = y + Math.sin(G.ang) * 20; for (let i = 0; i < 8; i++) { const a = i * .785; for (let k = 2; k < r; k += 2) R(g, c + Math.cos(a) * k, d + Math.sin(a) * k, i % 2 ? 1 : 2, i % 2 ? 1 : 2, k > r - 4 ? '#ffd84a' : '#ffffff'); } } balaie('gourdin', 1.5, 25, 9, ['#ffffff', '#fff3b0', '#ffd84a'])(g, x, y, G, q); },
  magenoir: (g, x, y, G, q) => balaie(G.sang ? 'epeeSang' : 'epee', G.sang ? 2 : 1.6, G.sang ? 45 : 29, G.sang ? 17 : 6, G.sang ? ['#e08aff', '#7a1f9a', '#120a1c'] : ['#e8e2f8', '#9a86c8', '#4a4060'])(g, x, y, G, q),
  necromancien: (g, x, y, G, q) => { const im = cache('platlivre', () => forge(26, 20, A.livre[4])), h = Math.sin(q * 3.14) * 5; PIX.halo(g, x, y - 12 - h, 22, '#ff3a50', .06); g.drawImage(im, Math.round(x + Math.cos(G.ang) * 10) - 13, Math.round(y - 6 - h) - 10); },
  marc: (g, x, y, G, q) => { const k = 4 + Math.sin(q * 3.14) * 5, c = Math.cos(G.ang), s = Math.sin(G.ang); arme(g, 'glaive', x + c * k, y + s * k, G.ang); if (q < .5) PIX.halo(g, x + c * 32, y + s * 32, Math.round(26 * (1 - q)), '#ffe9a0', .1); },
};
const geste = (g, a) => { const G = a.geste, q = 1 - G.t / G.d; GESTES[a.id]?.(g, a.x, a.y - 9, G, q); };

// ---------- projectiles ----------
const TIRS = {
  fleche2: (g, s, a) => arme(g, 'fleche', s.x, s.y, a),
  carreau: (g, s, a, l) => { const c = s.vx / l, d = s.vy / l; for (let i = 0; i < 26; i++) { const e = 5 * (1 - i / 26); g.globalAlpha = .55 * (1 - i / 26); R(g, s.x - c * (16 + i * 2) - e / 2, s.y - d * (16 + i * 2) - e / 2, Math.ceil(e), Math.ceil(e), i < 8 ? '#ffffff' : '#7fe0b8'); } g.globalAlpha = 1; arme(g, 'carreau', s.x, s.y, a); },
  gant: (g, s, a, l) => { for (let i = 1; i < 5; i++) { g.globalAlpha = .5 - i * .1; R(g, s.x - s.vx / l * i * 6 - 3, s.y - s.vy / l * i * 6 - 3, 6, 6, '#ff8a8a'); } g.globalAlpha = 1; arme(g, 'gant', s.x, s.y, a, s.vx < 0); },
  rayon: (g, s, a) => { PIX.halo(g, s.x, s.y, 26, '#ffd84a', .07); arme(g, 'rayon', s.x, s.y, a); },
  sort: (g, s, a, l, t) => { const [c, d] = s.cs; if (s.el === 'foudre') { let y = 0; for (let i = 0; i < 16; i++) { if (i % 4 === 0) y = Math.sin(i * 9 + (t * 24 | 0) * 5) * 4; R(g, s.x - s.vx / l * i - s.vy / l * y - 1, s.y - s.vy / l * i + s.vx / l * y - 1, 3, 3, i % 3 ? c : d); } return; }
    for (let i = 5; i > 0; i--) { g.globalAlpha = 1 - i * .16; R(g, s.x - s.vx / l * i * 4 - 2 + Math.sin(t * 40 + i * 2) * 2, s.y - s.vy / l * i * 4 - 2 + Math.cos(t * 33 + i) * 2, 5 - (i >> 1), 5 - (i >> 1), i % 2 ? c : d); } g.globalAlpha = 1; g.drawImage(BOULE(s.el, c, d), Math.round(s.x) - 6, Math.round(s.y) - 6); },
};
const BOULE = (el, c, d) => cache('sort' + el, () => forge(13, 13, P => { if (el === 'glace') { P.t([[6.5, 0], [11, 6.5], [6.5, 13], [2, 6.5]], c, { trait: 1, brille: 1 }); P.l(5, 4, 5, 8, '#ffffff'); } else { P.e(6.5, 6.5, 5, 5, c, { brille: 1 }); P.e(6, 6, 2.6, 2.6, d, { ton: 4 }); } }));
const tirAllie = (g, s, t) => { const f = TIRS[s.k]; if (f) f(g, s, Math.atan2(s.vy, s.vx), Math.hypot(s.vx, s.vy) || 1, t); return !!f; };

// ---------- au sol : la boue et les pièges ----------
const boue = (g, z, t) => { const im = cache('boue' + z.n, () => forge(44, 26, P => { const plat = (x, y, a, b, c, o) => P.e(x, y, a, b, c, { ton: 3, ...o }); plat(22, 13, 18, 8, '#8a6040'); plat(9 + z.n * 3, 8, 7, 4, '#8a6040'); plat(34 - z.n * 3, 18, 8, 4.4, '#8a6040'); plat(22, 13.6, 14, 5.4, '#70492e', { sur: 1 }); plat(30 - z.n * 5, 11, 5, 2, '#5f3d26', { sur: 1 }); for (const [x, y] of [[12, 10], [25, 9], [29, 16], [16, 17]]) P.l(x, y, x + 4, y, '#b88a5a'); }));
  g.globalAlpha = Math.min(1, z.t * 1.5, (z.d - z.t) * 8 + .2); g.drawImage(im, Math.round(z.x) - 22, Math.round(z.y) - 13); for (let i = 0; i < 3; i++) { const q = (t * .9 + i * .37 + z.n * .2) % 1; if (q < .7) R(g, z.x - 10 + i * 9, z.y - 4 + i * 4 % 7 - (q > .5 ? 1 : 0), 1 + q * 4 | 0, 1 + q * 3 | 0, '#b88a5a'); } g.globalAlpha = 1; };
const POSES = {
  bombe: P => { P.e(12, 15, 7, 7, '#3a3450', { trait: 1, brille: 1 }); P.r(10, 7, 4, 2, '#8a84a8'); P.l(13, 6, 16, 3, '#d9bd86'); P.r(9, 13, 2, 3, '#ffd84a'); P.r(13, 13, 2, 3, '#ffd84a'); P.l(9, 18, 14, 18, '#ffd84a'); },
  filet: P => { P.e(12, 16, 11, 6, '#d9c48e', { trait: 1 }); P.e(12, 16, 9, 4.4, '#7d6a48', { ton: 2 }); for (let i = -9; i < 10; i += 4) { P.l(12 + i, 12, 12 + i + 4, 20, '#f0e0b0'); P.l(12 + i + 4, 12, 12 + i, 20, '#f0e0b0'); } P.r(11, 9, 3, 3, '#e0343c'); },
  tourelle: P => { P.m(12, 14, 5, 21, 1.2, 1, BOIS); P.m(12, 14, 19, 21, 1.2, 1, BOIS); P.t([[7, 7], [17, 7], [18, 15], [6, 15]], '#8a3fc0', { trait: 1 }); P.t([[12, 7], [17, 7], [18, 15], [12, 15]], '#ffc83a', { sur: 1 }); P.e(12, 6, 4, 2.6, FER, { trait: 1 }); P.p(12, 1, '#e0343c'); P.l(12, 2, 12, 4, BOIS); },
};
const pose = (g, p, t) => { const im = cache('pose' + p.k, () => forge(24, 23, POSES[p.k])), x = Math.round(p.x) - 12, y = Math.round(p.y) - 18 - Math.round(Math.max(0, p.arme || 0) * 30); g.drawImage(p.k === 'bombe' && (t * (p.t < 1 ? 14 : 5) | 0) % 2 ? PIX.white(im, 'posebombe', '#ff6a5a') : im, x, y);
  if (p.k === 'bombe') R(g, x + 16 + (t * 20 | 0) % 2, y + 1, 2, 2, '#ffd84a'); if (p.k === 'tourelle' && p.ang !== undefined) arme(g, 'arbalete', p.x, p.y - 13, p.ang); };
// Le filet jeté sur un ennemi pris au piège.
const prison = (g, x, y, r) => { g.globalAlpha = .9; for (let j = 0; j <= r * 2; j += 1) { const w = Math.sqrt(Math.max(0, r * r - (j - r) ** 2)); for (let i = -w | 0; i <= w; i++) if ((i + j + 80) % 6 === 0 || (i - j + 160) % 6 === 0) R(g, x + i, y - j + 2, 1, 1, '#f4e6bc'); } g.globalAlpha = 1; };
// Les ennemis figés par le discours : un cercle doré et des points de suspension.
const fige = (g, x, y, h, t) => { for (let i = 0; i < 8; i++) { const a = i * .785 + t * 1.5; R(g, x + Math.cos(a) * 11, y + Math.sin(a) * 5, 2, 2, i % 2 ? '#ffd84a' : '#ffffff'); } R(g, x - 7, y - h - 11, 15, 8, '#17133a'); R(g, x - 6, y - h - 10, 13, 6, '#fff6dc'); for (let i = 0; i < 1 + (t * 3 | 0) % 3; i++) R(g, x - 4 + i * 4, y - h - 8, 2, 2, '#8f2a4c'); };

// ---------- les petits zombies ----------
const zombie = (dir, fr) => cache(['zombie', dir, fr].join(), () => forge(32, 36, P => { const cote = dir === 'r' || dir === 'l', dos = dir === 'u', f = fr < 0 ? 0 : fr / 8 * 6.283, b = fr < 0 ? (fr === -2 ? 1 : 0) : fr % 4 > 1 ? -1 : 0, V = '#8fb86a', H = '#6a5a7a', o = { trait: 1 }, k = fr < 0 ? 0 : Math.cos(f) * 2;
  P.m(14.4, 27 + b, 14.4 + (cote ? k : 0), 31 - (cote ? 0 : Math.max(0, k)), 1.4, 1.3, '#4a3f58'); P.m(17.8, 27 + b, 17.8 - (cote ? k : 0), 31 - (cote ? 0 : Math.max(0, -k)), 1.4, 1.3, '#4a3f58');
  P.t([[12.4, 21 + b], [19.6, 21 + b], [20.4, 28 + b], [18, 27 + b], [16, 29 + b], [14, 27 + b], [11.6, 28 + b]], H, o); P.p(15, 24 + b, '#a01c30'); P.p(16, 25 + b, '#a01c30');
  if (cote) { P.m(17, 22.4 + b, 24, 21.4 + b, 1.4, 1.2, V, o); P.m(15, 23 + b, 22.6, 23.6 + b, 1.4, 1.2, V, o); } else for (const s of [-1, 1]) P.m(16 + s * 4, 22 + b, 16 + s * 5.4, (dos ? 19 : 25.6) + b, 1.4, 1.2, V, o);
  P.e(cote ? 16.8 : 16, 16.4 + b, 5, 4.8, V, { trait: 1 }); P.e(16, 13.4 + b, 4, 1.8, '#4a5a3a'); if (!dos) { for (const x of cote ? [19] : [13, 18]) { P.r(x, 16 + b, 2, 2, '#fff3b0'); P.p(x, 16 + b, '#a01c30'); } P.l(cote ? 18 : 14, 19 + b, cote ? 20 : 17, 19 + b, '#4a2a3a'); P.p(cote ? 19 : 15, 20 + b, '#ffffff'); } else P.p(15, 15 + b, '#a01c30');
}, { flip: dir === 'l' }));
Object.assign(PIX, { geste, tirAllie, boue, pose, prison, fige, zombie, trainee });
}

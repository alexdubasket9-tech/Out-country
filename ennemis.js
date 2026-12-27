// ============================================================
// LES ENNEMIS de la Grèce antique et le Minotaure.
// Toile de 48 x 48, pieds en (24, 43), tournés vers la droite.
// pose q : 0 = debout ou en marche, 2 = prépare son coup, 3 = frappe.
// n = image de la marche, de 0 à 7 ; -1 et -2 = immobile (il respire).
// ============================================================
{
const { forge, cache, rampe, rot, mk, RT } = PIX;
const O = '#2a1836', OS = '#f2e8cc', OR = '#f2b93a', FER = '#c6d2ec', BOIS = '#9a6238', o = { trait: 1 }, B = { trait: 1, brille: 1 };
// Où est un pied dans le cycle : avance ou recul, et hauteur au-dessus du sol. dec = décalage entre les pattes.
const pied = (n, long, dec = 0) => { if (n < 0) return [0, 0]; const f = (n / 8 + dec) * 6.2832; return [Math.cos(f) * long, Math.max(0, -Math.sin(f)) * long * .5]; };
const bond = n => n === -2 ? 1 : n < 0 ? 0 : [0, 0, -1, -1][n % 4];
// Les pattes d'une pose : [hanche, pied, hauteur]. En marche, le pied suit le cycle au lieu de sa place de repos.
const pattes = (n, repos, long, decs = [0, .5]) => repos.map(([a, b], i) => { const [u, v] = pied(n, long, decs[i]); return n < 0 ? [a, b, 0] : [a, a + u, v]; });
const ENN = {
  spartoi: (P, q, n) => { const x = [23, 23, 21, 26][q], y = q === 3 ? 1 : q ? 0 : bond(n);
    // jambes d'os, jambières de bronze
    for (const [a, b, v] of q === 3 ? [[-3.4, -6, 0], [3, 6.4, 0]] : pattes(n, [[-3, -3.6], [3, 3.6]], 6)) { P.m(x + a, 33 + y, 24 + b + v * .5, 38 - v, 1.1, 1.1, OS); P.m(24 + b + v * .5, 38 - v, 24 + b - v * .4, 41 - v, 1.7, 1.4, '#d08f34'); P.e(24 + b + 1 - v * .4, 42 - v, 2.4, 1.2, OS); }
    if (q === 2) { P.t([[x - 10, 8], [x - 7, 10], [x - 4, 22], [x - 6, 23]], FER, { n: [-.4, -.5] }); P.m(x - 5, 23, x - 1, 27, 1.2, 1.2, OS); }
    P.t([[x - 5, 24 + y], [x + 5, 24 + y], [x + 4, 33 + y], [x - 4, 33 + y]], OS, o); P.l(x - 1, 24 + y, x - 1, 33 + y, '#8d7f6c'); for (const j of [26, 28, 30]) { P.l(x - 4, j + y, x + 3, j + y, '#5a4a58'); }
    P.t([[x - 5.4, 31 + y], [x + 5.4, 31 + y], [x + 6.4, 36 + y], [x - 6.4, 36 + y]], '#c8384a', o);
    P.e(x + .5, 17 + y, 6.6, 6.4, OS, B); P.r(x + 1, 17 + y, 2, 3, O); P.r(x + 5, 17 + y, 2, 3, O); P.p(x + 1.5, 18 + y, '#ff5a4a'); P.p(x + 5.5, 18 + y, '#ff5a4a'); P.p(x + 4, 20 + y, O); for (const i of [1, 3, 5]) P.p(x + i, 22 + y, O);
    P.forme(x - 9, 5, x + 9, 24, (u, v) => { const a = (u - x - .4) / 7.4, b = (v - 16 - y) / 7; return a * a + b * b <= 1 && (v < 15 + y || u < x - 1.6) ? [a * .9, b * .9] : null; }, '#d08f34', B);
    P.forme(x - 12, 2, x + 9, 22, (u, v) => { const r = Math.hypot(u - x, v - 16 - y); return r > 7.2 && r < 10.6 && v < 17 + y && u < x + 5 ? [(u - x) / 11, (v - 16) / 11] : null; }, '#c8384a', o);
    if (q < 2) { P.t([[x + 8, 12 + y], [x + 10.5, 13 + y], [x + 10.5, 26 + y], [x + 8, 26 + y]], FER, { n: [-.4, -.4], trait: 1 }); P.r(x + 6, 26 + y, 7, 1, OR); P.r(x + 8, 27 + y, 2, 3, BOIS); P.e(x + 9, 28 + y, 1.6, 1.6, OS); }
    if (q === 3) { P.m(x + 4, 27, x + 9, 27, 1.2, 1.2, OS); P.t([[x + 11, 25.5], [x + 20, 25.5], [x + 23, 27], [x + 20, 28.5], [x + 11, 28.5]], '#e8f0ff', { n: [-.4, -.6], trait: 1 }); P.r(x + 10, 24, 1, 6, OR); }
    P.e(x - 5, 29 + y, 5, 6, '#d08f34', B); P.e(x - 5, 29 + y, 3, 3.8, '#c8384a'); P.p(x - 6, 28 + y, '#ffd98a'); },
  satyre: (P, q, n) => { const [x, y] = [[24, bond(n)], 0, [20, 1], [29, 3]][q], poil = '#8a5230', peau = '#dc9c6c';
    for (const [a, b, v] of q === 3 ? [[-3, -5.6, 0], [3, 5, 0]] : pattes(n, [[-3, -3], [3, 3.6]], 6)) { P.m(x + a, 33 + y * .5, 24 + b - 1.4 + v, 37.5 - v, 2.9, 1.9, poil, o); P.m(24 + b - 1.4 + v, 37.5 - v, 24 + b, 41 - v, 1.6, 1.3, poil); P.r(24 + b - 1, 41 - v, 4, 2, '#3a2a3c'); }
    P.m(x - 5, 32 + y, x - 9, 28 + y, 1.4, .8, poil);
    P.t([[x - 5, 24 + y], [x + 5, 24 + y], [x + 4, 33 + y], [x - 4, 33 + y]], peau, o); P.t([[x - 5, 31 + y], [x + 5, 31 + y], [x + 5, 35 + y], [x - 5, 35 + y]], poil); P.l(x - 1, 27 + y, x + 3, 27 + y, rampe(peau)[2]);
    if (q === 2) { P.m(x - 4, 26 + y, x - 9, 30 + y, 1.9, 1.7, peau, o); P.m(x + 4, 26 + y, x + 8, 31 + y, 1.9, 1.7, peau, o); } else if (q === 3) { P.m(x - 4, 26 + y, x - 10, 25 + y, 1.9, 1.6, peau, o); P.m(x + 3, 27 + y, x - 2, 32 + y, 1.9, 1.6, peau, o); } else { P.m(x - 4.6, 26 + y, x - 6, 31 + y, 1.9, 1.6, peau, o); P.m(x + 4.6, 26 + y, x + 7, 30 + y, 1.9, 1.6, peau, o); P.m(x + 6, 32 + y, x + 11, 26 + y, .9, .9, '#d9b86a'); }
    const hx = x + [1, 1, 1, 4][q], hy = 18 + y + (q === 3 ? 3 : 0);
    P.t([[hx - 6, hy], [hx - 11, hy - 1], [hx - 6, hy + 3]], peau, o); P.e(hx, hy, 6.4, 6, peau, o); P.e(hx - .6, hy - 3, 6.6, 3.6, poil, B); for (const a of [-4, 0, 4]) P.e(hx + a, hy - 4.6, 2.1, 1.9, poil, o);
    P.t([[hx - 2, hy + 3], [hx + 6, hy + 3], [hx + 3, hy + 9]], poil); P.r(hx + 1, hy, 1, 2, O); P.r(hx + 5, hy, 1, 2, O); P.p(hx, hy - 1, O); P.p(hx + 6, hy - 1, O); P.p(hx + 3, hy + 2, rampe(peau)[1]); P.l(hx + 2, hy + 4, hx + 4, hy + 4, '#fff');
    for (const s of [-1, 1]) if (q === 3) { P.m(hx + 3 + s * 1.5, hy - 5, hx + 10, hy - 4 + s * 3, 1.7, .8, OS, o); } else { P.m(hx + s * 3.4, hy - 6, hx + s * 6, hy - 10, 1.8, 1.4, OS, o); P.m(hx + s * 6, hy - 10, hx + s * 3.4, hy - 12.4, 1.4, .6, OS); } },
  harpie: (P, q, n) => { const w = q === 3 ? 1 : q === 2 ? 0 : (1 - Math.cos(n / 8 * 6.2832)) / 2, y = q === 3 ? 3 : q === 2 ? -2 : Math.round(-w * 2),  bleu = '#5a9ad8', x = 24;
    P.t([[x - 3, 32 + y], [x + 2, 32 + y], [x, 41 + y], [x - 5, 40 + y]], '#3f6fb4', o);
    for (const s of [-1, 1]) { const f = w * 2 - 1, k = s < 0 ? bleu : '#4a86c6'; for (let i = 0; i < 5; i++) { const a = -.95 + i * .32 + w * (1.05 - i * .02); P.m(x + s * 4, 25 + y, x + s * (5 + Math.cos(a) * (17 - i * 1.4)), 25 + y + Math.sin(a) * (17 - i * 1.4), 2, 1.5, i % 2 ? '#8cc6f0' : k, o); } P.m(x + s * 3, 24 + y, x + s * 13, 24 + y + f * 9, 2.6, 1.7, '#3f6fb4', o); }
    P.e(x, 28.5 + y, 5, 6.4, '#6a4a9c', B); for (const [a, b] of [[-2, 28], [1, 28], [-1, 31], [2, 31]]) P.r(x + a, b + y, 2, 1, '#9a7acc');
    if (q === 3) for (const a of [-3, 3]) { P.m(x + a, 33 + y, x + a + 5, 37 + y, 1.3, 1.2, OR, o); for (const b of [-2, 0, 2]) P.l(x + a + 5 + b, 37 + y, x + a + 6 + b, 41 + y, '#fff3c0'); } else for (const a of [-2.4, 2.4]) { P.m(x + a, 34 + y, x + a, 37 + y, 1, 1, OR); P.r(x + a - 2, 37 + y, 4, 1, OR); }
    P.e(x - 1, 17 + y, 7.4, 7, '#8a3aa8', B); P.m(x - 6, 18 + y, x - 10, 25 + y, 2.6, 1, '#8a3aa8', o); P.e(x + 1, 19 + y, 5, 4.6, '#f0cdb6'); P.t([[x - 5, 14 + y], [x + 7, 14 + y], [x + 5, 17 + y], [x + 2, 16 + y], [x - 2, 18 + y]], '#8a3aa8');
    for (const a of [0, 4]) { P.r(x + a, 18 + y, 1, 3, '#d8243c'); P.p(x + a, 17 + y, O); } P.t([[x + 2, 21 + y], [x + 6, 21.4 + y], [x + 3.4, 23.6 + y]], OR, o); for (const a of [-3, 0, 3]) P.m(x - 1 + a, 11 + y, x - 2 + a * 1.6, 7 + y, 1, .6, '#b06ad0', o); },
  jarre: (P, q, n) => { const x = [24 + (n < 0 ? 0 : Math.round(Math.sin(n / 8 * 6.2832))), 24, 22, 27][q], y = q || n < 0 ? 0 : -Math.round(Math.sin(n / 8 * 3.1416) * 4), T = '#d8703a', N = '#33182c';
    if (q > 1) for (const [a, b, r, k] of q === 2 ? [[0, 16, 4, 0], [-4, 12, 2.6, 1], [3, 11, 3, 0]] : [[0, 15, 5, 0], [6, 10, 6, 0], [12, 8, 4.4, 1], [-4, 11, 3.6, 1], [3, 5, 3, 0]]) { P.e(x + a, b + y, r, r, k ? '#b45ad8' : '#7a34a0', B); if (r > 4) { P.r(x + a - 2, b + y - 1, 1, 2, '#fff'); P.r(x + a + 1, b + y - 1, 1, 2, '#fff'); } }
    for (const s of [-1, 1]) { P.m(x + s * 4, 22 + y, x + s * 9, 22 + y, 1.2, 1.2, T, o); P.m(x + s * 9, 22 + y, x + s * 8.4, 28 + y, 1.2, 1.2, T, o); }
    P.t([[x - 4, 20 + y], [x + 4, 20 + y], [x + 4, 26 + y], [x - 4, 26 + y]], T, B); P.forme(x - 11, 24, x + 11, 43, (u, v) => { const t = (v - 24 - y) / 18, w = t < 0 || t > 1 ? 0 : t < .35 ? 4 + Math.sin(t / .35 * 1.57) * 6 : 10 - (t - .35) ** 1.4 * 11; const n = (u - x) / w; return w && Math.abs(n) <= 1 ? [n * .92, (t - .4) * .7] : null; }, T, B);
    P.e(x, 20 + y, 5.4, 1.8, q > 1 ? '#2a1030' : T, o); P.t([[x - 11, 28 + y], [x + 11, 28 + y], [x + 11, 30 + y], [x - 11, 30 + y]], N, { sur: 1 }); P.t([[x - 11, 37 + y], [x + 11, 37 + y], [x + 11, 38 + y], [x - 11, 38 + y]], N, { sur: 1 }); for (let i = -8; i < 9; i += 4) { P.p(x + i, 28 + y, '#ffc98a'); P.p(x + i + 1, 29 + y, '#ffc98a'); }
    const oeil = q > 1 ? '#ff5ad0' : '#ffe05a'; for (const s of [-1, 1]) { P.t([[x + 1 + s * 4 - 2, s < 0 ? 31.6 + y : 33 + y], [x + 1 + s * 4 + 2, s < 0 ? 33 + y : 31.6 + y], [x + 1 + s * 4 + 1.6, 35.6 + y], [x + 1 + s * 4 - 1.6, 35.6 + y]], N, { ton: 2 }); P.r(x + s * 4, 33 + y, 2, 2, oeil); } if (q === 3) P.e(x + 1, 37, 2.4, 1.6, N, { ton: 1 });
    P.m(x - 4, 41.4 + y, x + 4, 41.4 + y, 1.6, 1.6, T, o); const [cx, cy] = [[x, 18 + y - (n === 4 || n === 5 ? 2 : 0)], 0, [x - 7, 9], [x - 12, 7]][q]; P.e(cx, cy, 5.6, 2, T, B); P.e(cx, cy - 2, 1.5, 1.4, N); },
  centaure: (P, q, n) => { const robe = '#a4683e', y = q ? 0 : bond(n), crin = '#4a2a24', peau = '#e4a878', x = 16;
    P.m(x - 7, 26 + y, x - 12, 32 + y, 2.4, 1.4, crin, o); P.m(x - 12, 32 + y, x - 12, 38 + y, 1.8, .8, crin, o);
    const pat = q === 3 ? [[-6, -9.5, 0], [-2, 1, 0], [9, 6.6, 0], [13, 17, 0]] : pattes(n, [[-6, -6], [-2, -1.6], [9, 9], [13, 13.4]], 5, [0, .5, .6, .1]);
    pat.forEach(([a, b, v], i) => { const k = i % 2 ? robe : '#83502f'; P.m(x + a, 31 + y, x + b + v, 37 - v, 2.4, 1.5, k, o); P.m(x + b + v, 37 - v, x + b + .4 - v * .4, 40.6 - v, 1.4, 1.2, k); P.r(x + b - 1 - v * .4, 41 - v, 3, 2, '#33263c'); });
    P.m(x - 3.4, 28 + y, x + 11, 28 + y, 5.4, 5.2, robe, B); P.e(x - 3, 26 + y, 4, 2.4, robe, { lum: .35 });
    const tx = x + (q === 2 ? 11 : 12); P.t([[tx - 4, 18 + y], [tx + 5, 18 + y], [tx + 4, 28 + y], [tx - 4, 28 + y]], peau, o); P.l(tx + 1, 20 + y, tx + 1, 25 + y, rampe(peau)[2]); P.t([[tx - 5, 25 + y], [tx + 5, 26 + y], [tx + 5, 28.4 + y], [tx - 5, 28 + y]], '#7a3f8a', o);
    P.m(tx - 4, 17 + y, tx - 8, 25 + y, 2, 1, crin, o); P.e(tx + 1, 12 + y, 5.6, 5.6, peau, o); P.forme(tx - 7, 4, tx + 8, 20, (u, v) => { const a = (u - tx - .4) / 6.6, b = (v - 11.4 - y) / 6.4; return a * a + b * b <= 1 && (v < 10 + y || u < tx - 1.4) ? [a * .9, b * .9] : null; }, crin, B); P.t([[tx - 1, 15 + y], [tx + 6.6, 14.6 + y], [tx + 4, 20 + y]], crin); P.r(tx + 4, 12 + y, 1, 2, O); P.l(tx + 3, 10.6 + y, tx + 6, 11 + y, crin);
    const bx = tx + (q === 3 ? 13 : 11); P.m(tx + 3, 20 + y, bx, 21 + y, 1.9, 1.6, peau, o);
    for (let i = -9; i <= 9; i++) { P.p(bx + 2 - i * i / 16, 21 + y + i, OR); P.p(bx + 1 - i * i / 16, 21 + y + i, '#b0701e'); } const c0 = bx - 3.6, t = q === 2 ? tx - 3 : c0; P.l(c0, 12 + y, t, 21 + y, '#fff'); P.l(t, 21 + y, c0, 30 + y, '#fff');
    if (q === 2) { P.l(t, 21 + y, bx + 6, 21 + y, '#ffe9a0'); P.t([[bx + 5, 19 + y], [bx + 9, 21.5 + y], [bx + 5, 24 + y]], FER, o); P.m(tx - 3, 20 + y, t, 21 + y, 1.9, 1.6, peau, o); } else P.m(tx - 2.6, 20 + y, tx + 2, 24 + y, 1.9, 1.6, peau, o); },
  // L'Empuse, servante d'Hécate : des cheveux de feu, une jambe de bronze et une patte d'âne.
  empuse: (P, q, n) => { const x = 24 + [0, 0, -2, 2][q], y = q ? 0 : bond(n), peau = '#b89ad8', robe = '#4a2f7a', F = ['#ff5a2c', '#ff8a3c', '#ffd84a'];
    const [[a1, b1, v1], [a2, b2, v2]] = q === 3 ? [[-3, -5, 0], [3, 6, 0]] : pattes(n, [[-3, -3.4], [3, 3.6]], 5.5);
    P.m(x + a1, 32 + y, 24 + b1 - 1 + v1, 37 - v1, 2.4, 1.6, '#7a5a48', o); P.m(24 + b1 - 1 + v1, 37 - v1, 24 + b1, 41 - v1, 1.5, 1.2, '#7a5a48'); P.r(24 + b1 - 1, 41 - v1, 4, 2, '#2a1c30');
    P.m(x + a2, 32 + y, 24 + b2 + v2 * .5, 40.6 - v2, 2, 1.8, '#d08f34', B); P.r(24 + b2 - 1 + v2 * .5, 36 - v2, 3, 1, '#8a5a1c'); P.e(24 + b2 + 1, 42 - v2, 2.8, 1.3, '#d08f34', o);
    P.t([[x - 4, 24 + y], [x + 4, 24 + y], [x + 6.6, 35 + y], [x + 3, 33.4 + y], [x, 37 + y], [x - 3, 33.4 + y], [x - 6.6, 36 + y]], robe, o); P.t([[x - 4.8, 29 + y], [x + 4.8, 29 + y], [x + 5, 31 + y], [x - 5, 31 + y]], OR, { sur: 1 });
    if (q > 1) { const z = q === 3 ? 11 : 6, h = q === 3 ? 24 : 13; for (const s of q === 3 ? [1] : [-1, 1]) { P.m(x + s * 4, 25 + y, x + s * z, h + y, 1.7, 1.3, peau, o); P.e(x + s * (z + 1), h - 2 + y, 2.6, 3.2, '#c77bff', { ton: 4 }); P.e(x + s * (z + 1), h - 1.6 + y, 1.2, 1.8, '#ffffff', { ton: 5 }); } if (q === 3) P.m(x - 4, 25 + y, x - 8, 30 + y, 1.7, 1.3, peau, o); }
    else for (const s of [-1, 1]) { P.m(x + s * 4.4, 25 + y, x + s * 6.4, 32 + y, 1.7, 1.3, peau, o); P.p(x + s * 6.4, 34 + y, '#fff'); }
    for (let i = 0; i < 7; i++) { const a = Math.PI + .1 + i * .49, l = 9.4 + (i % 2 ? 3.4 : 1) + ((i + Math.max(0, n)) % 3) + (q > 1 ? 2 : 0); P.t([[x + Math.cos(a - .3) * 5, 18 + y + Math.sin(a - .3) * 5], [x + Math.cos(a) * l, 17 + y + Math.sin(a) * l], [x + Math.cos(a + .3) * 5, 18 + y + Math.sin(a + .3) * 5]], F[i % 2], { trait: 1 }); }
    P.e(x, 17.4 + y, 7, 6.6, F[1], { trait: 1, lum: .1 }); P.e(x, 15 + y, 5, 3, F[2], { ton: 4 }); P.e(x + .6, 20 + y, 5.4, 5, peau, o); for (const a of [-2, 3]) { P.r(x + a, 19 + y, 2, 2, q === 2 ? '#ffffff' : '#ffe05a'); P.r(x + a, 18 + y, 2, 1, O); } P.l(x, 23 + y, x + 2, 23 + y, '#5a2a6a'); P.p(x, 24 + y, '#fff'); if (q === 3) P.r(x, 23 + y, 3, 2, '#3a1838'); },
  serpent: (P, q, n) => { const V = '#5fae4a', D = '#c8e88a', on = n < 0 ? 0 : Math.sin(n / 8 * 6.2832), x = [24, 24, 21, 28][q], h = [32, 32, 29, 35][q];
    if (q === 3) { P.m(9, 41, 20, 40, 1, 2.6, V, o); P.m(20, 40, x + 3, h + 1, 2.8, 2.8, V, o); } else { P.m(9 + on, 41, 15, 40 - on, 1, 2.2, V, o); P.e(20 + on, 40, 7, 3, V, B); P.e(23 - on, 37.6, 5.4, 2.8, V, B); P.m(24 - on, 37, x + 2, h + 1, 2.8, 2.6, V, o); for (const [a, b] of [[16, 41], [20, 41], [24, 40], [22, 38]]) P.r(a + on, b, 2, 1, D); P.m(x + 3, h + 3, 26, 37, 1, 1, D); }
    P.e(x + 4.4, h - 1, 4.6, 3.4, V, B); P.r(x + 5, h - 3, 2, 2, q > 1 ? '#ff4a3a' : '#ffe05a'); P.p(x + 6, h - 3, O); if (q === 3) { P.r(x + 5, h + 1, 5, 2, '#a02040'); P.p(x + 7, h + 1, '#fff'); P.p(x + 9, h + 1, '#fff'); } else if (n % 4 < 2) { P.l(x + 9, h, x + 12, h, '#e5384a'); P.p(x + 13, h - 1, '#e5384a'); } },
  cyclope: (P, q, n) => { const x = [23, 23, 21, 26][q], y = [bond(n), 0, -1, 2][q], C = '#d4937a', pe = '#7a5436', club = (x1, y1, x2, y2) => { P.m(x1, y1, x2, y2, 1.4, 4, BOIS, B); P.p((x1 + x2 * 3) / 4 - 1, (y1 + y2 * 3) / 4, '#e6ecff'); P.p(x2 + 1, y2 + 1, '#e6ecff'); P.p(x2 - 2, y2 - 1, '#e6ecff'); };
    if (q === 2) club(x - 10, 18, x - 13, 5);
    for (const [a, b, v] of q === 3 ? [[-4.6, -6.6, 0], [4.6, 7, 0]] : pattes(n, [[-4.6, -5], [4.6, 5]], 5)) { P.m(x + a, 35 + y, 24 + b, 39.4 - v, 3.6, 2.8, C, o); P.e(24 + b + 1, 41.4 - v, 3.6, 2, C, o); }
    P.e(x, 28.5 + y, 10.4, 9.4, C, B); P.t([[x - 10, 32 + y], [x + 10, 32 + y], [x + 9, 39 + y], [x + 4, 37 + y], [x, 40 + y], [x - 5, 37 + y], [x - 9, 39 + y]], pe, o); P.l(x - 6, 21 + y, x + 7, 33 + y, pe); P.l(x - 6, 22 + y, x + 6, 33 + y, rampe(pe)[1]); P.p(x + 1, 30 + y, rampe(C)[1]);
    if (q === 2) P.m(x - 8, 24 + y, x - 10.6, 16 + y, 3.4, 2.8, C, o); else P.m(x - 9, 24 + y, x - 11.4, 32 + y, 3.4, 2.8, C, o);
    P.e(x + 1, 14.6 + y, 8.4, 7.8, C, B); P.t([[x - 8, 14 + y], [x - 11, 12 + y], [x - 8, 18 + y]], C, o); P.e(x + 3.4, 14 + y, 4, 3.6, '#ffffff', { ton: 5, trait: 1 }); P.e(x + 4.4, 14.4 + y, 1.9, 2, '#2f7fd0', { trait: 0 }); P.r(x + 4, 14 + y, 1, 1, O); P.p(x + 3.6, 13 + y, '#fff'); P.m(x - .6, 9.4 + y + (q > 1 ? 1 : 0), x + 7.6, 9.8 + y + (q > 1 ? 2 : 0), 1.1, 1.1, pe); P.l(x - 1, 20 + y, x + 7, 20 + y, O); P.p(x, 19 + y, '#fff'); P.p(x + 6, 19 + y, '#fff'); if (q === 3) P.r(x + 1, 20 + y, 5, 2, '#6a2030');
    P.m(x - .5, 6.6 + y, x + .6, 3.4 + y, 1.7, 1, OS, o);
    if (q < 2) { club(x + 12, 32 + y, x + 14.6, 18 + y); P.m(x + 9, 24 + y, x + 11.6, 31 + y, 3.4, 2.6, C, o); } if (q === 2) P.m(x + 9, 24 + y, x + 11.4, 31 + y, 3.4, 2.6, C, o); if (q === 3) { club(x + 11, 31, x + 17, 38); P.m(x + 8, 24 + y, x + 11, 30, 3.4, 2.6, C, o); } },
  cerbere: (P, q, n) => { const x = [21, 21, 20, 21][q], y = q === 2 ? 1 : q ? 0 : bond(n), N = '#5a4678';
    P.m(x - 13, 29 + y, x - 18, 22 + y, 2.2, 1.6, '#58a848', o); P.e(x - 18.4, 20 + y, 2.4, 2, '#58a848', o); P.p(x - 19, 19.6 + y, '#ffe05a');
    const pat = q === 3 ? [[-11, -14, 0], [-7, -4, 0], [3, 0, 0], [7, 11, 0]] : pattes(n, [[-11, -11.4], [-7, -7], [3, 3], [7, 7.6]], 5.5, [0, .5, .6, .1]); pat.forEach(([a, b, v], i) => { const k = i % 2 ? N : '#463660'; P.m(x + a, 33 + y, x + b, 39 - v, 3.2, 2.2, k, o); P.e(x + b + 1, 41 - v, 3, 2, k, o); P.p(x + b + 3, 42 - v, '#fff'); P.p(x + b + 1, 42 - v, '#fff'); });
    P.m(x - 9.4, 29 + y, x + 6, 28 + y, 6.2, 7, N, B); for (let i = -12; i < 6; i += 3) P.t([[x + i, 24 + y], [x + i + 3, 24 + y], [x + i - 1, 20 + y]], '#7a62a4', { trait: 1 });
    const g = (a, b, k) => { const ou = q === 3; P.t([[a - 4, b - 4], [a - 1, b - 5], [a - 5, b - 9.6]], k, o); P.t([[a, b - 4], [a + 3, b - 4], [a + 1, b - 9.4]], k, o); if (ou) P.m(a + 2, b + 3, a + 8, b + 5.4, 2.6, 1.6, k, o); P.e(a, b, 5.6, 5, k, B); if (ou) P.r(a + 3, b + 1, 6, 3, '#a02040'); P.m(a + 3, b + (ou ? -.6 : 1), a + 9, b + (ou ? -1.6 : 1.4), 2.7, 1.9, k, o); P.r(a + 10, b + (ou ? -4 : -1), 2, 2, O); P.r(a + 1, b - 2, 2, 2, q > 1 ? '#ff4a3a' : '#ffd84a'); P.p(a + 2, b - 2, '#fff'); for (const i of [4, 6, 8]) P.p(a + i, b + (ou ? 1 : 3), '#fff'); if (ou) for (const i of [5, 7]) P.p(a + i, b + 4, '#fff'); };
    const d = q === 3 ? 2 : 0; P.m(x + 4, 25 + y, x + 5, 15 + y, 5, 4.4, '#4c3b68', o); g(x + 5 + d, 13 + y, '#4c3b68'); P.m(x + 6, 27 + y, x + 11, 21 + y, 5, 4.4, N, o); g(x + 12 + d * 1.5, 19 + y, N); P.m(x + 6, 29 + y, x + 8, 29 + y, 5.6, 5, N, o); P.l(x + 3, 25 + y, x + 6, 34 + y, '#e0405a'); P.l(x + 4, 25 + y, x + 7, 34 + y, '#a82848'); P.p(x + 5, 30 + y, OR); g(x + 9 + d, 29 + y, '#66508a'); },
};
// Chaque ennemi est dessiné en grand, puis ramené à sa taille dans le jeu.
const TAILLE = { spartoi: .78, satyre: .76, harpie: .78, jarre: .92, empuse: .82, serpent: .86, centaure: .84, cyclope: .98, cerbere: .98 };
const enemy = (t, q, flip, n = -1) => cache(['e', t, q, !!flip, n].join(), () => forge(48, 48, P => { const k = P.k = TAILLE[t]; P.ox = 24 - 24 * k; P.oy = 43 - 43 * k; ENN[t](P, q, n); }, { flip }));

// Le Minotaure, sans sa hache (elle bouge à part). pas = image de la marche, comme les ennemis. Toile de 60 x 60, pieds en (30, 55). baisse = de combien il baisse la tête pour charger.
const boss = (pas, rage, baisse = 0) => cache(['boss', pas, rage, baisse].join(), () => forge(60, 60, P => { P.k = .88; P.ox = 3.6; P.oy = 6.6; const C = rage ? '#b8412c' : '#8a5634', S = rage ? '#8c2838' : '#6a3c2c', M = rage ? '#e07a50' : '#c08a5c', y = pas < 0 ? (pas === -2 ? 1 : 0) : [1, 0, -1, 0][pas % 4], h = y + baisse, x = 30;
  for (const s of [-1, 1]) { const [u, v] = pied(pas, 5, s < 0 ? 0 : .5), k = pas < 0 ? 0 : u * .22 - v * 1.3; P.m(x + s * 7, 42, x + s * 8.4, 50 + k * .8, 5.4, 3.4, S, o); P.m(x + s * 8.4, 50 + k, x + s * 8, 52 + k, 3, 3, S); P.t([[x + s * 8 - 4, 52 + k], [x + s * 8 + 4, 52 + k], [x + s * 8 + 4.6, 56 + k], [x + s * 8 - 4.6, 56 + k]], '#3a2a40', o); P.l(x + s * 8, 53, x + s * 8, 56, '#1a1024'); }
  P.e(x, 38 + y, 11, 8, C, o); P.e(x, 29 + y, 17, 11, C, B);
  P.e(x - 6, 30 + y, 6.4, 5, M, { lum: .05 }); P.e(x + 6, 30 + y, 6.4, 5, M, { lum: -.12 }); P.l(x, 27 + y, x, 41 + y, rampe(C)[1]); for (const j of [37, 40]) P.l(x - 5, j + y, x + 5, j + y, rampe(C)[2]);
  P.t([[x - 12, 42 + y], [x + 12, 42 + y], [x + 10, 50 + y], [x + 4, 48 + y], [x, 52 + y], [x - 4, 48 + y], [x - 10, 50 + y]], '#b8304a', o); P.t([[x - 12, 41 + y], [x + 12, 41 + y], [x + 12, 44 + y], [x - 12, 44 + y]], OR, B); P.e(x, 42.6 + y, 3, 3, OR, B); P.e(x, 42.6 + y, 1.2, 1.2, '#5fe0d8');
  for (const s of [-1, 1]) { const y = pas < 0 ? 0 : bond(pas) + Math.round(Math.cos(pas / 8 * 6.2832) * s); P.e(x + s * 17, 27 + y, 6.4, 6.4, C, B); P.m(x + s * 19, 30 + y, x + s * 20.4, 38 + y, 4.4, 4, C, o); P.m(x + s * 20.2, 37 + y, x + s * 20.2, 39 + y, 4.4, 4.2, OR, o); P.e(x + s * 20, 42 + y, 4, 3.6, C, o); }
  P.t([[x - 18, 22 + y], [x - 8, 20 + y], [x - 10, 27 + y], [x - 20, 28 + y]], OR, B); P.p(x - 15, 24 + y, '#a8691f');
  const n = 16 + h; P.e(x, n + 4, 10.4, 7, S, o); // crinière
  for (const s of [-1, 1]) { P.m(x + s * 7, n - 6, x + s * 15, n - 7, 3, 2.7, OS, B); P.m(x + s * 15, n - 7, x + s * 18.6, n - 14, 2.6, .8, OS, B); P.l(x + s * 10, n - 8, x + s * 10, n - 5, '#b09a80'); P.t([[x + s * 7, n - 3], [x + s * 14, n - 1], [x + s * 8, n + 2]], C, o); }
  P.e(x, n - 1, 8.6, 8, C, B); P.e(x, n - 6.6, 5, 2.8, S, o); P.e(x - 3, n - 5, 2, 2, S); P.e(x + 3, n - 5, 2, 2, S);
  P.e(x, n + 6, 6.6, 4.6, M, o); P.r(x - 4, n + 5, 2, 2, O); P.r(x + 2, n + 5, 2, 2, O); P.d(['y..y', 'y..y', '.yy.'], x - 2, n + 7, { y: OR }); 
  for (const s of [-1, 1]) { const a = x + (s < 0 ? -6 : 3); P.r(a, n - 1, 3, 2, rage ? '#ffe05a' : '#ffffff'); P.r(a + (s < 0 ? 1 : 1), n - 1, 1, 2, '#d8243c'); P.l(x + s * 2.5, n - 1, x + s * 6.5, n - 3, O); P.l(x + s * 2.5, n - 2, x + s * 6.5, n - 4, S); }
}));

// La grande faux spectrale : manche le long de l'axe x, lame vers le bas. Main du héros en (3, 7).
const FAUX = forge(38, 30, P => { P.m(3, 7, 28, 7, 1.3, 1.3, BOIS); P.r(9, 6, 2, 3, OR); P.r(13, 6, 1, 3, OR); P.t([[24, 4], [29, 4], [29, 11], [25, 11]], '#6a48d0', { trait: 1, brille: 1 }); P.e(27, 7, 1.6, 1.6, '#6fe6e0');
  for (let y = 3; y < 28; y++) for (let x = 6; x < 37; x++) { const e = Math.hypot(x - 18, y - 9), i = Math.hypot(x - 13.6, y - 6.6); if (e <= 17.2 && i > 15.4) P.p(x, y, e > 15.8 ? '#ffffff' : e > 14.6 ? '#cfe0ff' : i < 16.6 ? '#6a58d8' : '#a9b4f8'); } });
const faux = (angle, flip) => rot('faux', FAUX, 3, 7, angle, flip);
// La hache du Minotaure. Main en (3, 11).
const HACHE = forge(40, 24, P => { P.k = .85; P.m(3, 13, 42, 13, 1.7, 1.7, BOIS, { brille: 1 }); for (const x of [6, 9, 12]) P.r(x, 12, 1, 3, '#5a3040');
  for (const s of [-1, 1]) P.forme(24, 0, 46, 27, (x, y) => { const v = (y - 13.5) * s; const l = 3 + v * .55; return v > .5 && v < 12.6 - (x - 34) ** 2 * .035 && Math.abs(x - 34) < l + 1 ? [(x - 34) / 14, s * v / 18] : null; }, '#a9b6da', { trait: 1, brille: 1 });
  for (const s of [-1, 1]) for (let i = -9; i < 10; i++) { const y = 13.5 + s * (11.6 - i * i * .035); if (Math.abs(i) < 9.5) P.p(34 + i, y, '#ffffff'); } P.e(34, 13.5, 3, 3, OR, { brille: 1, trait: 1 }); });
const hache = (angle, flip) => rot('hache', HACHE, 3, 11, angle, flip);
// Les projectiles de l'équipement, en 16 positions : une petite faux qui tourne, un os. Et le cercueil piégé, 18 x 22.
const PETITE = forge(22, 18, P => { P.m(2, 5, 17, 5, 1.1, 1.1, BOIS); P.t([[14, 3], [18, 3], [18, 7], [14, 7]], '#6a48d0', { trait: 1, brille: 1 }); P.t([[17, 3], [21, 8], [18, 14], [11, 17], [15, 12], [16, 7]], '#dfe6ff', { trait: 1, brille: 1, lum: .1 }); });
const OSSEMENT = forge(16, 9, P => { P.m(4, 4.5, 12, 4.5, 1.1, 1.1, '#f4eeda'); for (const x of [3, 13]) for (const y of [3, 6]) P.e(x, y, 1.8, 1.8, '#fff6dd', { brille: 1 }); });
const tourne = (cle, im, px, py, n) => cache(cle + (n & 15), () => mk(28, 28, c => c.drawImage(rot(cle, im, px, py, (n & 15) / 16 * 6.2832), 14 - RT / 2, 14 - RT / 2)));
const lame = n => tourne('lame', PETITE, 12, 7, n), os = n => tourne('os', OSSEMENT, 8, 4, n);
const cercueil = () => cache('cercueil', () => forge(18, 22, P => { P.t([[6, 1], [12, 1], [16, 7], [13, 20], [5, 20], [2, 7]], '#7a4a34', { trait: 1 }); P.t([[7, 3], [11, 3], [14, 7], [11.6, 18], [6.4, 18], [4, 7]], '#a5673c', { trait: 1 }); P.r(8, 5, 2, 10, '#ffd84a'); P.r(6, 8, 6, 2, '#ffd84a'); }));
Object.assign(PIX, { lame, os, cercueil, enemy, boss, faux, hache, EX: 24, EY: 43 });
}

// ============================================================
// LES PERSONNAGES : le héros, les défunts, et leurs portraits de dialogue.
// Le physique de chacun est décrit dans donnees.js (p = couleurs, look = coiffure, habit, accessoires).
// p : h cheveux ou capuche, c habit, d détail, s peau, r panache ou barbe, w bandeau
// ============================================================
{
const { forge, cache, mk, R, white, mele, rampe } = PIX;
// Le héros prend l'apparence choisie en début de partie (COIFFURES et TENUES, dans donnees.js). a = { genre, coiffure, tenue }.
// Sous une capuche, les cheveux ne dépassent plus ; sous un bonnet ou un casque (chapeautee), les pics et le chignon s'aplatissent.
const apparence = a => { const q = COIFFURES[a.genre][a.coiffure], t = TENUES[a.tenue], cap = t.look.tete === 'capuche'; return { cle: ['hero', a.genre, a.coiffure, a.tenue].join('-'), p: { s: '#f7cda6', h: q.h, ...(cap ? { m: q.h } : {}), ...t.p }, look: { ...t.look, coif: cap ? '' : t.look.chapeautee && ['pics', 'chignon'].includes(q.coif) ? 'court' : q.coif, femme: a.genre === 'femme' } }; };
const HERO = {}, HERO_FRAPPE = {};
// Le héros tient l'arme qu'il porte (id dans OBJETS, dessins dans armes-heros.js). Pendant une attaque, elle quitte sa main : le grand dessin prend le relais.
const habille = a => { const d = apparence(a), h = HERO.heros || 'baton'; Object.assign(HERO, d, { cle: d.cle + '-' + h, arme: 'heros', heros: h }); Object.assign(HERO_FRAPPE, d, { cle: d.cle + 'F', arme: '' }); };
const empoigne = id => { if (HERO.heros === id) return; HERO.cle = HERO.cle.replace(/[^-]*$/, id); HERO.heros = id; };
// La silhouette encapuchonnée du bouton Réveil, la même pour tous.
const NECRO = { cle: 'necro', p: { h: '#6a48d0', c: '#5638b0', d: '#ff5c96', s: '#f7cda6', m: '#4a2c3c' }, look: { tete: 'capuche', habit: 'robe', echarpe: true } };
const BOIS = '#9a6238', FER = '#c6d2ec', OR = '#f2b93a';

const ARMES = {
  lance: P => { P.m(25, 7, 25, 30, .8, .8, BOIS); P.t([[25, 1], [28, 6], [25.5, 9], [23, 6]], FER, { n: [-.3, -.5] }); },
  arc: P => { for (let i = -9; i <= 9; i++) { P.p(26 - i * i / 20, 20 + i, i % 9 ? BOIS : '#6b3f22'); P.p(25 - i * i / 20, 20 + i, '#c98d55'); } P.l(21, 11, 21, 29, '#f4f0ff'); },
  baton: P => { P.m(25, 8, 25, 30, .8, .8, BOIS); P.e(25, 6.5, 2.4, 2.4, OR, { brille: 1 }); },
  haches: (P, cote) => { for (const x of cote ? [25] : [25, 7]) { const k = x > 16 ? 1 : -1; P.m(x, 12, x, 27, .9, .9, BOIS); P.t([[x + k, 10], [x + k * 5.6, 8], [x + k * 6.4, 13], [x + k * 5.4, 17.4], [x + k, 15.6]], FER, { n: [-.35, -.45] }); P.l(x + k * 6, 9, x + k * 6, 16, '#ffffff'); } },
  espadon: P => { P.t([[23.4, 3], [26, -1], [28.8, 3], [28.4, 20], [23.8, 20]], '#b9b2a6', { n: [-.35, -.45], trait: 1 }); P.l(26, 2, 26, 19, '#6f675c'); P.r(21, 20, 10, 2, '#8d6a3c'); P.m(26, 22, 26, 27, .9, .9, '#4a2f22'); P.e(26, 28.4, 1.4, 1.4, '#c9803a'); },
  dagues: (P, cote) => { for (const x of cote ? [25] : [25, 7]) { P.t([[x - 1.2, 15], [x + .2, 12], [x + 1.4, 15], [x + 1.2, 21], [x - 1, 21]], FER, { n: [-.4, -.4] }); P.r(x - 2, 21, 4, 1, OR); P.r(x - 1, 22, 2, 3, '#3a2a3a'); } },
  arbalete: P => { P.m(18, 23, 30, 22, 1.4, 1, BOIS); P.m(28, 16.4, 30, 22, .8, 1, '#7a8aa6'); P.m(28, 27.6, 30, 22, .8, 1, '#7a8aa6'); P.l(28, 17, 22, 22, '#f4f0ff'); P.l(28, 27, 22, 22, '#f4f0ff'); P.l(21, 21, 30, 21, FER); P.p(31, 21, '#ffffff'); },
  bombe: P => { P.e(25.6, 22, 3.5, 3.5, '#3a3450', { brille: 1 }); P.p(24, 20, '#ffffff'); P.l(27, 19, 29, 17, '#d9bd86'); P.r(29, 15, 2, 2, '#ffd84a'); P.p(30, 14, '#ff8a3c'); },
  baguette: P => { P.m(25, 15, 25, 25, .8, .9, '#6a4030'); P.e(25, 13, 2.2, 2.2, '#ffd84a', { brille: 1 }); P.p(25, 10, '#ffffff'); P.p(22, 13, '#7fd8ff'); P.p(28, 13, '#ff8a3c'); },
  gourdin: P => { P.m(25, 9, 25, 26, 2.8, 1, '#c89048', { brille: 1 }); P.r(22, 9, 6, 1, '#fff3b0'); P.r(23, 13, 5, 1, '#fff3b0'); P.p(25, 5, '#ffffff'); },
  epee: P => { P.t([[23.8, 5], [25.4, 2], [27, 5], [26.8, 20], [24, 20]], '#4a4060', { n: [-.35, -.45] }); P.l(25, 4, 25, 19, '#9a86c8'); P.r(22, 20, 7, 1, '#8a5ac0'); P.r(25, 21, 1, 4, '#241a30'); },
  epeeSang: P => { P.t([[22.6, 4], [25.4, -1], [28.4, 4], [27.6, 20], [23.2, 20]], '#7a1f9a', { n: [-.35, -.45], brille: 1 }); P.l(25, 2, 25, 19, '#1a0f24'); P.l(23, 6, 23, 17, '#e0263a'); P.p(28, 8, '#e08aff'); P.p(22, 12, '#e08aff'); P.r(22, 20, 7, 1, '#e0263a'); P.r(25, 21, 1, 4, '#241a30'); },
  livre: P => { P.t([[19, 19], [25, 20.5], [31, 19], [31, 27], [25, 28.5], [19, 27]], '#7a1424', { trait: 1 }); P.t([[20, 18.4], [25, 20], [25, 27], [20, 25.6]], '#efe2cc'); P.t([[25, 20], [30, 18.4], [30, 25.6], [25, 27]], '#e0cdb0'); P.r(21, 21, 3, 1, '#a01c30'); P.r(21, 23, 3, 1, '#a01c30'); P.r(27, 21, 2, 3, '#a01c30'); P.p(25, 16, '#ff6a78'); },
  glaive: (P, cote) => { P.t([[23.8, 6], [25.4, 3], [27, 6], [26.8, 20], [24, 20]], '#f4f0ff', { n: [-.4, -.5], brille: 1 }); P.l(25, 5, 25, 19, '#ffe9a0'); P.r(22, 20, 7, 1, OR); P.r(25, 21, 1, 4, '#7a2440'); if (!cote) { P.e(7.4, 22.6, 2.9, 2.9, '#ff9a3c', { brille: 1 }); P.r(7, 21, 1, 3, '#fff3b0'); } },
  gants: () => {},
};
// Le bouclier rond : [bord, coeur].
const bouclier = (P, k, x, y) => { P.e(x, y, 4.6, 5, k[0], { trait: 1 }); P.e(x, y, 2.8, 3.2, k[1]); P.p(x - .5, y - .5, '#fff6cf'); };

// Un petit personnage de 32 x 36, pieds en (16, 32). dir : d face, u dos, r profil.
// fr = l'allure et l'image : r0 r1 repos (il respire), m0 à m7 marche, c0 à c7 course, d0 d1 esquive, g glissade de fin.
// Un pied décrit une boucle : il recule au sol pendant une moitié du cycle, puis revient en l'air.
const ALLURE = { m: { pas: 3.4, leve: 1.8, bras: 2.4, haut: [0, 0, -1, -1] }, c: { pas: 5, leve: 3.6, bras: 3.8, haut: [0, -1, -2, -1] } };
// Les cheveux qui passent derrière le corps.
const chevelure = (P, d, dir, b, vent = 0, onde = 0) => { const c = d.p, k = (d.look || {}).coif, cote = dir === 'r', dos = dir === 'u';
  const pans = (y, r, r2) => cote ? P.m(12.5, 12 + b, 12 - vent * (y - 12) * .25, y + b - vent * (y - 12) * .16 + onde * vent, r + 1.2, r2 + .6, c.h) : [10.5, 21.5].forEach(x => P.m(x, 13 + b, x + onde * vent, y + b - vent, r, r2, c.h));
  if (!dos) { if (k === 'long') pans(23, 2.2, 1.5); if (k === 'milong') pans(18.6, 2.3, 1.5); if (k === 'carre') pans(16.6, 2.5, 2.5); }
  if (k === 'queue' && cote) P.m(10.5, 11 + b, 8 - vent * 2, 19 + b - vent * 3 + onde, 2.4, 1.2, c.h);
  if (k === 'chignon' && !dos) P.e(cote ? 11.4 : 16, (cote ? 6 : 4.8) + b, 3, 2.9, c.h, { brille: 1 }); };
// Ce qu'une tenue trouvée en rêve ajoute au dessin (tenues-heros.js) : partie = derriere, corps, epaules ou coiffe.
const modele = (partie, P, d, dir, b, onde = 0, vent = 0) => { const L = d.look || {}, f = PIX.modeles[L.modele]?.[partie]; if (f) f({ P, cote: dir === 'r', dos: dir === 'u', b, onde, vent, c: d.p, L, sur: (pts, k, o) => P.t(pts, k, { sur: 1, ...o }) }); return !!f; };
const petit = (P, d, dir, fr, seule) => {
  const c = d.p,  L = d.look || {}, cote = dir === 'r', dos = dir === 'u', robe = L.habit === 'robe', metal = L.metal || OR, manche = L.manche ? L.manche : L.lourd ? metal : ['armure', 'toge', 'tablier', 'pagne'].includes(L.habit) ? c.s : c.c;
  const genre = fr ? fr[0] : 'r', n = +(fr || 'r0')[1] || 0, A = ALLURE[genre], f = n / 8 * 6.2832, court = genre === 'c', dash = genre === 'd', gliss = genre === 'g', vent = court ? 1 : dash ? 1.6 : genre === 'm' ? .4 : 0, onde = A ? Math.sin(f * 2) : dash ? (n ? 1 : -1) : 0;
  const b = A ? A.haut[n % 4] : dash ? (cote ? 3 : 4) : gliss ? 1 : n ? 1 : 0, sol = 31, cuir = L.bottes || (L.habit === 'armure' ? '#c98a3a' : '#6b4030'), main = L.gants || c.s, pousse = cote ? (dash ? 4 : court ? 1 : gliss ? -1 : 0) : 0;
  const pied = q => A ? [Math.cos(f + q) * A.pas, Math.max(0, -Math.sin(f + q)) * A.leve] : dash ? (q ? [n ? -7 : -5, n ? 2.4 : 0] : [n ? -3 : 4, n ? .8 : 0]) : gliss ? (q ? [-4, 0] : [5, 0]) : q ? [-.8, 0] : [.8, 0];
  const arme = () => { if (!d.arme) return; if (dash) { if (d.heros) PIX.armes.enDash(P, d.heros, cote); else { P.oy = b; ARMES[d.arme](P, cote); P.oy = 0; } return; }
    const x = A && cote ? Math.round(Math.cos(f) * .9) : 0; P.ox = pousse + x; P.oy = b; d.heros ? PIX.armes.enMain(P, d.heros) : ARMES[d.arme](P, cote); if (!dos && !seule && ['heros', 'lance', 'baton', 'espadon', 'gourdin', 'epee', 'epeeSang', 'glaive', 'haches', 'baguette'].includes(d.arme)) P.e(24.6, 23.6, 1.5, 1.5, main); P.ox = P.oy = 0; };
  const derriere = dos || (dash && !cote && d.heros); // de face, il plonge avec l'arme dans le dos
  if (seule) { arme(); return; }
  if (derriere) arme();
  P.ox = pousse;
  // la cape, derrière le corps ; de dos, elle passe devant (plus bas)
  if (L.cape && !dos) cote ? P.t([[14, 18 + b], [11.6, 18.6 + b], [8 - vent * 3, 28.4 + b * .5 - vent * 1.6 + onde * .6], [13.4 - vent * 2, 29.4 - vent]], L.cape, { trait: 1 }) : P.t([[10.4, 18 + b], [21.6, 18 + b], [24.6 + onde * .6, 28.8], [7.4 + onde * .6, 28.8]], L.cape, { trait: 1 });
  modele('derriere', P, d, dir, b, onde, vent);
  if (L.carquois && !dos) { P.m(cote ? 11 : 10, 14 + b, cote ? 12 : 11.6, 24 + b, 1.7, 1.7, BOIS); P.p(cote ? 10 : 9, 11 + b, '#ffffff'); P.p(cote ? 12 : 11, 12 + b, '#e5484d'); }
  // ce qui flotte derrière : longs cheveux, queue de cheval, écharpe
  chevelure(P, d, dir, b, vent, onde);
  if (L.capuchon && !dos) cote ? P.e(11.6, 18.6 + b, 3.6, 3, c.c, { trait: 1 }) : P.m(11, 17.6 + b, 21, 17.6 + b, 2.6, 2.6, c.c, { trait: 1 });
  if (L.echarpe && !dos && !cote && vent > .5) for (const s of dash ? [-1, 1] : [1]) P.m(16 + s * 3, 19 + b, 16 + s * 8.6, 16.6 + b + onde * 1.2, 1.4, 1, c.d);
  // jambes ; sous une robe on ne voit que les pieds
  const j = ['toge', 'armure', 'tunique', 'pagne'].includes(L.habit) && !L.lourd ? c.s : c.d;
  const jambe = (x, q) => { const [av, h] = pied(q); if (cote) { P.ox = 0; const X = x + av, Y = sol - h, gx = (x + pousse + X) / 2 + (h > .4 ? 1.2 : .2); P.m(x + pousse, 26 + b, gx, 28.4 + b * .5 - h * .3, 1.7, 1.6, robe ? cuir : j); P.m(gx, 28.4 + b * .5 - h * .3, X, Y - 1.4, 1.6, 1.4, robe ? cuir : j); P.e(X + .7, Y - .6, 2.3, 1.4, cuir, { trait: 1 }); P.ox = pousse; }
    else { const Y = sol - h * .8 + (A ? av * .16 : dash ? -h : 0), X = x + (gliss ? (x < 16 ? -1.4 : 1.4) : 0); P.m(x, 26 + b, X, Y - 1.4, 1.7, 1.4, robe ? cuir : j); P.e(X, Y - .6, 1.9, 1.4, cuir); } };
  if (cote) { jambe(16.4, Math.PI); jambe(15.8, 0); } else { jambe(13.6, 0); jambe(18.4, Math.PI); }
  // bras arrière, corps, bras avant : chaque bras part à l'opposé de sa jambe
  const bras = (x, y, x2, y2, n) => { n = n && L.necrose; P.m(x, y, x2, y2, L.carrure ? 2.2 : 1.9, 1.5, n || manche, { trait: 1 }); if (n) P.p(x2 - 1, y2 - 2, L.lueur); L.gants ? P.e(x2, y2 + 1, 2.9, 2.7, main, { trait: 1, brille: 1 }) : P.e(x2, y2 + .9, 1.5, 1.4, n || main); };
  const bal = A ? Math.cos(f) * A.bras : 0, plie = court ? 1.6 : 0;
  if (cote) d.arme ? bras(17, 20 + b, 23.4, 22.8 + b) : bras(17, 20 + b, 17.6 + bal, 24.6 + b - plie);
  const bas = robe ? (dash ? 28.4 : 28.9) : 27.6 + b, h = A ? Math.cos(f) * .7 : 0, r = robe && A ? 1.2 + vent : 0;
  const fin = L.femme ? .9 : 0; // taille plus marquée
  P.t(cote ? [[12.6, 18 + b], [19, 18 + b], [19.8 - fin, 23 + b], [(robe ? 20.8 : 20) + r * .5 - (dash ? 5 : 0), bas], [(robe ? 11 : 11.8) - r - (dash ? 6 : 0), bas - (dash ? 1.4 : 0)], [12 + fin, 23 + b]] : [[11.6 + fin * .5, 18 + b], [20.4 - fin * .5, 18 + b], [20.4 - fin, 23 + b], [(robe ? 23 : 21.4) + h + (dash ? 1.4 : 0), bas], [(robe ? 9 : 10.6) + h - (dash ? 1.4 : 0), bas], [11.6 + fin, 23 + b]], L.habit === 'pagne' ? c.s : c.c, { trait: 1 });
  const sur = (pts, k, o) => P.t(pts, k, { sur: 1, ...o });
  if (robe) { P.forme(0, 26, 32, 32, (x, y) => y > bas - 1.9 && y < bas + .4 && x > (cote ? 8 : 7) - (dash ? 6 : 0) ? [(x - 16) / 12, 0] : null, c.d, { sur: 1 }); P.l(cote ? 17 : 14, 25 + b, (cote ? 18 : 13) + h, bas - 3, rampe(c.c)[2]); P.l(cote ? 14 : 18, 25 + b, (cote ? 13 : 19) + h, bas - 3, rampe(c.c)[1]); }
  if (modele('corps', P, d, dir, b, onde, vent)); else if (L.habit === 'armure') { sur([[10, 18 + b], [22, 18 + b], [22, 23 + b], [10, 23 + b]], metal, { lum: .05 }); if (!dos) { P.l(13, 21 + b, 15, 21 + b, rampe(metal)[2]); P.l(17, 21 + b, 19, 21 + b, rampe(metal)[2]); } for (let x = 11; x < 22; x += 2) P.l(x, 24.2 + b, x + h, 27 + b, rampe(c.r)[x % 4 === 3 ? 3 : 2]); P.l(11, 23 + b, 20, 23 + b, '#7d3a2a'); }
  else if (L.habit === 'toge') { sur([[10, 17 + b], [14, 17 + b], [22, 26 + b], [22, 28 + b], [18, 28 + b]], c.d); }
  else if (L.habit === 'tablier') { sur([[12, 20 + b], [20, 20 + b], [21, 29 + b], [11, 29 + b]], c.d); P.l(13, 18 + b, 13, 20 + b, rampe(c.d)[1]); P.l(18, 18 + b, 18, 20 + b, rampe(c.d)[1]); }
  else if (L.habit === 'pagne') { sur([[9, 23.4 + b], [24, 23.4 + b], [24, 29 + b], [9, 29 + b]], c.c); P.l(11, 23 + b, 20, 23 + b, c.d); if (!dos) { P.l(cote ? 17 : 13, 20 + b, cote ? 19 : 14, 20 + b, rampe(c.s)[2]); if (!cote) P.l(17, 20 + b, 19, 20 + b, rampe(c.s)[2]); } if (L.fourrure) { P.m(11.4, 18.6 + b, 20.6, 18.6 + b, 1.9, 1.9, L.fourrure, { trait: 1 }); P.l(12, 20 + b, 19, 24 + b, c.d); } }
  else if (L.habit === 'bouffon') { sur([[16, 16 + b], [25, 16 + b], [25, 30 + b], [16, 30 + b]], c.d); for (const [x, y] of [[13, 21], [13, 25], [18, 21], [18, 25]]) P.p(x, y + b, x < 16 ? c.d : c.c); }
  else if (L.habit === 'ville') { if (!dos) { const x = cote ? 17 : 14; sur([[x, 17 + b], [x + (cote ? 2.4 : 4), 17 + b], [x + (cote ? 2.4 : 4), 29 + b], [x, 29 + b]], L.pull); P.l(x - 1, 18 + b, x - 1, 26 + b, rampe(c.c)[1]); if (!cote) P.l(18, 18 + b, 18, 26 + b, rampe(c.c)[1]); } P.l(cote ? 12 : 11, 26.4 + b, cote ? (dos ? 19 : 15) : dos ? 20 : 13, 26.4 + b, rampe(c.c)[1]); if (!cote && !dos) P.l(18, 26.4 + b, 20, 26.4 + b, rampe(c.c)[1]); }
  else if (L.habit === 'futur') { sur([[9, 17 + b], [23, 17 + b], [23, 19.6 + b], [9, 19.6 + b]], c.d); sur([[9, 24 + b], [23, 24 + b], [23, 25.6 + b], [9, 25.6 + b]], c.d); if (cote) P.l(18, 20 + b, 18, 23 + b, L.neon); else if (dos) P.l(15.6, 20 + b, 15.6, 23 + b, L.neon); else { P.l(13, 20 + b, 15.4, 22.4 + b, L.neon); P.l(18, 20 + b, 16, 22 + b, L.neon); } P.p(cote ? 18 : 15.6, 24.4 + b, L.neon); }
  else if (L.habit === 'antique') { if (!dos) sur(cote ? [[12, 17 + b], [15, 17 + b], [20, 23 + b], [16, 23 + b]] : [[10, 17 + b], [14, 17 + b], [21, 23 + b], [17, 23 + b]], L.cape); sur([[9, 26.4 + b], [24, 26.4 + b], [24, 29 + b], [9, 29 + b]], L.bord); P.l(cote ? 12 : 11.6, 23 + b, cote ? 19 : 20, 23 + b, '#7a4a2a'); if (!dos) P.p(cote ? 17 : 15.6, 23 + b, OR); }
  else P.l(cote ? 12 : 11.6, 23 + b, cote ? 19 : 20, 23 + b, robe ? OR : rampe(c.d)[2]);
  if (L.sang && !dos) for (const [x, y] of [[14, 20], [14, 21], [15, 22], [18, 23], [18, 24], [13, 26], [19, 27]]) P.p(x, y + b, x % 2 ? '#e0263a' : '#a01c30');
  if (L.cape && dos) { P.t([[11, 17.6 + b], [21, 17.6 + b], [23.6 + onde * .6, 29.4], [8.4 + onde * .6, 29.4]], L.cape, { trait: 1 }); P.l(14, 21 + b, 13, 28, rampe(L.cape)[2]); P.l(18, 21 + b, 19, 28, rampe(L.cape)[2]); }
  if (dash) { if (cote) bras(14.6, 20 + b, 9, 21.6 + b); else { bras(10.8, 20 + b, 6.6, 21.4 + b); bras(21.2, 20 + b, d.arme ? 23.4 : 25.4, 21.6 + b); } }
  else if (cote) bras(14.6, 20 + b, 15.4 - bal * 1.15, 24.8 + b - plie - Math.abs(bal) * .25, 1);
  else { const g = A ? Math.cos(f) * (court ? 2 : 1.3) : 0; bras(10.8, 20 + b, 9.8 + plie * .4, 24 + b - plie * .8 + g, 1); bras(21.2, 20 + b, 22.6, 24 + b - (d.arme ? 0 : plie * .8 + g)); }
  if (L.echarpe) { P.m(12.4, 18.6 + b, 19.6, 18.6 + b, 1.6, 1.6, c.d, { trait: 1 }); const t = { trait: 1 };
    if (cote) { const x = 9 - vent * 3.4, y = 25 + b - vent * 5; P.m(11.6, 19 + b, (11.6 + x) / 2, (19 + b + y) / 2 + onde * .8, 1.5, 1.4, c.d, t); P.m((11.6 + x) / 2, (19 + b + y) / 2 + onde * .8, x, y - onde * 1.1, 1.4, 1.1, c.d); }
    if (dos) P.m(19, 19 + b, 20 + vent + onde * .8, 25 + b - vent * 1.6, 1.4, 1.2, c.d, t); }
  if (L.cape && !dos && !L.fourrure) P.m(cote ? 13.4 : 12, 18.4 + b, cote ? 18 : 20, 18.4 + b, 1.1, 1.1, L.cape, { trait: 1 });
  if (L.habit === 'bouffon') for (let x = cote ? 12 : 10; x < (cote ? 21 : 23); x += 2.4) P.e(x, 18.4 + b, 1.5, 1.5, '#ffffff');
  if (L.habit === 'antique' && !dos) P.p(cote ? 16 : 13, 18 + b, OR); // la fibule
  if (L.capuchon && dos) P.t([[10.6, 16 + b], [21.4, 16 + b], [19, 21.4 + b], [16, 23.6 + b], [13, 21.4 + b]], c.c, { trait: 1 });
  modele('epaules', P, d, dir, b, onde, vent); tete(P, d, dir, b, onde, vent); P.ox = 0;
  if (!derriere) arme();
  if (L.bouclier && !dos) bouclier(P, L.bouclier, (cote ? 14 : 9) + pousse, 23.5 + b);
};
const tete = (P, d, dir, b, onde, vent) => { crane(P, d, dir, b); modele('coiffe', P, d, dir, b, onde, vent); };
const crane = (P, d, dir, b) => {
  const c = d.p, L = d.look || {}, cote = dir === 'r', dos = dir === 'u', y = 12.6 + b, x = cote ? 16.4 : 16, O = '#2a1836', B = '#ffffff', H = rampe(c.h);
  const yeux = () => { if (dos) return; const iris = L.yeux || O;
    if (cote) { P.r(19, 13 + b, 1, 3, O); P.p(20, 13 + b, B); P.p(20, 14 + b, B); P.p(18, 16 + b, mele(c.s, '#ff6a6a', .35)); }
    else for (const [a, m] of [[13, 12], [18, 19]]) { P.r(a, 13 + b, 1, 3, iris); P.r(m, 13 + b, 1, 2, B); P.p(a, 13 + b, O); P.p(m, 16 + b, mele(c.s, '#ff6a6a', .3)); if (L.femme) P.p(a < 16 ? 11 : 20, 13 + b, O); } if (cote && L.femme) P.p(21, 13 + b, O); };
  if (L.tete === 'capuche') {
    P.e(x, y, 7.4, 7.4, c.h, { trait: 1, brille: 1 }); if (!dos) P.t([[x - 1.5, y - 6], [x + 1.5, y - 6], [x + .6, y - 8.4]], c.h); else P.m(x, y - 4, x, y + 5, 1, .6, c.h, { ton: 2 });
    if (!dos) { const fx = cote ? x + 2.6 : x; P.e(fx, y + 1.6, cote ? 4.6 : 5.6, 5, c.h, { ton: 1 }); P.e(fx + (cote ? .3 : 0), y + 2.2, cote ? 4 : 4.9, 4, c.s);
      if (c.m) { const M = rampe(c.m); if (cote) P.d(['mmm.', 'mm..', 'm...'], 16, 11 + b, { m: M[3] }); else P.d(['.mmnmmnm.', 'mm.mm..mm', 'm...m...m'], 12, 10 + b, { m: M[3], n: M[4] }); }
      yeux(); if (L.voile) { P.t([[fx - 5, y + 3.6], [fx + 5, y + 3.6], [fx + 3, y + 6.5], [fx - 3, y + 6.5]], '#7a8296', { sur: 1 }); P.t([[x - 3.4 + (cote ? 3 : 0), y - 5], [x + 3.4 + (cote ? 3 : 0), y - 5], [x + (cote ? 5 : 0), y - .4]], c.h, { trait: 1 }); } }
    if (L.bijou && !dos) { P.r(cote ? 18 : 15, 7 + b, 2, 2, OR); P.p(cote ? 18 : 15, 7 + b, '#fff'); }
    return; }
  const pan = { long: 11, milong: 7, carre: 4.6 }[L.coif]; if (pan && dos) P.t([[9.6, y], [22.4, y], [22.4, y + pan], [20, y + pan + 1], [12, y + pan + 1], [9.6, y + pan]], c.h, { trait: 1 });
  P.e(x, y + .9, 6.1, 5.7, c.s, { trait: 1 });
  if (L.barbe) { if (cote) P.t([[15, y + 3], [22, y + 3], [23, y + 6], [20, y + 9.5], [16, y + 7]], c.r, { trait: 0 }); else if (!dos) { P.t([[10, y + 2], [22, y + 2], [21.5, y + 6], [18, y + 10], [14, y + 10], [10.5, y + 6]], c.r); P.e(16, y + 1.6, 4, 2.4, c.s, { lum: .1 }); P.l(14, 16 + b, 17, 16 + b, rampe(c.r)[4]); P.p(15.5, 17.3 + b, '#7a3020'); } }
  yeux(); if (L.maquillage && !dos) { P.p(cote ? 19 : 13, 12 + b, '#8a3fc0'); P.p(cote ? 19 : 13, 16 + b, '#8a3fc0'); if (!cote) { P.p(18, 12 + b, '#e0343c'); P.p(18, 16 + b, '#e0343c'); } P.l(cote ? 18 : 14, 17 + b, cote ? 20 : 17, 17 + b, '#e0343c'); }
  if (L.tete === 'casque') { // casque corinthien relevé à moitié : on voit le regard
    P.e(x, y - 1.6, 7, 5.8, c.h, { brille: 1, trait: 1 }); if (!dos) { P.t(cote ? [[17, y - 1], [24, y - 1], [24, y + 3.5], [17, y + 3.5]] : [[11.6, y], [20.4, y], [20.4, y + 3.4], [11.6, y + 3.4]], c.s, { sur: 1, ton: 2 }); yeux(); }
    if (cote) { P.t([[10, y - 1], [16, y - 1], [17, y + 6.4], [12, y + 5]], c.h, { trait: 1 }); P.t([[18, y - 2], [20, y - 2], [20.6, y + 3], [19.8, y + 3]], c.h); } else if (!dos) { P.m(10.4, y, 11, y + 5, 1.6, 1.3, c.h); P.m(21.6, y, 21, y + 5, 1.6, 1.3, c.h); P.r(15, 11 + b, 2, 5, H[3]); P.p(15, 11 + b, H[5]); } else P.e(x, y + 2, 6.6, 5, c.h);
    if (cote) { P.forme(4, 1, 24, 18, (u, v) => { const r = Math.hypot(u - 16, v - 11.5 - b); return r > 6.4 && r < 10 && u < 21 && v < 13 + b ? [(u - 16) / 11, (v - 11) / 11] : null; }, c.r, { trait: 1 }); } else P.m(16, 3.4 + b, 16, dos ? 14 + b : 7 + b, 1.7, 1.5, c.r, { trait: 1 });
    return; }
  // cheveux
  if (L.coif === 'pics') for (const [a, e, h] of cote ? [[10, 12, 9], [11, 8, 5], [14, 6, 2.6], [18, 6, 2.4], [21, 8, 4.4]] : [[10, 12, 9], [11.4, 8, 4.6], [14.6, 6, 2.2], [18.6, 6, 2.6], [21.4, 8.4, 5], [22.6, 12, 9.4]]) { const q = (a - 16) * .45 + 1; P.t([[a - 2.4, e + 1.6 + b], [a + 2.4, e + 1.6 + b], [a + q, h + b]], c.h, { n: [q * .15, -.4] }); }
  if (dos) { P.e(16, y - .2, 7, 6.8, c.h, { trait: 1, brille: 1 }); P.l(13, 10 + b, 12, 14 + b, H[2]); P.l(18, 9 + b, 19, 14 + b, H[2]); if (L.coif === 'queue') { P.m(16, 12 + b, 16.5, 22 + b, 2.6, 1.2, c.h, { trait: 1 }); P.r(14, 12 + b, 5, 1, c.d); } }
  else if (cote) { P.forme(8, 4, 24, 19, (u, v) => { const q = (u - 15.6) / 7, w = (v - y + .8) / 6.6; return q * q + w * w <= 1 && (v < y - 1.6 + (u > 19 ? -1 : 0) || u < 15.5 + (v < y + 1 ? 1.4 : 0)) ? [q * .9, w * .9] : null; }, c.h, { trait: 1, brille: 1 }); P.p(20, 10 + b, H[2]); P.p(18, 11 + b, H[2]); P.e(15.4, y + 2, 1.2, 1.6, c.s); }
  else { P.forme(8, 3, 24, 20, (u, v) => { const q = (u - 16) / 7, w = (v - y + .6) / 6.8, f = [1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 0][Math.floor(u) - 10] || 0; return q * q + w * w <= 1 && (v < y - 2.2 + f || Math.abs(u - 16) > 5.1) && v < y + 4 ? [q * .9, w * .9] : null; }, c.h, { brille: 1 }); for (const [a, e] of [[13, 1], [17, 2], [19, 1]]) P.p(a, 9 + b, H[e]); }
  if (L.coif === 'carre' && !dos) cote ? P.t([[15, y - 4], [22, y - 4], [22, y - .8], [15, y - .8]], c.h, { sur: 1 }) : P.t([[11, y - 4], [21, y - 4], [21, y - .6], [11, y - .6]], c.h, { sur: 1 });
  if (L.coif === 'chignon' && dos) P.e(16, 6.4 + b, 3, 2.9, c.h, { brille: 1, trait: 1 });
  if (L.coif === 'boucles') for (const [a, e] of cote ? [[10, 9], [10, 13], [12, 6], [16, 4.8], [20, 6.6]] : [[9.6, 10], [22.4, 10], [11.4, 6.6], [20.6, 6.6], [16, 4.8]]) P.e(a, e + b, 2.3, 2.3, c.h, { brille: 1, trait: 1 });
  if (L.coif === 'epis') for (const [a, e, h] of [[11, -2.4, 4.6], [14, -1, 2.4], [18, 1, 2.4], [21, 2.4, 4.6]]) P.t([[a - 2.6, 9 + b], [a + 2.6, 8 + b], [a + e + .6, h + b], [a + e - .6, h + b]], c.h);
  if (L.laurier) { for (const [a, e] of cote ? [[11, 10], [14, 8], [17, 7.6], [20, 8.6]] : dos ? [[10, 11], [13, 12.6], [16, 13], [19, 12.6], [22, 11]] : [[9.6, 11], [11.6, 8.6], [20.4, 8.6], [22.4, 11]]) P.e(a, e + b, 1.7, 1.2, d.id === 'marc' ? OR : '#7fc24a', { brille: 1, trait: 1 }); }
  if (L.plume) P.t([[x + 4, 9 + b], [x + 6, 7 + b], [x + 10, 1 + b], [x + 9, 7 + b], [x + 6, 10 + b]], L.plume, { trait: 1 });
  if (L.pointu) { P.t([[x - 5.6, y - 3], [x + 5.6, y - 3], [x + 4, y - 8], [x + 7.4, y - 11.4], [x + 1, y - 11], [x - 3, y - 8]], L.pointu, { trait: 1 }); P.e(x, y - 3, 9.4, 2.3, L.pointu, { trait: 1 }); P.l(x - 5, y - 4.6, x + 4, y - 4.6, OR); P.p(x, y - 8, '#ffd84a'); }
  if (L.bandeau) { cote ? P.t([[8, y - 3], [23, y - 3], [23, y - 1], [8, y - 1]], L.bandeau, { sur: 1 }) : P.t([[9, y - 3], [23, y - 3], [23, y - 1], [9, y - 1]], L.bandeau, { sur: 1 }); if (cote) P.m(9.4, y - 2, 6.4, y + 1, .9, .7, L.bandeau); }
  if (L.fleurs) for (const [a, e] of cote ? [[12, 7], [16, 6], [19, 8]] : [[11, 8], [16, 6], [21, 8]]) { P.e(a, e + b, 1.5, 1.4, L.fleurs); P.p(a, e + b, OR); }
  if (L.chapeau) { P.e(x, y - 3, 9.6, 3, L.chapeau, { trait: 1 }); P.e(x, y - 5.2, 5, 3.6, L.chapeau, { trait: 1 }); P.t([[x - 5, y - 4.6], [x + 5, y - 4.6], [x + 5, y - 3.2], [x - 5, y - 3.2]], c.d, { sur: 1 }); }
};
const person = (d, key, dir, fr, aura) => cache(['p', key, dir, fr, aura].join(), () => { const im = forge(32, 36, P => petit(P, d, dir === 'l' ? 'r' : dir, fr), { flip: dir === 'l' }); if (!aura) return im;
  return mk(32, 36, c => { const t = white(im, ['pa', key, dir, fr].join(), aura); for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) c.drawImage(t, i, j); c.drawImage(im, 0, 0); }); });
// Vignette carrée de 24 x 22 : la tête et les épaules, pour le bandeau du haut.
// L'éclat du +10 : le contour lumineux de l'arme seule, à poser derrière le personnage. Toile de 38 x 42.
const lueurArme = (d, dir, fr, c) => cache(['lueurarme', d.cle, dir, fr].join(), () => { const im = forge(32, 36, P => petit(P, d, dir === 'l' ? 'r' : dir, fr, true), { flip: dir === 'l' }), w = white(im, ['la', d.cle, dir, fr].join(), c);
  return mk(38, 42, q => { for (const [r, a] of [[3, .16], [2, .3], [1, 1]]) { q.globalAlpha = a; for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (Math.abs(i) + Math.abs(j) === r) q.drawImage(w, 3 + i, 3 + j); } }); });
const vignette = d => cache('vig' + d.id, () => mk(24, 22, c => c.drawImage(person({ ...d, arme: '' }, d.id + 'v', 'd', 0), -4, -2)));

// Le Réveil : 0 = le héros lève les mains, 1 = à genoux, la main posée au sol. Toile de 40 x 40, pieds en (20, 36).
const rite = (q, flip, d = HERO) => cache(['rite', d.cle, q, !!flip].join(), () => forge(40, 40, P => { const c = d.p, L = d.look, o = { trait: 1 }, robe = L.habit === 'robe', pied = L.bottes || '#6b4030';
  if (d.heros) PIX.armes.plante(P, d.heros); else { P.m(9, 12, 9, 36, .9, .9, BOIS); P.t([[10, 9], [7, 7], [3, 8], [1, 13], [5, 11], [10, 12]], '#d5defa', { n: [-.4, -.6] }); }
  const T = { p: c, look: L }, place = (dx, dy, f) => { P.ox = dx; P.oy = dy; f(); P.ox = P.oy = 0; }, visage = (dx, dy, dir) => place(dx, dy, () => tete(P, T, dir, 0));
  if (L.modele) place(4, q ? 7 : 4, () => modele('derriere', P, d, q ? 'r' : 'd', 0));
  if (!q) { place(4, 4, () => chevelure(P, T, 'd', 0)); if (L.cape) P.t([[15, 22], [25, 22], [28, 34], [12, 34]], L.cape, o); if (L.capuchon) P.m(15, 21.6, 25, 21.6, 2.6, 2.6, c.c, o);
    if (robe) { P.t([[15.6, 22], [24.4, 22], [27.4, 35.4], [12.6, 35.4]], c.c, o); P.t([[12, 34], [28, 34], [28, 36], [12, 36]], c.d, { sur: 1 }); if (L.modele) detailTenue(P, L, c, 20, 22); }
    else { for (const x of [17.6, 22.4]) { P.m(x, 29, x, 34, 1.7, 1.5, c.d); P.e(x, 35, 1.9, 1.3, pied); } P.t([[15.6, 22], [24.4, 22], [25, 31.4], [15, 31.4]], c.c, o); detailTenue(P, L, c, 20, 22); }
    visage(4, 4, 'd'); for (const s of [-1, 1]) { P.m(20 + s * 4.6, 24, 20 + s * 8, 13, 2, 1.6, c.c, o); P.e(20 + s * 8, 11.4, 1.7, 1.7, c.s); } if (L.echarpe) P.m(16.4, 22.6, 23.6, 22.6, 1.6, 1.6, c.d, o); P.e(20, 3.6, 3.2, 3, '#6fe6e0', { brille: 1 }); P.e(19.4, 3, 1.4, 1.3, '#ffffff'); return; }
  place(5, 9, () => chevelure(P, T, 'r', 0)); if (L.cape) P.t([[14, 25], [18, 25], [15, 35], [7, 35.6]], L.cape, o); if (L.capuchon) P.e(16, 27, 3.6, 3, c.c, o);
  if (robe) { P.t([[14, 25], [23, 25], [28, 35.6], [9, 35.6]], c.c, o); P.t([[8, 34], [30, 34], [30, 36], [8, 36]], c.d, { sur: 1 }); if (L.modele) detailTenue(P, L, c, 19.6, 25); }
  else { P.m(12, 34.4, 20, 34.4, 1.7, 1.7, c.d); P.e(10.6, 34.4, 1.7, 1.9, pied, o); P.m(17, 32, 23.6, 32.6, 2.3, 2, c.d, o); P.m(23.6, 32.6, 23.4, 34.6, 1.7, 1.5, c.d); P.e(24.4, 35.2, 2.2, 1.2, pied); P.t([[14.6, 25], [22.6, 25], [22, 33], [13.6, 33]], c.c, o); detailTenue(P, L, c, 19.6, 25); }
  P.m(24, 27, 30, 34, 2, 1.7, c.c, o); if (!robe) P.m(21.6, 26.6, 25, 28, 1.9, 1.9, c.c); P.e(31, 35, 1.9, 1.4, c.s); visage(5, 9, 'r'); if (L.echarpe) { P.m(15.6, 27, 23, 27.4, 1.6, 1.5, c.d, o); P.m(15, 27, 10, 30, 1.4, 1.1, c.d, o); }
}, { flip }));
// Le détail d'une tenue courte pendant le Réveil : x = milieu du buste, y = épaules.
const detailTenue = (P, L, c, x, y) => { if (L.modele) { const k = x === 20, d = { p: c, look: L }; P.ox = x - (k ? 16 : 15.6); P.oy = y - 18; modele('corps', P, d, k ? 'd' : 'r', 0); modele('epaules', P, d, k ? 'd' : 'r', 0); P.ox = P.oy = 0; } if (L.pull) P.t([[x - 1.6, y], [x + 1.6, y], [x + 1.6, y + 9.6], [x - 1.6, y + 9.6]], L.pull, { sur: 1 });
  if (L.neon) { P.t([[x - 7, y - 1], [x + 7, y - 1], [x + 7, y + 1.6], [x - 7, y + 1.6]], c.d, { sur: 1 }); P.l(x - 2, y + 3, x, y + 5, L.neon); P.l(x + 2, y + 3, x, y + 5, L.neon); }
  if (L.bord) { P.t([[x - 7, y + 7.6], [x + 7, y + 7.6], [x + 7, y + 10], [x - 7, y + 10]], L.bord, { sur: 1 }); P.l(x - 4, y + 5, x + 3, y + 5, '#7a4a2a'); } };

// Un villageois roulé en boule, les bras sur la tête. Même toile et mêmes appuis que person.
const boule = d => cache('boule' + d.cle, () => forge(32, 36, P => { const c = d.p, o = { trait: 1 };
  P.e(16, 26.6, 8.6, 6.4, c.c, o); P.t([[8.4, 29], [23.6, 29], [22.4, 33], [9.6, 33]], c.d, { sur: 1 }); P.e(11.6, 32, 2.4, 1.5, c.s, o); P.e(20.4, 32, 2.4, 1.5, c.s, o);
  P.e(16, 21.4, 6, 5.2, c.h, { trait: 1, brille: 1 }); for (const s of [-1, 1]) { P.m(16 + s * 7.6, 27, 16 + s * 6.4, 20.4, 2.1, 1.8, c.c, o); P.m(16 + s * 6.4, 20.4, 16 + s * 2.4, 18.2, 1.8, 1.5, c.s, o); } }));

// ------------------------------------------------------------
// PORTRAITS de 64 x 64, affichés dans les dialogues et sur les fiches.
// ------------------------------------------------------------
const portrait = d => cache('por' + (d.id || d.cle), () => forge(64, 64, P => {
  const c = d.p, L = d.look || {}, S = rampe(c.s), H = rampe(c.h), o = { trait: 1 }, enc = '#33203c', peau = mele(c.s, '#c2456a', .3);
  const cap = L.tete === 'capuche', gros = L.carrure ? 4 : 0, X = PIX.modeles[L.modele]; X?.fond?.(P);
  // cheveux derrière
  if (L.coif === 'long') { P.t([[14, 22], [50, 22], [54, 46], [50, 64], [14, 64], [10, 46]], c.h, { lum: -.25 }); P.l(15, 34, 13, 60, H[1]); P.l(50, 34, 51, 60, H[1]); }
  if (L.coif === 'queue') P.t([[44, 14], [56, 18], [61, 34], [57, 52], [54, 40], [46, 26]], c.h);
  if (L.coif === 'pics') { for (const [a, b, e, f, x, y] of [[12, 26, 15, 16, 6, 17], [13, 19, 20, 10, 9, 7], [18, 13, 28, 7, 18, 0], [26, 10, 37, 7, 31, -3], [34, 8, 46, 12, 45, -1], [43, 10, 51, 19, 56, 5], [48, 16, 52, 27, 58, 16]]) P.t([[a, b], [e, f], [x, y]], c.h, { n: [(x - 32) / 40, -.45], trait: 1 }); }
  if (L.coif === 'milong') P.t([[13, 22], [51, 22], [54, 40], [50, 53], [44, 50], [20, 50], [14, 53], [10, 40]], c.h, { lum: -.25 });
  if (L.coif === 'carre') P.t([[12, 20], [52, 20], [54, 45], [10, 45]], c.h, { lum: -.3 });
  if (L.coif === 'chignon') { P.e(42, 7, 9, 7.4, c.h, { brille: 1, trait: 1 }); P.l(37, 5, 44, 3, H[4]); P.l(40, 10, 48, 8, H[2]); }
  if (L.capuchon) P.e(32, 51, 23, 9, c.c, { trait: 1, lum: -.12 });
  if (cap) { P.e(32, 28, 23, 25, c.h, { lum: -.08 }); P.t([[26, 8], [36, 3], [40, 9]], c.h); P.e(32, 31, 17.5, 20, c.h, { ton: 1 }); }
  if (L.cape) P.t([[18 - gros, 48], [46 + gros, 48], [62, 56], [64, 65], [0, 65], [2, 56]], L.cape, o);
  // buste
  P.t([[27, 42], [37, 42], [38, 54], [26, 54]], c.s, { lum: -.35 });
  P.t([[24 - gros, 51], [40 + gros, 51], [54 + gros, 57], [58 + gros, 65], [6 - gros, 65], [10 - gros, 57]], L.habit === 'pagne' ? c.s : c.c, o);
  if (X?.buste) X.buste(P, c, L); else if (L.habit === 'armure') { P.t([[24, 51], [40, 51], [50, 56], [50, 65], [14, 65], [14, 56]], L.metal || OR, { brille: 1, trait: 1 }); const M = rampe(L.metal || OR)[2]; P.l(32, 55, 32, 64, M); P.l(18, 61, 29, 63, M); P.l(35, 63, 46, 61, M); for (const x of [11, 53]) { const q = L.lourd ? L.metal : L.cape || c.r; P.e(x, 59, 7, 6, q, o); P.l(x - 5, 61, x + 4, 61, rampe(q)[1]); } }
  else if (L.habit === 'toge') { P.t([[24, 51], [40, 51], [35, 58], [29, 58]], c.s); P.t([[12, 55], [22, 51], [50, 65], [28, 65]], c.d, o); P.l(20, 55, 38, 65, rampe(c.d)[1]); }
  else if (L.habit === 'tablier') { P.t([[24, 51], [40, 51], [36, 57], [28, 57]], c.s); P.t([[20, 58], [44, 58], [46, 65], [18, 65]], c.d, o); P.l(21, 52, 21, 58, rampe(c.d)[1]); P.l(43, 52, 43, 58, rampe(c.d)[1]); }
  else if (L.habit === 'robe') { P.t([[24, 50], [40, 50], [34, 62], [30, 62]], c.d, o); P.t([[27, 50], [37, 50], [32, 58]], c.s, { lum: -.2 }); }
  else if (L.habit === 'ville') { P.t([[25, 50], [39, 50], [42, 65], [22, 65]], L.pull, o); P.t([[27, 50], [37, 50], [32, 55]], c.s, { lum: -.2 }); for (const q of [-1, 1]) { P.t([[32 + q * 7, 49], [32 + q * 14, 52], [32 + q * 13, 59], [32 + q * 9, 65], [32 + q * 7, 57]], c.c, { trait: 1, brille: 1 }); P.l(32 + q * 9, 58, 32 + q * 9, 65, '#e8e4f0'); P.l(32 + q * 21, 60, 32 + q * 20, 65, rampe(c.c)[1]); } }
  else if (L.habit === 'futur') { P.t([[24, 48], [40, 48], [44, 55], [20, 55]], c.d, o); for (const q of [-1, 1]) { P.t([[32 + q * 14, 53], [32 + q * 24, 57], [32 + q * 27, 62], [32 + q * 16, 60]], c.d, o); P.l(32 + q * 15, 57, 32 + q * 3, 63, L.neon); P.l(32 + q * 16, 56, 32 + q * 25, 60, L.neon); } P.l(24, 52, 40, 52, L.neon); P.e(32, 62, 2.6, 2.6, L.neon, { brille: 1, trait: 1 }); }
  else if (L.habit === 'antique') { P.t([[24, 50], [40, 50], [36, 57], [28, 57]], c.s, { lum: -.1 }); P.l(24, 51, 28, 57, L.bord); P.l(28, 57, 36, 57, L.bord); P.l(40, 51, 36, 57, L.bord); P.t([[9, 57], [20, 50], [27, 53], [52, 65], [30, 65]], L.cape, o); P.l(16, 56, 36, 65, rampe(L.cape)[1]); P.e(20, 55, 3.4, 3.4, OR, { brille: 1, trait: 1 }); P.p(20, 55, '#e5484d'); }
  else if (L.habit === 'pagne') { P.l(20, 60, 29, 62, S[2]); P.l(35, 62, 44, 60, S[2]); P.l(32, 57, 32, 64, S[2]); if (L.fourrure) { P.t([[16, 52], [23, 51], [48, 65], [38, 65]], c.d, o); for (const x of [12, 52]) for (let i = -1; i < 2; i++) P.e(x + i * 4, 57 + Math.abs(i) * 1.6, 4.6, 4.4, L.fourrure, o); } if (L.gants) for (const x of [10, 54]) { P.e(x, 58, 8.4, 7.4, L.gants, { trait: 1, brille: 1 }); P.l(x - 5, 63, x + 5, 63, '#ffffff'); } }
  else if (L.habit === 'bouffon') { P.t([[32, 50], [40, 50], [54, 57], [58, 65], [32, 65]], c.d, { sur: 1 }); for (let i = -3; i < 4; i++) P.e(32 + i * 5, 54 + (3 - Math.abs(i)) * .8, 3.8, 3.6, '#ffffff', o); }
  else { P.t([[24, 50], [40, 50], [32, 59]], c.s, { lum: -.1 }); P.l(24, 51, 32, 60, rampe(c.d)[3]); P.l(40, 51, 32, 60, rampe(c.d)[3]); }
  if (L.necrose) { P.t([[6, 57], [16, 53], [21, 65], [3, 65]], L.necrose, o); P.l(9, 58, 12, 64, L.lueur); P.l(12, 61, 16, 60, L.lueur); }
  if (L.sang) { for (const [x, y, h] of [[20, 57, 5], [25, 60, 4], [43, 56, 6], [47, 60, 4]]) { P.l(x, y, x, y + h, '#a01c30'); P.p(x, y + h, '#e0263a'); P.p(x + 1, y, '#e0263a'); } }
  // visage, de trois quarts léger
  P.e(16.8, 34, 2.8, 4, c.s, o); P.e(47.2, 34, 2.8, 4, c.s, o);
  P.forme(14, 12, 50, 52, (x, y) => { const v = (y - 31) / (y < 31 ? 18 : 18.5), w = y < 34 ? 15 : 15 * Math.sqrt(Math.max(0, 1 - ((y - 34) / (L.carrure ? 17.4 : 16)) ** (L.carrure ? 2.8 : L.femme ? 1.75 : 2.1))), u = (x - 32) / Math.max(w, .1); return Math.abs(u) > 1 || Math.abs(v) > 1 ? null : [u * .74 + .04, Math.max(-.15, v * .22)]; }, c.s, { trait: 1, lum: .04 });
  P.voile((x, y) => y > 17 && y < 28.5 - Math.abs(x - 32) * .1 && Math.abs(x - 32) < 15.4, S[2], .55); // ombre des cheveux
  for (const [x, y] of [[21, 40], [43, 40]]) P.voile((a, b) => ((a - x) / 4) ** 2 + ((b - y) / 2.2) ** 2 < 1, peau, .4);
  // yeux
  const iris = rampe(L.iris || '#6b4a8c'), fatigue = L.cernes;
  for (const s of [-1, 1]) { const x = s < 0 ? 22 : 36, M = q => s < 0 ? q : [...q].reverse().join('');
    P.d((L.yeux ? ['.nnnnnn.', 'nwggggn.', 'n.ggGG..', '..gGGG..', '..ggGg..', '...gg...'] : L.dur ? ['nn......', '.nnnnnn.', 'nwwiIkn.', '..wikI..', '...ijw..', '........'] : ['.nnnnnn.', 'nnwkkkn.', 'nwwkeIw.', '.wwkkiw.', '..wijiw.', '...nnn..']).map(M), x - (s < 0 ? 1 : 1), 31, { n: enc, w: '#fbf6ff', k: iris[0], i: iris[3], I: iris[2], j: iris[4], e: '#ffffff', g: L.lueur || '#7ff0ea', G: '#ffffff' });
    if (fatigue) P.l(x + 1, 38, x + 4, 38, S[2]);
    const sy = L.dur ? 28 : 28; const br = L.habit === 'bouffon' ? rampe('#8a3fc0') : L.barbe ? rampe(c.r) : c.m ? rampe(c.m) : cap ? rampe('#5a4a52') : H; P.l(x, sy + (s < 0 ? 1 : 0) + (L.dur && s > 0 ? -1 : 0), x + 6, sy + (s > 0 ? 1 : 0) + (L.dur && s < 0 ? 1 : 0), br[1]); L.femme ? (P.p(x + (s < 0 ? -1 : 7), 31, enc), P.p(x + (s < 0 ? -2 : 8), 30, enc)) : P.l(x + 1, sy - 1 + (L.dur && s < 0 ? 1 : 0), x + 5, sy - 1 + (L.dur && s < 0 ? 1 : 0), br[1]); }
  // nez, bouche
  P.p(33, 38, S[2]); P.p(33, 39, S[2]); P.p(32, 40, S[1]); P.p(33, 40, S[2]); P.p(31, 37, S[5]);
  if (!L.barbe) { const m = mele(S[1], '#8a2a4a', .4); if (L.sourire) { P.l(28, 44, 36, 44, m); P.p(27, 43, m); P.p(37, 43, m); P.l(29, 45, 35, 45, '#fff'); P.l(30, 46, 34, 46, m); } else { P.l(29, 44, 35, 44, m); P.p(36, 43, m); P.l(30, 46, 34, 46, S[2]); if (L.femme) { P.l(30, 43, 34, 43, '#d8587a'); P.l(30, 45, 34, 45, '#d8587a'); } } }
  if (L.barbe) { P.forme(12, 34, 52, 62, (x, y) => { const u = Math.abs(x - 32); const haut = u > 11 ? 33 : 42 - Math.max(0, u - 6) * .9; const bas = 58 - u * u * .06 + (Math.floor(x) % 5 === 0 ? 1.6 : 0); return u < 16 && y > haut && y < bas ? [(x - 32) / 19, (y - 46) / 26] : null; }, c.r, o); const B = rampe(c.r); for (const [a, b] of [[24, 48], [29, 50], [35, 50], [40, 48], [32, 53]]) P.l(a, b, a + (a < 32 ? 1 : -1), b + 5, B[1]); P.l(25, 42, 31, 41, B[4]); P.l(33, 41, 39, 42, B[4]); P.l(24, 43, 40, 43, B[3]); P.l(29, 45, 35, 45, '#6a2418'); }
  if (L.maquillage) { P.t([[25, 40], [28, 40], [26, 46]], '#8a3fc0', { sur: 1 }); P.t([[39, 39], [40.4, 42], [43, 42], [41, 44], [42, 47], [39, 45], [36, 47], [37, 44], [35, 42], [38, 42]], '#e0343c', { sur: 1 }); P.l(24, 27, 26, 25, '#8a3fc0'); P.l(27, 44, 37, 44, '#c02038'); P.p(26, 42, '#c02038'); P.p(38, 42, '#c02038'); }
  if (L.sang) { P.l(30, 47, 30, 50, '#a01c30'); P.p(31, 47, '#a01c30'); }
  // coiffures
  const meches = l => { for (const [a, b, e, x, y] of l) P.t([[a, b], [e, b], [x, y]], c.h, { n: [(x - 32) / 40, -.25], trait: 1 }); };
  if (cap) { if (c.m) { const keep = c.h; c.h = c.m; meches([[17, 17, 27, 17, 30], [24, 15, 33, 25, 29], [30, 15, 40, 37, 27], [37, 16, 47, 47, 30]]); c.h = keep; P.l(21, 19, 18, 26, rampe(c.m)[4]); P.l(33, 17, 36, 23, rampe(c.m)[4]); }
    P.forme(6, 2, 58, 56, (x, y) => { const a = ((x - 32) / 23) ** 2 + ((y - 28) / 25) ** 2, b = ((x - 32) / 17) ** 2 + ((y - 35) / 21) ** 2; return a <= 1 && b >= 1 && y < 53 ? [(x - 32) / 24, (y - 28) / 26] : null; }, c.h, { brille: 1, trait: 1 }); P.t([[27, 6], [35, 2], [38, 7]], c.h); P.l(12, 40, 17, 50, H[1]); P.l(52, 40, 47, 50, H[1]);
    P.forme(6, 2, 58, 56, (x, y) => { const b = ((x - 32) / 17) ** 2 + ((y - 35) / 21) ** 2; return b >= 1 && b < 1.16 && y < 50 ? [0, 0] : null; }, c.d, { sur: 1 });
    if (L.voile) { P.forme(14, 38, 50, 54, (x, y) => { const v = (y - 31) / 18.5, w = 15.6 * Math.sqrt(Math.max(0, 1 - ((y - 34) / 17) ** 2)); return y > 39.4 + Math.abs(x - 32) * -.1 && Math.abs(x - 32) < w ? [(x - 32) / 18, v * .5] : null; }, '#7a8296', o); P.l(22, 45, 42, 45, '#565e72'); P.t([[22, 12], [42, 12], [32, 30]], c.h, { trait: 1, brille: 1 }); }
    if (L.bijou) { P.e(32, 14, 3, 3.6, '#6fe6e0', { brille: 1, trait: 1 }); P.p(31, 12, '#ffffff'); } }
  else if (L.tete === 'casque') { // casque relevé sur le front
    P.t([[27, 0], [37, 0], [36, 14], [28, 14]], c.r); P.forme(2, 0, 62, 34, (x, y) => { const r = Math.hypot(x - 32, y - 28); return r > 21 && r < 29 && y < 22 ? [(x - 32) / 30, (y - 28) / 30] : null; }, c.r, o); for (let i = -9; i < 10; i += 2) P.l(32 + i * 2.3, 7 + i * i * .12, 32 + i * 2, 1 + i * i * .13, rampe(c.r)[1]);
    P.forme(8, 6, 56, 50, (x, y) => { const u = (x - 32) / 20, v = (y - 27) / 21; const joue = Math.abs(x - 32) > 14.5 && y < 47 - Math.abs(Math.abs(x - 32) - 16); return (u * u + v * v <= 1 && y < 25) || (joue && Math.abs(x - 32) < 20 && y >= 25) ? [u * .85, v * .85] : null; }, c.h, { brille: 1, trait: 1 }); P.t([[30, 22], [34, 22], [33.6, 36], [30.8, 36]], c.h, { trait: 1 }); P.l(14, 24, 50, 24, H[1]); P.l(14, 23, 50, 23, H[4]); for (const x of [18, 46]) { P.p(x, 20, H[1]); P.p(x, 19, H[5]); } }
  else { P.forme(10, 4, 54, 46, (x, y) => { const u = (x - 32) / 19.5, v = (y - 25) / 19.5; return u * u + v * v <= 1 && (y < 21 || (Math.abs(x - 32) > 14.2 && y < (L.coif === 'court' ? 32 : 37))) ? [u * .9, v * .9] : null; }, c.h, { trait: 1 });
    if (L.coif === 'boucles') for (const [x, y, r] of [[12, 34, 3.6], [52, 34, 3.6], [14, 20, 5], [50, 20, 5], [13, 28, 4.4], [51, 28, 4.4], [19, 12, 5.5], [45, 12, 5.5], [28, 8, 5.5], [37, 8, 5.5], [21, 21, 4.4], [29, 20, 4.6], [37, 20, 4.4], [44, 21, 4]]) { P.e(x, y, r, r, c.h, { brille: 1, trait: 1 }); P.p(x + 1, y + 1, H[2]); }
    else if (L.coif === 'pics') meches([[15, 18, 24, 17, 27], [21, 17, 31, 27, 29], [28, 17, 38, 35, 26], [36, 17, 49, 47, 30]]);
    else if (L.coif === 'epis') meches([[15, 20, 25, 18, 29], [22, 18, 32, 25, 27], [29, 18, 40, 34, 28], [37, 18, 47, 45, 29], [12, 19, 21, 7, 9], [16, 16, 30, 16, 2], [24, 14, 40, 31, -1], [35, 16, 49, 49, 2], [43, 19, 52, 57, 10]]);
    else if (L.coif === 'long') { meches([[14, 20, 26, 17, 38], [21, 18, 34, 23, 30], [32, 18, 42, 40, 28], [38, 18, 50, 47, 38]]); }
    else if (L.coif === 'carre') { for (const q of [-1, 1]) { P.t([[32 + q * 13, 17], [32 + q * 20, 22], [32 + q * 22, 46], [32 + q * 14.4, 46], [32 + q * 14.6, 28]], c.h, o); P.l(32 + q * 18, 26, 32 + q * 18, 43, H[q < 0 ? 4 : 2]); } P.t([[15, 14], [49, 14], [48, 28], [16, 28]], c.h, { sur: 1, ny: -.3 }); P.l(17, 28, 47, 28, H[1]); for (const x of [21, 27, 34, 40, 45]) P.l(x, 21, x, 27, H[2]); }
    else if (L.coif === 'milong') { for (const q of [-1, 1]) P.t([[32 + q * 14, 18], [32 + q * 20, 24], [32 + q * 21, 46], [32 + q * 16, 50], [32 + q * 15, 30]], c.h, o); meches([[14, 18, 27, 15, 35], [21, 17, 32, 20, 28], [37, 18, 50, 49, 35], [32, 17, 43, 44, 28]]); P.l(32, 8, 32, 17, H[2]); }
    else if (L.coif === 'chignon') { meches([[15, 17, 32, 15, 31], [24, 14, 44, 47, 25], [38, 17, 49, 48, 31]]); }
    else if (L.coif === 'queue') { meches([[14, 20, 24, 16, 36], [20, 18, 33, 22, 29], [28, 17, 42, 38, 30], [38, 18, 50, 48, 34]]); }
    else meches([[15, 19, 26, 18, 28], [23, 18, 34, 28, 27], [32, 18, 42, 38, 27], [39, 19, 49, 46, 27]]);
    if (L.coif !== 'boucles') { P.l(19, 15, 26, 11, H[5]); P.l(27, 11, 31, 10, H[5]); P.l(20, 16, 24, 14, H[4]); P.l(37, 12, 43, 15, H[4]); }
    if (L.laurier) for (let i = 0; i < 5; i++) for (const q of [-1, 1]) { const k = d.id === 'marc' ? OR : '#7fc24a'; P.e(32 + q * (18.4 - i * 3.2), 23 - i * 2.7, 3.4, 1.9, k, { a: q * (1.1 - i * .2), trait: 1, brille: 1 }); }
    if (L.plume) P.t([[42, 14], [48, 12], [62, 0], [58, 14], [50, 20]], L.plume, { trait: 1, brille: 1 });
    if (L.pointu) { P.t([[17, 17], [47, 17], [43, 6], [54, 0], [30, -3], [22, 6]], L.pointu, { trait: 1 }); P.e(32, 18, 29, 5.6, L.pointu, { trait: 1 }); P.t([[17, 12], [47, 12], [47, 16], [17, 16]], OR, { sur: 1 }); P.e(38, 7, 1.8, 1.8, '#ffd84a', { brille: 1 }); P.p(27, 7, '#fff3b0'); P.voile((x, y) => y > 22 && y < 27 && Math.abs(x - 32) < 15, '#3a2050', .3); }
    if (L.bandeau) { P.t([[12, 19], [52, 19], [52, 24], [12, 24]], L.bandeau, { sur: 1 }); P.l(14, 19, 49, 19, rampe(L.bandeau)[4]); P.l(14, 24, 49, 24, rampe(L.bandeau)[1]); }
    if (L.fleurs) for (const [x, y, k] of [[15, 17, 1], [22, 10, 0], [31, 7, 1], [41, 9, 0], [48, 16, 1]]) { for (let i = 0; i < 5; i++) P.e(x + Math.cos(i * 1.26) * 2.6, y + Math.sin(i * 1.26) * 2.6, 1.9, 1.9, k ? L.fleurs : '#ffffff', { trait: i === 0 }); P.e(x, y, 1.4, 1.4, OR); P.t([[x + 3, y + 2], [x + 6, y + 3], [x + 3, y + 5]], '#4fa05a'); }
    if (L.chapeau) { P.e(32, 17, 29, 6.6, L.chapeau, { trait: 1 }); P.e(32, 11, 16, 11, L.chapeau, { trait: 1 }); P.t([[15, 13], [49, 13], [49, 17], [15, 17]], c.d, { sur: 1 }); for (let i = 8; i < 57; i += 4) P.p(i, 18 + (i % 8 ? 1 : 0), rampe(L.chapeau)[2]); P.voile((x, y) => y > 22 && y < 27 && Math.abs(x - 32) < 15, '#3a2050', .3); } }
  if (L.echarpe) { P.m(20, 52, 44, 52, 4, 4, c.d, o); P.m(22, 55, 42, 56, 3.4, 3.4, c.d, o); P.t([[38, 55], [45, 55], [47, 65], [39, 65]], c.d, o); }
  X?.front?.(P, c, L);
}));
habille(APPARENCE);
Object.assign(PIX, { HERO, HERO_FRAPPE, NECRO, apparence, habille, empoigne, lueurArme, person, boule, vignette, rite, portrait, PX: 16, PY: 32 });
}

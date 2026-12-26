// ============================================================
// LE JEU. Les données (défunts, objets, village) sont dans donnees.js,
// les dessins dans sprites.js.
// ============================================================
{
const W = 160, HH = 144, TS = 16;
const $ = id => document.getElementById(id);
const cv = $('cv'), g = cv.getContext('2d');
const { R, T: txt } = PIX;
const DEF = Object.fromEntries(DEFUNTS.map(d => [d.id, d]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const mulberry = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---------------- sauvegarde ----------------
const KEY = 'defunts-save-1';
const neuf = (gen = 0) => ({ v: 1, gen, t: 0, intro: false, lvl: 1, xp: 0, pts: 2, stats: { force: 0, esprit: 0, vitesse: 0, lien: 0 },
  lueurs: 0, defunts: {}, equipe: [], objets: { baton: 0, pyjama: 0 }, arme: 'baton', armure: 'pyjama', victoires: 0, reves: 0, son: true });
const entier = (v, a, b, d) => Number.isFinite(+v) ? clamp(Math.floor(+v), a, b) : d;
const propre = o => { // relit une sauvegarde sans jamais faire confiance à son contenu
  const s = neuf(); if (!o || typeof o !== 'object') return s;
  s.gen = entier(o.gen, 0, 1e6, 0); s.t = entier(o.t, 0, 1e15, 0); s.intro = !!o.intro; s.son = o.son !== false;
  s.lvl = entier(o.lvl, 1, 99, 1); s.xp = entier(o.xp, 0, 1e7, 0); s.lueurs = entier(o.lueurs, 0, 1e7, 0);
  s.victoires = entier(o.victoires, 0, 1e6, 0); s.reves = entier(o.reves, 0, 1e6, 0);
  let used = 0; for (const k in STATS) { s.stats[k] = entier(o.stats?.[k], 0, 200, 0); used += s.stats[k]; }
  s.pts = Math.max(0, s.lvl * 2 - used);
  for (const d of DEFUNTS) { const q = o.defunts?.[d.id]; if (q) s.defunts[d.id] = { lvl: entier(q.lvl, 1, 99, 1), xp: entier(q.xp, 0, 1e7, 0), et: entier(q.et, 0, 5, 0), dbl: entier(q.dbl, 0, 99, 0) }; }
  s.equipe = [...new Set(Array.isArray(o.equipe) ? o.equipe : [])].filter(id => s.defunts[id]).slice(0, MAX_EQUIPE);
  for (const k in OBJETS) if (o.objets && k in o.objets) s.objets[k] = entier(o.objets[k], 0, 9, 0);
  if (OBJETS[o.arme]?.type === 'arme' && o.arme in s.objets) s.arme = o.arme;
  if (OBJETS[o.armure]?.type === 'armure' && o.armure in s.objets) s.armure = o.armure;
  return s;
};
// Deux appareils : on garde le meilleur des deux, rien ne se perd.
const fusion = (a, b) => {
  if (a.gen !== b.gen) return a.gen > b.gen ? a : b;
  const n = a.t >= b.t ? a : b, o = n === a ? b : a, s = propre(n);
  const h = o.lvl > n.lvl ? o : n; s.lvl = h.lvl; s.xp = h.xp; s.stats = { ...h.stats }; s.pts = h.pts;
  for (const k of ['lueurs', 'victoires', 'reves']) s[k] = Math.max(a[k], b[k]);
  for (const id in o.defunts) { const p = o.defunts[id], q = s.defunts[id]; if (!q || p.lvl > q.lvl) s.defunts[id] = { ...p, et: Math.max(p.et, q?.et || 0) }; else q.et = Math.max(p.et, q.et); }
  for (const k in o.objets) s.objets[k] = Math.max(o.objets[k], s.objets[k] || 0);
  s.intro = a.intro || b.intro; return s;
};
let save = neuf();
const lire = () => { try { return propre(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return neuf(); } };
let doc = null, ecrit = false, encore = false;
const enLigne = async () => { // une seule écriture à la fois
  if (!doc) return; if (ecrit) { encore = true; return; }
  ecrit = true; try { await doc.set(JSON.parse(JSON.stringify(save))); } catch (e) {}
  ecrit = false; if (encore) { encore = false; enLigne(); }
};
const sauver = () => { save.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} enLigne(); };
const connecter = async () => {
  try {
    if (!window.claude?.use) return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) return; const id = await user.id(); if (!id) return;
    const d = db.collection('data/users/' + id).doc('partie'); const s = await d.get();
    if (s.metadata?.fromCache && !s.exists) return;
    if (s.exists) { save = fusion(save, propre(s.data())); if (scene === 'village') peupler(); }
    doc = d; if (s.exists || save.intro) enLigne();
  } catch (e) {}
};

// ---------------- sons (petits bips) ----------------
let ac = null;
const bip = (f, d = .08, type = 'square', v = .035, to = 0) => {
  if (!save.son || !ac) return; const o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime;
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + d);
};
const SON = {
  coup: () => bip(300, .07, 'square', .03, 120), touche: () => bip(170, .08, 'sawtooth', .03, 70), aie: () => bip(120, .18, 'sawtooth', .05, 50),
  prend: () => bip(880, .06, 'square', .02, 1300), mot: () => bip(520, .04), esq: () => bip(500, .12, 'triangle', .06, 220),
  ame: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => bip(f, .14), i * 85)),
  reveil: () => { bip(200, .4, 'triangle', .09, 900); }, niveau: () => [440, 554, 659, 880].forEach((f, i) => setTimeout(() => bip(f, .12), i * 70)),
  fin: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => bip(f, .22), i * 130)),
};

// ---------------- commandes ----------------
const inp = { x: 0, y: 0, a: false, tap: false, b: false, c: false };
const keys = new Set();
const MAP = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', KeyW: 'u', KeyS: 'd', KeyA: 'l', KeyD: 'r', Space: 'a', Enter: 'a', KeyJ: 'a', ShiftLeft: 'b', ShiftRight: 'b', KeyK: 'b', KeyE: 'c', KeyL: 'c' };
const audio = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} };
addEventListener('keydown', e => {
  if (e.code === 'Escape') { if (panelOpen()) fermer(); else if (scene !== 'title') menuPause(); return; }
  const k = MAP[e.code]; if (!k || panelOpen() || scene === 'title') return; e.preventDefault(); audio();
  if (e.repeat) return; keys.add(k); if (k === 'a') presseA(); if (k === 'b') inp.b = true; if (k === 'c') inp.c = true;
});
addEventListener('keyup', e => { const k = MAP[e.code]; if (k) keys.delete(k); });
const lacher = () => { keys.clear(); inp.x = inp.y = 0; inp.a = false; $('knob').style.transform = ''; document.querySelectorAll('#btns .on').forEach(b => b.classList.remove('on')); };
addEventListener('blur', lacher); document.addEventListener('visibilitychange', () => { if (document.hidden) { lacher(); if (scene !== 'title') sauver(); } });
{
  const s = $('stick'); let pid = null, ox = 0, oy = 0;
  const mv = e => { if (e.pointerId !== pid) return; let x = e.clientX - ox, y = e.clientY - oy, l = Math.hypot(x, y), m = Math.min(l, 44); if (l) { x = x / l * m; y = y / l * m; }
    $('knob').style.transform = `translate(${x}px,${y}px)`; if (m < 9) inp.x = inp.y = 0; else { inp.x = x / m; inp.y = y / m; } };
  s.addEventListener('pointerdown', e => { if (pid !== null) return; audio(); pid = e.pointerId; try { s.setPointerCapture(pid); } catch (_) {} const r = s.getBoundingClientRect(); ox = r.left + r.width / 2; oy = r.top + r.height / 2; mv(e); });
  s.addEventListener('pointermove', mv);
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) s.addEventListener(n, e => { if (e.pointerId !== pid) return; pid = null; inp.x = inp.y = 0; $('knob').style.transform = ''; });
  const bt = (id, on, off) => { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); audio(); try { b.setPointerCapture(e.pointerId); } catch (_) {} b.classList.add('on'); on(); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => { b.classList.remove('on'); off && off(); }); };
  bt('bA', () => { inp.a = true; presseA(); }, () => { inp.a = false; }); bt('bB', () => { inp.b = true; }); bt('bC', () => { inp.c = true; });
  document.addEventListener('contextmenu', e => e.preventDefault());
}
const axe = () => { let x = inp.x, y = inp.y; if (keys.has('l')) x--; if (keys.has('r')) x++; if (keys.has('u')) y--; if (keys.has('d')) y++; const l = Math.hypot(x, y); return l > 1 ? [x / l, y / l] : [x, y]; };

// ---------------- messages ----------------
const toast = (t, c = '#fff', ms = 2600) => { const d = document.createElement('div'); d.textContent = t; d.style.setProperty('--c', c); const box = $('toasts'); box.append(d); while (box.children.length > 2) box.firstChild.remove(); setTimeout(() => d.remove(), ms); };
let talk = null;
const parler = (lignes, fin) => { talk = { l: lignes, i: 0, fin }; montre(); };
const montre = () => { const [w, s] = talk.l[talk.i]; $('talk').hidden = false; $('who').textContent = w; $('who').hidden = !w; $('say').textContent = s; SON.mot(); };
const suite = () => { if (!talk) return; if (++talk.i < talk.l.length) return montre(); const f = talk.fin; talk = null; $('talk').hidden = true; f && f(); };
$('talk').addEventListener('click', suite);

// ---------------- le héros et l'équipe ----------------
const xpHero = () => 24 + save.lvl * 24, xpDef = l => 14 + l * 10;
const calc = () => { const s = save.stats, a = OBJETS[save.arme], b = OBJETS[save.armure], na = save.objets[save.arme], nb = save.objets[save.armure];
  return { vie: 70 + save.lvl * 6 + s.force * 4 + b.vie + (b.vie ? nb * 6 : 0), deg: 8 + save.lvl + s.force * 2 + a.deg + na * 2, portee: 24 + (a.portee || 0),
    vit: 62 * (1 + s.vitesse * .025 + (b.vit || 0)), cad: .4 / (1 + s.vitesse * .05), regen: 4 + s.esprit * .5, reveil: 16 + s.esprit * 5 + (a.reveil || 0) }; };
const puissance = id => { const d = DEF[id], q = save.defunts[id]; return (1 + (q.lvl - 1) * .12) * (1 + q.et * .15) * (1 + save.stats[d.aff] * .06) * (1 + save.stats.lien * .04); };
const gagneXp = n => { save.xp += n; while (save.xp >= xpHero() && save.lvl < 99) { save.xp -= xpHero(); save.lvl++; save.pts += 2; const v = calc().vie; H.max = v; H.hp = Math.min(v, H.hp + v * .4); SON.niveau(); toast('Niveau ' + save.lvl + ' ! +2 points', '#ffd84a'); }
  for (const id of save.equipe) { const q = save.defunts[id]; q.xp += n * .7; while (q.xp >= xpDef(q.lvl) && q.lvl < 99) { q.xp -= xpDef(q.lvl); q.lvl++; const m = allies.find(z => z.id === id); if (m) { fxTexte(m.x, m.y - 20, 'NIV ' + q.lvl, '#ffd84a'); statsAllie(m); } } } };
const gagneDefunt = (id, x, y) => {
  const d = DEF[id], r = RARETES[d.rarete], q = save.defunts[id]; SON.ame(); if (run) run.ames.push(id);
  if (!q) { save.defunts[id] = { lvl: Math.max(1, Math.floor(save.lvl * .7)), xp: 0, et: 0, dbl: 0 }; toast(`${d.nom}, ${d.metier.toLowerCase()} (${r.nom.toLowerCase()}), rejoint l'aventure\u00a0!`, r.c, 4200);
    if (save.equipe.length < MAX_EQUIPE) { save.equipe.push(id); if (scene === 'donjon') allies.push(faitAllie(id, x, y)); } }
  else if (q.et >= 5) { save.lueurs += 30; toast(`${d.nom} est au maximum : +30 lueurs`, r.c); }
  else { q.dbl++; if (q.dbl > q.et) { q.dbl = 0; q.et++; toast(`Doublon ! ${d.nom} gagne une étoile (${q.et}/5)`, r.c, 3600); } else toast(`Doublon de ${d.nom} (${q.dbl}/${q.et + 1} pour l'étoile suivante)`, r.c, 3400);
    const m = allies.find(z => z.id === id); if (m) statsAllie(m); }
  sauver();
};
const tirage = (fort) => { const roll = () => { const l = DEFUNTS.filter(d => !fort || d.rarete === 'rare' || d.rarete === 'epique'); const par = {}; for (const d of l) (par[d.rarete] ||= []).push(d);
    let t = 0; for (const r in par) t += RARETES[r].poids; let k = Math.random() * t; for (const r in par) { k -= RARETES[r].poids; if (k <= 0) return pick(par[r]).id; } return l[0].id; };
  let id = roll(); if (save.defunts[id] && Math.random() < .5) id = roll(); return id; };

// ---------------- monde ----------------
let scene = 'title', map = null, mw = 0, mh = 0, layer = null, time = 0, run = null, fige = 0, secousse = 0;
const H = { x: 0, y: 0, hp: 100, max: 100, en: 50, dir: 'd', ax: 0, ay: 1, pas: 0, cd: 0, dash: 0, dcd: 0, inv: 0, swing: 0, hw: 4 };
let allies = [], foes = [], shots = [], items = [], fx = [], objs = [], habitants = [];
const cam = { x: 0, y: 0 };
const solideVillage = c => 'THLBMS~'.includes(c), solideInt = c => '#lbp'.includes(c);
const at = (tx, ty) => ty < 0 || tx < 0 || ty >= mh || tx >= mw ? null : map[ty][tx];
const solide = (tx, ty) => { const c = at(tx, ty); if (c === null) return true; if (scene === 'donjon') return c !== 1; return scene === 'maison' ? solideInt(c) : solideVillage(c); };
const libre = (x, y, hw) => { const h = Math.min(hw, 5); return !solide((x - hw) / TS | 0, (y - h) / TS | 0) && !solide((x + hw) / TS | 0, (y - h) / TS | 0) && !solide((x - hw) / TS | 0, (y + 2) / TS | 0) && !solide((x + hw) / TS | 0, (y + 2) / TS | 0); };
const bouge = (e, dx, dy) => { const hw = e.hw || 4, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 4) || 1; let ok = false;
  for (let i = 0; i < n; i++) { if (libre(e.x + dx / n, e.y, hw)) { e.x += dx / n; ok = true; } if (libre(e.x, e.y + dy / n, hw)) { e.y += dy / n; ok = true; } } return ok; };
const vue = (a, b) => { const n = Math.ceil(dist(a, b) / 6); for (let i = 1; i < n; i++) if (solide((a.x + (b.x - a.x) * i / n) / TS | 0, (a.y - 2 + (b.y - a.y) * i / n) / TS | 0)) return false; return true; };
const regarde = (e, x, y) => { if (Math.abs(x) > Math.abs(y) * .8) e.dir = x > 0 ? 'r' : 'l'; else if (y) e.dir = y > 0 ? 'd' : 'u'; };

// ---------------- village et maison ----------------
const couche = () => { layer = PIX.mk(mw * TS, mh * TS, c => {
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) { const n = (x * 7 + y * 13 + x * y) % 23, ch = map[y][x];
    if (scene === 'village') { PIX.grass(c, x * TS, y * TS, n); PIX.vtile[ch](c, x * TS, y * TS, n, x, y); if (ch === '~') { if (at(x, y - 1) !== '~') R(c, x * TS, y * TS, 16, 3, '#2f7f5a'); if (at(x - 1, y) !== '~') R(c, x * TS, y * TS, 2, 16, '#2f7f5a'); if (at(x + 1, y) !== '~') R(c, x * TS + 14, y * TS, 2, 16, '#2f7f5a'); } }
    else { (ch === '#' ? PIX.itile['#'] : PIX.itile['.'])(c, x * TS, y * TS, n, x, y); if (ch === 'D') { R(c, x * TS, y * TS + 6, 16, 10, '#17133a'); R(c, x * TS, y * TS + 6, 16, 2, '#ffd84a'); } } }
  if (scene === 'maison') PIX.drawInterior(c); }); };
const peupler = () => { const lieux = [[9, 7], [6, 9], [15, 9], [6, 12], [12, 13], [18, 9], [9, 15], [14, 6], [22, 8], [5, 14]];
  habitants = Object.keys(save.defunts).map((id, i) => { const [x, y] = lieux[i % lieux.length]; return { id, x: x * TS + 8, y: y * TS + 10, hx: x * TS + 8, hy: y * TS + 10, dir: 'd', t: rnd(0, 3), act: 'pause', vx: 0, vy: 0, pas: 0, hw: 4, n: 0 }; }); };
const vaVillage = (x, y) => { scene = 'village'; map = VILLAGE; mh = map.length; mw = map[0].length; couche(); H.x = x; H.y = y; allies = []; foes = []; shots = []; items = []; fx = []; objs = []; run = null; peupler(); camera(true); objectif(); $('aLab').textContent = 'Parler'; };
const vaMaison = (lit) => { scene = 'maison'; map = INTERIEUR; mh = map.length; mw = map[0].length; couche(); H.x = lit ? 58 : 80; H.y = lit ? 62 : 118; H.dir = lit ? 'd' : 'u'; H.max = calc().vie; H.hp = H.max; camera(true); objectif(); $('aLab').textContent = 'Agir'; };
const objectif = () => { let t = ''; const n = Object.keys(save.defunts).length;
  if (scene === 'village' && !n) t = 'Rentre chez toi : toit rouge'; if (scene === 'maison' && !n) t = 'Approche du lit et appuie sur A';
  if (scene === 'donjon' && !n) t = 'Approche de la stèle et appuie sur A';
  $('goal').textContent = t; $('goal').hidden = !t; };
const proche = () => { // ce avec quoi le héros peut interagir ici
  let best = null, bd = 24; const test = (x, y, f, r = 24) => { const d = Math.hypot(H.x - x, H.y - 4 - y); if (d < Math.min(bd, r)) { bd = d; best = { x, y, f }; } };
  if (scene === 'village') {
    for (const h of habitants) test(h.x, h.y - 6, () => { regarde(h, H.x - h.x, H.y - h.y); h.t = 3; h.act = 'pause'; h.vx = h.vy = 0; const d = DEF[h.id]; parler([[d.nom + ', ' + d.metier.toLowerCase(), d.dit[h.n++ % d.dit.length]]]); });
    for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) { const c = map[y][x];
      if (c === 'S') test(x * TS + 8, y * TS + 8, () => parler([['Arrêt de bus', 'Prochain départ pour la grande ville : dans 4 minutes.'], ['', 'Non merci.']]));
      if (c === 'M') test(x * TS + 8, y * TS + 8, () => parler([['Boîte aux lettres', '312 mails non lus. Heureusement, ici, on ne reçoit que des lettres.']]));
      if (c === 'B') test(x * TS + 8, y * TS + 10, () => parler([['', 'Un banc, un lac. Rien à cocher sur aucune liste.']]), 20); }
  }
  if (scene === 'maison') { test(48, 56, lit, 34); test(120, 62, () => parler([['Ordinateur', 'Éteint. Il est très bien comme ça.']]), 24); }
  if (scene === 'donjon') for (const o of objs) if (!o.fait) test(o.x, o.y - 6, () => ouvre(o));
  return best; };
const presseA = () => { inp.tap = true; };

// ---------------- donjon aléatoire ----------------
const CW = 13, CH = 12, GX = 4, GY = 3;
const genere = seed => { const r = mulberry(seed), ri = (a, b) => a + Math.floor(r() * (b - a + 1)); const w = GX * CW, h = GY * CH; const m = Array.from({ length: h }, () => new Array(w).fill(0));
  const cells = [{ gx: ri(0, GX - 1), gy: ri(0, GY - 1), d: 0, p: null }], has = (x, y) => cells.find(q => q.gx === x && q.gy === y);
  while (cells.length < 9) { const b = r() < .55 ? cells[cells.length - 1] : cells[ri(0, cells.length - 1)], [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][ri(0, 3)], x = b.gx + dx, y = b.gy + dy; if (x < 0 || y < 0 || x >= GX || y >= GY || has(x, y)) continue; cells.push({ gx: x, gy: y, d: b.d + 1, p: b }); }
  const boss = cells.reduce((a, q) => q.d > a.d ? q : a); // la plus loin = toujours une impasse
  for (const q of cells) { q.w = q === boss ? 11 : ri(7, 10); q.h = q === boss ? 9 : ri(6, 8); q.x = q.gx * CW + 1 + ri(0, CW - 2 - q.w); q.y = q.gy * CH + 2 + ri(0, CH - 3 - q.h); q.cx = q.x + (q.w >> 1); q.cy = q.y + (q.h >> 1); q.t = q === boss ? 'boss' : q.d ? 'salle' : 'depart';
    for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) m[y][x] = 1; }
  const creuse = (a, b) => { let x = a.cx, y = a.cy; const pose = () => { for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (y + j < h - 1 && x + i < w - 1) m[y + j][x + i] = 1; }; pose();
    const hor = a.gy === b.gy; const pasX = () => { while (x !== b.cx) { x += Math.sign(b.cx - x); pose(); } }, pasY = () => { while (y !== b.cy) { y += Math.sign(b.cy - y); pose(); } };
    if (hor) { const mx = (a.gx < b.gx ? b.gx : a.gx) * CW; while (x !== mx) { x += Math.sign(mx - x); pose(); } pasY(); pasX(); } else { const my = (a.gy < b.gy ? b.gy : a.gy) * CH; while (y !== my) { y += Math.sign(my - y); pose(); } pasX(); pasY(); } };
  for (const q of cells) if (q.p) creuse(q.p, q);
  for (const a of cells) for (const b of cells) if (a !== b && a !== boss && b !== boss && a.p !== b && b.p !== a && Math.abs(a.gx - b.gx) + Math.abs(a.gy - b.gy) === 1 && a.gx + a.gy < b.gx + b.gy && r() < .3) creuse(a, b);
  // colonnes isolées : jamais collées à un mur ni entre elles, donc aucun passage bouché
  for (const q of cells) { if (q === boss) { for (const [a, b] of [[2, 2], [8, 2], [2, 6], [8, 6]]) m[q.y + b][q.x + a] = 2; continue; }
    for (let i = ri(0, 3); i > 0; i--) { const x = ri(q.x + 1, q.x + q.w - 2), y = ri(q.y + 1, q.y + q.h - 2); let ok = Math.abs(x - q.cx) > 1 || Math.abs(y - q.cy) > 1; for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) if (m[y + j][x + k] !== 1) ok = false; if (ok) m[y][x] = 2; } }
  return { m, w, h, cells, boss, r, ri }; };
const place = (q, e) => { for (let i = 0; i < 60; i++) { const x = (q.x + 1 + Math.random() * (q.w - 2)) * TS, y = (q.y + 1 + Math.random() * (q.h - 2)) * TS; if (libre(x, y, e.hw || 5) && !objs.some(o => Math.hypot(o.x - x, o.y - y) < 18)) { e.x = x; e.y = y; return e; } } e.x = q.cx * TS + 8; e.y = q.cy * TS + 8; return e; };
const statsAllie = a => { const d = DEF[a.id], p = puissance(a.id), m = d.vie * (.6 + p * .4) * (1 + save.lvl * .03); a.hp = a.max ? a.hp / a.max * m : m; a.max = m; a.deg = d.deg * p; };
const faitAllie = (id, x, y) => { const a = { id, x, y, dir: 'd', pas: 0, cd: rnd(0, 1), hw: 4, ko: 0, inv: 0 }; statsAllie(a); if (!libre(x, y, 4)) { a.x = H.x; a.y = H.y; } return a; };
const faitEnnemi = (type, niv, extra = {}) => { const e = ENNEMIS[type], k = 1 + (niv - 1) * .32; return { type, niv, hp: e.vie * k, max: e.vie * k, deg: e.deg * (1 + (niv - 1) * .17), vit: e.vit * rnd(.9, 1.1), hw: 5, cd: rnd(.2, 1), wind: 0, dort: true, lent: 0, kx: 0, ky: 0, flash: 0, pas: rnd(0, 6), ...extra }; };
const vaDonjon = seed => {
  scene = 'donjon'; const G = genere(seed ?? (Math.random() * 2 ** 31 | 0)); map = G.m; mw = G.w; mh = G.h; save.reves++;
  allies = []; foes = []; shots = []; items = []; fx = []; objs = []; const c = calc();
  Object.assign(H, { x: G.cells[0].cx * TS + 8, y: G.cells[0].cy * TS + 8, max: c.vie, hp: c.vie, en: 60, cd: 0, dash: 0, dcd: 0, inv: 1, dir: 'd' });
  run = { G, ames: [], lueurs: 0, tues: 0, t0: time, vu: new Uint8Array(mw * mh), boss: null, fini: false };
  const base = 1 + save.victoires * 3; const autres = G.cells.filter(q => q.t === 'salle');
  const melange = autres.map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
  if (!Object.keys(save.defunts).length) objs.push({ k: 'stele', x: H.x + 28, y: H.y, id: 'lysandre', q: G.cells[0] });
  melange.slice(0, 3).forEach(q => objs.push(place(q, { k: 'stele', q, hw: 7 }))); melange.slice(3, 5).forEach(q => objs.push(place(q, { k: 'coffre', q, hw: 7 })));
  for (const q of autres) { const n = Math.min(7, 3 + (q.d > 1) + (Math.random() * 2 | 0) + Math.min(2, save.victoires)); for (let i = 0; i < n; i++) { const k = Math.random(); foes.push(place(q, faitEnnemi(q.d < 2 || k < .5 ? 'ombre' : k < .75 ? 'amphore' : 'gorgone', base + (q.d >> 1), { q }))); } }
  const bk = 1 + save.victoires * 1.1; const b = { type: 'boss', boss: true, niv: base + 2, hp: BOSS.vie * bk, max: BOSS.vie * bk, deg: BOSS.deg * (1 + save.victoires * .4), vit: BOSS.vit, hw: 10, cd: 1.6, wind: 0, dort: true, lent: 0, kx: 0, ky: 0, flash: 0, pas: 0, q: G.boss, x: G.boss.cx * TS + 8, y: G.boss.cy * TS, etat: 'marche' };
  foes.push(b); run.boss = b;
  save.equipe.forEach((id, i) => { const a = i / save.equipe.length * 6.28; allies.push(faitAllie(id, H.x + Math.cos(a) * 18, H.y + Math.sin(a) * 14)); });
  dessineDonjon(); flot(); camera(true); objectif(); $('aLab').textContent = 'Frapper'; lacher(); sauver();
  toast('Grèce antique', '#ffd84a'); if (Object.keys(save.defunts).length) toast('Trouve le Minotaure', '#fff'); };
const dessineDonjon = () => { const B = run.G.boss; layer = PIX.mk(mw * TS, mh * TS, c => { for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) { const v = map[y][x], X = x * TS, Y = y * TS, n = (x * 7 + y * 13 + x * y) % 23;
  if (v === 0) PIX.dtile[at(x, y + 1) ? 'face' : 'top'](c, X, Y); else if (v === 3) PIX.dtile.gate(c, X, Y); else PIX.dtile[x >= B.x && x < B.x + B.w && y >= B.y && y < B.y + B.h ? 'arena' : 'floor'](c, X, Y, n, x, y); } }); };
const ouvre = o => { if (foes.some(f => f.q === o.q && !f.mort)) { toast('Les ombres la gardent encore'); return; } o.fait = true;
  if (o.k === 'stele') { const id = o.id || tirage(); for (let i = 0; i < 14; i++) fx.push({ k: 'p', x: o.x, y: o.y - 8, vx: rnd(-40, 40), vy: rnd(-60, 0), t: .7, c: '#8ff3ee' }); gagneDefunt(id, o.x, o.y + 12); objectif(); if (o.id) toast('Il se bat à tes côtés. À toi de frapper avec A', '#fff', 4500); }
  else { SON.prend(); const l = 12 + (Math.random() * 10 | 0); lueurs(l); if (Math.random() < .75) gagneObjet(); else gagneDefunt(tirage(), o.x, o.y + 12); } };
const lueurs = n => { save.lueurs += n; if (run) run.lueurs += n; };
const gagneObjet = () => { const l = Object.keys(OBJETS).filter(k => !(k in save.objets)); if (!l.length) { lueurs(25); toast('+25 lueurs', '#ffd84a'); return; } const k = pick(l), o = OBJETS[k]; save.objets[k] = 0; const cur = save[o.type]; if (cur === 'baton' || cur === 'pyjama') { save[o.type] = k; const v = calc().vie; H.hp += Math.max(0, v - H.max); H.max = v; toast(`${o.nom} équipé : ${o.desc}`, '#ffd84a', 3800); } else toast(`${o.nom} trouvé, à équiper au garage`, '#ffd84a', 3800); sauver(); };

// champ de distance vers le héros : les ennemis et l'équipe contournent les murs
let field = null, fT = 0;
const flot = () => { field = new Int16Array(mw * mh).fill(-1); const sx = H.x / TS | 0, sy = H.y / TS | 0, q = [sx + sy * mw]; field[q[0]] = 0; for (let i = 0; i < q.length; i++) { const p = q[i], x = p % mw, y = p / mw | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (!solide(a, b) && field[a + b * mw] < 0) { field[a + b * mw] = field[p] + 1; q.push(a + b * mw); } } } };
const versHeros = e => { const x = e.x / TS | 0, y = e.y / TS | 0, f = (a, b) => a < 0 || b < 0 || a >= mw || b >= mh ? -1 : field[a + b * mw]; let bd = f(x, y), bx = H.x, by = H.y; if (bd < 0) bd = 999; if (bd > 1) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = f(x + dx, y + dy); if (v >= 0 && v < bd) { bd = v; bx = (x + dx) * TS + 8; by = (y + dy) * TS + 9; } } const l = Math.hypot(bx - e.x, by - e.y) || 1; return [(bx - e.x) / l, (by - e.y) / l]; };
const pasDe = e => { const v = field[(e.x / TS | 0) + (e.y / TS | 0) * mw]; return v < 0 ? 999 : v; };

// ---------------- combat ----------------
const fxTexte = (x, y, s, c) => fx.push({ k: 't', x: x - s.length * 2, y, vy: -16, t: .8, s: String(s), c });
const blesse = (f, n, src, crit) => { if (f.mort || f.hp <= 0) return; if (f.boss && f.dort) return; const chant = allies.some(a => a.id === 'melitta' && !a.ko) && src !== H ? 1.2 : 1; n = n * chant * rnd(.88, 1.12); f.hp -= n; if (f.flash < -.22) f.flash = .07; f.dort = false; fxTexte(f.x + rnd(-4, 4), f.y - (f.boss ? 34 : 18), Math.max(1, Math.round(n)), src === H ? '#fff' : '#8ff3ee');
  if (!f.boss) { const l = dist(f, src) || 1, k = src === H ? 90 : 35; f.kx = (f.x - src.x) / l * k; f.ky = (f.y - src.y) / l * k; } if (src === H) { SON.touche(); H.en = Math.min(100, H.en + 2); } if (f.hp <= 0) meurt(f); };
const meurt = f => { f.mort = true; run.tues++; H.en = Math.min(100, H.en + 5); for (let i = 0; i < (f.boss ? 50 : 9); i++) fx.push({ k: 'p', x: f.x, y: f.y - 8, vx: rnd(-60, 60), vy: rnd(-80, 10), t: rnd(.4, f.boss ? 1.4 : .7), c: pick(f.type === 'amphore' ? ['#d9702e', '#2b1408'] : ['#7b2d8e', '#17133a', '#fff']) });
  gagneXp((f.boss ? BOSS.xp : ENNEMIS[f.type].xp) * (1 + (f.niv - 1) * .15));
  if (f.boss) return victoire(f);
  const k = Math.random(); if (k < .5) items.push({ k: 'lueur', x: f.x, y: f.y, n: 2 + f.niv }); else if (k < .66) items.push({ k: 'coeur', x: f.x, y: f.y }); if (Math.random() < .07) items.push({ k: 'ame', x: f.x + 6, y: f.y, id: tirage() }); };
const frappeCible = (c, n) => { if (c === H) { if (H.inv > 0 || H.dash > 0) return; H.hp -= n; H.inv = .55; secousse = .15; SON.aie(); fxTexte(H.x, H.y - 20, Math.round(n), '#ff9db8'); if (H.hp <= 0) tombe(); } else { if (c.ko || c.inv > 0) return; c.hp -= n; c.inv = .3; if (c.hp <= 0) { c.hp = 0; c.ko = 18; fx.push({ k: 'o', x: c.x, y: c.y - 6, r: 14, t: .3, c: '#8ff3ee' }); } } };
const tombe = () => { if (run.fini) return; run.fini = true; H.hp = 0; fige = 1.1; setTimeout(() => bilan(false), 1000); };
const victoire = b => { run.fini = true; run.gagne = true; for (const f of foes) if (!f.mort) { f.mort = true; } shots = []; for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) if (map[y][x] === 3) map[y][x] = 1; dessineDonjon(); secousse = .6; SON.fin(); save.victoires++; lueurs(60); gagneDefunt(tirage(true), b.x, b.y); if (Math.random() < .6) gagneObjet(); sauver(); setTimeout(() => bilan(true), 3600); };
const allieKo = () => allies.filter(a => a.ko);
const majHeros = (dt, C) => { let [x, y] = axe(); const v = Math.hypot(x, y); H.cd -= dt; H.dcd -= dt; H.inv -= dt; H.swing -= dt; H.en = Math.min(100, H.en + C.regen * dt);
  if (v > .1 && H.dash <= 0) { H.ax = x / v; H.ay = y / v; if (H.swing <= 0) regarde(H, x, y); H.pas += dt * 8; } else if (H.dash <= 0) H.pas = 0;
  if (scene === 'donjon') { if (inp.b && H.dcd <= 0) { H.dash = .2; H.dcd = .8; SON.esq(); }
    if (inp.c) { if (H.en >= 40) reveil(C); else toast('Pas assez d\'énergie', '#8ff3ee', 1200); } }
  inp.b = inp.c = false;
  if (H.dash > 0) { H.dash -= dt; bouge(H, H.ax * 210 * dt, H.ay * 210 * dt); if (Math.random() < .6) fx.push({ k: 'p', x: H.x, y: H.y - 4, vx: 0, vy: -6, t: .3, c: '#b9a7ff' }); } else { const s = C.vit * (H.swing > 0 ? .55 : 1) * dt; bouge(H, x * s, y * s); }
  if (scene === 'donjon' && (inp.a || keys.has('a') || inp.tap) && H.cd <= 0 && H.dash <= 0 && !cibleA) { H.cd = C.cad; H.swing = .18; SON.coup(); let t = null, bd = C.portee + 14; for (const f of foes) if (!f.mort) { const d = dist(f, H) - (f.boss ? 8 : 0); if (d < bd) { bd = d; t = f; } }
    if (t) { const l = dist(t, H) || 1; H.ax = (t.x - H.x) / l; H.ay = (t.y - H.y) / l; } regarde(H, H.ax, H.ay); for (const f of foes) if (!f.mort) { const dx = f.x - H.x, dy = f.y - H.y, l = Math.hypot(dx, dy) || 1; if (l - (f.boss ? 10 : 0) < C.portee && (l < 10 || (dx * H.ax + dy * H.ay) / l > .25)) blesse(f, C.deg, H); } } };
const reveil = C => { H.en -= 40; SON.reveil(); fx.push({ k: 'o', x: H.x, y: H.y - 4, r: 52, t: .45, c: '#8ff3ee' }); H.hp = Math.min(H.max, H.hp + H.max * .1); for (const a of allies) { if (a.ko) { a.ko = 0; a.hp = a.max * .6; a.x = H.x + rnd(-14, 14); a.y = H.y + rnd(-10, 10); if (!libre(a.x, a.y, 4)) { a.x = H.x; a.y = H.y; } a.inv = 1; } else a.hp = Math.min(a.max, a.hp + a.max * .3); } for (const f of foes) if (!f.mort && dist(f, H) < 56) blesse(f, C.reveil, H); };
const majAllies = (dt) => { allies.forEach((a, i) => { a.inv -= dt; a.anim = (a.anim || 0) - dt; if (a.ko) { a.ko -= dt; if (a.ko <= 0) { a.ko = 0; a.hp = a.max * .5; a.x = H.x; a.y = H.y; } return; }
  const d = DEF[a.id], role = d.role; a.cd -= dt; const hd = dist(a, H); if (hd > 130) { a.x = H.x; a.y = H.y; return; }
  if (role === 'soin' && a.cd <= 0) { let t = null, m = .85; for (const c of [H, ...allies]) if (!c.ko && c.hp / c.max < m && dist(a, c) < 100) { m = c.hp / c.max; t = c; } if (t) { t.hp = Math.min(t.max, t.hp + a.deg * 1.4); a.cd = d.cad; fxTexte(t.x, t.y - 22, '+' + Math.round(a.deg * 1.4), '#7dffa0'); fx.push({ k: 'l', x: a.x, y: a.y - 10, x2: t.x, y2: t.y - 8, t: .2, c: '#7dffa0' }); } }
  const loin = ['fleche', 'fronde', 'chant', 'eclair'].includes(role), por = loin ? 78 : role === 'marteau' ? 19 : 15; let t = null, bd = 1e9;
  if (role !== 'soin') for (const f of foes) if (!f.mort && !(f.boss && f.dort) && dist(f, H) < 95) { const q = dist(f, a); if (q < bd && q < 110 && vue(a, f)) { bd = q; t = f; } }
  let mx = 0, my = 0; const v = role === 'course' ? 86 : 66;
  if (t) { const r = bd - (t.boss ? 9 : 0); if (r > por * (loin ? .85 : .8)) { mx = (t.x - a.x) / bd; my = (t.y - a.y) / bd; } else if (loin && r < 30) { mx = -(t.x - a.x) / bd * .6; my = -(t.y - a.y) / bd * .6; } regarde(a, t.x - a.x, t.y - a.y);
    if (r <= por && a.cd <= 0) { a.cd = d.cad; a.anim = .15; if (role === 'tank' || role === 'course') blesse(t, a.deg, a); if (role === 'marteau') { fx.push({ k: 'o', x: a.x, y: a.y, r: 26, t: .25, c: '#ffd84a' }); for (const f of foes) if (!f.mort && dist(f, a) < 28 + (f.boss ? 9 : 0)) blesse(f, a.deg, a); }
      if (role === 'fleche' || role === 'fronde' || role === 'chant') tir(a, t, 150, a.deg, { fleche: '#fff', fronde: '#8a5a3c', chant: '#ff9dbd' }[role], false, role === 'fronde');
      if (role === 'eclair') { let from = a, c = t; const vus = new Set(); for (let n = 0; n < 3 && c; n++) { vus.add(c); fx.push({ k: 'l', x: from.x, y: from.y - 10, x2: c.x, y2: c.y - 8, t: .16, c: '#ffe88a' }); blesse(c, a.deg * (1 - n * .25), a); from = c; c = null; let b2 = 50; for (const f of foes) if (!f.mort && !vus.has(f) && !(f.boss && f.dort) && dist(f, from) < b2) { b2 = dist(f, from); c = f; } } } } }
  else { const ang = i / Math.max(1, allies.length) * 6.28 + .5, gx = H.x + Math.cos(ang) * 21, gy = H.y + Math.sin(ang) * 17, l = Math.hypot(gx - a.x, gy - a.y); if (hd > 44) [mx, my] = vue(a, H) ? [(H.x - a.x) / hd, (H.y - a.y) / hd] : versHeros(a); else if (l > 5) { mx = (gx - a.x) / l * .8; my = (gy - a.y) / l * .8; } if (mx || my) regarde(a, mx, my); }
  if (mx || my) { a.pas += dt * 8; const k = hd > 60 ? 1.35 : 1; bouge(a, mx * v * k * dt, my * v * k * dt); } else a.pas = 0; });
  for (let i = 0; i < allies.length; i++) for (let j = i + 1; j < allies.length; j++) { const a = allies[i], b = allies[j]; if (!a.ko && !b.ko) ecarte(a, b, 10); } };
const ecarte = (a, b, r) => { const d = dist(a, b); if (d < r) { const x = d ? (a.x - b.x) / d : rnd(-1, 1), y = d ? (a.y - b.y) / d : rnd(-1, 1), k = (r - d) * .25; bouge(a, x * k, y * k); bouge(b, -x * k, -y * k); } };
const tir = (a, t, v, deg, c, mal, lent) => { const l = dist(a, t) || 1; shots.push({ x: a.x, y: a.y - 6, vx: (t.x - a.x) / l * v, vy: (t.y - a.y) / l * v, deg, c, mal, lent, t: 1.6, src: a }); };
const cibleDe = f => { let t = H, m = dist(f, H) * (H.hp > 0 ? 1 : 9); for (const a of allies) if (!a.ko) { const d = dist(f, a) * (DEF[a.id].role === 'tank' ? .45 : 1); if (d < m && dist(f, a) < 100 && vue(f, a)) { m = d; t = a; } } return t; };
const majEnnemis = dt => { for (const f of foes) { if (f.mort) continue; f.flash -= dt; f.cd -= dt; f.lent -= dt; if (f.boss) { majBoss(f, dt); continue; } const E = ENNEMIS[f.type];
  if (f.dort) { if (dist(f, H) < 84 && pasDe(f) < 8) { f.dort = false; for (const o of foes) if (o.q === f.q && !o.boss) o.dort = false; } continue; }
  if (Math.abs(f.kx) + Math.abs(f.ky) > 3) { bouge(f, f.kx * dt, f.ky * dt); f.kx *= 1 - 7 * dt; f.ky *= 1 - 7 * dt; }
  const t = cibleDe(f), d = dist(f, t), v = f.vit * (f.lent > 0 ? .45 : 1);
  if (f.wind > 0) { f.wind -= dt; if (f.wind <= 0) { f.cd = E.cad; if (E.tir) tir(f, f.cible, 80, f.deg, '#c6ff6b', true); else if (dist(f, f.cible) < E.portee + 6) frappeCible(f.cible, f.deg); } continue; }
  const vis = vue(f, t); if (d < E.portee && vis) { if (f.cd <= 0) { f.wind = E.tir ? .5 : .32; f.cible = t; } } else { const [x, y] = vis ? [(t.x - f.x) / d, (t.y - f.y) / d] : versHeros(f); f.pas += dt * 6; bouge(f, x * v * dt, y * v * dt); } }
  const v = foes.filter(f => !f.mort && !f.dort && !f.boss); for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) ecarte(v[i], v[j], 12); };
const dansArene = (e, m = 0) => { const q = run.G.boss, x = e.x / TS, y = e.y / TS; return x > q.x + m && x < q.x + q.w - m && y > q.y + m && y < q.y + q.h - m; };
const majBoss = (f, dt) => { const q = run.G.boss;
  if (f.dort) { if (dansArene(H, .7)) { f.dort = false; for (let y = q.y - 1; y <= q.y + q.h; y++) for (let x = q.x - 1; x <= q.x + q.w; x++) if ((x < q.x || y < q.y || x === q.x + q.w || y === q.y + q.h) && at(x, y) === 1) map[y][x] = 3; dessineDonjon(); flot(); for (const a of allies) if (!dansArene(a)) { a.x = H.x; a.y = H.y; } for (const o of foes) if (!o.boss && dansArene(o)) o.mort = true; secousse = .4; SON.aie(); toast('Le Minotaure', '#e5484d'); } return; }
  const rage = f.hp < f.max * .5; if (rage && !f.rage) { f.rage = true; toast('Il s\'énerve !', '#e5484d'); secousse = .3; for (let i = 0; i < 3; i++) { const o = faitEnnemi('ombre', f.niv, { q, dort: false }); place(q, o); foes.push(o); fx.push({ k: 'o', x: o.x, y: o.y, r: 14, t: .3, c: '#7b2d8e' }); } }
  const t = cibleDe(f), d = dist(f, t) || 1, v = f.vit * (rage ? 1.3 : 1) * (f.lent > 0 ? .75 : 1);
  if (f.etat === 'marche') { f.pas += dt * 5; if (d > 20) bouge(f, (t.x - f.x) / d * v * dt, (t.y - f.y) / d * v * dt); if (f.cd <= 0) { if (d > 42 || Math.random() < .35) { f.etat = 'vise'; f.wind = rage ? .55 : .75; const u = Math.random() < .5 ? H : t, l = dist(f, u) || 1; f.vx = (u.x - f.x) / l; f.vy = (u.y - f.y) / l; } else { f.etat = 'leve'; f.wind = rage ? .6 : .8; } } }
  else if (f.etat === 'vise') { f.wind -= dt; if (f.wind <= 0) { f.etat = 'charge'; f.wind = .75; f.touche = new Set(); } }
  else if (f.etat === 'charge') { f.wind -= dt; f.pas += dt * 14; const ox = f.x, oy = f.y; bouge(f, f.vx * 165 * dt, f.vy * 165 * dt); for (const c of [H, ...allies]) if (!f.touche.has(c) && dist(c, f) < 18) { f.touche.add(c); frappeCible(c, f.deg); } if (f.wind <= 0 || Math.hypot(f.x - ox, f.y - oy) < 165 * dt * .3) { f.etat = 'souffle'; f.wind = 1; secousse = .2; } }
  else if (f.etat === 'leve') { f.wind -= dt; if (f.wind <= 0) { secousse = .25; SON.aie(); fx.push({ k: 'o', x: f.x, y: f.y, r: 40, t: .3, c: '#e5484d' }); for (const c of [H, ...allies]) if (dist(c, f) < 40) frappeCible(c, f.deg * 1.2); f.etat = 'souffle'; f.wind = .8; } }
  else { f.wind -= dt; if (f.wind <= 0) { f.etat = 'marche'; f.cd = rage ? .9 : 1.5; } } };
const majReste = dt => { for (const s of shots) { s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; if (solide(s.x / TS | 0, (s.y + 4) / TS | 0)) s.t = 0; if (s.t <= 0) continue; if (s.mal) { for (const c of [H, ...allies]) if (!c.ko && Math.hypot(c.x - s.x, c.y - 6 - s.y) < 8) { if (c === H && H.dash > 0) continue; frappeCible(c, s.deg); s.t = 0; break; } } else for (const f of foes) if (!f.mort && !(f.boss && f.dort) && Math.hypot(f.x - s.x, f.y - (f.boss ? 14 : 7) - s.y) < (f.boss ? 17 : 9)) { if (s.lent) f.lent = 1.6; blesse(f, s.deg, s.src); s.t = 0; break; } }
  shots = shots.filter(s => s.t > 0);
  for (const i of items) { const d = dist(i, H); if (d < 34) { i.x += (H.x - i.x) * 6 * dt; i.y += (H.y - i.y) * 6 * dt; } if (d < 11) { i.pris = true; if (i.k === 'lueur') { lueurs(i.n); SON.prend(); fxTexte(H.x, H.y - 22, '+' + i.n, '#ffd84a'); } if (i.k === 'coeur') { const n = H.max * .15; H.hp = Math.min(H.max, H.hp + n); SON.prend(); fxTexte(H.x, H.y - 22, '+' + Math.round(n), '#7dffa0'); } if (i.k === 'ame') gagneDefunt(i.id, i.x, i.y); } }
  items = items.filter(i => !i.pris); foes = foes.filter(f => !f.mort); };
const majFx = dt => { for (const f of fx) { f.t -= dt; if (f.k === 'p') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 120 * dt; } if (f.k === 't') f.y += f.vy * dt; } fx = fx.filter(f => f.t > 0); };
const majHabitants = dt => { for (const h of habitants) { h.t -= dt; if (h.t <= 0) { if (h.act === 'pause' || Math.random() < .3) { h.act = 'marche'; const l = Math.hypot(h.hx - h.x, h.hy - h.y), a = l > 40 ? Math.atan2(h.hy - h.y, h.hx - h.x) : Math.random() * 6.28; h.vx = Math.cos(a) * 18; h.vy = Math.sin(a) * 18; h.t = rnd(.8, 2); } else { h.act = Math.random() < .3 ? 'dodo' : 'pause'; h.vx = h.vy = 0; h.t = rnd(2, 6); h.pas = 0; } }
  if (h.act === 'marche') { regarde(h, h.vx, h.vy); h.pas += dt * 5; const nx = h.x + h.vx * dt * 6, ny = h.y + h.vy * dt * 6; if (at(nx / TS | 0, ny / TS | 0) === 'D' || Math.hypot(H.x - nx, H.y - ny) < 12 || !bouge(h, h.vx * dt, h.vy * dt)) { h.t = 0; h.act = 'x'; } } } };

// ---------------- boucle ----------------
let cibleA = null, sortie = 0;
const camera = (net) => { const x = clamp(H.x - W / 2, 0, Math.max(0, mw * TS - W)), y = clamp(H.y - HH / 2 - 4, 0, Math.max(0, mh * TS - HH)); cam.x = net ? x : cam.x + (x - cam.x) * .2; cam.y = net ? y : cam.y + (y - cam.y) * .2; };
const porte = () => { const c = at(H.x / TS | 0, (H.y - 3) / TS | 0); if (c !== 'D') { sortie = 0; return; } if (sortie) return; sortie = 1;
  if (scene === 'maison') { const m = MAISONS[0]; vaVillage(m.x * TS + 24, (m.y + 3) * TS + 8); H.dir = 'd'; sauver(); return; }
  const m = MAISONS.find(q => q.x === (H.x / TS | 0) - 1); if (!m) return; H.y = (m.y + 3) * TS + 8; H.dir = 'd'; lacher(); if (m.id === 'chezmoi') vaMaison(); else ({ defunts: pDefunts, salle: pSalle, garage: pGarage })[m.id](); };
const maj = dt => { time += dt; secousse -= dt; if (scene === 'title') { cam.x = (Math.sin(time * .12) * .5 + .5) * (mw * TS - W); cam.y = 24; majHabitants(dt); return; }
  if (fige > 0) { fige -= dt; majFx(dt); return; }
  cibleA = proche(); if (talk) { if (inp.tap) suite(); inp.tap = inp.b = inp.c = false; majHabitants(dt); return; }
  const C = calc(); if (inp.tap && cibleA) { inp.tap = false; cibleA.f(); if (panelOpen() || talk) return; cibleA = null; H.cd = .3; }
  majHeros(dt, C); inp.tap = false;
  if (scene === 'donjon') { if ((fT -= dt) < 0) { fT = .2; flot(); const x = H.x / TS | 0, y = H.y / TS | 0; for (let j = -5; j < 6; j++) for (let i = -5; i < 6; i++) if (at(x + i, y + j) !== null) run.vu[x + i + (y + j) * mw] = 1; }
    if (!run.fini || run.gagne) { majAllies(dt); majEnnemis(dt); majReste(dt); } $('bC').classList.toggle('low', H.en < 40); }
  else { porte(); if (scene === 'village') majHabitants(dt); }
  majFx(dt); camera(); };

const ombre = (x, y, w = 10) => { R(g, x - w / 2, y - 1, w, 3, '#17133a44'); };
const perso = (d, e, dir, aura) => { const fr = e.pas ? (Math.floor(e.pas) % 2) + 1 : 0; const im = PIX.person(d, d === PIX.HERO ? 'hero' : d.id, dir, fr, aura); ombre(e.x, e.y); let ox = 0, oy = 0; if (e.anim > 0) { ox = dir === 'r' ? 2 : dir === 'l' ? -2 : 0; oy = dir === 'd' ? 2 : dir === 'u' ? -2 : 0; } g.drawImage(im, Math.round(e.x) - 10 + ox, Math.round(e.y) - 19 + oy); return im; };
const dessine = () => { let cx = Math.round(cam.x), cy = Math.round(cam.y); if (secousse > 0) { cx += rnd(-2, 2) | 0; cy += rnd(-2, 2) | 0; }
  g.setTransform(1, 0, 0, 1, 0, 0); R(g, 0, 0, W, HH, scene === 'donjon' ? '#2b2350' : '#17133a'); g.translate(-cx, -cy); g.drawImage(layer, 0, 0);
  const L = []; const add = (y, f) => L.push([y, f]), visible = (x, y, m = 40) => x > cx - m && x < cx + W + m && y > cy - m && y < cy + HH + m + 20;
  if (scene === 'village' || scene === 'title') { for (let y = cy / TS - 1 | 0; y < (cy + HH) / TS + 2; y++) for (let x = cx / TS - 1 | 0; x < (cx + W) / TS + 1; x++) { const c = at(x, y); if (PIX.prop[c]) add(y * TS + 14, () => PIX.prop[c](g, x * TS, y * TS)); if (c === '~' && (x * 5 + y * 3 + (time * 1.5 | 0)) % 9 === 0) R(g, x * TS + 5, y * TS + 8, 4, 1, '#fff'); }
    for (const m of MAISONS) add((m.y + 3) * TS - 2, () => { g.drawImage(PIX.house(m), m.x * TS - 6, m.y * TS - 17); });
    for (const h of habitants) add(h.y, () => { perso(DEF[h.id], h, h.dir); if (h.act === 'dodo') txt(g, 'Z', h.x + 7 + (time * 2 | 0) % 2, h.y - 24 - (time * 3 | 0) % 3, '#fff'); }); }
  for (const o of objs) add(o.y, () => { o.k === 'stele' ? PIX.grave(g, o.x - 8, o.y - 13, o.fait) : PIX.chest(g, o.x - 8, o.y - 13, o.fait); if (o.k === 'stele' && !o.fait) PIX.soul(g, o.x - 4, o.y - 27 + Math.sin(time * 3) * 2); });
  if (scene === 'donjon') { for (let y = cy / TS | 0; y < (cy + HH) / TS + 1; y++) for (let x = cx / TS | 0; x < (cx + W) / TS; x++) if (at(x, y) === 2) add(y * TS + 13, () => PIX.pillar(g, x * TS, y * TS));
    for (const i of items) add(i.y, () => { const b = Math.sin(time * 5 + i.x) * 1.5; if (i.k === 'ame') PIX.soul(g, i.x - 4, i.y - 12 + b, RARETES[DEF[i.id].rarete].c); if (i.k === 'coeur') PIX.heart(g, i.x - 4, i.y - 8 + b, '#ff4f8b'); if (i.k === 'lueur') { R(g, i.x - 2, i.y - 6 + b, 4, 4, '#ffd84a'); R(g, i.x - 1, i.y - 7 + b, 2, 6, '#ffd84a'); R(g, i.x - 1, i.y - 5 + b, 1, 1, '#fff'); } });
    for (const a of allies) add(a.y, () => { if (a.ko) { PIX.soul(g, a.x - 4, a.y - 12 + Math.sin(time * 3 + a.x), '#6f8fb8'); return; } const im = perso(DEF[a.id], a, a.dir, '#8ff3ee'); if (a.inv > .1) { g.globalAlpha = .5; g.drawImage(PIX.white(im, a.id + a.dir + (a.pas ? (Math.floor(a.pas) % 2) + 1 : 0)), Math.round(a.x) - 10, Math.round(a.y) - 19); g.globalAlpha = 1; } if (a.hp < a.max * .98) { R(g, a.x - 6, a.y - 22, 12, 2, '#17133a'); R(g, a.x - 6, a.y - 22, 12 * a.hp / a.max, 2, '#8ff3ee'); } });
    for (const f of foes) if (visible(f.x, f.y)) { if (f.boss) { if (f.etat === 'leve') { g.globalAlpha = .35; cercle(f.x, f.y, 40, '#e5484d', true); g.globalAlpha = 1; } if (f.etat === 'vise') { g.globalAlpha = .4; for (let i = 0; i < 12; i++) R(g, f.x + f.vx * i * 10 - 4, f.y + f.vy * i * 10 - 4, 8, 8, '#e5484d'); g.globalAlpha = 1; } }
      add(f.y, () => { if (f.boss) { const fr = Math.floor(f.pas) % 2, im = PIX.boss(fr, !!f.rage); ombre(f.x, f.y, 30); const q = f.etat === 'vise' ? rnd(-1, 1) : 0; const s = f.flash > 0 ? PIX.white(im, 'b' + fr + !!f.rage) : im; g.drawImage(s, f.x - 20 + q | 0, f.y - 36 - (f.etat === 'leve' ? 3 : 0) | 0); return; }
        const fr = Math.floor(f.pas) % 2, im = PIX.enemy(f.type, fr); ombre(f.x, f.y); g.globalAlpha = f.dort ? .85 : 1; g.drawImage(f.flash > 0 ? PIX.white(im, f.type + fr) : f.wind > 0 ? PIX.white(im, f.type + fr, '#ff6b5e') : im, f.x - 10 | 0, f.y - 18 | 0); g.globalAlpha = 1; if (f.hp < f.max) { R(g, f.x - 7, f.y - 20, 14, 2, '#17133a'); R(g, f.x - 7, f.y - 20, 14 * f.hp / f.max, 2, '#e5484d'); } }); } }
  if (scene !== 'title') add(H.y, () => { if (H.hp <= 0) { g.save(); g.translate(H.x | 0, H.y | 0); g.rotate(-1.57); g.drawImage(PIX.person(PIX.HERO, 'hero', 'd', 0), -10, -14); g.restore(); return; } if (H.inv > 0 && scene === 'donjon' && (time * 16 | 0) % 2) return; if (scene === 'donjon') { R(g, H.x - 7, H.y - 1, 14, 3, '#ffd84a'); R(g, H.x - 5, H.y - 2, 10, 5, '#ffd84a'); } perso(PIX.HERO, H, H.dir); });
  L.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
  if (H.swing > 0 && scene === 'donjon') { const a = Math.atan2(H.ay, H.ax), p = 1 - H.swing / .18, r = calc().portee - 4; for (let i = -6; i <= 6; i++) { const z = a + i * .17; if ((i + 6) / 12 > p + .3) continue; R(g, H.x + Math.cos(z) * r - 1, H.y - 6 + Math.sin(z) * r - 1, 3, 3, '#fff'); R(g, H.x + Math.cos(z) * (r - 4), H.y - 6 + Math.sin(z) * (r - 4), 2, 2, '#b9a7ff'); } }
  for (const s of shots) { R(g, s.x - 2, s.y - 2, 5, 5, '#17133a'); R(g, s.x - 1, s.y - 1, 3, 3, s.c); }
  for (const f of fx) { if (f.k === 'p') R(g, f.x, f.y, 2, 2, f.c); if (f.k === 't') { txt(g, f.s, (f.x | 0) + 1, (f.y | 0) + 1, '#17133a'); txt(g, f.s, f.x | 0, f.y | 0, f.c); } if (f.k === 'o') cercle(f.x, f.y, f.r * (1 - f.t * .9), f.c); if (f.k === 'l') { const n = 12; for (let i = 0; i <= n; i++) R(g, f.x + (f.x2 - f.x) * i / n + rnd(-2, 2), f.y + (f.y2 - f.y) * i / n + rnd(-2, 2), 2, 2, f.c); } }
  if (cibleA && !talk && scene !== 'title') { const y = cibleA.y - 26 + Math.sin(time * 5); R(g, cibleA.x - 6, y, 12, 11, '#17133a'); R(g, cibleA.x - 5, y + 1, 10, 9, '#ffd84a'); txt(g, 'A', cibleA.x - 1 | 0, y + 3 | 0, '#17133a'); }
  if (scene === 'village' && !Object.keys(save.defunts).length && !talk) { const m = MAISONS[0], x = m.x * TS + 24, y = (m.y + 3) * TS, d = Math.hypot(x - H.x, y - H.y); if (d > 60) { const q = Math.atan2(y - H.y, x - H.x); fleche(H.x + Math.cos(q) * 22, H.y - 8 + Math.sin(q) * 22); } else fleche(x, y - 34 + Math.sin(time * 5) * 2); }
  g.setTransform(1, 0, 0, 1, 0, 0); if (scene === 'donjon') hud(); };
const fleche = (x, y) => { R(g, x - 3, y - 3, 7, 7, '#17133a'); R(g, x - 2, y - 2, 5, 5, '#ffd84a'); };
const cercle = (x, y, r, c, plein) => { if (plein) { for (let j = -r; j <= r; j += 2) { const w = Math.sqrt(r * r - j * j) | 0; R(g, x - w, y + j, w * 2, 2, c); } return; } const n = Math.max(12, r * 1.4 | 0); for (let i = 0; i < n; i++) { const a = i / n * 6.28; R(g, x + Math.cos(a) * r, y + Math.sin(a) * r, 2, 2, c); } };
const hud = () => { const barre = (x, y, w, v, c) => { R(g, x, y, w + 2, 6, '#17133a'); R(g, x + 1, y + 1, w, 4, '#4a3c68'); R(g, x + 1, y + 1, w * clamp(v, 0, 1), 4, c); R(g, x + 1, y + 1, w * clamp(v, 0, 1), 1, '#ffffff66'); };
  PIX.heart(g, 3, 3, '#ff4f8b'); barre(12, 3, 46, H.hp / H.max, '#ff4f8b'); PIX.soul(g, 3, 11, '#8ff3ee'); barre(12, 12, 34, H.en / 100, H.en >= 40 ? '#5fe0d8' : '#56789a'); const s = String(save.lueurs); R(g, 4, 23, 4, 4, '#17133a'); R(g, 5, 23, 2, 4, '#ffd84a'); R(g, 4, 24, 4, 2, '#ffd84a'); R(g, 11, 21, s.length * 4 + 1, 8, '#17133a'); txt(g, s, 12, 23, '#ffd84a');
  const ox = W - (mw >> 1) - 4, oy = 3; R(g, ox - 1, oy - 1, (mw >> 1) + 3, (mh >> 1) + 3, '#17133acc'); const B = run.G.boss; for (let y = 0; y < mh; y += 2) for (let x = 0; x < mw; x += 2) { const i = x + y * mw; if (!run.vu[i]) continue; if (at(x, y) || at(x + 1, y) || at(x, y + 1)) R(g, ox + x / 2, oy + y / 2, 1, 1, x >= B.x && x < B.x + B.w && y >= B.y && y < B.y + B.h ? '#e5484d' : '#b9a7d8'); }
  for (const o of objs) if (!o.fait && run.vu[(o.x / TS | 0) + (o.y / TS | 0) * mw]) R(g, ox + o.x / 32, oy + o.y / 32, 2, 2, o.k === 'stele' ? '#8ff3ee' : '#ffd84a'); if ((time * 4 | 0) % 2) R(g, ox + H.x / 32, oy + H.y / 32, 2, 2, '#fff');
  const b = run.boss; if (b && !b.dort && b.hp > 0) { R(g, 14, HH - 10, 132, 7, '#17133a'); R(g, 15, HH - 9, 130, 5, '#4a3c68'); R(g, 15, HH - 9, 130 * b.hp / b.max, 5, '#e5484d'); txt(g, 'MINOTAURE', 63, HH - 17, '#17133a'); txt(g, 'MINOTAURE', 62, HH - 18, '#fff'); } };

// ---------------- panneaux ----------------
const panelOpen = () => !$('panel').hidden; let apres = null;
const ouvrir = (titre, html, onClose) => { lacher(); $('ph').textContent = titre; $('pb').innerHTML = html; $('panel').hidden = false; $('close').textContent = 'Fermer'; apres = onClose || null; $('pb').scrollTop = 0; $('close').focus({ preventScroll: true }); };
const fermer = () => { if (!panelOpen()) return; $('panel').hidden = true; $('pb').innerHTML = ''; inp.tap = false; sauver(); const f = apres; apres = null; f && f(); };
$('close').onclick = fermer; $('menu').onclick = () => { audio(); if (scene !== 'title' && !fige) menuPause(); };
const agir = f => { $('pb').onclick = e => { const b = e.target.closest('[data-f]'); if (b && !b.disabled) f(b.dataset.f, b.dataset.v, b); }; };
const refaire = f => { const y = $('pb').scrollTop, a = document.activeElement?.dataset, k = a?.f, v = a?.v, ap = apres; f(); apres = ap; $('pb').scrollTop = y; if (k) [...$('pb').querySelectorAll('[data-f]')].find(q => q.dataset.f === k && q.dataset.v === v)?.focus({ preventScroll: true }); };
const portraits = () => $('pb').querySelectorAll('canvas[data-d]').forEach(c => { c.width = 20; c.height = 22; c.getContext('2d').drawImage(PIX.person(DEF[c.dataset.d], c.dataset.d, 'd', 0), 0, 0); });
const bourse = () => `<p class="purse">${save.lueurs} lueurs</p>`;
const lit = () => { ouvrir('Où veux-tu rêver ?', REVES.map((r, i) => `<button class="dream" data-f="go" data-v="${r.id}" ${r.pret ? '' : 'disabled'}><canvas width="48" height="42" data-b="${i}"></canvas><span><strong>${r.nom}</strong><small>${r.pret ? `Boss : ${r.boss}. Valeur à retrouver : ${r.valeur}${save.victoires ? ' (retrouvée)' : ''}.` : 'Ce rêve n\'est pas encore construit.'}</small></span></button>`).join('') + (Object.keys(save.defunts).length ? `<p>Équipe : ${save.equipe.length ? save.equipe.map(i => DEF[i].nom).join(', ') : 'personne pour l\'instant'}.</p>` : ''));
  $('pb').querySelectorAll('canvas[data-b]').forEach(c => PIX.bio(c.getContext('2d'), +c.dataset.b, 0, 0, 48, 42)); agir(() => { fermer(); vaDonjon(); }); };
const pSalle = () => { ouvrir('Salle de sport', `<p>Tu développes ton personnage ici. <b class="purse">${save.pts} point${save.pts > 1 ? 's' : ''} à répartir</b></p>` + Object.entries(STATS).map(([k, s]) => `<div class="row stat"><div><strong>${s.nom}</strong><small>${s.effet}</small><small>Renforce : ${DEFUNTS.filter(d => d.aff === k && save.defunts[d.id]).map(d => d.nom).join(', ') || 'personne de ton équipe pour l\'instant'}</small></div><span class="val">${save.stats[k]}</span><button class="act y" data-f="plus" data-v="${k}" aria-label="Ajouter un point en ${s.nom}" ${save.pts ? '' : 'disabled'}>+</button></div>`).join('') + `<button class="act" data-f="zero">Tout redistribuer (gratuit)</button>`);
  agir((f, v) => { if (f === 'plus' && save.pts) { save.stats[v]++; save.pts--; SON.prend(); } if (f === 'zero') { for (const k in save.stats) { save.pts += save.stats[k]; save.stats[k] = 0; } } sauver(); refaire(pSalle); }); };
const prixDef = q => 10 + q.lvl * 8;
const pDefunts = () => { const l = DEFUNTS.filter(d => save.defunts[d.id]); ouvrir('Maison des défunts', bourse() + (l.length ? `<p>Équipe : ${save.equipe.length} sur ${MAX_EQUIPE}. Un doublon trouvé en rêve donne des étoiles.</p>` : '<p>Personne ne vit encore ici. Va dormir, ils t\'attendent en rêve.</p>') + l.map(d => { const q = save.defunts[d.id], on = save.equipe.includes(d.id), r = RARETES[d.rarete], p = prixDef(q), bon = save.stats[d.aff] * 6; return `<div class="row"><canvas data-d="${d.id}"></canvas><div><strong>${d.nom}, ${d.metier.toLowerCase()}</strong><small style="color:${r.c};font-weight:700">${r.nom}, niveau ${q.lvl}, ${q.et} étoile${q.et > 1 ? 's' : ''} sur 5</small><small>${d.desc}</small><small>Lié à ta ${STATS[d.aff].nom} : +${bon} % grâce à ton build</small></div><div class="acts"><button class="act ${on ? '' : 'y'}" data-f="eq" data-v="${d.id}">${on ? 'Laisser au village' : 'Mettre dans l\'équipe'}</button><button class="act" data-f="up" data-v="${d.id}" ${save.lueurs < p ? 'disabled' : ''}>Niveau +1 (${p} lueurs)</button></div></div>`; }).join('').replaceAll('Lié à ta Esprit', 'Lié à ton Esprit').replaceAll('Lié à ta Lien', 'Lié à ton Lien') + `<h3>Collection : ${l.length} sur ${TOTAL_DEFUNTS}</h3><p>${DEFUNTS.length} défunts existent déjà dans cette version.</p><div class="dex">${Array.from({ length: TOTAL_DEFUNTS }, (_, i) => { const d = DEFUNTS[i]; return `<div>${d && save.defunts[d.id] ? `<canvas data-d="${d.id}"></canvas>` : i + 1}</div>`; }).join('')}</div>`); portraits();
  agir((f, v) => { const q = save.defunts[v]; if (f === 'eq') { if (save.equipe.includes(v)) save.equipe = save.equipe.filter(i => i !== v); else if (save.equipe.length < MAX_EQUIPE) save.equipe.push(v); } if (f === 'up' && save.lueurs >= prixDef(q)) { save.lueurs -= prixDef(q); q.lvl++; SON.niveau(); } sauver(); refaire(pDefunts); }); };
const pGarage = () => { const li = t => Object.keys(save.objets).filter(k => OBJETS[k].type === t).map(k => { const o = OBJETS[k], n = save.objets[k], on = save[t] === k, p = 20 + n * 20, nul = k === 'pyjama'; return `<div class="row" style="grid-template-columns:minmax(0,1fr)"><div><strong>${o.nom}${n ? ' +' + n : ''}</strong><small>${o.desc}</small></div><div class="acts"><button class="act ${on ? '' : 'y'}" data-f="eq" data-v="${k}" ${on ? 'disabled' : ''}>${on ? 'Équipé' : 'Équiper'}</button>${nul ? '' : `<button class="act" data-f="up" data-v="${k}" ${save.lueurs < p || n >= 9 ? 'disabled' : ''}>Améliorer : ${t === 'arme' ? '+2 dégâts' : '+6 vie'} (${p} lueurs)</button>`}</div></div>`; }).join('');
  ouvrir('Garage', bourse() + '<h3>Armes</h3>' + li('arme') + '<h3>Armures</h3>' + li('armure')); agir((f, v) => { const n = save.objets[v], p = 20 + n * 20; if (f === 'eq') save[OBJETS[v].type] = v; if (f === 'up' && save.lueurs >= p && n < 9) { save.lueurs -= p; save.objets[v]++; SON.niveau(); } sauver(); refaire(pGarage); }); };
let sur = 0;
const menuPause = () => { sur = 0; const C = calc(); ouvrir('Pause', `<p><b class="purse">Niveau ${save.lvl}</b>, ${save.xp | 0} sur ${xpHero()} d'expérience. ${C.vie} de vie, ${C.deg} de dégâts. ${save.lueurs} lueurs.</p>
<h3>Commandes</h3><dl class="keys"><dt>Croix</dt><dd>Bouger (flèches ou ZQSD)</dd><dt>A</dt><dd>Frapper, parler, ouvrir (espace)</dd><dt>B</dt><dd>Esquiver sans prendre de dégâts (majuscule)</dd><dt>C</dt><dd>Réveil : relève les défunts tombés, soigne et repousse, coûte 40 d'énergie (E)</dd></dl>
<div class="acts"><button class="act y" data-f="x">Continuer</button><button class="act" data-f="son">Son : ${save.son ? 'activé' : 'coupé'}</button>${scene === 'donjon' ? '<button class="act" data-f="out">Se réveiller (tu gardes tout)</button>' : ''}<button class="act" data-f="reset">Recommencer à zéro</button></div><p style="margin-top:16px"><claude-share></claude-share> <claude-comment></claude-comment></p>`);
  agir((f, v, b) => { if (f === 'x') fermer(); if (f === 'son') { save.son = !save.son; b.textContent = 'Son : ' + (save.son ? 'activé' : 'coupé'); } if (f === 'out') { fermer(); if (run && !run.fini) { run.fini = true; bilan(false, true); } } if (f === 'reset') { if (!sur++) b.textContent = 'Tout effacer ? Appuie encore'; else { save = neuf(save.gen + 1); apres = null; fermer(); debut(); } } }); };
const bilan = (ok, choix) => { if (scene !== 'donjon') return; const n = {}; run.ames.forEach(i => n[i] = (n[i] || 0) + 1); const l = Object.entries(n); lacher();
  ouvrir(ok ? 'Le Minotaure est vaincu' : choix ? 'Tu ouvres les yeux' : 'Réveil en sursaut', `<p>${ok ? 'Tu as retrouvé <b class="purse">le courage</b>, la première des 4 valeurs. Le prochain rêve en Grèce sera plus corsé.' : 'Tu gardes tout ce que tu as trouvé : défunts, expérience et lueurs.'}</p><p>${run.tues} ennemi${run.tues > 1 ? 's' : ''} dissipé${run.tues > 1 ? 's' : ''}, ${run.lueurs} lueurs gagnées.</p>` + (l.length ? '<h3>Rencontres de la nuit</h3>' + l.map(([i, q]) => `<div class="row"><canvas data-d="${i}"></canvas><div><strong>${DEF[i].nom}${q > 1 ? ' x' + q : ''}</strong><small>${DEF[i].desc}</small></div></div>`).join('') : '') + '<button class="go" data-f="x">Se lever</button>', () => { vaMaison(true); sauver(); });
  portraits(); agir(fermer); };

// ---------------- démarrage ----------------
const debut = () => { vaVillage(DEPART.x * TS + 8, DEPART.y * TS + 8); H.dir = 'u'; if (!save.intro) parler(INTRO, () => { save.intro = true; sauver(); }); };
const taille = () => { const d = window.devicePixelRatio || 1, land = innerWidth > innerHeight, mW = land ? innerWidth - 390 : innerWidth - 40, mH = land ? innerHeight - 40 : innerHeight - 40 - 250; const k = Math.max(1, Math.floor(Math.min(mW * d / W, mH * d / HH))); $('view').style.width = W * k / d + 'px'; $('view').style.height = HH * k / d + 'px'; cv.style.width = W * k / d + 'px'; cv.style.height = HH * k / d + 'px'; };
addEventListener('resize', taille); taille();
save = lire(); vaVillage(DEPART.x * TS, DEPART.y * TS); scene = 'title'; $('goal').hidden = true; if (save.intro) $('play').textContent = 'Continuer';
const pret = connecter();
$('play').onclick = async () => { audio(); $('play').disabled = true; $('play').textContent = 'Chargement'; await Promise.race([pret, new Promise(r => setTimeout(r, 2500))]); $('title').hidden = true; debut(); };
let last = 0; const boucle = t => { requestAnimationFrame(boucle); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (!panelOpen()) maj(dt); dessine(); }; requestAnimationFrame(boucle);
try { window.claude?.hot?.snapshot?.(() => { sauver(); return {}; }); } catch (e) {}

// Accès pour les tests automatiques.
if (location.hash === '#test') window.JEU = { genere, vaDonjon, vaVillage, vaMaison, maj, H, inp, keys, solideDe: solide, lit, pSalle, pDefunts, pGarage, menuPause, fermer, suite, gagneDefunt, dessine, versHeros, flot,
  get save() { return save; }, set save(s) { save = propre(s); }, get run() { return run; }, get foes() { return foes; }, get allies() { return allies; }, get objs() { return objs; }, get scene() { return scene; }, get map() { return map; }, get talk() { return talk; }, set talk(v) { talk = v; }, propre, fusion, neuf };
}

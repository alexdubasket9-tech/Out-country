// ============================================================
// LE JEU. Les données (défunts, objets, village) sont dans donnees.js,
// les dessins dans pinceau.js, personnages.js, ennemis.js, armes.js, decors.js et sprites.js.
// ============================================================
{
const TS = 16;
let Q = 1; // finesse : combien de points de l'écran pour un pixel du jeu (les déplacements glissent entre deux pixels)
let W = 160, HH = 144, MARGE = [0, 0]; // taille de la vue en pixels du jeu, et marges sous le bandeau et les boutons : voir taille()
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
const neuf = (gen = 0) => ({ v: 1, gen, t: 0, intro: false, look: null, lvl: 1, xp: 0, pts: POINTS_NIVEAU, stats: Object.fromEntries(Object.keys(STATS).map(k => [k, 0])),
  lueurs: 0, defunts: {}, equipe: [], sac: [{ u: 'baton', id: 'baton', s: [], m: [], n: 0 }, { u: 'pyjama', id: 'pyjama', s: [], m: [], n: 0 }], jetes: [], arme: 'baton', armure: 'pyjama', tenues: [], victoires: 0, reves: 0, son: true });
const ANCIENS = ['lysandre', 'daphne', 'nikos', 'theano', 'kallias', 'melitta', 'pyrrhos', 'cassandra'];
const entier = (v, a, b, d) => Number.isFinite(+v) ? clamp(Math.floor(+v), a, b) : d;
// Anciennes parties : les étoiles deviennent des niveaux, au moins un par doublon déjà trouvé, sans jamais affaiblir personne.
const sansEtoiles = (l, et, dbl) => Math.max(l + et * (et + 1) / 2 + dbl, Math.ceil(((1 + (l - 1) * .12) * (1 + et * .15) - 1) / .12 - 1e-9) + 1);
// Parties d'avant Puissance, Vitalité, Esprit et Invocateur : tous les points dépensés sont rendus, à répartir de nouveau.
let rendus = false;
// Le sac : u = numéro unique, id = pièce, s = bonus, m = effets, n = améliorations. jetes = numéros déjà vendus.
const RANGS = Object.keys(RARETES_OBJET), rang = p => RANGS.indexOf(OBJETS[p.id].rarete), rarete = p => RARETES_OBJET[OBJETS[p.id].rarete];
const choixDe = (table, id) => Object.keys(table).filter(k => table[k].type === OBJETS[id].type);
const piecePropre = p => { if (!p || !Object.hasOwn(OBJETS, p.id) || !/^[\w-]{1,32}$/.test(p.u)) return null; const O = OBJETS[p.id], r = RARETES_OBJET[O.rarete];
  const garde = (l, table, n) => { const c = choixDe(table, p.id), v = (Array.isArray(l) ? l : []).filter(k => c.includes(k)); return O.depart ? [] : [...new Set([...v, ...c])].slice(0, n); };
  return { u: String(p.u), id: p.id, s: garde(p.s, BONUS, r.bonus), m: garde(p.m, EFFETS, r.effets), n: entier(p.n, 0, 12, 0) }; };
let nouvelles = false; // invocations d'avant les classes : la collection repart de zéro, le héros garde tout le reste
let converti = false; // équipement d'avant les raretés : converti sans rien perdre
// L'apparence du héros ; null tant qu'elle n'a pas été choisie (nouvelle partie, ou partie d'avant ce choix).
const lookPropre = a => a && Object.hasOwn(GENRES, a.genre) && Object.hasOwn(COIFFURES[a.genre], a.coiffure) && Object.hasOwn(TENUES, a.tenue) ? { genre: a.genre, coiffure: a.coiffure, tenue: a.tenue } : null;
// Les tenues trouvées en rêve. Celle que l'on porte sans l'avoir (partie abîmée) redevient celle du départ.
const tenuesPropres = l => [...new Set(Array.isArray(l) ? l : [])].filter(k => typeof k === 'string' && Object.hasOwn(TENUES, k) && TENUES[k].rarete);
const habilleAvec = (a, l) => a && TENUES[a.tenue].rarete && !l.includes(a.tenue) ? { ...a, tenue: APPARENCE.tenue } : a;
const propre = o => { // relit une sauvegarde sans jamais faire confiance à son contenu
  const s = neuf(); if (!o || typeof o !== 'object') return s;
  s.gen = entier(o.gen, 0, 1e6, 0); s.t = entier(o.t, 0, 1e15, 0); s.intro = !!o.intro; s.tenues = tenuesPropres(o.tenues); s.look = habilleAvec(lookPropre(o.look), s.tenues); s.son = o.son !== false;
  s.lvl = entier(o.lvl, 1, NIVEAU_MAX, 1); s.xp = entier(o.xp, 0, prixNiveau(s.lvl) - 1, 0); s.lueurs = entier(o.lueurs, 0, 1e7, 0);
  s.victoires = entier(o.victoires, 0, 1e6, 0); s.reves = entier(o.reves, 0, 1e6, 0);
  const ancien = !!o.stats && 'force' in o.stats; if (ancien && s.lvl > 1) rendus = true;
  let used = 0; for (const k in STATS) { s.stats[k] = ancien ? 0 : entier(o.stats?.[k], 0, POINTS_MAX, 0); used += s.stats[k]; }
  s.pts = Math.max(0, s.lvl * POINTS_NIVEAU - used);
  for (const d of DEFUNTS) { const q = o.defunts?.[d.id]; if (q) s.defunts[d.id] = { lvl: sansEtoiles(entier(q.lvl, 1, 1e6, 1), entier(q.et, 0, 5, 0), entier(q.dbl, 0, 99, 0)) }; }
  if (o.defunts && !Object.keys(s.defunts).length && ANCIENS.some(i => Object.hasOwn(o.defunts, i))) nouvelles = true;
  s.equipe = [...new Set(Array.isArray(o.equipe) ? o.equipe : [])].filter(id => s.defunts[id]).slice(0, MAX_EQUIPE);
  let sac = o.sac; if (!Array.isArray(sac)) { sac = []; for (const id in OBJETS) if (o.objets && Object.hasOwn(o.objets, id)) { const a = OBJETS[id].avant, n = entier(o.objets[id], 0, 9, 0); sac.push(a ? { ...a, u: id, id, n: n + a.n } : { u: id, id, n }); if (a) converti = true; } }
  s.jetes = [...new Set((Array.isArray(o.jetes) ? o.jetes : []).filter(u => typeof u === 'string'))].slice(-300);
  for (const p of sac.slice(0, 500).map(piecePropre)) { if (!p || s.jetes.includes(p.u)) continue; const i = s.sac.findIndex(q => q.u === p.u); if (i < 0) s.sac.push(p); else s.sac[i] = p; }
  for (const t of ['arme', 'armure']) { const p = s.sac.find(q => q.u === o[t]); if (p && OBJETS[p.id].type === t) s[t] = p.u; }
  return s;
};
// Deux appareils : on garde le meilleur des deux, rien ne se perd.
const fusion = (a, b) => {
  if (a.gen !== b.gen) return a.gen > b.gen ? a : b;
  const n = a.t >= b.t ? a : b, o = n === a ? b : a, s = propre(n);
  const h = o.lvl > n.lvl ? o : n; s.lvl = h.lvl; s.xp = h.xp; s.stats = { ...h.stats }; s.pts = h.pts;
  for (const k of ['lueurs', 'victoires', 'reves']) s[k] = Math.max(a[k], b[k]);
  for (const id in o.defunts) { const p = o.defunts[id], q = s.defunts[id]; if (!q || p.lvl > q.lvl) s.defunts[id] = { ...p }; }
  s.jetes = [...new Set([...o.jetes, ...s.jetes])].slice(-300); s.sac = s.sac.filter(p => !s.jetes.includes(p.u));
  for (const p of o.sac) { if (!s.sac.some(z => z.u === p.u) && !s.jetes.includes(p.u)) s.sac.push({ ...p }); } // une pièce connue des deux garde son niveau le plus récent, même s'il a baissé
  for (const [t, d] of [['arme', 'baton'], ['armure', 'pyjama']]) if (!s.sac.some(p => p.u === s[t])) s[t] = d;
  s.intro = a.intro || b.intro; s.tenues = [...new Set([...n.tenues, ...o.tenues])]; s.look = n.look || o.look; return s;
};
let save = neuf();
const lire = () => { try { return propre(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return neuf(); } };
let doc = null, ecrit = false, encore = false;
const enLigne = async () => { // une seule écriture à la fois
  if (!doc) return; if (ecrit) { encore = true; return; }
  ecrit = true; try { await doc.set(JSON.parse(JSON.stringify(acquis()))); } catch (e) {}
  ecrit = false; if (encore) { encore = false; enLigne(); }
};
// Le butin d'un rêve (défunts et équipement) n'est à toi qu'une fois rentré : par une fontaine, ou après le Minotaure.
// avant = ce que tu possédais en t'endormant. Tant que le rêve dure, c'est cela qui est sauvegardé : tomber ou fermer le jeu fait perdre le butin. Les lueurs, elles, restent, sauf dans un mode à risque.
let avant = null;
const photo = s => ({ defunts: Object.fromEntries(Object.entries(s.defunts).map(([k, q]) => [k, { ...q }])), equipe: [...s.equipe], sac: s.sac.map(p => ({ ...p })), arme: s.arme, armure: s.armure, tenues: [...s.tenues] });
const enJeu = () => run?.mode.risque ? run.lueurs : 0; // lueurs du rêve, perdues elles aussi si on tombe en mode extrême
const acquis = () => avant ? { ...save, ...avant, lueurs: Math.max(0, save.lueurs - enJeu()) } : save;
const perdButin = () => { save = acquis(); avant = null; };
const sauver = () => { save.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(acquis())); } catch (e) {} enLigne(); };
const connecter = async () => {
  try {
    if (!window.claude?.use) return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) return; const id = await user.id(); if (!id) return;
    const d = db.collection('data/users/' + id).doc('partie'); const s = await d.get();
    if (s.metadata?.fromCache && !s.exists) return;
    if (s.exists) { const enCours = avant && save; save = fusion(acquis(), propre(s.data())); if (save.look) PIX.habille(save.look); if (scene === 'village') peupler();
      if (enCours) { avant = photo(save); save.lueurs += enJeu(); save.sac.push(...run.objets); save.tenues = [...new Set([...save.tenues, ...run.tenues])]; for (const i of run.ames) save.defunts[i] ? save.defunts[i].lvl++ : save.defunts[i] = { ...enCours.defunts[i] }; // un rêve est en cours : son butin reste à part
        save.equipe = enCours.equipe.filter(i => save.defunts[i]); for (const t of ['arme', 'armure']) if (save.sac.some(p => p.u === enCours[t])) save[t] = enCours[t]; } }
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
  pret: () => bip(1200, .05, 'triangle', .03, 1600), faux: () => { bip(560, .2, 'triangle', .08, 110); bip(1500, .06, 'square', .008, 500); }, griffe: () => bip(700, .09, 'sawtooth', .03, 200), sol: () => bip(90, .25, 'square', .05, 35), corde: () => bip(900, .06, 'triangle', .05, 300),
  coup: () => bip(300, .07, 'square', .03, 120), touche: () => bip(170, .08, 'sawtooth', .03, 70), aie: () => bip(120, .18, 'sawtooth', .05, 50),
  prend: () => bip(880, .06, 'square', .02, 1300), mot: () => bip(520, .04), esq: () => bip(500, .12, 'triangle', .06, 220),
  ame: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => bip(f, .14), i * 85)),
  appel: () => bip(260, .28, 'triangle', .06, 520), reveil: () => { SON.sol(); bip(200, .4, 'triangle', .09, 900); }, niveau: () => [440, 554, 659, 880].forEach((f, i) => setTimeout(() => bip(f, .12), i * 70)),
  fin: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => bip(f, .22), i * 130)),
};

// ---------------- commandes ----------------
const inp = { x: 0, y: 0, tap: false, b: false, c: false };
const keys = new Set();
const MAP = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', KeyW: 'u', KeyS: 'd', KeyA: 'l', KeyD: 'r', Space: 'a', Enter: 'a', KeyJ: 'a', ShiftLeft: 'b', ShiftRight: 'b', KeyK: 'b', KeyE: 'c', KeyL: 'c' };
const audio = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} };
addEventListener('keydown', e => {
  if (e.code === 'Escape') { if (panelOpen()) fermer(); else if (scene !== 'title') menuPause(); return; }
  const k = MAP[e.code]; if (!k || panelOpen() || scene === 'title') return; e.preventDefault(); audio();
  if (e.repeat) return; keys.add(k); if (k === 'a') presseA(); if (k === 'b') inp.b = true; if (k === 'c') inp.c = true;
});
addEventListener('keyup', e => { const k = MAP[e.code]; if (k) keys.delete(k); });
const lacher = () => { keys.clear(); inp.x = inp.y = 0; $('knob').style.transform = ''; document.querySelectorAll('#btns .on').forEach(b => b.classList.remove('on')); };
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
  bt('bA', () => presseA()); bt('bB', () => { inp.b = true; }); bt('bC', () => { inp.c = true; });
  document.addEventListener('contextmenu', e => e.preventDefault());
}
const axe = () => { let x = inp.x, y = inp.y; if (keys.has('l')) x--; if (keys.has('r')) x++; if (keys.has('u')) y--; if (keys.has('d')) y++; const l = Math.hypot(x, y); return l > 1 ? [x / l, y / l] : [x, y]; };

// ---------------- messages ----------------
const toast = (t, c = '#fff', ms = 2600) => { const d = document.createElement('div'); d.textContent = t; d.style.setProperty('--c', c); const box = $('toasts'); box.append(d); while (box.children.length > 2) box.firstChild.remove(); setTimeout(() => d.remove(), ms); };
let talk = null;
// Les bulles d'émotion (dessins : emotions.js). Une seule par personnage, la dernière gagne.
let emos = [];
const emo = (e, n, t = 2) => { if (!e || !n) return; emos = emos.filter(q => q.e !== e); emos.push({ e, n, t, d: t }); };
const majEmos = dt => { for (const q of emos) q.t -= dt; emos = emos.filter(q => q.t > 0); };
const dessineEmos = () => { for (const q of emos) { const a = q.d - q.t, { e, n } = q, saut = a < .5 ? Math.abs(Math.sin(a * 12.57)) * 7 * (1 - a * 2) : 0, tremble = (n === 'colere' || n === 'peur') && a < 1 ? (a * 22 | 0) % 2 : 0, im = PIX.emotion(n);
  if (e === H && H.hp <= 0 && scene === 'donjon') continue; g.drawImage(im, Math.round(e.x) - 11 + tremble, Math.round(e.y - (e.air > 0 ? 40 : 0) - (e.boss ? 78 : 57) - saut)); } };
// Une ligne = [nom, texte, portrait, émotion]. L'émotion s'affiche sur le héros si c'est son portrait, sinon sur « qui ».
const parler = (lignes, fin, qui) => { emos = []; talk = { l: lignes, i: 0, fin, qui }; montre(); };
const montre = () => { const [w, s, qui, e] = talk.l[talk.i], p = $('tete'), c = qui === PIX.HERO ? H : talk.qui; emos = emos.filter(q => q.t < 90 && q.e !== c); if (e) emo(c, e, 99); p.hidden = !qui; if (qui) { p.width = p.height = 64; p.getContext('2d').drawImage(qui.getContext ? qui : PIX.portrait(qui), 0, 0); } $('talk').hidden = false; $('who').textContent = w; $('who').hidden = !w; $('say').textContent = s; SON.mot(); };
const suite = () => { if (!talk) return; if (++talk.i < talk.l.length) return montre(); const f = talk.fin; talk = null; emos = emos.filter(q => q.t < 90); $('talk').hidden = true; f && f(); };
$('talk').addEventListener('click', suite);

// ---------------- le héros et l'équipe ----------------
const xpHero = () => prixNiveau(save.lvl); // l'expérience ne se gagne pas en combat : ce sont des lueurs versées à la salle de sport
const porte1 = t => save.sac.find(p => p.u === save[t]); // la pièce portée : 'arme' ou 'armure'
const bonus = k => { const p = porte1(BONUS[k].type); return p.s.includes(k) ? BONUS[k].v[rang(p)] : 0; };
const effet = k => { const p = porte1(EFFETS[k].type); return p.m.includes(k) ? EFFETS[k].v[rang(p) - 1] : 0; }; // 0 = l'effet n'est pas porté
const forceCoups = niv => PAR_NIVEAU.degatsDebut + (niv - 1) * PAR_NIVEAU.degats; // dégâts des ennemis selon leur niveau
const calc = () => { const s = save.stats;
  return { vie: 70 + save.lvl * 6 + s.vitalite * PAR_POINT.vie + bonus('vie') + porte1('armure').n * 6, deg: Math.round((8 + save.lvl + bonus('degats') + porte1('arme').n * 2) * FORCE_FAUX * (1 + s.puissance * PAR_POINT.degats)), portee: (24 + bonus('portee')) * (effet('large') || 1),
    vit: 62 * (1 + bonus('marche')), soin: 1 + s.esprit * PAR_POINT.soin + bonus('soin'), soinHeros: SOIN_HEROS + s.esprit * PAR_POINT.soinHeros, esquives: effet('esquives') || 1, releve: Math.min(1, .6 + s.esprit * PAR_POINT.releve), reveil: 16 + bonus('reveil') }; };
// Secondes d'attente entre deux actions, selon la Puissance, l'Esprit et l'équipement.
const attente = () => ({ attaque: LATENCE.attaque * (1 - save.stats.puissance * PAR_POINT.attenteFaux) * (1 - bonus('vitesse')), esquive: LATENCE.esquive * (1 - bonus('esquive')), reveil: LATENCE.reveil * (1 - save.stats.esprit * PAR_POINT.attenteReveil) });
const capacite = () => PALIERS_INVOCATEUR.filter(p => save.stats.invocateur >= p).length; // invocations que l'on peut emmener
// Si l'Invocateur a baissé, les derniers de l'équipe restent au village.
const ajusteEquipe = () => { save.equipe.length = Math.min(save.equipe.length, capacite()); };
const puissance = id => { const d = DEF[id], q = save.defunts[id]; return (1 + (q.lvl - 1) * .12) * (1 + save.stats[d.aff] * PAR_POINT.lien); };
const verse = n => { n = Math.min(n, save.lueurs, xpHero() - save.xp); if (n <= 0 || save.lvl >= NIVEAU_MAX) return false; save.lueurs -= n; save.xp += n; if (save.xp < xpHero()) return false; save.xp = 0; save.lvl++; save.pts += POINTS_NIVEAU; return true; }; // vrai si un niveau est passé
const gagneDefunt = (id, x, y) => {
  const d = DEF[id], r = RARETES[d.rarete], q = save.defunts[id]; SON.ame(); if (run) run.ames.push(id); emo(H, q ? 'joie' : 'coeur');
  if (!q) { save.defunts[id] = { lvl: Math.max(1, Math.floor(save.lvl * .7)) }; const place = save.equipe.length < capacite(); toast(`${d.nom} (${r.nom.toLowerCase()}, classe ${CLASSES[d.classe].nom}) ${place ? 'rejoint l\'aventure\u00a0!' : 't\'attend au village : ton équipe est complète'}`, r.c, 4200);
    if (place) { save.equipe.push(id); if (scene === 'donjon') allies.push(faitAllie(id, x, y)); } }
  else { q.lvl++; toast(`Doublon ! ${d.nom} passe au niveau ${q.lvl}`, r.c, 3600); // un doublon = un niveau, sans limite
    const m = allies.find(z => z.id === id); if (m) statsAllie(m); }
  sauver();
};
const mode = () => run?.mode || MODES.normal; // la difficulté du rêve en cours
const plusDeMonde = () => Math.min(2, run.base / 12 | 0); // les groupes grossissent aux niveaux 12 et 24
const renfort = n => { const v = n * mode().nombre; return n + Math.floor(v + Math.random()); }; // un groupe de n ennemis, plus ou moins étoffé selon le mode
// raretes = la liste des raretés permises ; toutes si on ne dit rien.
const tirage = raretes => { const P = mode().defunts, roll = () => { const l = DEFUNTS.filter(d => !raretes || raretes.includes(d.rarete)); const par = {}; for (const d of l) (par[d.rarete] ||= []).push(d);
    let t = 0; for (const r in par) t += P[r]; let k = Math.random() * t; for (const r in par) { k -= P[r]; if (k <= 0) return pick(par[r]).id; } return l[0].id; };
  let id = roll(); if (save.defunts[id] && Math.random() < .5) id = roll(); return id; };

// ---------------- monde ----------------
let scene = 'title', map = null, mw = 0, mh = 0, layer = null, time = 0, run = null, fige = 0, gel = 0, secousse = 0;
const H = { x: 0, y: 0, hp: 100, max: 100, dir: 'd', ax: 0, ay: 1, pas: 0, cd: 0, dash: 0, glisse: 0, trace: 0, dcd: 0, esq: 1, // esq : esquives en réserve, dcd : attente de la prochaine
  inv: 0, swing: 0, hw: 4,
  faux: 0, fauxD: .42, sens: 1, // la faux : temps restant, durée, sens du balayage (il alterne)
  rcd: 0, rite: 0, riteFait: false, tampon: 0 }; // Réveil : recharge et geste en cours. tampon : un appui juste avant la fin de la recharge compte
let lames = [], pieges = []; // les faux et les os lancés par l'équipement, les cercueils piégés
let boues = [], poses = []; // la boue du mercenaire, les pièges du poseur
let allies = [], foes = [], shots = [], items = [], fx = [], objs = [], habitants = [];
const cam = { x: 0, y: 0 };
const solideVillage = c => 'THLBMS~'.includes(c), solideInt = c => '#lbpm'.includes(c);
const at = (tx, ty) => ty < 0 || tx < 0 || ty >= mh || tx >= mw ? null : map[ty][tx];
const solide = (tx, ty) => { const c = at(tx, ty); if (c === null) return true; if (scene === 'donjon') return c !== 1; return scene === 'maison' ? solideInt(c) : solideVillage(c); };
const libre = (x, y, hw) => { const h = Math.min(hw, 5); return !solide((x - hw) / TS | 0, (y - h) / TS | 0) && !solide((x + hw) / TS | 0, (y - h) / TS | 0) && !solide((x - hw) / TS | 0, (y + 2) / TS | 0) && !solide((x + hw) / TS | 0, (y + 2) / TS | 0); };
const bouge = (e, dx, dy) => { const hw = e.hw || 4, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 4) || 1; let ok = false;
  for (let i = 0; i < n; i++) { if (libre(e.x + dx / n, e.y, hw)) { e.x += dx / n; ok = true; } if (libre(e.x, e.y + dy / n, hw)) { e.y += dy / n; ok = true; } } return ok; };
// La marche suit la distance vraiment parcourue : un cycle de deux pas couvre une foulée, plus longue quand on va plus vite.
const FOULEE = { chevre: 15, poule: 8, crabe: 6, tortue: 5, jarre: 15, centaure: 40, cerbere: 38, cyclope: 27, empuse: 20, serpent: 16, boss: 32 };
const avance = (e, dt) => { const l = e.vuX === undefined ? 0 : Math.hypot(e.x - e.vuX, e.y - e.vuY); e.vuX = e.x; e.vuY = e.y; if (dt <= 0) return;
  const saut = l > 14 || e.dash > 0 || e.bond > 0 || e.flash > 0; e.allure = (e.allure || 0) + ((saut ? e.allure || 0 : l / dt) - (e.allure || 0)) * (1 - Math.exp(-14 * dt));
  if (e.allure > 7) { e.repos = 0; e.bouge = true; if (!saut) e.pas = ((e.pas || 0) + l / (FOULEE[e.type] || 18 + e.allure * .2)) % 1; } else if ((e.repos = (e.repos || 0) + dt) > .09) { e.bouge = false; e.pas = 0; }
  e.court = e.allure > (e.court ? 40 : 48); };
const animer = dt => { for (const l of [[H], allies, foes, habitants, ...(run ? [run.G.gens, run.G.betes] : [])]) for (const e of l) avance(e, dt); };
const souffle = e => ((time * .75 + (e.rythme ||= Math.random())) % 1) < .5; // respiration au repos
const image = e => e.bouge ? Math.floor(e.pas * 8) % 8 : souffle(e) ? -2 : -1;
const vue = (a, b) => { const n = Math.ceil(dist(a, b) / 6); for (let i = 1; i < n; i++) if (solide((a.x + (b.x - a.x) * i / n) / TS | 0, (a.y - 2 + (b.y - a.y) * i / n) / TS | 0)) return false; return true; };
const regarde = (e, x, y) => { if (Math.abs(x) > Math.abs(y) * ('lr'.includes(e.dir) ? .7 : 1.3)) // on garde sa direction dans les diagonales, sinon le personnage hésite
    e.dir = x > 0 ? 'r' : 'l'; else if (y) e.dir = y > 0 ? 'd' : 'u'; };

// ---------------- village et maison ----------------
const couche = () => { emos = []; layer = scene === 'village' ? PIX.solVillage(map) : PIX.solMaison(map); };
const peupler = () => { const lieux = [[9, 7], [6, 9], [15, 9], [6, 12], [12, 13], [18, 9], [9, 15], [14, 6], [22, 8], [5, 14], [19, 14], [10, 3], [8, 5], [20, 13]];
  habitants = Object.keys(save.defunts).map((id, i) => { const [x, y] = lieux[i % lieux.length]; return { id, x: x * TS + 8, y: y * TS + 10, hx: x * TS + 8, hy: y * TS + 10, dir: 'd', t: rnd(0, 3), act: 'pause', vx: 0, vy: 0, pas: 0, hw: 4, n: 0 }; }); };
const vaVillage = (x, y) => { scene = 'village'; map = VILLAGE; mh = map.length; mw = map[0].length; couche(); H.x = x; H.y = y; allies = []; foes = []; shots = []; lames = []; pieges = []; boues = []; poses = []; items = []; fx = []; objs = []; run = null; peupler(); camera(true); objectif(); };
const vaMaison = (lit) => { scene = 'maison'; map = INTERIEUR; mh = map.length; mw = map[0].length; couche(); H.x = lit ? 58 : 80; H.y = lit ? 62 : 118; H.dir = lit ? 'd' : 'u'; H.max = calc().vie; H.hp = H.max; camera(true); objectif(); };
let but = '';
const objectif = () => { let t = ''; const n = Object.keys(save.defunts).length;
  if (scene === 'village' && !n) t = 'Rentre chez toi : toit rouge'; if (scene === 'maison' && !n) t = 'Approche du lit et appuie sur la main';
  if (scene === 'donjon' && !n) t = 'Approche de la tombe et appuie sur la main';
  but = t; };
const MIROIR = { x: 25, y: 104 }; // le pied du miroir de la chambre, sur la lettre m d'INTERIEUR
const proche = () => { // ce avec quoi le héros peut interagir ici
  let best = null, bd = 40; const test = (x, y, f, r = 24, mot = 'Lire', icone = 'main') => { const d = Math.hypot(H.x - x, H.y - 4 - y); if (d < Math.min(bd, r)) { bd = d; best = { x, y, f, mot, icone }; } };
  if (scene === 'village') {
    for (const h of habitants) test(h.x, h.y - 6, () => { regarde(h, H.x - h.x, H.y - h.y); h.t = 3; h.act = 'pause'; h.vx = h.vy = 0; const d = DEF[h.id], i = h.n++ % d.dit.length, [lui, moi] = d.emo[i]; parler([[d.nom + ', classe ' + CLASSES[d.classe].nom, d.dit[i], d, lui]], () => emo(H, moi), h); }, 24, 'Parler', 'bulle');
    for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) { const c = map[y][x];
      if (c === 'S') test(x * TS + 8, y * TS + 8, () => parler([['Arrêt de bus', 'Prochain départ pour la grande ville : dans 4 minutes.'], ['', 'Non merci.', PIX.HERO, 'colere']]));
      if (c === 'M') test(x * TS + 8, y * TS + 8, () => parler([['Boîte aux lettres', '312 mails non lus. Heureusement, ici, on ne reçoit que des lettres.', PIX.HERO, 'peur']], () => emo(H, 'joie')));
      if (c === 'B') test(x * TS + 8, y * TS + 10, () => parler([['', 'Un banc, un lac. Rien à cocher sur aucune liste.', PIX.HERO, 'joie']]), 20, 'Regarder'); }
  }
  if (scene === 'maison') { test(48, 56, lit, 34, 'Dormir'); test(120, 62, () => parler([['Ordinateur', 'Éteint. Il est très bien comme ça.', PIX.HERO, 'fier']]), 24, 'Regarder'); test(MIROIR.x, MIROIR.y - 12, () => creation(() => {}, true), 34, 'Se regarder'); }
  if (scene === 'donjon' && run.monde) { const e = run.echelle; if (e) test(e.x, e.y - 6, remonte, 30, 'Remonter'); return best; }
  if (scene === 'donjon' && run.meduse && !run.fini && !foes.some(f => !f.dort && !f.mort && dist(f, H) < 90)) { const M = run.meduse; for (const s of M.statues) if (M.vaincue === s.vue) test(s.x, s.y - 6, () => M.vaincue ? merci(s) : examine(s), 28, M.vaincue ? 'Parler' : 'Examiner', M.vaincue ? 'bulle' : 'main'); if (M.trou && !M.vaincue) test(M.trou.x, M.trou.y - 4, bord, 34, 'Sauter'); }
  if (scene === 'donjon') if (!foes.some(f => !f.dort && !f.mort && dist(f, H) < 70)) for (const o of objs) if (!o.fait) test(o.x, o.y - 6, () => ouvre(o), 24, o.k === 'stele' ? 'Réveiller' : 'Ouvrir');
  if (scene === 'donjon' && !run.fini && !foes.some(f => !f.dort && !f.mort && dist(f, H) < 110)) for (const p of GRECE.rencontres(run.G, H)) test(p.x, p.y, () => { if (p.v) { regarde(p.v, H.x - p.v.x, H.y - p.v.y); p.v.vx = p.v.vy = 0; p.v.t = 3; } parler(p.dit().map((t, i) => [p.nom, t, p.qui, i ? '' : p.v ? 'coeur' : 'peur']), () => emo(H, p.v ? 'joie' : 'triste'), p.v || { x: p.x, y: p.y + 8 }); }, 24, 'Parler', 'bulle');
  if (scene === 'donjon' && !run.fini && !foes.some(f => !f.dort && !f.mort && dist(f, H) < 110)) { for (const p of run.G.sources) test(p.x, p.y - 16, boire, 35, 'Boire'); for (const f of run.G.flammes) if (f.vague === undefined) test(f.x, f.y - 16, () => allume(f), 35, 'Allumer'); }
  if (scene === 'donjon' && !run.fini && run.G.escortes && !foes.some(f => !f.dort && !f.mort && dist(f, H) < 110)) { for (const e of run.G.escortes) if (e.v && e.etat === 'attend') test(e.v.x, e.v.y - 6, () => demande(e), 30, 'Parler', 'bulle'); const B = run.G.boss; if (!run.ouverte) test(B.cx * TS + 8, (B.y + B.h + 1) * TS, serrure, 36, 'Ouvrir'); }
  return best; };
const presseA = () => { inp.tap = true; };

// ---------------- donjon aléatoire ----------------
const genere = seed => GRECE.genere(mulberry(seed)); // la carte du monde grec : voir monde-grec.js
const place = (q, e) => { for (let i = 0; i < 60; i++) { const x = (q.x + 1 + Math.random() * (q.w - 2)) * TS, y = (q.y + 1 + Math.random() * (q.h - 2)) * TS; if (libre(x, y, e.hw || 5) && !objs.some(o => Math.hypot(o.x - x, o.y - y) < 18)) { e.x = x; e.y = y; return e; } } e.x = q.cx * TS + 8; e.y = q.cy * TS + 8; return e; };
const mod = (d, k) => d.mod[k] || 0; // bonus ou malus d'une invocation (mod dans donnees.js)
const recharge1 = d => { const P = POUVOIRS.arbalete, n = save.defunts[d.id]?.lvl || 1; return (d.id === 'arbaletrier' ? Math.max(P.mini, d.cad - (n - 1) * P.parNiveau) : d.cad) / (1 + mod(d, 'rythme')); }; // secondes entre deux attaques
const statsAllie = a => { const d = a.d, p = puissance(a.id), m = d.vie * (1 + mod(d, 'vie')) * (.6 + p * .4) * (1 + save.lvl * .03); a.cad = recharge1(d); a.hp = a.max ? a.hp / a.max * m : m; a.max = m; a.deg = d.deg * p * (1 + mod(d, 'att')); };
// cap : attente avant la prochaine capacité spéciale. sang : temps restant de l'épée de sang.
const faitAllie = (id, x, y) => { const a = { id, d: DEF[id], x, y, dir: 'd', pas: 0, cd: rnd(0, 1), hw: 4, ko: 0, inv: 0, cap: 2, sang: 0 }; statsAllie(a); if (!libre(x, y, 4)) { a.x = H.x; a.y = H.y; } return a; };
const faitEnnemi = (type, niv, extra = {}) => { const e = ENNEMIS[type], M = mode(); const k = (1 + (niv - 1) * PAR_NIVEAU.vie) * M.vie; return { type, niv, hp: e.vie * k, max: e.vie * k, deg: e.deg * forceCoups(niv) * M.degats, vit: e.vit * rnd(.9, 1.1), hw: 5, cd: rnd(.2, 1), wind: 0, coup: 0, bond: 0, cdFeu: 1.5, face: Math.random() < .5 ? 1 : -1, ang: 0, dort: true, kx: 0, ky: 0, flash: 0, pas: Math.random(), ...extra }; };
const tireEnnemi = d => { const l = Object.entries(ENNEMIS).filter(([, e]) => e.poids && d >= e.des); let k = Math.random() * l.reduce((t, [, e]) => t + e.poids, 0); for (const [id, e] of l) { k -= e.poids; if (k <= 0) return id; } return l[0][0]; };
const plusLoin = q => Math.min(5, q.d / 2 | 0, Math.ceil(run.base / 3)); // niveaux en plus quand on s'éloigne du départ
// Une seule quête par rêve, tirée au hasard au lancement : les flammes ou les escortes, jamais les deux.
const tireQuete = () => QUETE !== 'hasard' ? QUETE : Math.random() < .5 ? 'escortes' : 'flammes';
const vaDonjon = (seed, quete, niveau = 'normal', meduse) => {
  scene = 'donjon'; ajusteEquipe(); avant = photo(save); const G = genere(seed ?? (Math.random() * 2 ** 31 | 0)); if ((quete || tireQuete()) === 'escortes') GRECE.escortes(G); map = G.m; mw = G.w; mh = G.h; save.reves++;
  allies = []; foes = []; shots = []; lames = []; pieges = []; boues = []; poses = []; items = []; fx = []; objs = []; emos = []; const c = calc();
  Object.assign(H, { faux: 0, rcd: 0, rite: 0, tampon: 0, x: G.cells[0].cx * TS + 8, y: G.cells[0].cy * TS + 8, max: c.vie, hp: c.vie, cd: 0, dash: 0, dcd: 0, esq: c.esquives, inv: 1, dir: 'd', pierre: 0 }); rideau = null;
  run = { G, mode: MODES[niveau], base: clamp(save.lvl, ...MODES[niveau].ennemis), faille: null, failles: 0, prochaine: rnd(...FAILLE.attente), garde: null, caches: [], ouverte: false, vus: new Set(), ames: [], objets: [], tenues: [], lueurs: 0, tues: 0, t0: time, vu: new Uint8Array(mw * mh), boss: null, fini: false, chances: SECONDES_CHANCES, retour: { x: H.x, y: H.y }, lieux: new Set() };
  const base = run.base; const autres = G.cells.filter(q => q.t === 'salle');
  const premier = !Object.keys(save.defunts).length; if (premier) { objs.push({ k: 'stele', x: H.x + 28, y: H.y, choix: true, q: G.cells[0] }); G.tresors.splice(G.tresors.findIndex(t => t.k === 'stele'), 1); } // au tout premier rêve, une des tombes est au départ
  for (const t of G.tresors) objs.push({ k: t.k, x: t.x, y: t.y, q: t.q, hw: 7, choix: premier && t.k === 'stele' }); // leurs cachettes sont choisies avec la carte, dans monde-grec.js
  // Chaque lieu a ses gardiens. Près du départ ils sont moins nombreux, et les plus dangereux n'y sont pas.
  for (const q of autres) { const l = q.L.foes || []; if (!l.length) continue; const n = Math.max(2, l.length - (q.d < 2 ? 2 : q.d < 3 ? 1 : 0)) + plusDeMonde(), total = renfort(n); for (let i = 0; i < total; i++) { const k = l[i % l.length] === 'cerbere' && i >= l.length ? 'spartoi' : l[i % l.length], niv = base + plusLoin(q); foes.push(place(q, faitEnnemi(q.d >= (ENNEMIS[k].des || 0) || k === 'cerbere' ? k : 'satyre', niv, { q }))); } }
  for (const q of G.patrouilles) { const k = pick(['satyre', 'spartoi', 'harpie']), n = renfort(q.d < 3 ? 2 : 3); for (let i = 0; i < n; i++) foes.push(place(q, faitEnnemi(q.d < 2 ? 'satyre' : k, base + plusLoin(q), { q }))); }
  for (const f of foes) { f.x0 = f.x; f.y0 = f.y; }
  const bk = (1 + (base - 1) * PAR_NIVEAU.bossVie + (base - 1) ** 2 * PAR_NIVEAU.bossVie2) * run.mode.bossVie; const b = { type: 'boss', boss: true, niv: base + 2, hp: BOSS.vie * bk, max: BOSS.vie * bk, deg: BOSS.deg * (PAR_NIVEAU.bossDebut + (base - 1) * PAR_NIVEAU.bossDegats) * run.mode.bossDegats, vit: BOSS.vit, hw: 10, cd: 1.6, wind: 0, coup: 0, face: 1, dort: true, kx: 0, ky: 0, flash: 0, pas: 0, q: G.boss, x: G.boss.cx * TS + 8, y: G.boss.cy * TS, etat: 'marche' };
  b.x0 = b.x; b.y0 = b.y; foes.push(b); run.boss = b;
  save.equipe.forEach((id, i) => { const a = i / save.equipe.length * 6.28; allies.push(faitAllie(id, H.x + Math.cos(a) * 18, H.y + Math.sin(a) * 14)); });
  layer = null; flot(); camera(true); feux(); objectif(); lacher(); sauver();
  toast(Object.keys(save.defunts).length ? G.escortes ? `${ESCORTES} villageois ont chacun un fragment de clef : trouve-les et escorte-les` : `Trouve les ${G.flammes.length} flammes sacrées pour ouvrir la porte du Minotaure` : 'Grèce antique', '#ffd84a', 5000);
  if (!premier) toast(`${FONTAINES} fontaines pour te soigner ou rentrer. Si tu tombes, ${run.mode.risque ? 'tu perds tout, lueurs comprises' : 'ton butin est perdu'}`, '#8ff3ee', 6500); prepareMeduse(meduse); };
// Les fontaines : elles soignent toute l'équipe, et c'est le seul endroit d'où l'on peut rentrer au village avec son butin.
const boire = () => { H.hp = H.max; for (const a of allies) { if (a.ko) { a.ko = 0; a.x = H.x; a.y = H.y; } a.hp = a.max; } run.retour = { x: H.x, y: H.y }; SON.niveau(); emo(H, 'joie'); for (let i = 0; i < 18; i++) fx.push({ k: 'p', x: H.x + rnd(-12, 12), y: H.y, vx: rnd(-14, 14), vy: rnd(-60, -20), t: rnd(.4, .9), c: pick(['#8ff3ee', '#ffffff', '#4fb8e8']) }); 
  ouvrir('Fontaine', `<p>Ton équipe est soignée. D'ici, tu peux rentrer au village avec tout ton butin, ou continuer. Si tu tombes en route, il est perdu. Si tu rentres, ce rêve s'arrête là.</p><div class="acts"><button class="act" data-f="rentre">Rentrer au village</button><button class="act y" data-f="reste">Continuer le rêve</button></div><h3>Ton butin</h3>${butin() || '<p>Rien pour l\'instant, à part tes lueurs.</p>'}`);
  portraits(); agir(f => { fermer(); if (f === 'rentre' && !run.fini) { run.fini = true; bilan(false, true); } }); };
// Ce qui a été trouvé pendant ce rêve : les défunts, puis l'équipement.
const butin = () => { const n = {}; run.ames.forEach(i => n[i] = (n[i] || 0) + 1); return Object.entries(n).map(([i, q]) => `<div class="row"><canvas data-d="${i}"></canvas><div><strong>${DEF[i].nom}${q > 1 ? ' x' + q : ''}</strong><small>${DEF[i].desc}</small></div></div>`).join('') + run.objets.map(p => `<div class="row${dessinArme(p) ? '' : ' seul'} piece" style="--r:${rarete(p).c}">${dessinArme(p)}<div>${detail(p)}</div></div>`).join('') + run.tenues.map(k => `<div class="row piece" style="--r:${RARETES_OBJET[TENUES[k].rarete].c}"><canvas data-t="${k}"></canvas><div><strong>${TENUES[k].nom}</strong><small>Tenue ${auFeminin(TENUES[k].rarete)}, à porter au miroir de ta chambre.</small></div></div>`).join(''); };
// Les flammes sacrées : la dernière ouvre la porte de l'arène.
// Y toucher réveille l'épreuve : des gardiens arrivent en vagues, et la flamme ne tient que s'ils sont tous battus.
const etincelles = f => { for (let i = 0; i < 26; i++) fx.push({ k: 'p', x: f.x + rnd(-10, 10), y: f.y - 34, vx: rnd(-40, 40), vy: rnd(-90, -20), t: rnd(.4, 1), c: pick(['#ffd84a', '#ff9a3c', '#ffffff']) }); };
const allume = f => { if (foes.some(e => e.q === f.q && !e.mort)) { toast('Des ennemis gardent encore cette flamme'); emo(H, 'colere'); return; } f.g.on = true; f.vague = 0; f.pause = 1.2; SON.niveau(); etincelles(f); toast('La flamme vacille. Défends-la !', '#ff9a3c', 3000); };
const majFlammes = dt => { for (const f of run.G.flammes) { if (f.vague === undefined || f.on) continue; const loin = dist(f, H); if (loin > 320) { foes = foes.filter(e => e.q !== f); f.vague = undefined; f.g.on = false; toast('La flamme s\'est éteinte sans toi', '#ff9db8'); emo(H, 'triste'); continue; }
  for (const e of foes) if (e.q === f && loin < 160 && pasDe(e) > 45) place(f.q, e); // un gardien perdu dans le décor revient
  if (foes.some(e => e.q === f && !e.mort) || (f.pause -= dt) > 0) continue; f.pause = 1.2;
  if (f.vague < VAGUES) { f.vague++; const l = f.q.L.foes, niv = run.base + plusLoin(f.q); for (let i = 0, n = renfort(3 + f.vague); i < n; i++) { const e = faitEnnemi(i ? pick(['spartoi', 'satyre', l[i % l.length]]) : l[0], niv, { q: f, dort: false, cd: 1 }); let ok = false; for (let n = 0; n < 40 && !ok; n++) { const a = Math.random() * 6.28, r = rnd(60, 100); e.x = f.x + Math.cos(a) * r; e.y = f.y + Math.sin(a) * r; ok = libre(e.x, e.y, 5) && pasDe(e) < 20; } if (!ok) place(f.q, e); foes.push(e); fx.push({ k: 'o', x: e.x, y: e.y, r: 14, t: .3, c: '#ff9a3c' }); } secousse = .25; toast(`Vague ${f.vague} sur ${VAGUES}`, '#ff9a3c'); continue; }
  f.on = true; secousse = .3; SON.fin(); etincelles(f); feux(); emo(H, 'joie');
  const n = run.G.flammes.filter(e => !e.on).length; if (n) toast(n === 1 ? 'Flamme allumée. Plus qu\'une !' : `Flamme allumée. Encore ${n}`, '#ffd84a', 3600); else { ouvrePorte(); const B = run.G.boss; toast('La porte du Minotaure est ouverte, vers ' + GRECE.vers(H.x, H.y, B.cx * TS, B.cy * TS), '#e5484d', 6000); } } };
const ouvrePorte = () => { for (const l of map) for (let x = 0; x < l.length; x++) if (l[x] === 8) l[x] = 1; };
// ---------------- les failles du mode extrême ----------------
// Elles s'ouvrent au hasard, jamais pendant une flamme, une escorte ou le combat du Minotaure. Fuir assez loin les referme, sans récompense.
const occupe = () => run.garde || !run.boss.dort || dansArene(H, -6) || run.G.flammes.some(f => f.vague !== undefined && !f.on) || foes.some(f => !f.mort && !f.dort && dist(f, H) < 160);
const eclatsFaille = (f, n) => { for (let i = 0; i < n; i++) fx.push({ k: 'p', x: f.x + rnd(-8, 8), y: f.y - rnd(4, 40), vx: rnd(-70, 70), vy: rnd(-80, 10), t: rnd(.4, 1), c: pick(['#ff5af0', '#b58cff', '#ffffff']) }); };
const degage = p => { for (let j = -1; j < 6; j++) for (let i = -2; i < 3; i++) if (solide((p.x / TS | 0) + i, (p.y / TS | 0) + j)) return false; return true; }; // aucun décor devant : on doit la voir
const horde = f => { const l = (GRECE.lieu(run.G, f.x, f.y)?.L.foes || []).filter(k => k !== 'cerbere'), niv = run.base + 2; const e = faitEnnemi(pick(['spartoi', 'satyre', 'harpie', ...l]), niv, { q: f, dort: false, cd: rnd(.6, 1.4), x0: f.x, y0: f.y }); e.x = f.x; e.y = f.y;
  for (let i = 0; i < 40; i++) { const a = Math.random() * 6.28, r = rnd(12, 44), x = f.x + Math.cos(a) * r, y = f.y + Math.sin(a) * r * .8; e.x = x; e.y = y; if (libre(x, y, 5) && pasDe(e) < 25) break; e.x = f.x; e.y = f.y; } foes.push(e); fx.push({ k: 'o', x: e.x, y: e.y - 6, r: 13, t: .3, c: '#ff5af0' }); };
const majFaille = dt => { if (!run.mode.failles || run.fini || run.monde) return; const f = run.faille;
  if (!f) { if (run.failles >= FAILLE.max || (run.prochaine -= dt) > 0 || occupe()) return;
    for (let i = 0; i < 60; i++) { const a = Math.random() * 6.28, r = rnd(60, 95), p = { x: H.x + Math.cos(a) * r, y: H.y + Math.sin(a) * r, t: 0, reste: FAILLE.ennemis, etat: 'alerte', ouv: 0 }; if (!libre(p.x, p.y, 12) || pasDe(p) > 9 || !vue(H, p) || i < 45 && !degage(p)) continue; run.faille = p; run.failles++; secousse = .6; SON.aie(); SON.sol(); toast('Une faille s\'ouvre !', '#ff5af0', 3200); emo(H, 'peur'); break; } return; }
  f.t += dt; const cible = f.etat === 'ferme' ? 0 : f.etat === 'alerte' ? .15 + .85 * Math.min(1, f.t / FAILLE.alerte) : 1; f.ouv += (cible - f.ouv) * Math.min(1, 6 * dt);
  if (f.etat === 'alerte') { secousse = Math.max(secousse, .05); if (Math.random() < 12 * dt) eclatsFaille(f, 2); if (f.t >= FAILLE.alerte) { f.etat = 'horde'; f.t = 0; secousse = .5; SON.sol(); eclatsFaille(f, 30); } return; }
  if (f.etat === 'ferme') { if (f.t > .8) { run.faille = null; run.prochaine = rnd(...FAILLE.attente); } return; }
  const loin = dist(f, H) > 340; if (loin) { foes = foes.filter(e => e.q !== f); toast('La faille s\'est refermée derrière toi', '#b58cff'); f.etat = 'ferme'; f.t = 0; return; }
  while (f.reste > 0 && f.t > (FAILLE.ennemis - f.reste) * .1) { f.reste--; horde(f); } // toute la horde sort en une seconde et demie
  for (const e of foes) if (e.q === f && pasDe(e) > 45) { e.x = f.x; e.y = f.y; } // un ennemi perdu dans le décor revient
  if (!f.reste && !foes.some(e => e.q === f && !e.mort)) { f.etat = 'ferme'; f.t = 0; eclatsFaille(f, 30); SON.fin(); lueurs(FAILLE.lueurs); fxTexte(f.x, f.y - 48, '+' + FAILLE.lueurs, '#ffd84a'); toast(`Faille refermée : +${FAILLE.lueurs} lueurs`, '#ffd84a', 3600); emo(H, 'fier'); } };
// La déchirure : un trou noir étoilé, bordé de magenta, qui tremble.
const dessineFaille = f => { const o = f.ouv; if (o < .03) return; const x = Math.round(f.x), y = Math.round(f.y), h = Math.round(22 + 42 * o); g.globalAlpha = .5 * o; g.fillStyle = '#2a0a3a'; for (let j = -5; j < 6; j++) { const w = Math.round(Math.sqrt(1 - (j / 6) ** 2) * 20 * o); g.fillRect(x - w, y + j, w * 2, 1); } g.globalAlpha = 1;
  for (const [plus, c] of [[4, '#7a1fa8'], [2, '#ff5af0'], [1, '#ffd0fb'], [0, '#12061f']]) for (let j = 0; j < h; j += 2) { const u = j / h, w = Math.sin(u * 3.1416) * 17 * o + Math.sin(j * 1.7 + (time * 9 | 0)) * 1.4 * o + plus - (plus ? 0 : 1); if (w < .6) continue; const s = Math.round(Math.sin(j * .32) * 4); R(g, x + s - Math.round(w), y - j - 2, Math.round(w) * 2, 2, c); }
  for (let i = 0; i < 9; i++) { const u = (i * .137 + time * .25) % 1; if (Math.sin(u * 3.14) * 13 * o > 5) R(g, x + Math.round(Math.sin(i * 7 + time) * 5 * o), y - Math.round(u * h), i % 3 ? 1 : 2, i % 3 ? 1 : 2, i % 2 ? '#fff' : '#c79bff'); } };
// ---------------- la quête d'escorte ----------------
// Le villageois suit son chemin. Dès que des ennemis attaquent, il se met en boule et attend qu'ils soient tous battus.
const cibles = () => run.garde ? [H, ...allies, run.garde.v] : [H, ...allies];
const demande = e => { const d = e.v.d, ou = GRECE.minuscule(e.vers.L.nom); if (run.garde) { parler([[d.nom, 'Une personne à la fois ! Termine ta route, je ne bouge pas d\'ici.', d, 'surprise']], null, e.v); return; }
  parler(e.rate ? [[d.nom, 'Bon. J\'ai couru plus vite que mon ombre. On retente ?', d, 'gene']] : [[d.nom, `Il faut que je rejoigne ${ou}, vers ${GRECE.vers(e.v.x, e.v.y, e.vers.cx * TS, e.vers.cy * TS)}. J'ai un fragment de clef pour qui m'accompagne.`, d, 'question'], [d.nom, 'Si on nous attaque, je me roule en boule. Toi, tu tapes.', d, 'peur']], () => { pars(e); emo(H, 'fier'); }, e.v); };
const pars = e => { run.garde = e; Object.assign(e, { etat: 'route', i: 0, vague: 0, attaque: false, pause: .4, coince: 0, rappel: 0 }); const v = e.v; v.max = v.hp = VIE_VILLAGEOIS * forceCoups(niveauEscorte(e)) * run.mode.degats; v.inv = 0; v.boule = false;
  // Les camps posés sur la route s'écartent, hors de vue, le temps du trajet : seules les embuscades attaquent.
  const pts = e.chemin.filter((_, i) => i % 4 === 0).map(i => [i % mw * TS + 8, (i / mw | 0) * TS + 8]); e.ecartes = new Set(foes.filter(f => !f.boss && (f.q === e.vers || pts.some(([x, y]) => Math.hypot(x - f.x, y - f.y) < 150)))); ecarteCamps(e);
  toast('Suis-le et protège-le', '#7dffa0', 3400); };
const niveauEscorte = e => run.base + Math.max(plusLoin(e.de), plusLoin(e.vers));
const ecarteCamps = e => { const l = foes.filter(f => f.dort && e.ecartes.has(f) && dist(f, H) > 260); if (l.length) { run.caches.push(...l); foes = foes.filter(f => !l.includes(f)); } };
const autour = (e, f) => { const v = e.v; for (let n = 0; n < 60; n++) { const a = Math.random() * 6.28, r = rnd(65, 105); f.x = v.x + Math.cos(a) * r; f.y = v.y + Math.sin(a) * r; if (libre(f.x, f.y, 5) && pasDe(f) < 22) return; } f.x = v.x; f.y = v.y; };
const embuscade = e => { e.vague++; e.attaque = true; const l = (GRECE.lieu(run.G, e.v.x, e.v.y)?.L.foes || []).filter(k => k !== 'cerbere'), niv = niveauEscorte(e);
  for (let i = 0, n = renfort(3 + e.vague + plusDeMonde()); i < n; i++) { const f = faitEnnemi(i || !l.length ? pick(['spartoi', 'satyre', ...l.slice(0, 1)]) : pick(l), niv, { q: e, dort: false, cd: 1, proie: i % 2 === 0 }); autour(e, f); foes.push(f); fx.push({ k: 'o', x: f.x, y: f.y, r: 14, t: .3, c: '#e5484d' }); }
  secousse = .25; SON.aie(); toast(`Embuscade ${e.vague} sur ${EMBUSCADES} : protège-le !`, '#e5484d'); emo(e.v, 'peur'); emo(H, 'colere'); };
// Il est à bout, ou le héros est tombé : le villageois rentre chez lui et on peut repartir de là.
const rentre = e => { for (const f of foes) if (f.q === e) f.mort = true; run.garde = null; e.etat = 'attend'; e.rate = e.connu = true; Object.assign(e.v, { x: e.v.x0, y: e.v.y0, boule: false, dir: 'd', vuX: undefined }); };
const echoue = e => { for (let i = 0; i < 14; i++) fx.push({ k: 'f', x: e.v.x + rnd(-6, 6), y: e.v.y - rnd(0, 14), vx: rnd(-40, 40), vy: rnd(-30, 5), t: .5, d: .5, r: rnd(3, 6) }); rentre(e); SON.aie(); toast('Trop de coups : il s\'est enfui chez lui. Retourne le chercher', '#ff9db8', 4600); emo(H, 'triste'); };
const arrive = e => { const v = e.v, n = run.G.escortes.filter(q => q.etat === 'fini').length; e.etat = 'fini'; run.garde = null; Object.assign(v, { escorte: null, boule: false, x0: v.x, y0: v.y, joie: 2.2, t: 2.2, dir: 'd' });
  foes = foes.filter(f => f.q !== e.vers || !e.ecartes.has(f)); run.caches = run.caches.filter(f => f.q !== e.vers); // son village est sûr désormais
  fx.push({ k: 'clef', n, x: v.x, y: v.y - 34, t: 2.6, d: 2.6 }); SON.fin(); feux(); const reste = ESCORTES - n - 1, B = run.G.boss;
  parler([[v.d.nom, ['Entier ! Je suis entier ! Tiens, voilà ton fragment de clef.', 'On y est ! Le fragment est à toi, tu l\'as mérité.', 'Mes jambes tremblent, mais elles sont là. Prends ce fragment.'][n % 3], v.d, ['joie', 'coeur', 'gene'][n % 3]], reste ? ['', `Fragment de clef ${n + 1} sur ${ESCORTES}. ${GRECE.indice(run.G, v.m, v.x, v.y)}`] : ['', `La clef est complète ! La porte du Minotaure est vers ${GRECE.vers(H.x, H.y, B.cx * TS, B.cy * TS)}, elle clignote sur ta carte.`]], () => emo(H, 'joie'), v); };
const serrure = () => { const n = ESCORTES - run.G.escortes.filter(e => e.etat === 'fini').length; if (n) { parler([['Porte du Minotaure', `Une serrure en trois morceaux. Il te manque ${n} fragment${n > 1 ? 's' : ''} de clef.`, PIX.HERO, 'question']]); return; }
  run.ouverte = true; ouvrePorte(); secousse = .5; SON.fin(); const B = run.G.boss, x = B.cx * TS + 8, y = (B.y + B.h + 1) * TS; for (let i = 0; i < 34; i++) fx.push({ k: 'p', x: x + rnd(-24, 24), y: y - rnd(0, 40), vx: rnd(-40, 40), vy: rnd(-80, -10), t: rnd(.4, 1.1), c: pick(['#ffd84a', '#fff3b0', '#ffffff']) }); toast('La porte du Minotaure est ouverte', '#e5484d', 4000); emo(H, 'surprise'); };
const majEscortes = dt => { const e = run.garde; if (!run.G.escortes) return;
  if (!e) { if (run.caches.length) { run.calme = (run.calme || 0) + dt; const loin = f => Math.hypot(f.x0 - H.x, f.y0 - H.y) > 300, l = run.caches.filter(f => loin(f) || run.calme > 3); if (l.length) { run.caches = run.caches.filter(f => !l.includes(f)); for (const f of l) { f.x = f.x0; f.y = f.y0; f.dort = true; if (!loin(f)) for (let i = 0; i < 8; i++) fx.push({ k: 'f', x: f.x + rnd(-6, 6), y: f.y - rnd(0, 14), vx: rnd(-30, 30), vy: rnd(-25, 5), t: .5, d: .5, r: rnd(3, 6) }); } foes.push(...l); } } return; } run.calme = 0; // les camps reprennent leur place : hors de vue, ou dans un nuage de poussière au bout de 3 secondes si tu restes près d'eux
  const v = e.v; v.inv -= dt; ecarteCamps(e); const loin = dist(v, H), miens = foes.filter(f => f.q === e && !f.mort);
  for (const f of miens) if (loin < 200 && pasDe(f) > 45) autour(e, f); // un ennemi perdu dans le décor revient
  if (miens.length || foes.some(f => !f.mort && !f.dort && !f.boss && dist(f, v) < 120)) { v.boule = true; e.pause = .7; return; }
  if (e.attaque) { e.attaque = false; toast(e.vague < EMBUSCADES ? 'Repoussés ! Il se relève' : 'La voie est libre', '#7dffa0'); emo(v, 'joie'); }
  if ((e.pause -= dt) > 0) return; v.boule = false; e.rappel -= dt;
  if (loin > (e.attend ? 80 : 130)) { e.attend = true; regarde(v, H.x - v.x, H.y - v.y); if (e.rappel <= 0) { e.rappel = 9; toast('Le villageois t\'attend', '#7dffa0'); emo(v, 'question'); } return; } e.attend = false;
  if (e.vague < EMBUSCADES && e.i >= e.embuscades[e.vague]) { embuscade(e); v.boule = true; return; }
  // Il vise le point le plus loin de son chemin qu'il peut rejoindre tout droit.
  const L = e.chemin, pt = i => [L[i] % mw * TS + 8, (L[i] / mw | 0) * TS + 9], droit = (x, y) => { const n = Math.ceil(Math.hypot(x - v.x, y - v.y) / 5); for (let i = 1; i <= n; i++) if (!libre(v.x + (x - v.x) * i / n, v.y + (y - v.y) * i / n, 5)) return false; return true; };
  let k = Math.min(L.length - 1, e.i + 1); if (e.coince < .5) for (let i = Math.min(L.length - 1, e.i + 6); i > k; i--) if (droit(...pt(i))) { k = i; break; }
  const [x, y] = pt(k), d = Math.hypot(x - v.x, y - v.y) || 1, s = Math.min(d, 46 * dt), ax = v.x, ay = v.y; regarde(v, x - v.x, y - v.y); bouge(v, (x - v.x) / d * s, (y - v.y) / d * s);
  if (Math.hypot(v.x - ax, v.y - ay) < s * .3 && d > 2) { if ((e.coince += dt) > 2) { v.x = x; v.y = y; e.coince = 0; } } else e.coince = Math.max(0, e.coince - dt * .3);
  let pres = 1e9; for (let i = e.i, n = Math.min(L.length - 1, e.i + 7); i <= n; i++) { const [a, b] = pt(i), z = Math.hypot(a - v.x, b - v.y); if (z <= pres || z < 5) { pres = z; e.i = i; } } // son avancée : le point du chemin le plus proche, même s'il a coupé un virage
  if (e.i >= L.length - 1 && Math.hypot(pt(L.length - 1)[0] - v.x, pt(L.length - 1)[1] - v.y) < 8) arrive(e); };
const feux = () => { if (run.G.escortes) { const n = run.G.escortes.filter(e => e.etat === 'fini').length, im = PIX.clef(n), c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); $('feux').replaceChildren(c); $('feux').setAttribute('aria-label', `Fragments de clef : ${n} sur ${ESCORTES}`); return; }
  const n = run.G.flammes.filter(f => f.on).length; $('feux').innerHTML = run.G.flammes.map((f, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join(''); $('feux').setAttribute('aria-label', `Flammes allumées : ${n} sur ${run.G.flammes.length}`); };
// La toute première tombe ouverte, où qu'elle soit : le joueur choisit une classe, et le hasard lui donne un de ses communs. Fermer sans choisir laisse la tombe intacte.
const communs = k => DEFUNTS.filter(d => d.classe === k && d.rarete === 'commun');
const choixClasse = o => { ouvrir('Quelle classe t\'appelle ?', '<p>Ta première invocation sera tirée au hasard parmi les communs de la classe choisie. Tu trouveras les autres en rêve.</p>' + Object.entries(CLASSES).map(([k, c]) => `<button class="mode classe" data-f="classe" data-v="${k}" style="--c:${c.c}"><strong>${c.nom}</strong><span>${c.dit}</span><span class="duo">${communs(k).map(d => `<span><canvas data-d="${d.id}"></canvas>${d.nom}</span>`).join('<i>ou</i>')}</span></button>`).join(''));
  portraits(); agir((f, v) => { if (f !== 'classe' || o.fait) return; for (const e of objs) e.choix = false; o.id = pick(communs(v)).id; fermer(); ouvre(o); }); };
const ouvre = o => { if ([...foes, ...run.caches].some(f => f.q === o.q && !f.mort)) { toast('Des ennemis la gardent encore'); emo(H, 'colere'); return; } if (o.choix && !o.id) { choixClasse(o); return; } o.fait = true;
  const n = 12 + (Math.random() * 10 | 0), reste = objs.filter(e => e.k === o.k && !e.fait).length, nom = o.k === 'stele' ? 'tombe' : 'coffre'; lueurs(n); fxTexte(o.x, o.y - 26, `+${n}`, '#ffd84a');
  if (o.k === 'stele') { const id = o.id || tirage(); for (let i = 0; i < 14; i++) fx.push({ k: 'p', x: o.x, y: o.y - 8, vx: rnd(-40, 40), vy: rnd(-60, 0), t: .7, c: '#8ff3ee' }); gagneDefunt(id, o.x, o.y + 12); objectif(); } else { SON.prend(); gagneObjet(); if (Math.random() < BUTIN_TENUE.coffre && gagneTenue()) return; }
  if (o.id) toast('Il se bat à tes côtés. À toi de frapper avec la faux', '#fff', 4500); else toast(reste ? `Encore ${reste} ${nom}${reste > 1 ? 's' : ''} à trouver` : o.k === 'stele' ? 'C\'était la dernière tombe' : 'C\'était le dernier coffre', '#fff', 3800); };
const lueurs = n => { save.lueurs += n; if (run) run.lueurs += n; };
// Un objet neuf : la rareté d'abord (chances dans MODES, ou BUTIN_ENNEMI), puis arme ou armure, puis ses bonus et ses effets au hasard.
const melange = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const k = Math.random() * (i + 1) | 0; [l[i], l[k]] = [l[k], l[i]]; } return l; };
const tireObjet = d => { const P = d === 'ennemi' ? BUTIN_ENNEMI.raretes : mode()[d]; let k = Math.random() * RANGS.reduce((t, r) => t + P[r], 0), rar = RANGS.find(r => (k -= P[r]) < 0) || RANGS[1]; const type = pick(['arme', 'armure']);
  const id = pick(Object.keys(OBJETS).filter(i => OBJETS[i].rarete === rar && OBJETS[i].type === type && !OBJETS[i].depart)), r = RARETES_OBJET[rar];
  return { u: Date.now().toString(36) + '-' + (Math.random() * 1e9 | 0).toString(36), id, s: melange(choixDe(BONUS, id)).slice(0, r.bonus), m: melange(choixDe(EFFETS, id)).slice(0, r.effets), n: 0 }; };
// Une tenue que l'on n'a pas encore : la rareté d'abord, parmi celles où il en reste. Rien quand la garde-robe est complète.
const auFeminin = r => r === 'commun' ? 'commune' : RARETES_OBJET[r].nom.toLowerCase();
const tireTenue = () => { const l = Object.keys(TENUES).filter(k => TENUES[k].rarete && !save.tenues.includes(k)), R = RANGS.filter(r => l.some(k => TENUES[k].rarete === r)); let k = Math.random() * R.reduce((t, r) => t + BUTIN_TENUE.raretes[r], 0);
  const rar = R.find(r => (k -= BUTIN_TENUE.raretes[r]) < 0) || R[0]; return rar ? pick(l.filter(i => TENUES[i].rarete === rar)) : null; };
const gagneTenue = k => { if (!k || save.tenues.includes(k)) k = tireTenue(); if (!k) return false; const T = TENUES[k], r = RARETES_OBJET[T.rarete]; save.tenues.push(k); if (run) run.tenues.push(k); SON.fin(); emo(H, 'coeur');
  for (let i = 0; i < 24; i++) fx.push({ k: 'p', x: H.x + rnd(-10, 10), y: H.y - 6, vx: rnd(-45, 45), vy: rnd(-90, -20), t: rnd(.4, 1), c: pick([r.c, '#ffffff']) });
  toast(`Nouvelle tenue : ${T.nom} (${auFeminin(T.rarete)}). Rentre avec pour la porter au miroir`, r.c, 5200); sauver(); return true; };
const gagneObjet = (d = 'coffre', p = tireObjet(d)) => { const O = OBJETS[p.id], r = rarete(p); save.sac.push(p); if (run) run.objets.push(p); const mieux = !!OBJETS[porte1(O.type).id].depart; if (mieux) { save[O.type] = p.u; const v = calc().vie; H.hp += Math.max(0, v - H.max); H.max = v; }
  emo(H, rang(p) > 1 ? 'surprise' : 'joie', 1.6); if (rang(p) > 1) { SON.fin(); for (let i = 0; i < 24; i++) fx.push({ k: 'p', x: H.x + rnd(-10, 10), y: H.y - 6, vx: rnd(-45, 45), vy: rnd(-90, -20), t: rnd(.4, 1), c: pick([r.c, '#ffffff']) }); }
  toast(`${O.nom} (${r.nom.toLowerCase()}) ${mieux ? 'sur toi' : 'dans ton sac, à comparer au garage'}`, r.c, 4600); sauver(); };

// champ de distance vers le héros : les ennemis et l'équipe contournent les murs
let field = null, fT = 0;
const flot = () => { field = new Int16Array(mw * mh).fill(-1); const sx = H.x / TS | 0, sy = H.y / TS | 0, q = [sx + sy * mw]; field[q[0]] = 0; for (let i = 0; i < q.length; i++) { const p = q[i]; if (field[p] > 45) break; const x = p % mw, y = p / mw | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (!solide(a, b) && field[a + b * mw] < 0) { field[a + b * mw] = field[p] + 1; q.push(a + b * mw); } } } };
const versHeros = e => { const x = e.x / TS | 0, y = e.y / TS | 0, f = (a, b) => a < 0 || b < 0 || a >= mw || b >= mh ? -1 : field[a + b * mw]; let bd = f(x, y), bx = H.x, by = H.y; if (bd < 0) bd = 999; if (bd > 1) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = f(x + dx, y + dy); if (v >= 0 && v < bd) { bd = v; bx = (x + dx) * TS + 8; by = (y + dy) * TS + 9; } } const l = Math.hypot(bx - e.x, by - e.y) || 1; return [(bx - e.x) / l, (by - e.y) / l]; };
const pasDe = e => { const v = field[(e.x / TS | 0) + (e.y / TS | 0) * mw]; return v < 0 ? 999 : v; };

// ---------------- combat ----------------
const fxTexte = (x, y, s, c) => fx.push({ k: 't', x: x - s.length * 2, y, vy: -16, t: .8, s: String(s), c });
// o : un coup venu de l'équipement, { c: couleur, k: force du recul }. Ses dégâts rapprochés s'additionnent en un seul nombre.
const blesse = (f, n, src, o) => { if (f.mort || f.hp <= 0) return; if (f.boss && f.dort || f.air > 0) return; n = n * rnd(.88, 1.12); f.hp -= n; if (f.flash < -.22) f.flash = .07; f.dort = false;
  if (o && f.note?.t > .4) { f.note.n += n; f.note.s = String(Math.round(f.note.n)); } else { fxTexte(f.x + rnd(-4, 4), f.y - (f.boss ? 46 : 24), Math.max(1, Math.round(n)), src === H ? '#fff' : o ? o.c : '#8ff3ee'); if (o) { f.note = fx[fx.length - 1]; f.note.n = n; } }
  if (!f.boss && !(o && !o.k)) { const l = dist(f, src) || 1, k = o ? o.k : src === H ? 130 : 35; f.kx = (f.x - src.x) / l * k; f.ky = (f.y - src.y) / l * k; } if (src === H) SON.touche(); if (f.hp <= 0) meurt(f); };
const meurt = f => { f.mort = true; run.tues++; for (let i = 0; i < (f.boss ? 50 : 9); i++) fx.push({ k: 'p', x: f.x, y: f.y - 8, vx: rnd(-60, 60), vy: rnd(-80, 10), t: rnd(.4, f.boss ? 1.4 : .7), c: pick(f.boss ? ['#7b2d8e', '#17133a', '#fff'] : ENNEMIS[f.type].eclats) });
  if (f.boss) return f.meduse ? victoireMeduse(f) : victoire(f);
  const k = Math.random(); if (k < .32) items.push({ k: 'lueur', x: f.x, y: f.y, n: Math.round(LUEURS_ENNEMI(f.niv) * run.mode.lueurs) }); if (f.type === 'cerbere') secousse = .3; if (Math.random() < BUTIN_ENNEMI.ame) items.push({ k: 'ame', x: f.x + 6, y: f.y, id: tirage(BUTIN_ENNEMI.defunts) }); if (Math.random() < BUTIN_ENNEMI.objet) items.push({ k: 'objet', x: f.x - 6, y: f.y, p: tireObjet('ennemi') }); if (Math.random() < BUTIN_TENUE.ennemi) { const id = tireTenue(); if (id) items.push({ k: 'tenue', x: f.x, y: f.y + 5, id }); } };
const frappeCible = (c, n) => { if (c.pierre > 0) n *= MEDUSE.peau; if (c === H) { if (H.inv > 0 || H.dash > 0) return; H.hp -= n; H.inv = .55; secousse = .15; SON.aie(); fxTexte(H.x, H.y - 28, Math.round(n), '#ff9db8'); if (H.hp <= 0) tombe(); else { surCoup(); if (H.hp < H.max * .3 && !H.effroi) { H.effroi = true; emo(H, 'peur'); } } } else if (run.garde && c === run.garde.v) { if (c.inv > 0) return; n *= c.boule ? .5 : 1; c.hp -= n; c.inv = .3; fxTexte(c.x, c.y - 28, Math.max(1, Math.round(n)), '#ffd84a'); if (c.hp <= 0) echoue(run.garde); } else { if (c.ko || c.inv > 0) return; c.hp -= n * (1 - mod(c.d, 'def')); c.inv = .3; if (c.hp <= 0) { emo(H, 'triste'); c.hp = 0; c.ko = 18; c.mort = c.d.mini; c.geste = c.prevu = null; c.sang = 0; fx.push({ k: 'o', x: c.x, y: c.y - 6, r: 14, t: .3, c: '#8ff3ee' }); } } };
const tombe = () => { if (run.fini) return; run.fini = true; H.hp = 0; fige = 1.1; const r = run; setTimeout(() => { if (run !== r || scene !== 'donjon') return; run.chances > 0 ? seReleve() : bilan(false); }, 1000); };
// Seconde chance (SECONDES_CHANCES) : retour à la dernière fontaine. Les ennemis regagnent leur camp, et le Minotaure retrouve ses forces.
const seReleve = () => { if (run.monde) quitteAntre(); run.chances--; run.fini = false; if (run.garde) rentre(run.garde); foes = foes.filter(f => !run.G.flammes.includes(f.q)); for (const f of run.G.flammes) if (!f.on && f.vague !== undefined) { f.vague = undefined; f.g.on = false; } Object.assign(H, { ...run.retour, hp: H.max, inv: 1.5, dash: 0, faux: 0, rite: 0 }); shots = []; lames = []; pieges = []; boues = []; poses = []; const b = run.boss; if (!b.dort) { foes = foes.filter(f => f === b || f.q !== b.q); Object.assign(b, { hp: b.max, dort: true, rage: false, etat: 'marche', cd: 1.6, wind: 0, x: b.x0, y: b.y0 }); for (const l of map) for (let x = 0; x < l.length; x++) if (l[x] === 3) l[x] = 1; }
  for (const f of foes) if (!f.mort && !f.dort && f !== b) Object.assign(f, { dort: true, x: f.x0 ?? f.x, y: f.y0 ?? f.y, wind: 0, kx: 0, ky: 0 }); allies.forEach((a, i) => Object.assign(a, { ko: 0, hp: a.max, x: H.x + (i % 2 ? 9 : -9), y: H.y + 6 })); flot(); camera(true);
  toast(run.chances ? 'Tu te relèves. Encore une chance après celle-ci' : 'Tu te relèves. C\'est ta dernière chance', '#ff9db8', 4200); emo(H, 'gene'); };
const victoire = b => { run.fini = true; run.gagne = true; for (const f of foes) if (!f.mort) { f.mort = true; } shots = []; lames = []; pieges = []; boues = []; poses = []; for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) if (map[y][x] === 3) map[y][x] = 1; secousse = .6; SON.fin(); save.victoires++; lueurs(Math.round(LUEURS_BOSS(run.base) * run.mode.lueurs)); gagneDefunt(tirage(BOSS.defunts), b.x, b.y); if (Math.random() < .6) gagneObjet('boss'); if (Math.random() < BUTIN_TENUE.boss) gagneTenue(); avant = null; sauver(); emo(H, 'joie', 3.4); setTimeout(() => bilan(true), 3600); };
const allieKo = () => allies.filter(a => a.ko);
// La faux spectrale apparaît, balaie tout l'arc touché, et se dissipe.
// Son dessin et ses effets dépendent de l'arme portée et de sa rareté (armes-heros.js) ; à +10, une onde s'ajoute.
const sortFaux = () => { H.sens = -H.sens; H.faux = H.fauxD; SON.faux(); const p = porte1('arme'), r = calc().portee, k = OBJETS[p.id].rarete; if (PIX.armes.style(p.id).sol) { const d = k === 'legendaire' ? .85 : .6; fx.push({ k: 'arme', id: p.id, x: H.x, y: H.y, l: r + 4, t: d, d }); } if (p.n >= 10) fx.push({ k: 'dix', id: p.id, x: H.x, y: H.y, l: r, t: .45, d: .45 }); };
const teinte = () => PIX.armes.style(porte1('arme').id);
const angleFaux = () => { const q = 1 - H.faux / H.fauxD, p = Math.min(1, q / .6), e = 1 - (1 - p) ** 2, sens = H.sens, amp = 1.95, a = Math.atan2(H.ay, H.ax); return { q, sens, debut: a - sens * amp, z: a + sens * amp * (2 * e - 1) }; };
const majFaux = dt => { if (H.faux <= 0) return; H.faux -= dt; if (H.faux > 0) return; H.faux = .0001; const { z } = angleFaux(), r = calc().portee; H.faux = 0; for (let i = 0; i < 7; i++) fx.push({ k: 'p', x: H.x + Math.cos(z) * r * i / 6, y: H.y - 6 + Math.sin(z) * r * i / 6, vx: rnd(-12, 12), vy: rnd(-45, -20), t: rnd(.2, .45), c: pick(teinte().bouts) }); };
const entaille = f => { const y = f.y - (f.boss ? 16 : 9); fx.push({ k: 'c', x: f.x, y, a: Math.atan2(H.ay, H.ax) + H.sens * .8, l: 17, t: .26, d: .26, c: teinte().t[1] }); for (let i = 0; i < 5; i++) fx.push({ k: 'p', x: f.x, y, vx: H.ax * 60 + rnd(-45, 45), vy: H.ay * 60 + rnd(-60, 20), t: rnd(.15, .35), c: pick(teinte().bouts) }); };
// L'esquive : il plonge (DASH secondes), laisse des silhouettes derrière lui, puis freine en glissant s'il ne repart pas.
const DASH = .2, poseDash = () => H.dash > DASH * .7 ? 'd0' : 'd1';
const nuage = (n, force) => { const c = Math.atan2(-H.ay, -H.ax); for (let i = 0; i < n; i++) { const a = c + rnd(-1, 1), q = rnd(.2, 1) * force, t = rnd(.25, .5); fx.push({ k: 'f', x: H.x + rnd(-3, 3), y: H.y - 1, vx: Math.cos(a) * q, vy: Math.sin(a) * q * .6 - 8, t, d: t, r: rnd(2, 4) }); } };
const majHeros = (dt, C) => { let [x, y] = axe(); const v = Math.hypot(x, y); if (H.cd > 0 && H.cd <= dt && scene === 'donjon') SON.pret(); H.cd -= dt; majEsquives(dt, C); H.rcd -= dt; H.tampon -= dt; H.inv -= dt; H.swing -= dt; H.glisse -= dt; majFaux(dt); if (inp.tap) H.tampon = .3;
  if (H.rite > 0) { H.rite -= dt; if (!H.riteFait && H.rite <= RITE - TOUCHE_SOL) { H.riteFait = true; reveil(C); } inp.b = inp.c = false; return; }
  if (H.pierre > 0) { H.pierre -= dt; H.tampon = 0; inp.b = inp.c = false; if (H.pierre <= 0) degele(H); return; }
  if (v > .1 && H.dash <= 0) { H.ax = x / v; H.ay = y / v; if (H.swing <= 0) regarde(H, x, y); }
  if (scene === 'donjon') { if (inp.b && H.esq > 0 && H.dash <= 0) { H.dash = DASH; H.trace = 0; H.esq--; if (H.dcd <= 0) H.dcd = attente().esquive; surEsquive(C); regarde(H, H.ax, H.ay); nuage(10, 60); for (let i = -2; i < 3; i++) fx.push({ k: 'z', x: H.x - H.ay * i * 5 - H.ax * rnd(14, 28), y: H.y - 10 + H.ax * i * 5 - H.ay * rnd(14, 28), dx: H.ax, dy: H.ay, l: rnd(16, 28), t: .26, d: .26 }); SON.esq(); }
    if (inp.c && H.rcd <= 0 && H.dash <= 0) { H.rcd = attente().reveil; H.rite = RITE; H.riteFait = false; H.faux = 0; SON.appel(); } }
  inp.b = inp.c = false;
  if (H.dash > 0) { H.dash -= dt; bouge(H, H.ax * 210 * dt, H.ay * 210 * dt); H.trace -= dt; if (H.trace <= 0) { H.trace = .06; fx.push({ k: 'd', x: H.x, y: H.y, dir: H.dir, fr: poseDash(), t: .3, d: .3 }); }
    if (H.dash <= 0) { H.glisse = v > .1 ? 0 : .14; nuage(5, 30); } } else { const s = C.vit * (H.swing > 0 ? .55 : 1) * dt; bouge(H, x * s, y * s); }
  if (scene === 'donjon' && H.tampon > 0 && H.cd <= 0 && H.dash <= 0 && H.rite <= 0 && !cibleA) { H.tampon = 0; H.cd = attente().attaque; H.swing = .3; let t = null, bd = C.portee + 14; for (const f of foes) if (!f.mort) { const d = dist(f, H) - (f.boss ? 8 : 0); if (d < bd) { bd = d; t = f; } }
    if (t) { const l = dist(t, H) || 1; H.ax = (t.x - H.x) / l; H.ay = (t.y - H.y) / l; } regarde(H, H.ax, H.ay); sortFaux(); surAttaque(C); let touche = 0; for (const f of foes) if (!f.mort) { const dx = f.x - H.x, dy = f.y - H.y, l = Math.hypot(dx, dy) || 1; if (l - (f.boss ? 10 : 0) < C.portee && (l < 10 || (dx * H.ax + dy * H.ay) / l > -.35)) { touche++; entaille(f); blesse(f, C.deg, H); } }
    if (touche) { gel = .07; secousse = Math.max(secousse, .1); } } };
// ---------------- les effets de l'équipement ----------------
// Tous les réglages (nombre, force) sont dans EFFETS, dans donnees.js.
// Plusieurs projectiles d'une même salve sur un même ennemi : le premier frappe plein, les suivants à SUITE.
const parSalve = (l, f) => { const n = l.salve.has(f); l.salve.add(f); return l.deg * (n ? SUITE : 1); };
const VIOLET = '#cdbcff', OS = '#fff0c8';
const lame = (x, y, a, v, t, deg, o = {}) => lames.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t, deg, phase: Math.random() * 16, vus: new Map(), id: porte1('arme').id, ...o });
// Au coup de faux : la faux lancée, la ronde et la pluie partent ensemble.
const surAttaque = C => { const salve = new Set(), x = H.x, y = H.y - 7, a = Math.atan2(H.ay, H.ax), d = effet('droite'), n = effet('cercle'), p = effet('pluie');
  if (d) lame(x, y, a, 190, .85, C.deg * d);
  for (let i = 0; i < n; i++) lame(x, y, 0, 0, 5, C.deg * EFFETS.cercle.force, { cx: x, cy: y, a: a + i / n * 6.283, age: 0 });
  for (let i = 0; i < p; i++) lame(x, y, Math.random() * 6.283, 165, .6, C.deg * EFFETS.pluie.force, { une: true, salve }); };
// À l'esquive : les os partent en étoile, le premier vers l'ennemi le plus proche, et les cercueils restent au point de départ.
const surEsquive = C => { const salve = new Set(), boum = new Set(), n = effet('os'), c = effet('cercueil'); if (n) { let t = null, m = 110; for (const f of foes) if (!f.mort && !f.dort && dist(f, H) < m) { m = dist(f, H); t = f; } const a = t ? Math.atan2(t.y - H.y, t.x - H.x) : Math.random() * 6.283; for (let i = 0; i < n; i++) lame(H.x, H.y - 7, a + i / n * 6.283, 170, .6, C.deg * EFFETS.os.force, { une: true, os: true, salve }); }
  for (let i = 0; i < c; i++) { const q = (i - (c - 1) / 2) * 19, p = { x: H.x - H.ay * q, y: H.y + H.ax * q, t: 12, pose: .2, deg: C.deg * EFFETS.cercueil.force, salve: boum }; if (!libre(p.x, p.y, 5)) { p.x = H.x; p.y = H.y; } pieges.push(p); } if (pieges.length > 12) pieges.splice(0, pieges.length - 12); };
// Quand le héros est touché : l'onde de choc repousse (sauf le Minotaure, trop lourd), et les invocations debout récupèrent.
const surCoup = () => { const r = effet('onde'), s = effet('partage');
  if (r) { fx.push({ k: 'o', x: H.x, y: H.y - 6, r, t: .3, c: VIOLET }, { k: 'o', x: H.x, y: H.y - 6, r: r * .7, t: .25, c: '#fff' }); for (const f of foes) if (!f.mort && !f.boss && dist(f, H) < r) { const l = dist(f, H) || 1; f.kx = (f.x - H.x) / l * 330; f.ky = (f.y - H.y) / l * 330; f.bond = 0; } }
  if (s) for (const a of allies) if (!a.ko) soigne(a, a.max * s); };
const majEsquives = (dt, C) => { H.esq = Math.min(H.esq, C.esquives); if (H.esq >= C.esquives) return; H.dcd -= dt; if (H.dcd <= 0) { H.esq++; if (H.esq < C.esquives) H.dcd = attente().esquive; } };
const explose = p => { p.t = 0; secousse = Math.max(secousse, .15); SON.sol(); eclats(p.x, p.y - 8, 14, ['#8a5a3c', '#ffd84a', '#ff8a3c', VIOLET], 80); fx.push({ k: 'x', x: p.x, y: p.y, t: .7, d: .7 }, { k: 'o', x: p.x, y: p.y - 4, r: 38, t: .3, c: '#ffd84a' }); for (const f of foes) if (!f.mort && dist(f, p) < 38 + (f.boss ? 9 : 0)) blesse(f, parSalve(p, f), p, { c: '#ffd84a', k: 110 }); };
const majEffets = dt => { if (!lames.length && !pieges.length) return; const la = foes.filter(f => !f.mort && !(f.boss && f.dort) && dist(f, H) < 300);
  for (const p of pieges) { p.t -= dt; if ((p.pose -= dt) <= 0 && p.t > 0 && la.some(f => !f.mort && dist(f, p) < (f.boss ? 22 : 14))) explose(p); }
  for (const l of lames) { l.t -= dt; if (l.cx === undefined) { l.x += l.vx * dt; l.y += l.vy * dt; if (solide(l.x / TS | 0, (l.y + 5) / TS | 0)) { l.t = 0; continue; } } else { l.age += dt; l.a += 4.4 * dt; const r = 16 + l.age * 12; l.x = l.cx + Math.cos(l.a) * r; l.y = l.cy + Math.sin(l.a) * r * .9; }
    for (const f of la) { if (f.mort || Math.hypot(f.x - l.x, f.y - (f.boss ? 14 : 7) - l.y) > (f.boss ? 24 : l.os ? 10 : 13)) continue; const vu = l.vus.get(f); if (vu !== undefined && (l.cx === undefined || vu - l.t < 1.2)) continue; l.vus.set(f, l.t); const c = l.os ? OS : teinte().t[0]; eclats(l.x, l.y, 2, [c, '#fff']); blesse(f, l.une ? parSalve(l, f) : l.deg, l, { c, k: 45 }); if (l.une) { l.t = 0; break; } } }
  lames = lames.filter(l => l.t > 0); pieges = pieges.filter(p => p.t > 0); };
// Le Réveil : le héros lève les mains, touche le sol (TOUCHE_SOL), et l'onde relève et soigne à cet instant.
const RITE = 1, TOUCHE_SOL = .32;
const soigne = (c, n) => { const v = Math.min(c.max - c.hp, n); c.hp += v; if (v >= 1) fxTexte(c.x, c.y - 22, '+' + Math.round(v), '#7dffa0'); if (c !== H) fx.push({ k: 'v', e: c, t: .6, d: .6 }); };
const reveil = C => { SON.reveil(); secousse = Math.max(secousse, .15); fx.push({ k: 'r', x: H.x, y: H.y, t: .95, d: .95 });
  for (let i = 0; i < 9; i++) { const a = i * .7 + rnd(-.2, .2), r = rnd(20, 48), x = H.x + Math.cos(a) * r, y = H.y + Math.sin(a) * r; if (!solide(x / TS | 0, y / TS | 0)) fx.push({ k: 'h', x, y, t: .85, d: .85 }); }
  eclats(H.x + (H.dir === 'l' ? -9 : 9), H.y, 14, ['#8ff3ee', '#fff', '#5fe0d8'], 60); soigne(H, C.soinHeros);
  for (const a of allies) { if (a.mort) continue; if (a.ko) { a.ko = 0; a.hp = a.max * C.releve; const z = rnd(0, 6.28); a.x = H.x + Math.cos(z) * 24; a.y = H.y + Math.sin(z) * 20; if (!libre(a.x, a.y, 4)) { a.x = H.x; a.y = H.y; } a.inv = 1; fx.push({ k: 'v', e: a, t: .8, d: .8, fort: true }); } else soigne(a, a.max * .3 * C.soin); }
  if (run.garde && dist(run.garde.v, H) < 90) soigne(run.garde.v, run.garde.v.max * .2);
  for (const f of foes) if (!f.mort && dist(f, H) < 56) blesse(f, C.reveil, H); };
// ---------------- les invocations ----------------
// Un coup porté par une invocation : bonus dans le dos, coup critique, épée de sang.
const face = f => f.wind > 0 || f.coup > 0 || f.bond > 0 ? f.cible : f.vers; // celui que l'ennemi regarde
const deDos = (a, f) => { const c = face(f); if (!c) return (a.x - f.x) * (f.face || 1) < 0; if (c === a) return false; const l = (dist(c, f) || 1) * (dist(a, f) || 1); return ((c.x - f.x) * (a.x - f.x) + (c.y - f.y) * (a.y - f.y)) / l < -.1; };
const coup = (a, f, k = 1) => { if (f.mort) return; let n = a.deg * k; const d = a.d, y = f.y - (f.boss ? 58 : 34); if (a.sang > 0) n *= 1 + POUVOIRS.sang.degats;
  if (mod(d, 'dos') && deDos(a, f)) { n *= 1 + mod(d, 'dos'); fx.push({ k: 'c', x: f.x, y: f.y - 9, a: .8, l: 13, t: .22, d: .22 }); }
  if (Math.random() < mod(d, 'crit')) { n *= CRITIQUE; fxTexte(f.x, y, 'CRIT!', '#ffd84a'); fx.push({ k: 'e', x: f.x, y: f.y - 8, t: .25, d: .25, c: '#ffd84a' }); }
  blesse(f, n, a); };
const vises = () => foes.filter(f => !f.mort && !(f.air > 0) && !(f.boss && f.dort));
const enArc = (a, ang, r, ouv) => vises().filter(f => { const l = dist(f, a), z = Math.atan2(f.y - a.y, f.x - a.x) - ang; return l - (f.boss ? 10 : 0) < r && (l < 9 || Math.abs(Math.atan2(Math.sin(z), Math.cos(z))) < ouv); });
const enLigne1 = (a, ang, l, w) => vises().filter(f => { const x = f.x - a.x, y = f.y - a.y, u = x * Math.cos(ang) + y * Math.sin(ang), v = Math.abs(y * Math.cos(ang) - x * Math.sin(ang)), g = f.boss ? 10 : 0; return u > -6 && u < l + g && v < w + g; });
const tire = (a, ang, v, k, mult, o = {}) => { const s = { x: a.x + Math.cos(ang) * 8, y: a.y - 7 + Math.sin(ang) * 8, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, k, mult, src: a, vus: new Set(), r: 9, t: 1.2, ...o }; shots.push(s); return s; };
const eventail = (n, ouv) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * ouv);
const ELEMENTS = { feu: ['#ff7a2c', '#ffd84a'], glace: ['#7fd8ff', '#ffffff'], foudre: ['#ffe45a', '#ffffff'] };
// d = durée du geste, a = moment où le coup part, f = ce qu'il fait.
const ATTAQUES = {
  guerrier: { d: .36, a: .12, f: (a, z) => enLigne1(a, z, 33, 8).forEach(f => coup(a, f)) },
  barbare: { d: .34, a: .1, f: (a, z) => enArc(a, z, 23, 1.3).forEach(f => coup(a, f)) },
  boxeur: { d: .25, a: .06, f: (a, z) => { const P = POUVOIRS.gants, l = enArc(a, z, 23, 1.4); l.forEach(f => coup(a, f)); for (const e of eventail(P.nombre, .6)) tire(a, z + e, 150, 'gant', P.force, { t: .55, perce: true, r: 11, vus: new Set(l) }); } },
  mercenaire: { d: .75, a: .31, f: (a, z) => { enLigne1(a, z, 53, 15).forEach(f => coup(a, f)); const c = Math.cos(z), s = Math.sin(z); secousse = Math.max(secousse, .12); SON.sol();
    for (const [n, r] of [16, 33, 50].entries()) { const x = a.x + c * r, y = a.y + s * r; if (solide(x / TS | 0, y / TS | 0)) continue; boues.push({ x, y, n, t: POUVOIRS.boue.duree, d: POUVOIRS.boue.duree }); eclats(x, y, 6, ['#7a5232', '#a87848', '#5f3d26'], 70); } fx.push({ k: 'x', x: a.x + c * 34, y: a.y + s * 34, t: .8, d: .8 }); if (boues.length > 24) boues.splice(0, boues.length - 24); } },
  marc: { d: .34, a: .08, f: (a, z) => { for (const e of eventail(POUVOIRS.rayons.nombre, .42)) tire(a, z + e, 240, 'rayon', POUVOIRS.rayons.force, { t: .6, perce: true, r: 10 }); } },
  assassin: { d: .3, a: .08, f: (a, z) => enArc(a, z, 21, .9).forEach((f, i) => i || coup(a, f)) },
  archer: { d: .3, a: .08, f: (a, z) => tire(a, z, 210, 'fleche2', 1) },
  arbaletrier: { d: .45, a: .12, f: (a, z) => { tire(a, z, 290, 'carreau', 1, { t: 3, perce: true, passe: true, r: 13 }); SON.corde(); } },
  sorcier: { d: .4, a: .1, prep: G => { G.el = pick(Object.keys(ELEMENTS)); G.c = ELEMENTS[G.el]; }, f: (a, z, t, G) => tire(a, z, 150, 'sort', 1, { el: G.el, cs: G.c, sur: f => brule(a, f, G) }) },
  mageblanc: { d: .36, a: .12, f: (a, z) => enArc(a, z, 25, 1.2).forEach(f => { coup(a, f); eclats(f.x, f.y - 8, 5, ['#ffffff', '#ffd84a']); }) },
  magenoir: { d: .34, a: .1, prep: (G, a) => { G.sang = a.sang > 0; }, f: (a, z) => enArc(a, z, a.sang > 0 ? 28 * POUVOIRS.sang.portee : 28, a.sang > 0 ? 1.8 : 1.3).forEach(f => coup(a, f)) },
  necromancien: { d: .5, a: .12, f: (a, z, t) => { if (t.mort) return; coup(a, t); fx.push({ k: 'drain', x: t.x, y: t.y, e: a, t: .45, d: .45 }); a.hp = Math.min(a.max, a.hp + a.deg * POUVOIRS.vol); } },
};
// Le sorcier : l'élément peut continuer à blesser l'ennemi, par petites touches.
const brule = (a, f, G) => { const P = POUVOIRS.sort, n = save.defunts[a.id]?.lvl || 1; if (f.mort || Math.random() > Math.min(P.chanceMax, P.chance + n * P.chanceNiveau)) return; f.brule = { t: Math.min(P.dureeMax, P.duree + n * P.dureeNiveau), tic: .5, n: a.deg * P.force, cs: G.c, src: a }; };
// Ce que subit un ennemi : brûlures, discours, filet, boue. Rend la vitesse à laquelle il vit : 1 normale, 0 figé.
const maux = (f, dt) => { const b = f.brule; if (b) { b.t -= dt; b.tic -= dt; if (Math.random() < 14 * dt) fx.push({ k: 'p', x: f.x + rnd(-6, 6), y: f.y - rnd(2, 20), vx: rnd(-8, 8), vy: rnd(-35, -15), t: .35, c: pick(b.cs) }); if (b.tic <= 0) { b.tic += .5; blesse(f, b.n, b.src, { c: b.cs[0], k: 0 }); } if (b.t <= 0) f.brule = null; }
  if (f.filet > 0) f.filet -= dt; if (f.fige > 0) { f.fige -= dt; return 0; } const B = POUVOIRS.boue; return boues.some(z => Math.hypot(f.x - z.x, (f.y - z.y) * 1.4) < 20) ? f.boss ? B.boss : B.lenteur : 1; };
// Les capacités spéciales, essayées quand un ennemi est à portée. Rend vrai si elle vient de servir.
const CAPACITES = {
  magenoir: a => { const P = POUVOIRS.sang; if (a.hp < a.max * .4) return; a.hp -= a.max * P.cout; a.sang = P.duree; a.cap = P.recharge; fxTexte(a.x, a.y - 30, Math.round(a.max * P.cout), '#e0263a'); eclats(a.x, a.y - 10, 16, ['#e0263a', '#7a1f9a', '#e08aff'], 60); fx.push({ k: 'o', x: a.x, y: a.y - 8, r: 18, t: .3, c: '#c03af0' }); return true; },
  necromancien: a => { const P = POUVOIRS.zombies; a.cap = P.recharge; allies = allies.filter(z => z.maitre !== a); for (let i = 0; i < P.nombre; i++) { const q = i / P.nombre * 6.283 + .5, p = puissance(a.id), vie = P.vie * (.6 + p * .4) * (1 + save.lvl * .03), z = { id: 'zombie', d: ZOMBIE, maitre: a, x: a.x + Math.cos(q) * 16, y: a.y + Math.sin(q) * 13, dir: 'd', pas: 0, cd: .7, cad: ZOMBIE.cad, hw: 4, ko: 0, inv: .5, nait: .6, hp: vie, max: vie, deg: P.deg * p, cap: 0, sang: 0 }; if (!libre(z.x, z.y, 4)) { z.x = a.x; z.y = a.y; } allies.push(z); fx.push({ k: 'h', x: z.x, y: z.y, t: .7, d: .7 }); eclats(z.x, z.y, 6, ['#6b4a2e', '#8fb86a']); } SON.appel(); return true; },
  marc: a => { const P = POUVOIRS.discours, l = vises().filter(f => !f.dort && dist(f, a) < P.rayon); if (l.length < 3 && !l.some(f => f.boss || f.type === 'cerbere' || f.type === 'cyclope')) return; a.cap = P.recharge; for (const f of l) { f.fige = P.duree; f.wind = f.boss ? f.wind : 0; } fx.push({ k: 'onde', x: a.x, y: a.y, r: P.rayon, t: .8, d: .8 }, { k: 'bulle', e: a, s: 'HALTE !', t: 1.8, d: 1.8 }); SON.niveau(); return true; },
};
// Le poseur de pièges : trois pièges, jamais deux fois le même de suite, et un sur dix qui lui saute au nez.
const PIEGES = { bombe: 3, filet: 10, tourelle: POUVOIRS.pieges.tourelle }; // durée de vie, en secondes
const piege = (a, t) => { const P = POUVOIRS.pieges, k = a.dernier = pick(Object.keys(PIEGES).filter(q => q !== a.dernier)), l = dist(t, a) || 1; let x = a.x + (t.x - a.x) / l * 10, y = a.y + (t.y - a.y) / l * 10; if (!libre(x, y, 5)) { x = a.x; y = a.y; }
  poses.push({ k, x, y, t: PIEGES[k], arme: .25, cd: .3, src: a }); a.geste = { t: .3, d: .3, ang: 0, sens: 1 }; SON.mot();
  if (Math.random() < P.rate) { const n = a.max * P.degats; a.hp = Math.max(1, a.hp - n); a.inv = .3; fxTexte(a.x, a.y - 30, Math.round(n), '#ff9db8'); eclats(a.x, a.y - 8, 14, ['#ff8a3c', '#ffd84a', '#8a3fc0'], 60); fx.push({ k: 'o', x: a.x, y: a.y - 6, r: 14, t: .25, c: '#ff8a3c' }); } };
const majPoses = dt => { for (const z of boues) z.t -= dt; boues = boues.filter(z => z.t > 0); if (!poses.length) return; const l = vises(), P = POUVOIRS.pieges;
  for (const p of poses) { p.t -= dt; if ((p.arme -= dt) > 0) continue; const pres = r => l.filter(f => !f.mort && dist(f, p) < r + (f.boss ? 9 : 0));
    if (p.k === 'bombe' && (p.t <= 0 || pres(14).length)) { p.t = 0; SON.sol(); eclats(p.x, p.y - 6, 16, ['#ff8a3c', '#ffd84a', '#3a3450'], 90); fx.push({ k: 'x', x: p.x, y: p.y, t: .7, d: .7 }, { k: 'o', x: p.x, y: p.y - 4, r: 36, t: .3, c: '#ff8a3c' }, { k: 'o', x: p.x, y: p.y - 4, r: 24, t: .25, c: '#ffffff' }); for (const f of pres(36)) coup(p.src, f, P.bombe); }
    if (p.k === 'filet') { const f = pres(13)[0]; if (f) { p.t = 0; f.filet = f.boss ? P.filetBoss : P.filet; f.tenuX = f.x; f.tenuY = f.y; coup(p.src, f, .4); fx.push({ k: 'o', x: f.x, y: f.y - 6, r: 14, t: .25, c: '#f4e6bc' }); } }
    if (p.k === 'tourelle') { p.cd -= dt; let t = null, m = 100; for (const f of l) if (!f.mort && !f.dort && dist(f, p) < m && vue(p, f)) { m = dist(f, p); t = f; } if (t) { p.ang = Math.atan2(t.y - p.y, t.x - p.x); if (p.cd <= 0) { p.cd = P.cadence; tire(p.src, p.ang, 210, 'fleche2', P.fleche, { x: p.x, y: p.y - 9 }); } } } }
  poses = poses.filter(p => p.t > 0); };
const majAllies = dt => { for (const [i, a] of [...allies].entries()) { a.inv -= dt; a.anim = (a.anim || 0) - dt; if (a.pierre > 0) { a.pierre -= dt; a.cap -= dt; if (a.pierre <= 0) degele(a); continue; } if (a.nait > 0) { a.nait -= dt; continue; } if (a.ko) { if (a.mort) continue; a.ko -= dt; if (a.ko <= 0) { a.ko = 0; a.hp = a.max * .5; a.x = H.x; a.y = H.y; } continue; }
  const d = a.d, A = ATTAQUES[a.id], loin = d.loin, por = d.por; a.cd -= dt; a.cap -= dt; a.sang -= dt; if (a.geste && (a.geste.t -= dt) <= 0) a.geste = null;
  if (a.sang > 0 && Math.random() < 20 * dt) fx.push({ k: 'p', x: a.x + rnd(-7, 7), y: a.y - rnd(2, 20), vx: 0, vy: rnd(-40, -20), t: .35, c: pick(['#e0263a', '#c03af0']) });
  if (a.prevu && (a.prevu.t -= dt) <= 0) { const p = a.prevu; a.prevu = null; A.f(a, p.ang, p.cible, p.G); }
  const hd = dist(a, H); if (hd > 130) { a.x = H.x; a.y = H.y; a.prevu = null; continue; }
  let t = null, bd = 1e9; for (const f of foes) if (!f.mort && !(f.boss && f.dort) && dist(f, H) < 95) { const q = dist(f, a); if (q < bd && q < 110 && vue(a, f)) { bd = q; t = f; } }
  let mx = 0, my = 0; const v = 66 * (1 + mod(d, 'marche')) * (d.mini ? 1.15 : 1);
  if (t) { const r = bd - (t.boss ? 9 : 0); if (a.cap <= 0 && CAPACITES[a.id] && r <= Math.max(por, 30)) CAPACITES[a.id](a);
    if (a.id === 'poseur') { // il court au hasard autour du héros
      if ((a.lubie = (a.lubie || 0) - dt) <= 0 || Math.hypot(a.versX - a.x, a.versY - a.y) < 6) { a.lubie = rnd(.35, .9); const z = Math.random() * 6.283, q = rnd(12, 62); a.versX = H.x + Math.cos(z) * q; a.versY = H.y + Math.sin(z) * q; }
      const l = Math.hypot(a.versX - a.x, a.versY - a.y) || 1; mx = (a.versX - a.x) / l; my = (a.versY - a.y) / l; regarde(a, mx, my); if (a.cd <= 0) { a.cd = a.cad; piege(a, t); } }
    else { let gx = t.x, gy = t.y; const c = face(t); if (a.id === 'assassin' && c && c !== a) { const l = dist(c, t) || 1; gx -= (c.x - t.x) / l * (t.boss ? 20 : 12); gy -= (c.y - t.y) / l * (t.boss ? 20 : 12); if (!libre(gx, gy, 4)) { gx = t.x; gy = t.y; } } // l'assassin passe derrière
      const gl = Math.hypot(gx - a.x, gy - a.y) || 1, dos = gx !== t.x || gy !== t.y; if (dos ? gl > 4 : r > por * .82) { mx = (gx - a.x) / gl; my = (gy - a.y) / gl; } else if (loin && r < 30) { mx = -(t.x - a.x) / bd * .6; my = -(t.y - a.y) / bd * .6; } if (a.geste && a.id === 'mercenaire') mx = my = 0; if (!a.geste) regarde(a, t.x - a.x, t.y - a.y);
      if (r <= por && a.cd <= 0) { a.cd = a.cad; const ang = Math.atan2(t.y - a.y, t.x - a.x); if (d.mini) { a.anim = .15; coup(a, t); } else { if (a.id !== 'mercenaire') a.anim = .15; const G = a.geste = { t: A.d, d: A.d, ang, sens: a.sens = -(a.sens || 1) }; A.prep?.(G, a); regarde(a, t.x - a.x, t.y - a.y); a.prevu = { t: A.a, ang, cible: t, G }; } } } }
  else { const ang = i / Math.max(1, allies.length) * 6.28 + .5, gx = H.x + Math.cos(ang) * 21, gy = H.y + Math.sin(ang) * 17, l = Math.hypot(gx - a.x, gy - a.y); if (hd > 44) [mx, my] = vue(a, H) ? [(H.x - a.x) / hd, (H.y - a.y) / hd] : versHeros(a); else if (l > 5) { mx = (gx - a.x) / l * .8; my = (gy - a.y) / l * .8; } if (mx || my) regarde(a, mx, my); }
  if (mx || my) { const k = hd > 60 ? 1.35 : 1; bouge(a, mx * v * k * dt, my * v * k * dt); } }
  for (let i = 0; i < allies.length; i++) for (let j = i + 1; j < allies.length; j++) { const a = allies[i], b = allies[j]; if (!a.ko && !b.ko) ecarte(a, b, 10); } };
const ecarte = (a, b, r) => { const d = dist(a, b); if (d < r) { const x = d ? (a.x - b.x) / d : rnd(-1, 1), y = d ? (a.y - b.y) / d : rnd(-1, 1), k = (r - d) * .25; bouge(a, x * k, y * k); bouge(b, -x * k, -y * k); } };
const tir = (a, t, v, deg, c, mal) => { const l = dist(a, t) || 1; shots.push({ x: a.x, y: a.y - 6, vx: (t.x - a.x) / l * v, vy: (t.y - a.y) / l * v, deg, c, mal, t: 1.6, src: a }); };
const cibleDe = f => { let t = H, m = dist(f, H) * (H.hp > 0 ? 1 : 9); for (const a of allies) if (!a.ko) { const d = dist(f, a); if (d < m && d < 100 && vue(f, a)) { m = d; t = a; } } if (run.garde) { const v = run.garde.v, d = dist(f, v) * (f.proie ? .4 : 1); if (d < m && dist(f, v) < 160 && vue(f, v)) t = v; } return t; };
// Chaque attaque a trois temps : préparation (wind), coup (coup, et bond si l'ennemi se jette en avant), repos (cd).
const COUP = .28;
const vise = (f, c) => { f.cible = c; f.ang = Math.atan2(c.y - f.y, c.x - f.x); if (Math.abs(c.x - f.x) > 2) f.face = c.x < f.x ? -1 : 1; };
const prepare = (f, c, duree, att) => { f.wind = f.wind0 = duree; f.att = att; vise(f, c); if (att === 'massue') { f.ix = f.x + Math.cos(f.ang) * 15; f.iy = f.y + Math.sin(f.ang) * 15; } };
const eclats = (x, y, n, cs, v = 45) => { for (let i = 0; i < n; i++) fx.push({ k: 'p', x, y, vx: rnd(-v, v), vy: rnd(-v * 1.3, 0), t: rnd(.2, .5), c: pick(cs) }); };
const lance = (f, a, v, k, c) => { const n = shots.length; tir(f, { x: f.x + Math.cos(a) * 50, y: f.y + Math.sin(a) * 50 }, v, f.deg, c, true); shots[n].k = k; };
const marque = (f, c) => { const x = c.x, y = c.y - 8; if (f.att === 'cornes') { fx.push({ k: 'e', x, y, t: .22, d: .22, c: '#ffd84a' }); SON.touche(); } if (f.att === 'serres') { fx.push({ k: 'g', x, y, s: f.face, t: .25, d: .25, c: '#ffe88a' }); SON.griffe(); } if (f.att === 'morsure') { fx.push({ k: 'm', x, y, t: .28, d: .28 }); SON.griffe(); } };
const attaque = f => { const E = ENNEMIS[f.type], c = f.cible, a = f.ang, bx = f.x + Math.cos(a) * 9, by = f.y - 7 + Math.sin(a) * 9; f.coup = COUP; f.cd = E.cad;
  if (f.att === 'fleche') { lance(f, a, 105, 'fleche', '#ffe88a'); SON.corde(); }
  else if (f.att === 'flamme') { lance(f, a, 80, 'flamme', '#c77bff'); fx.push({ k: 'o', x: f.x, y: f.y - 14, r: 12, t: .22, c: '#c77bff' }); SON.touche(); }
  else if (f.att === 'feu') { for (const q of [-.3, 0, .3]) lance(f, a + q, 88, 'feu', '#ff8a3c'); eclats(bx, by, 6, ['#ff8a3c', '#ffd84a']); f.cdFeu = 3.2; SON.touche(); }
  else if (f.att === 'massue') { fx.push({ k: 'x', x: f.ix, y: f.iy, t: .7, d: .7 }, { k: 'o', x: f.ix, y: f.iy, r: 21, t: .25, c: '#fff' }); eclats(f.ix, f.iy, 12, ['#bfa570', '#8a5a3c', '#fff'], 60); secousse = Math.max(secousse, .12); SON.sol(); for (const h of cibles()) if (Math.hypot(h.x - f.ix, h.y - f.iy) < 20) frappeCible(h, f.deg); }
  else if (E.bond) { f.bond = .24; f.touche = false; const v = Math.min(E.portee + 14, dist(f, c) + 8) / .24; f.vx = Math.cos(a) * v; f.vy = Math.sin(a) * v; }
  else { if (f.att === 'epee') fx.push({ k: 'a', x: f.x, y: f.y - 6, a, s: f.face, r: 17, t: .2, d: .2 }); if (f.att === 'maux') { for (let i = 0; i < 12; i++) { const z = a + rnd(-.5, .5), v = rnd(40, 95); fx.push({ k: 'p', x: bx, y: by - 6, vx: Math.cos(z) * v, vy: Math.sin(z) * v - 15, t: rnd(.2, .4), c: pick(['#7b2d8e', '#d58af2', '#fff']) }); } fx.push({ k: 'o', x: c.x, y: c.y - 7, r: 11, t: .22, c: '#d58af2' }); } if (dist(f, c) < E.portee + 6) frappeCible(c, f.deg); } };
const reveille = f => { f.dort = false; if (f.boss || run.vus.has(f.type)) return; run.vus.add(f.type); fx.push({ k: 'n', f, t: 2.2, s: ENNEMIS[f.type].nom.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase() }); };
// Un ennemi semé de loin se rendort et retourne à son camp.
const majEnnemis = reel => { for (const f of foes) { if (f.mort) continue; f.flash -= reel; const dt = reel * maux(f, reel); if (f.mort || !dt) continue; f.cd -= dt; f.coup -= dt; f.cdFeu -= dt; if (f.boss) { majBoss(f, dt); continue; } if (!f.dort && f.x0 && dist(f, H) > 380) { f.dort = true; if (Math.hypot(f.x0 - H.x, f.y0 - H.y) > 300) { f.x = f.x0; f.y = f.y0; } continue; } const E = ENNEMIS[f.type];
  if (f.dort) { if (dist(f, H) < 72 && pasDe(f) < 8) { reveille(f); for (const o of foes) if (o.q === f.q && !o.boss && o.dort) reveille(o); } continue; }
  if (Math.abs(f.kx) + Math.abs(f.ky) > 3) { bouge(f, f.kx * dt, f.ky * dt); f.kx *= 1 - 7 * dt; f.ky *= 1 - 7 * dt; }
  if (f.bond > 0) { f.bond -= dt; bouge(f, f.vx * dt, f.vy * dt); if (Math.random() < .5) fx.push({ k: 'p', x: f.x, y: f.y, vx: rnd(-10, 10), vy: -12, t: .25, c: '#fff6dd' });
    if (!f.touche) for (const c of cibles()) if (!c.ko && dist(c, f) < 13 && !(c === H && H.dash > 0)) { f.touche = true; marque(f, c); frappeCible(c, f.deg); f.bond = Math.min(f.bond, .04); break; }
    continue; }
  if (f.wind > 0) { f.wind -= dt; if (f.wind > .12) { if (f.att !== 'massue') vise(f, f.cible); } if (f.wind <= 0) attaque(f); continue; }
  if (f.coup > 0) continue; // il finit son geste
  const t = cibleDe(f), d = dist(f, t), v = f.vit; f.vers = t;
  const vis = vue(f, t); if (E.feu && f.cdFeu <= 0 && vis && d > 30 && d < 92) { prepare(f, t, .6, 'feu'); continue; }
  if (d < E.portee && vis) { if (f.cd <= 0) prepare(f, t, E.prep, E.att); else if (d > 1) f.face = t.x < f.x ? -1 : 1; } else { const [x, y] = vis ? [(t.x - f.x) / d, (t.y - f.y) / d] : versHeros(f); if (Math.abs(x) > .2) f.face = x < 0 ? -1 : 1; bouge(f, x * v * dt, y * v * dt); } }
  for (const f of foes) if (f.filet > 0) { f.x = f.tenuX; f.y = f.tenuY; f.bond = 0; }
  const v = foes.filter(f => !f.mort && !f.dort && !f.boss && !(f.filet > 0)); for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) ecarte(v[i], v[j], 12); };
const dansArene = (e, m = 0) => { const q = run.G.boss, x = e.x / TS, y = e.y / TS; return x > q.x + m && x < q.x + q.w - m && y > q.y + m && y < q.y + q.h - m; };
const majBoss = (f, dt) => { if (f.meduse) return majMeduse(f, dt); const q = run.G.boss;
  if (f.dort) { if (dansArene(H, .7)) { f.dort = false; for (let y = q.y - 1; y <= q.y + q.h; y++) for (let x = q.x - 1; x <= q.x + q.w; x++) if ((x < q.x || y < q.y || x === q.x + q.w || y === q.y + q.h) && at(x, y) === 1) map[y][x] = 3; flot(); for (const a of allies) if (!dansArene(a)) { a.x = H.x; a.y = H.y; } for (const o of foes) if (!o.boss && dansArene(o)) o.mort = true; secousse = .4; SON.aie(); toast('Le Minotaure', '#e5484d'); emo(H, 'peur'); } return; }
  const rage = f.hp < f.max * .5; if (rage && !f.rage) { f.rage = true; toast('Il s\'énerve !', '#e5484d'); emo(f, 'colere'); secousse = .3; for (let i = 0; i < 3; i++) { const o = faitEnnemi('spartoi', f.niv, { q, dort: false }); place(q, o); foes.push(o); fx.push({ k: 'o', x: o.x, y: o.y, r: 14, t: .3, c: '#7b2d8e' }); } }
  const t = cibleDe(f), d = dist(f, t) || 1, v = f.vit * (rage ? 1.3 : 1); f.vers = t;
  if (f.etat === 'marche') { if (Math.abs(t.x - f.x) > 6) f.face = t.x < f.x ? -1 : 1; if (d > 20) bouge(f, (t.x - f.x) / d * v * dt, (t.y - f.y) / d * v * dt); if (f.cd <= 0) { if (d > 42 || Math.random() < .35) { f.etat = 'vise'; f.wind = f.wind0 = rage ? .55 : .75; const u = Math.random() < .5 ? H : t, l = dist(f, u) || 1; f.vx = (u.x - f.x) / l; f.vy = (u.y - f.y) / l; f.face = f.vx < 0 ? -1 : 1; } else { f.etat = 'leve'; f.wind = f.wind0 = rage ? .6 : .8; } } }
  else if (f.etat === 'vise') { f.wind -= dt; f.pas = (f.pas + dt * 1.8) % 1; f.bouge = true; if (Math.random() < .35) fx.push({ k: 'p', x: f.x - f.vx * 8, y: f.y, vx: -f.vx * 50 + rnd(-15, 15), vy: rnd(-40, -10), t: .35, c: pick(['#c9785a', '#fff6dd']) }); if (Math.random() < .15) fx.push({ k: 'p', x: f.x + pick([-4, 4]), y: f.y - 14, vx: rnd(-30, 30), vy: -12, t: .3, c: '#fff' }); if (f.wind <= 0) { f.etat = 'charge'; f.wind = .75; f.touche = new Set(); } }
  else if (f.etat === 'charge') { f.wind -= dt; const ox = f.x, oy = f.y; f.trace = (f.trace || 0) - dt; if (f.trace <= 0) { f.trace = .06; fx.unshift({ k: 'b', x: f.x, y: f.y, t: .22, d: .22, fr: image(f), rage }); } eclats(f.x, f.y, 1, ['#c9785a', '#fff6dd']); bouge(f, f.vx * 165 * dt, f.vy * 165 * dt); for (const c of [H, ...allies]) if (!f.touche.has(c) && dist(c, f) < 18) { f.touche.add(c); fx.push({ k: 'e', x: c.x, y: c.y - 8, t: .22, d: .22, c: '#ffd84a' }); frappeCible(c, f.deg); } if (f.wind <= 0 || Math.hypot(f.x - ox, f.y - oy) < 165 * dt * .3) { f.etat = 'souffle'; f.wind = 1; f.sonne = true; secousse = .2; eclats(f.x + f.vx * 12, f.y + f.vy * 12, 12, ['#cbbde0', '#fff6dd'], 70); SON.sol(); } }
  else if (f.etat === 'leve') { f.wind -= dt; if (f.wind <= 0) { secousse = .25; SON.aie(); SON.sol(); f.coup = COUP; f.sonne = false; eclats(f.x + f.face * 24, f.y, 18, ['#c9785a', '#e9dcc4', '#e5484d'], 80); fx.push({ k: 'x', x: f.x + f.face * 24, y: f.y + 2, t: .9, d: .9 }); fx.push({ k: 'o', x: f.x, y: f.y, r: 40, t: .3, c: '#e5484d' }); for (const c of [H, ...allies]) if (dist(c, f) < 40) frappeCible(c, f.deg * 1.2); f.etat = 'souffle'; f.wind = .8; } }
  else { f.wind -= dt; if (f.wind <= 0) { f.etat = 'marche'; f.cd = rage ? .9 : 1.5; } } };
// ---------------- Méduse : la quête secrète ----------------
// En difficile et en extrême (meduse dans MODES), trois statues de pierre attendent dans chaque rêve, sans que rien ne l'annonce.
// La première examinée ouvre la quête, la troisième ouvre le trou à ses pieds.
// run.meduse = la quête. run.monde = le monde grec mis de côté pendant qu'on est dans la tanière.
let rideau = null; // le passage au noir : { t, d, f } ; f change de lieu quand tout est noir
const prepareMeduse = voulue => { run.meduse = run.monde = run.echelle = null; run.rochers = []; const l = run.G.secrets; if (!run.mode.meduse || voulue === false || l.length < MEDUSE.statues) return;
  run.meduse = { statues: l.slice(0, MEDUSE.statues).map((s, i) => ({ x: s.x, y: s.y, v: i, vue: false, connu: false })), trou: null, vaincue: false }; };
const traces = () => run.meduse.statues.filter(s => s.vue).length;
const ouverte = () => !!run.meduse && traces() > 0; // avant la première statue, ni la carte, ni le menu, ni l'écran n'en parlent
// La prochaine statue à chercher, marquée sur la carte : la plus proche.
const piste = () => { const s = run.meduse.statues.filter(s => !s.vue).sort((a, b) => dist(a, H) - dist(b, H))[0]; if (s) s.connu = true; return s; };
const examine = s => { s.vue = true; SON.sol(); eclats(s.x, s.y - 12, 10, ['#b8b0c8', '#7a7292', '#ff5a5a'], 50); const n = traces(), reste = MEDUSE.statues - n;
  if (!reste) { parler([['Statue de pierre', 'Celle-ci regarde vers le sol. La terre tremble sous ses pieds.', PIX.HERO, 'surprise']], () => { ouvreTrou(s); }); return; }
  const p = piste(), suite = `${reste > 1 ? `Retrouve ${reste} autres statues` : 'Plus qu\'une statue'}. La plus proche est vers ${GRECE.vers(H.x, H.y, p.x, p.y)}.`;
  if (n === 1) { SON.appel(); parler([['Statue de pierre', 'Ce n\'est pas une sculpture. Il a encore son panier au bras.', PIX.HERO, 'triste'], ['Quête secrète', `Une créature change les habitants en pierre. ${suite}`]]); return; }
  parler([['Statue de pierre', 'Même regard figé. Et des écailles par terre, longues comme la main.', PIX.HERO, 'peur'], ['Quête secrète', suite]]); };
const ouvreTrou = s => { let x = s.x, y = s.y + 24; for (const [a, b] of [[0, 30], [30, 6], [-30, 6], [0, -30], [24, 24], [-24, 24]]) if (libre(s.x + a, s.y + b, 9)) { x = s.x + a; y = s.y + b; break; }
  run.meduse.trou = { x, y, ouv: 0 }; secousse = .8; SON.sol(); SON.aie(); eclats(x, y, 30, ['#8a7468', '#5a4a4c', '#fff6dd'], 90); toast('Un trou s\'ouvre dans le sol', '#9aff6a', 4000); };
const bord = () => { if (run.garde) { toast('Termine d\'abord ton escorte'); return; } if (run.G.flammes.some(f => f.vague !== undefined && !f.on)) { toast('Défends d\'abord ta flamme'); return; }
  ouvrir('Un trou sans fond', '<p>Quelque chose siffle, tout en bas. Une fois dans la tanière, on n\'en ressort que si la créature tombe.</p><div class="acts"><button class="act y" data-f="saute">Sauter</button><button class="act" data-f="reste">Pas encore</button></div>'); agir(f => { fermer(); if (f === 'saute') { SON.esq(); rideau = { t: 0, d: 1.3, f: entreAntre }; } }); };
const merci = s => { const G = OBJETS_GRECS.GENS[s.v % OBJETS_GRECS.GENS.length]; parler([[G.nom, ['J\'ai rêvé que j\'étais un caillou. C\'était reposant.', 'Je suis resté combien de temps comme ça ? J\'ai des fourmis partout.', 'Tu l\'as regardée dans les yeux, toi ? Moi, je ne recommence pas.'][s.v % 3], G, ['joie', 'gene', 'peur'][s.v % 3]]], () => emo(H, 'joie'), s); };
// ---------------- Méduse : la tanière et le combat ----------------
const entreAntre = () => { const base = run.base, M = run.mode, k = (1 + (base - 1) * PAR_NIVEAU.bossVie + (base - 1) ** 2 * PAR_NIVEAU.bossVie2) * M.bossVie; run.monde = { G: run.G, map, mw, mh, vu: run.vu, boss: run.boss, foes, objs, items, poses, pieges, x: H.x, y: H.y };
  const G = run.G = ANTRE.genere(); map = G.m; mw = G.w; mh = G.h; run.vu = new Uint8Array(mw * mh); objs = []; items = []; poses = []; pieges = []; shots = []; lames = []; boues = []; fx = []; emos = []; run.rochers = [];
  const x = G.boss.cx * TS + 8, y = G.boss.cy * TS; run.boss = { type: 'meduse', meduse: true, boss: true, nom: MEDUSE.nom, niv: base + 2, hp: MEDUSE.vie * k, max: MEDUSE.vie * k, deg: MEDUSE.deg * (PAR_NIVEAU.bossDebut + (base - 1) * PAR_NIVEAU.bossDegats) * M.bossDegats, vit: MEDUSE.vit, hw: 10, cd: 1, wind: 0, coup: 0, face: 1, dort: true, eveil: .7, kx: 0, ky: 0, flash: 0, pas: 0, q: G.boss, x, y, x0: x, y0: y, etat: 'marche', air: 0, rec: { rayon: 2, serpents: 6, saut: 10 } }; foes = [run.boss];
  Object.assign(H, { x: G.arrivee.x, y: G.arrivee.y, dir: 'u', ax: 0, ay: -1, dash: 0, inv: 1 }); arrivent(); secousse = .4; SON.sol(); nuage(12, 60); parler([[MEDUSE.nom, 'Encore un curieux. Approche, et regarde-moi bien dans les yeux.', PIX.visageMeduse(), 'fier']], () => emo(H, 'peur'), run.boss); };
const arrivent = () => { allies.forEach((a, i) => { const z = i / allies.length * 6.283; a.x = H.x + Math.cos(z) * 20; a.y = H.y + Math.sin(z) * 14; a.pierre = 0; a.geste = a.prevu = null; if (!libre(a.x, a.y, 4)) { a.x = H.x; a.y = H.y; } }); flot(); camera(true); };
const quitteAntre = () => { const W = run.monde; run.G = W.G; ({ map, mw, mh, foes, objs, items, poses, pieges } = W); run.vu = W.vu; run.boss = W.boss; run.monde = run.echelle = null; run.rochers = []; shots = []; lames = []; boues = []; fx = []; H.pierre = 0; H.x = W.x; H.y = W.y; run.prochaine += 30; arrivent(); };
const remonte = () => { SON.niveau(); rideau = { t: 0, d: 1.1, f: () => { quitteAntre(); toast('Les statues reprennent leurs couleurs', '#7dffa0', 4200); } }; };
const petrifie = c => { c.pierre = MEDUSE.pierre; c.geste = c.prevu = null; c.sang = 0; SON.griffe(); SON.sol(); eclats(c.x, c.y - 10, 14, ['#b8b0c8', '#8a84a0', '#ff5a5a'], 60); if (c === H) { H.faux = 0; H.rite = 0; H.dash = 0; H.swing = 0; toast('Changé en pierre !', '#d8d0e8', 2600); } };
const degele = c => { c.pierre = 0; c.inv = Math.max(c.inv, .6); eclats(c.x, c.y - 10, 18, ['#b8b0c8', '#8a84a0', '#ffffff'], 80); fx.push({ k: 'o', x: c.x, y: c.y - 8, r: 16, t: .3, c: '#ffffff' }); if (c === H) SON.pret(); };
const YEUX = 46; // hauteur de ses yeux, d'où part le rayon
const devant = (f, c) => { const x = c.x - f.x, y = c.y - f.y, u = x * Math.cos(f.ang) + y * Math.sin(f.ang); return u > 4 && u < f.long && Math.abs(y * Math.cos(f.ang) - x * Math.sin(f.ang)) < 10; };
// Le rayon traverse la grotte jusqu'à la paroi ; les statues et les cristaux ne l'arrêtent pas.
const longueur = f => { let l = 0; while (l < 500 && at((f.x + Math.cos(f.ang) * l) / TS | 0, (f.y + Math.sin(f.ang) * l) / TS | 0)) l += 6; return l; };
const pluieRochers = f => { const G = run.G, D = MEDUSE, n = D.rochers + (f.rage ? 4 : 0), l = [[H.x, H.y]]; for (const a of allies) if (!a.d.mini && Math.random() < .35) l.push([a.x, a.y]);
  for (let e = 0; e < 400 && l.length < n; e++) { const x = (G.boss.x + Math.random() * G.boss.w) * TS, y = (G.boss.y + Math.random() * G.boss.h) * TS; if (libre(x, y, 6) && l.every(([a, b]) => Math.hypot(a - x, b - y) > 34)) l.push([x, y]); }
  l.forEach(([x, y], i) => { const t = 1.15 + (i ? Math.random() * 1.3 : 0); run.rochers.push({ x, y, t, d: t, v: i % 3, deg: f.deg * D.degatsRocher }); }); };
const appelle = f => { const l = run.G.coins, n = MEDUSE.serpents + (f.rage ? 1 : 0); for (const c of l) for (let i = 0; i < n; i++) { const e = faitEnnemi('serpent', f.niv, { q: run.G.boss, dort: false, cd: rnd(.6, 1.4) }); e.x = c.x + (i ? rnd(-10, 10) : 0); e.y = c.y + (i ? rnd(-8, 8) : 0); if (!libre(e.x, e.y, 5)) { e.x = c.x; e.y = c.y; } e.x0 = e.x; e.y0 = e.y; foes.push(e); fx.push({ k: 'h', x: e.x, y: e.y, t: .6, d: .6 }); eclats(e.x, e.y, 8, ['#5fae4a', '#4a4864', '#9aff6a']); } SON.appel(); };
const fouette = (f, r, k) => { secousse = Math.max(secousse, .25); SON.sol(); f.coup = COUP; fx.push({ k: 'o', x: f.x, y: f.y - 4, r, t: .3, c: '#c8e88a' }, { k: 'o', x: f.x, y: f.y - 4, r: r * .7, t: .25, c: '#ffffff' }); eclats(f.x, f.y, 16, ['#5fae4a', '#c8e88a', '#8a84a0'], 80); for (const c of [H, ...allies]) if (!c.ko && dist(c, f) < r) frappeCible(c, f.deg * k); };
const majAntre = dt => { if (!run.monde) return; for (const r of run.rochers) if ((r.t -= dt) <= 0) { secousse = Math.max(secousse, .18); SON.sol(); eclats(r.x, r.y - 4, 14, ['#8c84a4', '#5e5678', '#c8c0d8'], 80); fx.push({ k: 'x', x: r.x, y: r.y, t: .8, d: .8 }, { k: 'o', x: r.x, y: r.y, r: 18, t: .25, c: '#ffffff' }); for (const c of [H, ...allies]) if (!c.ko && Math.hypot(c.x - r.x, (c.y - r.y) * 1.2) < 17) frappeCible(c, r.deg); } run.rochers = run.rochers.filter(r => r.t > 0); };
const majMeduse = (f, dt) => { if (f.dort) { if ((f.eveil -= dt) <= 0) f.dort = false; return; } const K = MEDUSE.recharge, rage = f.hp < f.max * .5; if (rage && !f.rage) { f.rage = true; toast('Méduse est furieuse !', '#e5484d'); emo(f, 'colere'); secousse = .3; }
  for (const k in f.rec) f.rec[k] -= dt * (rage ? 1.3 : 1); f.anime = ((f.anime || 0) + dt * (f.etat === 'marche' ? 1.1 : 1.8)) % 1; const t = cibleDe(f), d = dist(f, t) || 1; f.vers = t; const pose = (etat, w) => { f.etat = etat; f.wind = f.wind0 = w; };
  if (f.etat === 'marche') { if (d > 24) { const v = f.vit * (rage ? 1.35 : 1) * dt; bouge(f, (t.x - f.x) / d * v, (t.y - f.y) / d * v); } if (f.cd > 0) return;
    const pret = Object.keys(f.rec).filter(k => f.rec[k] <= 0 && !(k === 'serpents' && foes.filter(e => !e.mort && !e.boss).length > 3)).sort((a, b) => f.rec[a] - f.rec[b])[0];
    if (d < 46 && (!pret || Math.random() < .4)) return pose('queue', rage ? .6 : .75); if (!pret) return; f.rec[pret] = K[pret];
    if (pret === 'rayon') { const debout = allies.filter(a => !a.ko && !(a.pierre > 0) && !a.d.mini); f.cible = debout.length && (H.pierre > 0 || Math.random() < .4) ? pick(debout) : H; pose('rayon', rage ? 1 : 1.25); SON.appel(); } else if (pret === 'serpents') pose('appel', .9); else pose('ramasse', .6); return; }
  f.wind -= dt; const fini = f.wind <= 0;
  if (f.etat === 'rayon') { if (f.wind > .4) f.ang = Math.atan2(f.cible.y - f.y, f.cible.x - f.x); f.long = longueur(f); if (fini) { pose('tir', .8); secousse = .3; SON.griffe(); SON.aie(); } } // la visée se bloque juste avant le tir : c'est le moment de s'écarter
  else if (f.etat === 'tir') { secousse = Math.max(secousse, .05); for (const c of [H, ...allies]) if (!c.ko && !(c.pierre > 0) && !(c === H && H.dash > 0) && devant(f, c)) petrifie(c); if (fini) pose('souffle', .8); }
  else if (f.etat === 'appel') { if (fini) { appelle(f); pose('souffle', .5); } }
  else if (f.etat === 'queue') { if (fini) { fouette(f, 44, 1); pose('souffle', .7); } }
  else if (f.etat === 'ramasse') { if (fini) { pose('air', 1.1); f.air = .001; const l = Math.min(1, 90 / d); f.vx = (t.x - f.x) * l / 1.1; f.vy = (t.y - f.y) * l / 1.1; SON.esq(); eclats(f.x, f.y, 14, ['#8a84a0', '#fff'], 70); } }
  else if (f.etat === 'air') { f.air = Math.max(.001, Math.sin((1 - f.wind / f.wind0) * 3.1416)); bouge(f, f.vx * dt, f.vy * dt); if (fini) { f.air = 0; fouette(f, 34, .8); secousse = .7; pluieRochers(f); pose('souffle', .9); toast('Attention aux rochers !', '#ffb84a', 1800); } }
  else if (fini) { f.etat = 'marche'; f.cd = rage ? .7 : 1.2; } };
const victoireMeduse = f => { run.meduse.vaincue = true; run.rochers = []; shots = []; for (const e of foes) e.mort = true; for (const c of [H, ...allies]) if (c.pierre > 0) degele(c); secousse = .6; SON.fin(); run.echelle = { x: run.G.arrivee.x, y: run.G.arrivee.y }; lueurs(Math.round(LUEURS_BOSS(run.base) * run.mode.lueurs)); toast('Méduse est vaincue', '#7dffa0', 5000); gagneDefunt(tirage(MEDUSE.defunts), H.x, H.y); gagneObjet('boss'); if (Math.random() < BUTIN_TENUE.boss) gagneTenue(); };
const majReste = dt => { for (const s of shots) { s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.passe ? s.x < cam.x - 20 || s.x > cam.x + W + 20 || s.y < cam.y - 20 || s.y > cam.y + HH + 20 : solide(s.x / TS | 0, (s.y + 4) / TS | 0)) s.t = 0; if (s.t <= 0) continue; if (s.mal) { for (const c of cibles()) if (!c.ko && Math.hypot(c.x - s.x, c.y - 6 - s.y) < 8) { if (c === H && H.dash > 0) continue; frappeCible(c, s.deg); s.t = 0; break; } } else for (const f of foes) if (!f.mort && !(f.boss && f.dort) && !s.vus.has(f) && !(s.passe && f.dort && dist(f, H) > 110) && Math.hypot(f.x - s.x, f.y - (f.boss ? 14 : 7) - s.y) < s.r + (f.boss ? 8 : 0)) { s.vus.add(f); coup(s.src, f, s.mult); if (s.sur) s.sur(f); if (!s.perce) { s.t = 0; break; } } }
  shots = shots.filter(s => s.t > 0);
  for (const i of items) { const d = dist(i, H); if (d < 34) { i.x += (H.x - i.x) * 6 * dt; i.y += (H.y - i.y) * 6 * dt; } if (d < 11) { i.pris = true; if (i.k === 'lueur') { lueurs(i.n); SON.prend(); fxTexte(H.x, H.y - 30, '+' + i.n, '#ffd84a'); } if (i.k === 'ame') gagneDefunt(i.id, i.x, i.y); if (i.k === 'objet') { SON.prend(); gagneObjet('ennemi', i.p); } if (i.k === 'tenue') gagneTenue(i.id); } }
  items = items.filter(i => !i.pris); foes = foes.filter(f => !f.mort); allies = allies.filter(a => !a.mort); };
const majFx = dt => { for (const f of fx) { f.t -= dt; if (f.k === 'p') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 120 * dt; } if (f.k === 't') f.y += f.vy * dt; if (f.k === 'f') { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 1 - 4 * dt; f.vy *= 1 - 4 * dt; } } fx = fx.filter(f => f.t > 0); };
const majHabitants = dt => { for (const h of habitants) { h.t -= dt; if (h.t <= 0) { if (h.act === 'pause' || Math.random() < .3) { h.act = 'marche'; const l = Math.hypot(h.hx - h.x, h.hy - h.y), a = l > 40 ? Math.atan2(h.hy - h.y, h.hx - h.x) : Math.random() * 6.28; h.vx = Math.cos(a) * 18; h.vy = Math.sin(a) * 18; h.t = rnd(.8, 2); } else { h.act = Math.random() < .3 ? 'dodo' : 'pause'; h.vx = h.vy = 0; h.t = rnd(2, 6); } }
  if (h.act === 'marche') { regarde(h, h.vx, h.vy); const nx = h.x + h.vx * dt * 6, ny = h.y + h.vy * dt * 6; if (at(nx / TS | 0, ny / TS | 0) === 'D' || Math.hypot(H.x - nx, H.y - ny) < 12 || !bouge(h, h.vx * dt, h.vy * dt)) { h.t = 0; h.act = 'x'; } } } };

// ---------------- boucle ----------------
let cibleA = null, sortie = 0;
// La carte se centre si elle est plus petite que la vue ; sinon la vue peut dépasser un peu, pour que rien ne reste caché sous les boutons.
const borne = (v, carte, vue, m0 = 0, m1 = 0) => carte + m0 + m1 <= vue ? (carte - vue + m1 - m0) / 2 : clamp(v, -m0, carte - vue + m1);
const camera = (net, dt = 0) => { const B = scene === 'donjon' && run?.monde && !run.boss.mort && run.boss, ax = B ? clamp((B.x - H.x) * .35, -34, 34) : 0, ay = B ? clamp((B.y - 20 - H.y) * .45, -48, 30) : 0; // dans la tanière, la vue se décale vers Méduse
  const x = borne(H.x + ax - W / 2, mw * TS, W), y = borne(H.y + ay - 8 - (MARGE[0] + HH - MARGE[1]) / 2, mh * TS, HH, ...MARGE); const s = net ? 1 : 1 - Math.exp(-13 * dt); cam.x += (x - cam.x) * s; cam.y += (y - cam.y) * s; };
const porte = () => { const c = at(H.x / TS | 0, (H.y - 3) / TS | 0); if (c !== 'D') { sortie = 0; return; } if (sortie) return; sortie = 1;
  if (scene === 'maison') { const m = MAISONS[0]; vaVillage(m.x * TS + 24, (m.y + 3) * TS + 8); H.dir = 'd'; sauver(); return; }
  const m = MAISONS.find(q => q.x === (H.x / TS | 0) - 1); if (!m) return; H.y = (m.y + 3) * TS + 8; H.dir = 'd'; lacher(); if (m.id === 'chezmoi') vaMaison(); else ({ defunts: pDefunts, salle: pSalle, garage: pGarage })[m.id](); };
const maj = dt => { time += dt; secousse -= dt; majEmos(dt); if (scene === 'title') { cam.x = borne((Math.sin(time * .12) * .5 + .5) * (mw * TS - W), mw * TS, W); cam.y = borne(24, mh * TS, HH); majHabitants(dt); animer(dt); return; }
  if (rideau) { const a = rideau; a.t += dt; if (a.f && a.t >= a.d / 2) { const f = a.f; a.f = null; f(); } if (a.t >= a.d) rideau = null; majFx(dt); inp.tap = inp.b = inp.c = false; return; }
  if (gel > 0) { gel -= dt; return; } // arrêt très bref quand la faux touche : le coup a du poids
  if (fige > 0) { fige -= dt; majFx(dt); return; }
  cibleA = proche(); if (talk) { if (inp.tap) suite(); inp.tap = inp.b = inp.c = false; majHabitants(dt); animer(dt); return; }
  if (H.hp > H.max * .5) H.effroi = false; // la peur ne revient qu'après s'être soigné
  const C = calc(); if (inp.tap && cibleA) { inp.tap = false; cibleA.f(); if (panelOpen() || talk) return; cibleA = null; H.cd = Math.max(H.cd, .3); }
  majHeros(dt, C); inp.tap = false;
  if (scene === 'donjon') { if ((fT -= dt) < 0) { fT = .2; flot(); const x = H.x / TS | 0, y = H.y / TS | 0; for (let j = -11; j < 12; j++) for (let i = -9; i < 10; i++) if (at(x + i, y + j) !== null) run.vu[x + i + (y + j) * mw] = 1;
    const l = run.monde ? null : GRECE.lieu(run.G, H.x, H.y); if (l && !run.lieux.has(l)) { run.lieux.add(l); if (run.lieux.size > 1) toast(l.L.nom, '#8ff3ee'); } }
    if (!run.fini || run.gagne) { majAllies(dt); majPoses(dt); majEnnemis(dt); majReste(dt); majEffets(dt); majFlammes(dt); majFaille(dt); majEscortes(dt); majAntre(dt); if (run.meduse?.trou) run.meduse.trou.ouv = Math.min(1, run.meduse.trou.ouv + dt * 1.4); if (!run.monde) GRECE.maj(run.G, dt, time, { H, foes: run.caches.length ? [...foes, ...run.caches] : foes, bouge }); } }
  else { porte(); if (scene === 'village') majHabitants(dt); }
  majFx(dt); animer(dt); camera(false, dt); };
// Recharge affichée sur les boutons : un voile qui se retire et les secondes restantes.
const recharge = () => { const d = scene === 'donjon', L = attente(); for (const [id, r, t] of [['bA', cibleA ? 0 : H.cd, L.attaque], ['bB', H.esq > 0 ? 0 : H.dcd, L.esquive], ['bC', H.rcd, L.reveil]]) { const b = $(id), v = d && r > 0 ? r : 0, p = String(Math.ceil(v / t * 60)); if (b.dataset.p === p) continue; if (p === '0' && b.dataset.p) { b.classList.remove('pret'); void b.offsetWidth; b.classList.toggle('pret', d); } b.dataset.p = p; b.style.setProperty('--p', p / 60); b.classList.toggle('attend', v > 0); b.querySelector('i').textContent = v > 0 ? Math.ceil(v) : ''; }
  const nb = d && calc().esquives > 1; $('reserve').hidden = !nb; if (nb) ecris($('reserve'), String(H.esq));
  // Le bouton d'action change de dessin et de couleur : faux en donjon, bulle pour parler, main pour ramasser ou utiliser.
  const ic = iconeA(), b = $('bA'); if (b.dataset.i !== ic) { b.dataset.i = ic; dessineIcone(b.querySelector('canvas'), ic); }
  const mot = talk ? 'Suite' : cibleA ? cibleA.mot : d ? 'Frapper' : 'Parler'; if (b.dataset.mot !== mot) { b.dataset.mot = mot; b.setAttribute('aria-label', mot); }
  b.classList.toggle('vide', !d && !cibleA && !talk); $('bB').classList.toggle('vide', !d); $('bC').classList.toggle('vide', !d); };
const iconeA = () => talk ? 'bulle' : cibleA ? cibleA.icone : scene === 'donjon' ? 'arme:' + porte1('arme').id : 'bulle';
const dessineIcone = (c, n) => { const im = n.startsWith('arme:') ? PIX.armes.icone(n.slice(5)) : PIX.icone(n); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); };
dessineIcone($('bB').querySelector('canvas'), 'chaussure'); dessineIcone($('bC').querySelector('canvas'), 'rite');
// ---------------- bandeau sous l'écran : niveau, lueurs, équipe ----------------
const ecris = (el, t) => { if (el.textContent !== t) el.textContent = t; };
const remplit = (el, v) => { const p = Math.round(clamp(v, 0, 1) * 100) + '%'; if (el.dataset.v !== p) { el.dataset.v = p; el.style.setProperty('--v', p); } };
let cases = null;
const bandeau = () => { const jeu = scene !== 'title', d = scene === 'donjon'; HUD.pose(d ? 'grec' : 'village'); $('shell').classList.toggle('accueil', !jeu); if (!jeu) return; // un habillage par lieu, voir hud.js
  HUD.visage($('moi'), PIX.HERO); ecris($('niv'), String(save.lvl)); if ($('niv').title !== 'Niveau ' + save.lvl) { $('niv').title = 'Niveau ' + save.lvl; $('niv').setAttribute('aria-label', 'Niveau ' + save.lvl); } remplit($('xp'), save.xp / xpHero()); ecris($('bourse'), String(save.lueurs)); ecris($('pts'), '+' + save.pts); $('pts').hidden = !save.pts;
  ecris($('pv'), scene === 'donjon' ? Math.max(0, Math.ceil(H.hp)) + ' / ' + Math.round(H.max) : ''); $('vie').hidden = !d; remplit($('vie').querySelector('.jauge'), H.hp / H.max);
  const cle = save.equipe.join(); if (cle !== cases) { cases = cle;
    $('equipe').innerHTML = save.equipe.map(id => `<div style="--c:${RARETES[DEF[id].rarete].c}" title="${DEF[id].nom}"><canvas width="24" height="22"></canvas><u></u><i class="jauge"></i></div>`).join('');
    save.equipe.forEach((id, i) => $('equipe').children[i].querySelector('canvas').getContext('2d').drawImage(PIX.vignette(DEF[id]), 0, 0)); }
  save.equipe.forEach((id, i) => { const c = $('equipe').children[i], a = d && allies.find(z => z.id === id), v = a ? a.hp / a.max : 1; remplit(c.lastChild, v); c.classList.toggle('ko', !!(a && a.ko)); c.classList.toggle('bas', !!a && !a.ko && v < .3); ecris(c.querySelector('u'), a && a.ko ? String(Math.ceil(a.ko)) : ''); });
  $('shell').classList.toggle('danger', d && H.hp > 0 && H.hp < H.max * .3);
  let t = but; if (!t && scene === 'village') { const m = MAISONS.find(m => Math.hypot(m.x * TS + 24 - H.x, (m.y + 3) * TS - H.y) < 40); if (m) t = `${m.nom} : ${m.aide}`; }
  ecris($('goal'), t); $('goal').hidden = !t || !!talk;
  const b = run && run.boss, vu = d && b && !b.dort && b.hp > 0; $('boss').hidden = !vu; if (vu) ecris($('boss').querySelector('b'), b.nom || 'Minotaure'); if (vu) remplit($('boss').querySelector('.jauge'), b.hp / b.max); $('carte').hidden = $('feux').hidden = !d || !!run.monde; const q = d && !run.monde && ouverte() && run.meduse; $('traces').hidden = !q; if (q) { const n = traces(), c = n + (q.vaincue ? 'v' : ''); if ($('traces').dataset.n !== c) { $('traces').dataset.n = c; $('traces').innerHTML = Array.from({ length: MEDUSE.statues }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join(''); $('traces').setAttribute('aria-label', q.vaincue ? 'Méduse est vaincue' : `Statues examinées : ${traces()} sur ${MEDUSE.statues}`); } } };

const ombre = (x, y, w = 10) => PIX.ombreSol(g, x, y, w / 2 + 2, w > 16 ? 5 : 3);
const texte = (s, x, y, c) => { for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) txt(g, s, x + i, y + j, '#1c1038'); txt(g, s, x, y, c); };
const barre = (x, y, w, v, c, clair) => { x = Math.round(x - w / 2); y = Math.round(y); R(g, x - 1, y - 1, w + 2, 4, '#1c1038'); R(g, x, y, w, 2, '#5a4a78'); const n = Math.ceil(w * clamp(v, 0, 1)); R(g, x, y, n, 2, c); R(g, x, y, n, 1, clair); };
const perso = (d, e, dir, aura, blanc) => { const n = image(e), fr = e.dash > 0 ? poseDash() : e.glisse > 0 ? 'g0' : n < 0 ? 'r' + (n + 2) : (e.court ? 'c' : 'm') + n, cle = d.cle || d.id, im = PIX.person(d, cle, dir, fr, aura); ombre(e.x, e.y); let ox = 0, oy = 0; if (e.pierre > 0) { const x = Math.round(e.x) - PIX.PX + (e.pierre < 1 && Math.sin(time * 50) > 0 ? 1 : 0), y = Math.round(e.y) - PIX.PY + 1; g.drawImage(PIX.pierre(PIX.person(d, cle, dir, 'r0'), cle + dir), x, y); barre(e.x, e.y - 40, 18, e.pierre / MEDUSE.pierre, '#a8a0bc', '#ffffff'); return; } if (e.anim > 0) { ox = dir === 'r' ? 2 : dir === 'l' ? -2 : 0; oy = dir === 'd' ? 2 : dir === 'u' ? -2 : 0; }
  const x = Math.round(e.x) - PIX.PX + ox, y = Math.round(e.y) - PIX.PY + 1 + oy; g.drawImage(im, x, y); if (blanc) { g.globalAlpha = .5; g.drawImage(PIX.white(im, 'touche' + cle + dir + fr + !!aura), x, y); g.globalAlpha = 1; } };
// Une invocation. Pendant une attaque, l'arme quitte sa main : le grand geste d'armes.js prend le relais.
const MAINS_NUES = Object.fromEntries(DEFUNTS.map(d => [d.id, { ...d, cle: d.id + 'N', arme: '' }])), LAME_SANG = { ...DEF.magenoir, cle: 'magenoirS', arme: 'epeeSang' };
const dessineAllie = a => { if (a.d.mini) { const n = image(a), im = PIX.zombie(a.dir, n), y = a.nait > 0 ? Math.round(a.nait * 40) : 0; ombre(a.x, a.y, 8); g.drawImage(a.pierre > 0 ? PIX.pierre(im, 'zombie' + a.dir + n) : im, 0, 0, 32, 33 - y, Math.round(a.x) - PIX.PX, Math.round(a.y) - PIX.PY + 1 + y, 32, 33 - y); return; }
  const G = a.geste, haut = G && Math.sin(G.ang) < -.4; if (haut) PIX.geste(g, a); perso(G && a.id !== 'boxeur' && a.id !== 'poseur' ? MAINS_NUES[a.id] : a.sang > 0 ? LAME_SANG : a.d, a, a.dir, a.sang > 0 ? '#c03af0' : '#8ff3ee', a.inv > .1); if (G && !haut) PIX.geste(g, a); };
const dessineFaux = () => { const { q, sens, debut, z } = angleFaux(), bout = calc().portee + 2, ech = Math.max(1, bout / 35), x0 = H.x, y0 = H.y - 9, S = teinte(), arme = porte1('arme'), large = 13 * ech * S.large, pt = Math.ceil(2 * ech), reste = q > .6 ? (q - .6) / .4 : 0, total = Math.abs(z - debut), n = Math.max(1, total * bout / 1.6 / ech | 0);
  for (let i = 0; i <= n; i++) { const p = i / n; if (p < reste) continue; const a = debut + sens * total * p, e = large * p * (1 - reste * .6); // la traînée s'épaissit vers la lame
    for (let r = 0; r < e; r += 1.5 * ech) R(g, x0 + Math.cos(a) * (bout - r), y0 + Math.sin(a) * (bout - r), pt, pt, r < 2 ? S.t[0] : r < e * .55 ? S.t[1] : S.t[2]); }
  const effets = () => PIX.armes.coup(g, arme.id, arme.n, { x: x0, y: y0, bout, debut, z, q, sens, ech });
  if (q > .88) return effets(); const taille = Math.min(ech, 1.45), d = bout - 32 * taille, cote = PIX.RT * taille, pose = (a, f) => f(PIX.armes.tournee(arme.id, a, sens < 0), Math.round(x0 + Math.cos(a) * d - cote / 2), Math.round(y0 + Math.sin(a) * d - cote / 2)), blanc = (im, a, c) => PIX.white(im, ['grande', arme.id, Math.round(a / 6.2832 * 48), sens].join(), c);
  if (OBJETS[arme.id].rarete === 'legendaire') for (let i = 3; i > 0; i--) { const a = z - sens * i * .42; if ((a - debut) * sens > 0) pose(a, (im, x, y) => { g.globalAlpha = .5 - i * .12; g.drawImage(blanc(im, a, i % 2 ? S.t[1] : S.t[0]), x, y, cote, cote); g.globalAlpha = 1; }); } // les échos de l'arme
  pose(z, (im, x, y) => { if (arme.n >= 10) { const b = blanc(im, z, S.plus); for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(b, x + i * taille, y + j * taille, cote, cote); } g.drawImage(q < .1 || q > .76 ? blanc(im, z, S.t[1]) : im, x, y, cote, cote); }); effets(); };
// Le héros et l'arme dans sa main : l'éclat du +10 derrière lui, puis ce qui s'échappe de l'arme.
const dessineHeros = aura => { const { id, n } = porte1('arme'), k = image(H), fr = H.dash > 0 ? poseDash() : H.glisse > 0 ? 'g0' : k < 0 ? 'r' + (k + 2) : (H.court ? 'c' : 'm') + k, x = Math.round(H.x), y = Math.round(H.y), s = H.dir === 'l' ? -1 : 1, libre = H.dash <= 0 && !(H.pierre > 0);
  const lueur = () => { g.globalAlpha = .6 + Math.sin(time * 4) * .3; g.drawImage(PIX.lueurArme(PIX.HERO, H.dir, fr, PIX.armes.style(id).plus), x - PIX.PX - 3, y - PIX.PY - 2); g.globalAlpha = 1; }, autour = () => libre && PIX.armes.autour(g, id, n, x + s * 9, y - 29, s, time);
  if (n >= 10 && !(H.pierre > 0)) lueur(); if (H.dir === 'u') autour(); perso(PIX.HERO, H, H.dir, aura); if (H.dir !== 'u') autour(); };
const lisere = (im, cle, c, x, y) => { const b = PIX.white(im, cle, c); for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(b, x + i, y + j); };
const dessineEnnemi = f => { const E = ENNEMIS[f.type], prep = f.wind > 0 ? 1 - f.wind / f.wind0 : 0, coup = f.coup > 0 || f.bond > 0;
  const pose = coup ? 3 : prep ? 2 : 0, n = pose ? -1 : E.vole ? Math.floor((time * 2.1 + (f.rythme ||= Math.random())) * 8) % 8 : image(f), flip = f.face < 0, im = PIX.enemy(f.type, pose, flip, n), cle = f.type + pose + flip + n;
  let k = prep ? -3 * prep : coup && !(f.bond > 0) && !E.tir ? 5 * Math.max(0, f.coup / COUP) : coup && E.tir ? -2 * Math.max(0, f.coup / COUP) : 0, h = 0;
  if (E.vole) h = 6 + Math.sin(time * 5 + f.rythme * 6) * 1.5 + prep * 5 - (f.bond > 0 ? 6 : 0); else if (f.bond > 0) h = Math.sin(f.bond / .24 * 3.14) * 5;
  const x = Math.round(f.x + Math.cos(f.ang) * k + (prep > .5 ? (time * 30 | 0) % 2 : 0)) - PIX.EX, y = Math.round(f.y + Math.sin(f.ang) * k - h) - PIX.EY;
  ombre(f.x, f.y, E.gros ? 24 : 14); if (prep && (time * 12 | 0) % 2) lisere(im, cle, '#ff3b3b', x, y);
  g.globalAlpha = f.dort ? .85 : 1; g.drawImage(f.flash > 0 ? PIX.white(im, cle) : im, x, y); g.globalAlpha = 1;
  if (prep && !E.gros) { const t = f.y - h - E.haut - 13; R(g, f.x - 2, t - 1, 5, 11, '#1c1038'); R(g, f.x - 1, t, 3, 5, '#ff5a4a'); R(g, f.x - 1, t + 7, 3, 2, '#ff5a4a'); }
  if (f.hp < f.max) barre(f.x, f.y - E.haut - 4, 16, f.hp / f.max, '#e0344a', '#ff8a7a'); };
// Méduse. En l'air, elle quitte presque l'écran ; son ombre dit où elle va retomber.
const dessineMeduse = f => { const e = f.etat, h = f.air > 0 ? Math.round(f.air * 120) : 0, prep = ['rayon', 'queue', 'appel', 'ramasse'].includes(e) ? 1 - f.wind / f.wind0 : 0, pose = e === 'souffle' ? 'marche' : e, n = Math.floor((f.anime || 0) * 8) % 8, im = PIX.meduse(n, pose, f.rage), cle = 'meduse' + n + pose + !!f.rage;
  const x = Math.round(f.x) - 48 + (prep > .6 ? (time * 30 | 0) % 2 : 0), y = Math.round(f.y) - 86 - h; ombre(f.x, f.y, h ? 40 - f.air * 16 : 52); if (prep && (time * 12 | 0) % 2) lisere(im, cle, '#ff3b3b', x, y); g.drawImage(im, x, y); if (f.flash > 0) { g.globalAlpha = .5; g.drawImage(PIX.white(im, cle), x, y); g.globalAlpha = 1; }
  if (e === 'souffle' && f.coup > 0) { const q = 1 - f.coup / COUP; for (let i = 0; i < 30; i++) { const a = q * 8 + i * .16; for (let r = 0; r < i / 5; r += 2) R(g, f.x + Math.cos(a) * (40 - r), f.y - 4 + Math.sin(a) * (28 - r), 3, 3, r < 2 ? '#ffffff' : '#7ac46a'); } } };
const dessineBoss = f => { if (f.meduse) return dessineMeduse(f); const fr = f.etat === 'marche' || f.etat === 'vise' || f.etat === 'charge' ? image(f) : -1, e = f.etat, prep = e === 'vise' || e === 'leve' ? 1 - f.wind / f.wind0 : 0, tete = e === 'vise' ? Math.round(prep * 7) : e === 'charge' ? 7 : e === 'souffle' ? 3 : 0;
  const im = PIX.boss(fr, !!f.rage, tete), cle = 'b' + fr + !!f.rage + tete; let x = Math.round(f.x) - 30, y = Math.round(f.y) - 55; ombre(f.x, f.y, 44);
  if (e === 'vise') { x -= f.vx * prep * 5 + (time * 30 | 0) % 2; y -= f.vy * prep * 5; } if (e === 'leve') y -= prep * 4; if (e === 'souffle' && f.coup > 0) y += 2;
  // angle de la hache, côté droit : -1,57 = vers le haut, 0 = à plat, positif = au sol
  let a = -1.35 + (e === 'marche' ? Math.sin(f.pas * 6.283) * .12 : 0); if (e === 'leve') a = -1.35 - prep * 1.1; if (e === 'vise' || e === 'charge') a = -2.7; if (e === 'souffle') a = f.sonne ? .9 : .75 - 3.2 * Math.max(0, (f.coup - COUP * .6) / (COUP * .4));
  const s = f.face, z = s > 0 ? a : Math.PI - a, hx = f.x + s * 17.6, hy = y + 43.5, ax = PIX.hache(z, s < 0), devant = e === 'souffle';
  const arme = () => g.drawImage(ax, Math.round(hx) - PIX.RT / 2, Math.round(hy) - PIX.RT / 2);
  if (!devant) arme(); if (prep && (time * 12 | 0) % 2) lisere(im, cle, '#ff3b3b', x | 0, y | 0); g.drawImage(im, x | 0, y | 0); if (f.flash > 0) { g.globalAlpha = .55; g.drawImage(PIX.white(im, cle), x | 0, y | 0); g.globalAlpha = 1; } if (devant) arme();
  if (devant && f.coup > COUP * .3) for (let i = 0; i < 26; i++) { const q = -2.3 + i * .12, c = s > 0 ? q : Math.PI - q; for (let r = 0; r < i / 4; r += 2) R(g, hx + Math.cos(c) * (33 - r), hy + Math.sin(c) * (33 - r), 2, 2, r < 2 ? '#fff' : '#ff8a5e'); }
  if (e === 'souffle' && f.sonne) for (let i = 0; i < 3; i++) { const q = time * 5 + i * 2.1; R(g, f.x + Math.cos(q) * 13 - 1, y + 6 + Math.sin(q) * 4, 3, 3, '#ffd84a'); } };
const dessineLame = l => { if (l.x < cam.x - 20 || l.y < cam.y - 20 || l.x > cam.x + W + 20 || l.y > cam.y + HH + 20) return; const n = Math.floor(time * (l.os ? 14 : 22) + l.phase), x = Math.round(l.x) - 14, y = Math.round(l.y) - 14, a = Math.min(1, l.t / (l.cx === undefined ? .15 : 1.2));
  if (!l.os) { g.globalAlpha = a * .4; g.drawImage(PIX.white(PIX.lame(n - 2, l.id), 'lame' + l.id + (n - 2 & 15), PIX.armes.style(l.id).t[1]), x, y); } g.globalAlpha = a; g.drawImage(l.os ? PIX.os(n) : PIX.lame(n, l.id), x, y); g.globalAlpha = 1; };
const dessineTir = s => { if (PIX.tirAllie(g, s, time)) return; const l = Math.hypot(s.vx, s.vy), x = s.vx / l, y = s.vy / l;
  if (s.k === 'fleche') { for (let i = -7; i < 5; i++) R(g, s.x + x * i - 1, s.y + y * i - 1, 3, 3, '#17133a'); for (let i = -7; i < 5; i++) R(g, s.x + x * i, s.y + y * i, 1, 1, i < -4 ? '#e5484d' : i > 2 ? '#fff' : '#ffe88a'); return; }
  for (let i = 3; i > 0; i--) R(g, s.x - x * i * 4 - 1 + rnd(-1, 1), s.y - y * i * 4 - 1 + rnd(-1, 1), 4 - i, 4 - i, s.k === 'feu' ? (i > 1 ? '#e5484d' : '#ffd84a') : i > 1 ? '#7a3fd0' : '#ff8ad8');
  R(g, s.x - 3, s.y - 3, 7, 7, '#17133a'); R(g, s.x - 2, s.y - 2, 5, 5, s.c); if (s.k === 'flamme') R(g, s.x - 1, s.y - 1, 3, 3, '#ffe0ff'); else R(g, s.x - 1, s.y - 1, 2, 2, '#ffe88a'); };
// Effets au sol, dessinés sous les personnages. p va de 1 (début) à 0 (fin).
const SOL = {
  arme: (f, p) => PIX.armes.sol(g, f.id, f.x, f.y - 4, f.l, p),
  dix: (f, p) => PIX.armes.onde10(g, f.id, f.x, f.y - 4, f.l, p),
  d: (f, p) => { const im = PIX.person(PIX.HERO, PIX.HERO.cle, f.dir, f.fr), x = fin(f.x) - PIX.PX, y = fin(f.y) - PIX.PY + 1; g.globalAlpha = .75 * p; g.drawImage(PIX.white(im, 'ombre' + PIX.HERO.cle + f.dir + f.fr + (p > .55), p > .55 ? '#8f7ff0' : '#5fd8e8'), x, y); g.globalAlpha = .4 * p; g.drawImage(im, x, y); g.globalAlpha = 1; },
  onde: (f, p) => { const r = f.r * (1 - p ** 2); g.globalAlpha = p * .3; cercle(f.x, f.y, r | 0, '#ffd84a', true); g.globalAlpha = Math.min(1, p * 2); cercle(f.x, f.y, r, '#ffffff'); cercle(f.x, f.y, Math.max(0, r - 5), '#ffd84a'); g.globalAlpha = 1; },
  z: (f, p) => { g.globalAlpha = p * .85; g.strokeStyle = '#ffffff'; g.lineWidth = 1; const a = 34 * (1 - p), b = a + f.l * p; g.beginPath(); g.moveTo(f.x + f.dx * a, f.y + f.dy * a); g.lineTo(f.x + f.dx * b, f.y + f.dy * b); g.stroke(); g.globalAlpha = 1; },
  f: (f, p) => { const r = Math.round(f.r * (1.5 - p * .7)); g.globalAlpha = Math.min(1, p * 1.6) * .8; R(g, f.x - r + 1, f.y - r, r * 2 - 2, r * 2, '#f0e4cc'); R(g, f.x - r, f.y - r + 1, r * 2, r * 2 - 2, '#f0e4cc'); R(g, f.x - r + 1, f.y + r - 2, r * 2 - 2, 1, '#c8b090'); g.globalAlpha = 1; },
  x: (f, p) => { g.globalAlpha = Math.min(1, p * 2); for (let i = 0; i < 7; i++) { let z = i * .9 + .2; const n = 9 + i * 5 % 7; for (let k = 3; k < n; k++) { z += k % 3 ? 0 : .25 * (i % 2 ? 1 : -1); R(g, f.x + Math.cos(z) * k * 1.6, f.y + Math.sin(z) * k, 2, 1, '#4a2f2a'); } } g.globalAlpha = 1; },
  r: (f, p) => { const q = 1 - p, r = 54 * (1 - (1 - Math.min(1, q * 1.7)) ** 2); g.globalAlpha = .28 * Math.min(1, p * 2); cercle(f.x, f.y, r | 0, '#5fe0d8', true); g.globalAlpha = Math.min(1, p * 2.5); cercle(f.x, f.y, r, '#fff'); cercle(f.x, f.y, Math.max(0, r - 4), '#5fe0d8'); cercle(f.x, f.y, r * .55, '#28a88f');
    for (let i = 0; i < 8; i++) { let z = i * .785 + .2; for (let k = 4; k < r; k += 2) { if (k % 10 < 2) z += i % 2 ? .13 : -.13; R(g, f.x + Math.cos(z) * k, f.y + Math.sin(z) * k, 2, 2, k > r - 14 ? '#fff' : '#8ff3ee'); } } g.globalAlpha = 1; },
};
// Effets de coup, dessinés par-dessus.
const FX = {
  c: (f, p) => { const n = f.l * Math.min(1, (1 - p) * 3 + .4), ca = Math.cos(f.a), sa = Math.sin(f.a); for (const [k, c] of [[2, f.c || '#5b3fc4'], [0, '#fff']]) for (let i = -n; i <= n; i++) { const e = (1 - Math.abs(i) / n) * 3.4 * p + k * p; if (e > .4) R(g, f.x + ca * i - e / 2, f.y + sa * i - e / 2, Math.ceil(e), Math.ceil(e), c); } },
  a: (f, p) => { const m = Math.min(1, (1 - p) * 2.2); for (let i = 0; i < 18 * m; i++) { const q = i / 18; if (q < 1 - p * 1.4) continue; const z = f.a + f.s * (-1.1 + q * 2.2); R(g, f.x + Math.cos(z) * f.r, f.y + Math.sin(z) * f.r, 3, 3, '#fff'); R(g, f.x + Math.cos(z) * (f.r - 3), f.y + Math.sin(z) * (f.r - 3), 3, 3, '#ff8a5e'); } },
  g: (f, p) => { const n = Math.min(1, (1 - p) * 2.5) * 14; for (let j = -1; j < 2; j++) for (let i = 0; i < n; i++) { const e = p * 3 * Math.sin((i + 1) / 15 * 3.14); if (e < .5) continue; const x = f.x + f.s * (i - 7 + j * 5), y = f.y - 7 + i; R(g, x + 1, y + 1, Math.ceil(e), 2, '#a3234f'); R(g, x, y, Math.ceil(e), 1, f.c); } },
  m: (f, p) => { const o = Math.max(0, p - .55) * 18 | 0; if (p < .2) return; for (const s of [-1, 1]) { R(g, f.x - 9, f.y + s * (o + 5) - 1, 19, 3, '#a3234f'); for (let i = -8; i <= 8; i += 4) { R(g, f.x + i - 1, f.y + s * (o + 2.5) - 1, 3, 3, '#fff'); R(g, f.x + i, f.y + s * o, 1, 2, '#fff'); } } },
  e: (f, p) => { for (let i = 0; i < 8; i++) { const z = i * .785 + .3, r = (1 - p) * 13; for (let k = 0; k < 3; k++) R(g, f.x + Math.cos(z) * (r + k * 2), f.y + Math.sin(z) * (r + k * 2), i % 2 ? 2 : 1, i % 2 ? 2 : 1, i % 2 ? '#fff' : f.c); } },
  b: (f, p) => { g.globalAlpha = p * .5; g.drawImage(PIX.white(PIX.boss(f.fr, f.rage, 7), 'b' + f.fr + f.rage + 7, '#e5484d'), f.x - 30 | 0, f.y - 55 | 0); g.globalAlpha = 1; },
  v: (f, p) => { const x = Math.round(f.e.x), y = Math.round(f.e.y), w = (f.fort ? 9 : 5) * Math.min(1, p * 1.6) | 0, n = f.fort ? 44 : 26; g.globalAlpha = .45 * p + .1; R(g, x - w, y - n, w * 2, n, '#8ff3ee'); g.globalAlpha = .8 * p; R(g, x - (w >> 1), y - n - 4, w, n + 4, '#fff'); g.globalAlpha = 1; for (let i = 0; i < 4; i++) { const z = y - 4 - ((1 - p) * 40 + i * 9) % 32, a = x + [-8, 6, -5, 8][i]; R(g, a, z, 3, 1, '#7dffa0'); R(g, a + 1, z - 1, 1, 3, '#7dffa0'); } },
  clef: (f, p) => { const im = PIX.fragment(f.n), y = f.y - Math.min(1, (1 - p) * 3) * 14; PIX.halo(g, f.x, y, 30, '#ffd84a', .06); g.drawImage(im, Math.round(f.x - 8), Math.round(y - 8)); },
  h: (f, p) => { const h = Math.round(Math.sin(p * 3.14) * 11); if (h > 0) PIX.mainOs(g, f.x | 0, f.y | 0, Math.min(8, h)); R(g, f.x - 4, f.y - 1, 9, 2, '#4a2f2a'); },
  drain: (f, p) => { for (let i = 0; i < 14; i++) { const q = (i / 14 + (1 - p) * 1.4) % 1, x = f.x + (f.e.x - f.x) * q, y = f.y - 8 + (f.e.y - f.y - 2) * q + Math.sin(q * 9 + i) * 3; g.globalAlpha = Math.min(1, p * 2); R(g, x - 1, y - 1, i % 3 ? 2 : 4, i % 3 ? 2 : 4, i % 3 ? '#e0263a' : '#7a1424'); } g.globalAlpha = 1; },
  bulle: (f, p) => { const x = Math.round(f.e.x), y = Math.round(f.e.y) - 48, w = f.s.length * 4 + 7; if (p < .1) return; R(g, x - w / 2 - 1, y - 1, w + 2, 13, '#17133a'); R(g, x - w / 2, y, w, 11, '#fff6dc'); R(g, x - 1, y + 11, 4, 3, '#17133a'); R(g, x, y + 10, 2, 3, '#fff6dc'); txt(g, f.s, x - w / 2 + 4 | 0, y + 3, '#8f2a4c'); },
  n: f => { if (f.f.mort) { f.t = 0; return; } const w = f.s.length * 4, x = clamp(f.f.x - w / 2, cam.x + 2, cam.x + W - w - 2) | 0, y = f.f.y - ENNEMIS[f.f.type].haut - 15 | 0; R(g, x - 2, y - 2, w + 3, 9, '#17133a'); txt(g, f.s, x, y, '#ffd84a'); },
};
const fin = v => Math.round(v * Q) / Q; // position arrondie au plus petit point affichable
// Dessine un personnage à sa place exacte, sans sauter d'un pixel entier à l'autre.
const glisse = (e, f) => { const x = fin(e.x) - Math.round(e.x), y = fin(e.y) - Math.round(e.y); g.translate(x, y); f(); g.translate(-x, -y); };
const dessine = () => { PIX.empoigne(porte1('arme').id); let cx = fin(cam.x), cy = fin(cam.y); if (secousse > 0) { cx += rnd(-2, 2) | 0; cy += rnd(-2, 2) | 0; }
  g.setTransform(Q, 0, 0, Q, 0, 0); const antre = scene === 'donjon' && !!run.monde; R(g, 0, 0, W, HH, antre ? '#100d20' : scene === 'donjon' ? '#2873bc' : '#17133a'); g.translate(-cx, -cy);
  const dehors = []; // la forêt continue autour du village quand l'écran est plus grand que lui
  if (scene === 'village' || scene === 'title') for (let y = Math.floor(cy / TS) - 1; y * TS < cy + HH + 40; y++) for (let x = Math.floor(cx / TS) - 1; x * TS < cx + W + 16; x++) if (at(x, y) === null && y !== 17 && y !== 18) dehors.push([x, y]);
  const vil = scene === 'village' || scene === 'title'; if (antre) g.drawImage(ANTRE.fond(), 0, 0); else if (scene === 'donjon') GRECE.terrain(g, run.G, cx, cy, W, HH, time); else g.drawImage(layer, vil ? -PIX.MARGE_VILLAGE : 0, vil ? -PIX.MARGE_VILLAGE : 0); if (scene === 'donjon') { if (!antre) { GRECE.vagues(g, run.G, cx, cy, W, HH, time); GRECE.ronds(g, run.G, [H, ...allies, ...foes], time); if (run.meduse?.trou && !run.meduse.vaincue) ANTRE.trou(g, run.meduse.trou.x, run.meduse.trou.y, run.meduse.trou.ouv, time); } for (const z of boues) PIX.boue(g, z, time); } for (const f of fx) if (SOL[f.k]) SOL[f.k](f, f.t / f.d);
  const L = []; const add = (y, f) => L.push([y, f]), visible = (x, y, m = 40) => x > cx - m && x < cx + W + m && y > cy - m && y < cy + HH + m + 20;
  if (scene === 'village' || scene === 'title') { for (let y = cy / TS - 1 | 0; y < (cy + HH) / TS + 3; y++) for (let x = cx / TS - 2 | 0; x < (cx + W) / TS + 2; x++) { const c = at(x, y); if (PIX.prop[c]) add(y * TS + 14, () => PIX.prop[c === 'T' && y === 19 ? 'haie' : c](g, x * TS, y * TS)); if (c === '~' && (x * 5 + y * 3 + (time * 1.5 | 0)) % 9 === 0) R(g, x * TS + 5, y * TS + 8, 4, 1, '#fff'); }
    for (const [x, y] of dehors) add(y * TS + 14, () => PIX.prop[y === 19 || y === 20 ? 'haie' : 'T'](g, x * TS, y * TS));
    for (const m of MAISONS) add((m.y + 3) * TS - 2, () => { g.drawImage(PIX.house(m), m.x * TS - PIX.HX, m.y * TS - PIX.HY); if (m.id === 'chezmoi') for (let i = 0; i < 4; i++) { const q = (time * .35 + i / 4) % 1; g.fillStyle = `rgba(244,240,255,${.55 * (1 - q)})`; const r = 2 + q * 4 | 0, a = Math.round(m.x * TS + 38 + q * 9 + Math.sin(time + i * 2) * 2), b = Math.round(m.y * TS - 32 - q * 24); g.fillRect(a - r, b - r + 1, r * 2, r * 2 - 2); g.fillRect(a - r + 1, b - r, r * 2 - 2, r * 2); } }); // fumée de cheminée
    for (const h of habitants) add(h.y, () => glisse(h, () => { perso(DEF[h.id], h, h.dir); if (h.act === 'dodo') texte('Z', h.x + 9 + (time * 2 | 0) % 2 | 0, h.y - 32 - (time * 3 | 0) % 3 | 0, '#fff'); })); }
  for (const o of objs) add(o.y, () => { o.k === 'stele' ? PIX.grave(g, o.x - 8, o.y - 13, o.fait) : PIX.chest(g, o.x - 8, o.y - 13, o.fait); if (o.k === 'stele' && !o.fait) PIX.soul(g, o.x - 4, o.y - 34 + Math.sin(time * 3) * 2); });
  if (antre) { ANTRE.scene(g, run.G, add, time, true); for (const r of run.rochers) { const p = 1 - r.t / r.d; g.globalAlpha = .25 + p * .3; cercle(r.x, r.y, 6 + p * 11 | 0, '#1a1024', true); g.globalAlpha = 1; cercle(r.x, r.y, 17, (time * 8 | 0) % 2 ? '#ff5a4a' : '#ffb84a'); add(r.y + 60, () => ANTRE.rocher(g, r)); }
    const e = run.echelle; if (e) { for (let i = 0; i < 4; i++) { const q = (time * .4 + i / 4) % 1; g.globalAlpha = 1 - q; cercle(e.x, e.y - q * 40, 16, '#fff0c0'); } g.globalAlpha = 1; PIX.halo(g, e.x, e.y - 16, 50, '#fff0c0', .08); } }
  else if (scene === 'donjon' && run.meduse) for (const s of run.meduse.statues) if (visible(s.x, s.y)) add(s.y, () => ANTRE.statue(g, s, time, run.meduse.vaincue && s.vue, s.vue));
  if (scene === 'donjon') { if (!antre) GRECE.scene(g, run.G, add, visible, time, perso, glisse, H); for (let y = cy / TS - 1 | 0; y < (cy + HH) / TS + 3; y++) for (let x = cx / TS - 1 | 0; x < (cx + W) / TS + 1; x++) if (at(x, y) === 2) add(y * TS + 13, () => PIX.pillar(g, x * TS, y * TS, time));
    for (const i of items) add(i.y, () => { const b = Math.sin(time * 5 + i.x) * 1.5; if (i.k === 'ame') PIX.soul(g, i.x - 4, i.y - 12 + b, RARETES[DEF[i.id].rarete].c); if (i.k === 'lueur') PIX.joyau(g, i.x, i.y - 1 + b); if (i.k === 'objet') PIX.besace(g, i.x, i.y + b, rarete(i.p).c); if (i.k === 'tenue') PIX.habit(g, i.x, i.y + b, RARETES_OBJET[TENUES[i.id].rarete].c); });
    if (run.faille && visible(run.faille.x, run.faille.y, 80)) add(run.faille.y - 4, () => dessineFaille(run.faille));
    for (const p of pieges) if (visible(p.x, p.y)) add(p.y - 2, () => { const im = PIX.cercueil(), y = p.y - 19 - Math.max(0, p.pose) * 30; ombre(p.x, p.y, 14); g.drawImage(p.t < 2 && (time * 8 | 0) % 2 ? PIX.white(im, 'cercueil', '#ff8a5e') : im, Math.round(p.x) - 9, Math.round(y)); });
    for (const a of allies) add(a.y, () => glisse(a, () => { if (a.ko) { PIX.soul(g, a.x - 4, a.y - 12 + Math.sin(time * 3 + a.x), '#6f8fb8'); return; } dessineAllie(a); if (a.hp < a.max * .98) barre(a.x, a.y - (a.d.mini ? 22 : 32), a.d.mini ? 9 : 14, a.hp / a.max, '#3fc8c0', '#b8fff8'); }));
    for (const p of poses) add(p.y - 1, () => PIX.pose(g, p, time));
    if (run.garde) { const v = run.garde.v; add(v.y, () => glisse(v, () => { if (v.boule) { ombre(v.x, v.y, 14); const im = PIX.boule(v.d), x = Math.round(v.x) - PIX.PX + (Math.sin(time * 34) > 0 ? 1 : 0), y = Math.round(v.y) - PIX.PY + 1; g.drawImage(v.inv > .1 ? PIX.white(im, 'boule' + v.d.cle) : im, x, y); } else perso(v.d, v, v.dir, '#7dffa0'); barre(v.x, v.y - (v.boule ? 24 : 34), 20, v.hp / v.max, '#3fae5a', '#a8ffb8'); })); }
    for (const f of foes) if (visible(f.x, f.y)) { if (f.wind > 0 && f.att === 'massue') { g.globalAlpha = .35; cercle(f.ix, f.iy, 20 * (1 - f.wind / f.wind0 * .6) | 0, '#e5484d', true); g.globalAlpha = 1; cercle(f.ix, f.iy, 20, '#e5484d'); }
      if (f.meduse && f.etat === 'queue') { g.globalAlpha = .3; cercle(f.x, f.y - 2, 44, '#e5484d', true); g.globalAlpha = 1; cercle(f.x, f.y - 2, 44, '#e5484d'); } if (f.meduse && f.air > 0) cercle(f.x, f.y, 34, '#e5484d'); if (f.meduse && f.etat === 'appel') for (const c of run.G.coins) { g.globalAlpha = .5; cercle(c.x, c.y, 4 + (1 - f.wind / f.wind0) * 10 | 0, '#9aff6a', true); g.globalAlpha = 1; }
      if (f.boss) { if (f.etat === 'leve') { g.globalAlpha = .35; cercle(f.x, f.y, 40, '#e5484d', true); g.globalAlpha = 1; } if (f.etat === 'vise') { g.globalAlpha = .4; for (let i = 0; i < 12; i++) R(g, f.x + f.vx * i * 10 - 4, f.y + f.vy * i * 10 - 4, 8, 8, '#e5484d'); g.globalAlpha = 1; } }
      add(f.y, () => glisse(f, () => { f.boss ? dessineBoss(f) : dessineEnnemi(f); const h = f.meduse ? 70 : f.boss ? 50 : ENNEMIS[f.type].haut; if (f.filet > 0) PIX.prison(g, Math.round(f.x), Math.round(f.y), h * .5 | 0); if (f.fige > 0) PIX.fige(g, Math.round(f.x), Math.round(f.y), h, time); })); } }
  // Le miroir : devant lui, le héros y voit son reflet, qui recule quand il s'éloigne.
  if (scene === 'maison') add(MIROIR.y, () => { const { x, y } = MIROIR, m = PIX.miroir(), d = H.y - y, n = image(H); g.drawImage(m, x - 12, y - 36); if (d < 0 || d > 40 || Math.abs(H.x - x) > 22) return;
    g.save(); g.beginPath(); g.rect(x - 7, y - 32, 14, 26); g.clip(); g.globalAlpha = .85; g.drawImage(PIX.person(PIX.HERO, PIX.HERO.cle, { u: 'd', d: 'u', l: 'l', r: 'r' }[H.dir], n < 0 ? 'r' + (n + 2) : (H.court ? 'c' : 'm') + n), Math.round(H.x) - PIX.PX, Math.round(y - 2 - d * .2) - PIX.PY); g.globalAlpha = .25; g.fillStyle = '#ffffff'; for (let i = 0; i < 12; i++) g.fillRect(x + 3 - i, y - 30 + i, 3, 1); g.restore(); });
  if (scene !== 'title') add(H.rite > 0 ? H.y + 16 : H.y, () => glisse(H, () => { if (H.hp <= 0) { g.save(); g.translate(Math.round(H.x), Math.round(H.y)); g.rotate(-1.57); g.drawImage(PIX.person(PIX.HERO, PIX.HERO.cle, 'd', 0), -PIX.PX, -22); g.restore(); return; } if (H.inv > 0 && !(H.pierre > 0) && H.rite <= 0 && H.dash <= 0 && scene === 'donjon' && (time * 16 | 0) % 2) return; if (scene === 'donjon') { const p = 1 - clamp(H.cd / attente().attaque, 0, 1), socle = c => { g.fillStyle = c; for (const [j, w] of [[-4, 5], [-3, 8], [-2, 9], [-1, 10], [0, 10], [1, 9], [2, 8], [3, 5]]) g.fillRect(Math.round(H.x) - w, Math.round(H.y) + j - 1, w * 2, 1); }; if (p < 1) socle('#5a4a78'); g.save(); g.beginPath(); g.rect(Math.round(H.x) - 10, H.y - 6, 20 * p, 12); g.clip(); socle('#ffd84a'); g.restore(); } // le socle doré se remplit avec la recharge de l'attaque
    if (H.rite > 0) { const q = H.rite > RITE - TOUCHE_SOL ? 0 : 1; g.drawImage(PIX.rite(q, H.dir === 'l'), Math.round(H.x) - 20, Math.round(H.y) - 35 - (q ? 0 : 2)); return; } if (H.faux > 0) { const q = 1 - H.faux / H.fauxD, k = Math.sin(Math.min(1, q * 1.4) * 3.14) * 3, x = H.x, y = H.y; H.x += H.ax * k; H.y += H.ay * k; perso(PIX.HERO_FRAPPE, H, H.dir, '#ffe08a'); H.x = x; H.y = y; } else dessineHeros(scene === 'donjon' ? '#ffe08a' : ''); }));
  if (H.faux > 0 && scene === 'donjon' && H.hp > 0) add(H.ay < -.3 ? H.y - .5 : H.y + 60, dessineFaux);
  L.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
  if (scene === 'donjon') { // brasiers et âmes : lueurs chaudes et froides
    const f = 1 + Math.sin(time * 9) * .06 + Math.sin(time * 5.3) * .05;
    for (let y = cy / TS - 2 | 0; y < (cy + HH) / TS + 3; y++) for (let x = cx / TS - 2 | 0; x < (cx + W) / TS + 2; x++) if (at(x, y) === 2 && PIX.styleColonne(x, y) === 3) PIX.halo(g, x * TS + 8, y * TS - 14, Math.round(21 * f) * 2, '#ff9a3c', .05);
    for (const o of objs) if (o.k === 'stele' && !o.fait && visible(o.x, o.y)) PIX.halo(g, o.x, o.y - 24, 30, '#4fd8e0', .045);
    if (run.faille) PIX.halo(g, run.faille.x, run.faille.y - 24, 60, '#ff5af0', Math.round(run.faille.ouv * 4) * .02);
    if (!antre) GRECE.ciel(g, cx, cy, W, HH, time); }
  if (vil) { // papillons et ombres des nuages
    for (let i = 0; i < 6; i++) { const x = (4 + i * 3.7) * TS + Math.sin(time * .5 + i * 2) * 26 + Math.sin(time * 1.9 + i) * 6 | 0, y = (5 + i * 5 % 11) * TS + Math.cos(time * .4 + i * 3) * 20 + Math.sin(time * 3 + i) * 3 | 0, o = (time * 8 + i | 0) % 2, c = ['#ffffff', '#ffd95a', '#ff9dc4'][i % 3]; R(g, x - 1 - o, y - 1, 1 + o, 2, c); R(g, x + 1, y - 1, 1 + o, 2, c); R(g, x, y - 1, 1, 3, '#3a2a4a'); }
    g.globalAlpha = .15; const n = PIX.nuages(), ox = (time * 5 | 0) % 256, oy = (time * 2 | 0) % 256; for (let y = Math.floor((cy - oy) / 256) * 256 + oy; y < cy + HH; y += 256) for (let x = Math.floor((cx - ox) / 256) * 256 + ox; x < cx + W; x += 256) g.drawImage(n, x, y); g.globalAlpha = 1; }
  if (antre) { const f = run.boss; if (!f.mort && (f.etat === 'rayon' || f.etat === 'tir') && f.long) { const x = f.x, y = f.y - 10, fort = f.etat === 'tir', c = Math.cos(f.ang) * 26, d = Math.sin(f.ang) * 26, h = YEUX + 6; if (fort || f.wind < .4 || (time * 14 | 0) % 2) { ANTRE.rayon(g, x, y - h, Math.atan2(d + h, c), Math.hypot(c, d + h), time, fort); ANTRE.rayon(g, x + c, y + d, f.ang, Math.max(0, f.long - 26), time, fort); } PIX.halo(g, x, y - h, 26, '#ff3a3a', f.etat === 'tir' ? .2 : .1); } }
  for (const l of lames) dessineLame(l);
  for (const s of shots) { if (s.k) { dessineTir(s); continue; } R(g, s.x - 2, s.y - 2, 5, 5, '#17133a'); R(g, s.x - 1, s.y - 1, 3, 3, s.c); }
  for (const f of fx) { if (f.k === 'p') R(g, f.x, f.y, 2, 2, f.c); if (f.k === 't') texte(f.s, f.x | 0, f.y | 0, f.c); if (FX[f.k]) FX[f.k](f, f.t / f.d); if (f.k === 'o') cercle(f.x, f.y, f.r * (1 - f.t * .9), f.c); if (f.k === 'l') { const n = 12; for (let i = 0; i <= n; i++) R(g, f.x + (f.x2 - f.x) * i / n + rnd(-2, 2), f.y + (f.y2 - f.y) * i / n + rnd(-2, 2), 2, 2, f.c); } }
  if (scene === 'donjon' && run.G.escortes && !run.garde) for (const e of run.G.escortes) if (e.etat === 'attend' && !(cibleA && e.v) && !emos.some(q => q.e === e.v)) { const x = e.v ? e.v.x : (e.m.x + e.m.w / 2) * TS, y = (e.v ? e.v.y - 50 : (e.m.y + e.m.h) * TS - 72) + Math.sin(time * 4) * 2; if (visible(x, y)) appel(Math.round(x), Math.round(y)); }
  dessineEmos();
  if (cibleA && !talk && scene !== 'title' && !emos.some(q => q.e !== H && Math.hypot(q.e.x - cibleA.x, q.e.y - cibleA.y) < 20)) { const im = PIX.icone(iconeA()); g.drawImage(im, Math.round(cibleA.x - 9), Math.round(cibleA.y - 40 + Math.sin(time * 5) * 1.5)); }
  if (scene === 'village' && !Object.keys(save.defunts).length && !talk) { const m = MAISONS[0], x = m.x * TS + 24, y = (m.y + 3) * TS, d = Math.hypot(x - H.x, y - H.y); if (d > 60) { const q = Math.atan2(y - H.y, x - H.x); fleche(H.x + Math.cos(q) * 22, H.y - 8 + Math.sin(q) * 22); } else fleche(x, y - 40 + Math.sin(time * 5) * 2); }
  g.setTransform(Q, 0, 0, Q, 0, 0); if (rideau) { const q = Math.abs(1 - 2 * rideau.t / rideau.d), r = q * Math.hypot(W, HH) * .6; g.fillStyle = '#06040c'; g.beginPath(); g.rect(0, 0, W, HH); g.arc(H.x - cx, H.y - 8 - cy, r, 0, 6.2832, true); g.fill(); } if (scene === 'donjon' && !run.monde) hud(); recharge(); bandeau(); };
// Le point d'exclamation doré de ceux qui cherchent une escorte.
const appel = (x, y) => { R(g, x - 6, y - 1, 13, 16, '#17133a'); R(g, x - 5, y - 2, 11, 18, '#17133a'); R(g, x - 2, y + 16, 5, 2, '#17133a'); R(g, x - 5, y, 11, 14, '#ffd84a'); R(g, x - 4, y - 1, 9, 16, '#ffd84a'); R(g, x - 1, y + 15, 3, 2, '#ffd84a'); R(g, x - 1, y + 2, 3, 6, '#17133a'); R(g, x - 1, y + 10, 3, 3, '#17133a'); };
const fleche = (x, y) => PIX.joyau(g, x, y + 3);
const cercle = (x, y, r, c, plein) => { if (plein) { for (let j = -r; j <= r; j += 2) { const w = Math.sqrt(r * r - j * j) | 0; R(g, x - w, y + j, w * 2, 2, c); } return; } const n = Math.max(12, r * 1.4 | 0); for (let i = 0; i < n; i++) { const a = i / n * 6.28; R(g, x + Math.cos(a) * r, y + Math.sin(a) * r, 2, 2, c); } };
// La mini-carte a son propre petit écran, sous le bouton Menu.
let hudT = 0;
const hud = () => { if (Math.abs(time - hudT) < .2) return; hudT = time; const c = $('carte'), m = c.getContext('2d'); if (c.width !== mw >> 1) { c.width = mw >> 1; c.height = mh >> 1; } m.clearRect(0, 0, c.width, c.height);
  const { boss: B, flammes, sources } = run.G, vu = (x, y) => run.vu[(x / TS | 0) + (y / TS | 0) * mw], clair = (time * 2.5 | 0) % 2, point = (x, y, c, n = 2) => { R(m, x / 32 - n / 2 - 1, y / 32 - n / 2 - 1, n + 2, n + 2, '#17133a'); R(m, x / 32 - n / 2, y / 32 - n / 2, n, n, c); };
  for (let y = 0; y < mh; y += 2) for (let x = 0; x < mw; x += 2) { const i = x + y * mw; if (!run.vu[i]) continue; const q = map[y][x], a = q === 1 ? map[y][x + 1] : q; R(m, x / 2, y / 2, 1, 1, q === 0 ? '#4a6a4a' : q === 4 ? '#3192d4' : a === 5 ? '#a87848' : x >= B.x && x < B.x + B.w && y >= B.y && y < B.y + B.h ? '#e5484d' : '#f0d49c'); }
  for (const o of objs) if (!o.fait && vu(o.x, o.y)) point(o.x, o.y, o.k === 'stele' ? '#8ff3ee' : '#ffd84a'); for (const p of sources) if (vu(p.x, p.y - 8)) point(p.x, p.y, '#4fb8e8', 3);
  for (const f of flammes) if (f.connu || vu(f.x, f.y - 8)) point(f.x, f.y, f.on ? '#ff9a3c' : clair ? '#ffffff' : '#ff9a3c', 3);
  if (run.G.escortes) { const e = run.garde; for (const q of run.G.escortes) if (q.etat === 'attend' && !e && (q.connu || vu(q.m.x * TS, q.m.y * TS))) point((q.m.x + q.m.w / 2) * TS, (q.m.y + q.m.h) * TS, clair ? '#ffffff' : '#7dffa0', 3); if (e) { point(e.vers.cx * TS, e.vers.cy * TS, clair ? '#ffffff' : '#ffd84a', 4); point(e.v.x, e.v.y, '#7dffa0', 3); } if (clair && run.G.escortes.every(q => q.etat === 'fini')) point(B.cx * TS, (B.y + B.h) * TS, '#e5484d', 5); }
  if (ouverte()) { const M = run.meduse; if (!M.vaincue) for (const s of M.statues) if (!s.vue && (s.connu || vu(s.x, s.y))) point(s.x, s.y, clair ? '#ffffff' : '#ff6ad0', 4); if (M.trou && !M.vaincue) point(M.trou.x, M.trou.y, clair ? '#ffffff' : '#9aff6a', 4); }
  if (run.faille) point(run.faille.x, run.faille.y, clair ? '#fff' : '#ff5af0', 4); if (clair) point(H.x, H.y, '#fff', 3); };

// ---------------- panneaux ----------------
const panelOpen = () => !$('panel').hidden; let apres = null;
// Un panneau s'ouvre souvent sous le doigt encore posé sur le bouton A : le toucher doit commencer sur le panneau pour compter, sinon il choisirait à la place du joueur.
let touche = false; $('panel').addEventListener('pointerdown', () => { touche = true; }, true);
$('panel').addEventListener('click', e => { if (!touche && e.detail) { e.stopPropagation(); e.preventDefault(); } }, true); // detail vaut 0 au clavier
const ouvrir = (titre, html, onClose) => { lacher(); touche = false; $('ph').textContent = titre; $('pb').innerHTML = html; peintArmes(); $('panel').hidden = false; $('sheet').classList.remove('creation'); $('onglets').hidden = true; $('close').textContent = 'Fermer'; apres = onClose || null; $('pb').scrollTop = 0; $('close').focus({ preventScroll: true }); };
const fermer = () => { if (!panelOpen()) return; $('panel').hidden = true; $('pb').innerHTML = ''; inp.tap = false; sauver(); const f = apres; apres = null; f && f(); };
$('close').onclick = fermer; $('menu').onclick = () => { audio(); if (scene !== 'title' && fige <= 0) menuPause(); };
const agir = f => { $('pb').onclick = e => { const b = e.target.closest('[data-f]'); if (b && !b.disabled) f(b.dataset.f, b.dataset.v, b); }; };
const refaire = f => { const y = $('pb').scrollTop, a = document.activeElement?.dataset, k = a?.f, v = a?.v, ap = apres; f(); apres = ap; $('pb').scrollTop = y; if (k) [...$('pb').querySelectorAll('[data-f]')].find(q => q.dataset.f === k && q.dataset.v === v)?.focus({ preventScroll: true }); };
const portraits = () => { $('pb').querySelectorAll('canvas[data-t]').forEach(c => { const im = PIX.portrait(PIX.apparence({ ...(save.look || APPARENCE), tenue: c.dataset.t })); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); }); $('pb').querySelectorAll('canvas[data-d]').forEach(c => { const im = (c.closest('.dex') ? PIX.vignette : PIX.portrait)(DEF[c.dataset.d]); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); }); };
const portraitHeros = () => { const h = $('pb').querySelector('canvas[data-h]'); if (h) { h.width = h.height = 64; h.getContext('2d').drawImage(PIX.portrait(PIX.HERO), 0, 0); } };
const bourse = () => `<p class="purse">${save.lueurs} lueurs</p>`;
const lit = () => { ajusteEquipe(); ouvrir('Où veux-tu rêver ?', REVES.map((r, i) => `<button class="dream" data-f="go" data-v="${r.id}" ${r.pret ? '' : 'disabled'}><canvas width="48" height="42" data-b="${i}"></canvas><span><strong>${r.nom}</strong><small>${r.pret ? `Boss : ${r.boss}. Valeur à retrouver : ${r.valeur}${save.victoires ? ' (retrouvée)' : ''}.` : 'Ce rêve n\'est pas encore construit.'}</small></span></button>`).join('') + (Object.keys(save.defunts).length ? `<p>Seules les ${FONTAINES} fontaines du rêve te ramènent au village avec ton butin. Si tu tombes avant, il est perdu.</p><p>Équipe : ${save.equipe.length ? save.equipe.map(i => DEF[i].nom).join(', ') : 'personne pour l\'instant'}.</p>` : ''));
  $('pb').querySelectorAll('canvas[data-b]').forEach(c => PIX.bio(c.getContext('2d'), +c.dataset.b, 0, 0, 48, 42)); agir(choixMode); };
// Le rêve est choisi : reste la difficulté. Les gains et les dangers affichés viennent de MODES.
const choixMode = () => { const S = MODES.normal, plus = v => `+${Math.round((v - 1) * 100)} %`, beau = (M, k) => M[k].epique + M[k].legendaire;
  ouvrir('Quelle difficulté ?', Object.entries(MODES).map(([k, M]) => `<button class="mode" data-f="mode" data-v="${k}" style="--c:${M.c}"><strong>${M.nom}</strong><span>${M.dit}</span><small>Conseillé : ${M.conseil}</small><small>Ennemis : ${M.ennemis[0] === M.ennemis[1] ? `niveau ${M.ennemis[0]}` : `ton niveau, ${M.ennemis[1]} au maximum`}${M.nombre ? `, ${plus(1 + M.nombre)} en nombre` : ''}</small>${M === S ? '' : `<small class="gain">Lueurs des ennemis : ${plus(M.lueurs)}</small>`}<small class="gain">Coffre épique ou légendaire : ${beau(M, 'coffre')} %</small><small class="gain">Invocation épique ou légendaire : ${beau(M, 'defunts')} %</small>${M.risque ? '<small class="risque">Si tu tombes, tu perds aussi toutes les lueurs du rêve</small>' : ''}</button>`).join('') + '<button class="act" data-f="retour">Retour</button>');
  agir((f, v) => { if (f === 'retour') return lit(); fermer(); vaDonjon(undefined, undefined, v); }); };
const nombre = n => n.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
// Ce que donne une caractéristique en ce moment, en clair.
const bilanStat = k => { const C = calc(), A = attente(), n = capacite(), suite = PALIERS_INVOCATEUR[n];
  return { puissance: () => `${C.deg} dégâts, un coup toutes les ${nombre(A.attaque)} s`, vitalite: () => `${C.vie} points de vie`,
    esprit: () => `Réveil toutes les ${nombre(A.reveil)} s, soins des invocations +${Math.round((C.soin - 1) * 100)} %, +${C.soinHeros} PV pour toi`,
    invocateur: () => `${n} invocation${n > 1 ? 's' : ''} en rêve${suite ? `, ${n + 1} à ${suite} points` : ', le maximum'}` }[k](); };
const pSalle = () => { const max = save.lvl >= NIVEAU_MAX, reste = xpHero() - save.xp, peut = !max && save.lueurs > 0, s = n => n > 1 ? 's' : '';
  ouvrir('Salle de sport', bourse() + `<div class="row niveau"><canvas data-h></canvas><div><strong>Niveau ${save.lvl}</strong><small class="mesure"><span>Exp.</span>${jauge(max ? 1 : save.xp / xpHero(), '#ffd84a')}<span>${max ? 'max' : save.xp + '/' + xpHero()}</span></small><small>${max ? 'Niveau maximum atteint.' : `Encore ${reste} lueur${s(reste)} pour le niveau ${save.lvl + 1} : +${POINTS_NIVEAU} points de compétence.`}</small></div><div class="acts"><button class="act" data-f="verse" data-v="10" ${peut ? '' : 'disabled'}>Verser ${Math.min(10, reste, save.lueurs || 10)}</button><button class="act y" data-f="verse" data-v="tout" ${peut ? '' : 'disabled'}>${save.lueurs >= reste || !peut ? `Passer niveau ${save.lvl + 1} (${reste})` : `Tout verser (${save.lueurs})`}</button></div></div>
<h3>Compétences</h3><p class="purse">${save.pts} point${s(save.pts)} à répartir</p>` + Object.entries(STATS).map(([k, s]) => `<div class="row stat"><div><strong>${s.nom}</strong><small>${s.effet}</small><small class="actuel">${bilanStat(k)}</small><small>Renforce : ${DEFUNTS.filter(d => d.aff === k && save.defunts[d.id]).map(d => d.nom).join(', ') || 'personne de ton équipe pour l\'instant'}</small></div><span class="val">${save.stats[k]}<i>/${POINTS_MAX}</i></span><div class="plus"><button class="act y" data-f="plus" data-v="${k}" aria-label="Ajouter un point en ${s.nom}" ${save.pts && save.stats[k] < POINTS_MAX ? '' : 'disabled'}>+1</button>${save.pts >= 5 && save.stats[k] < POINTS_MAX ? `<button class="act" data-f="plus5" data-v="${k}" aria-label="Ajouter cinq points en ${s.nom}">+5</button>` : ''}</div></div>`).join('') + `<button class="act" data-f="zero">Tout redistribuer (gratuit)</button>`, () => { ajusteEquipe(); sauver(); }); portraitHeros();
  agir((f, v) => { if (f === 'verse') { if (verse(v === 'tout' ? Infinity : +v)) { SON.niveau(); toast(`Niveau ${save.lvl} ! +${POINTS_NIVEAU} points de compétence`, '#ffd84a'); emo(H, 'fier'); } else SON.prend(); } if (f === 'plus' || f === 'plus5') { const n = Math.min(f === 'plus' ? 1 : 5, save.pts, POINTS_MAX - save.stats[v]); save.stats[v] += n; save.pts -= n; SON.prend(); } if (f === 'zero') { for (const k in save.stats) { save.pts += save.stats[k]; save.stats[k] = 0; } } sauver(); refaire(pSalle); }); };
const possedes = () => DEFUNTS.filter(d => save.defunts[d.id]);
const jauge = (v, c) => `<i class="jauge" style="--v:${Math.round(clamp(v, 0, 1) * 100)}%;--c:${c}"></i>`;
const carte = (d, q) => { const r = RARETES[d.rarete]; return `<strong>${d.nom}</strong><small class="ligne"><b style="color:${CLASSES[d.classe].c}">${CLASSES[d.classe].nom}</b><b style="color:${r.c}">${r.nom}</b><b>Niveau ${q.lvl}</b></small>`; };
const traits = d => { const l = Object.entries(d.mod); return l.length ? `<small class="traits">${l.map(([k, v]) => `<b class="${v > 0 ? 'bon' : 'mal'}">${v > 0 ? '+' : '-'}${Math.round(Math.abs(v) * 100)} % ${TRAITS[k]}</b>`).join('')}</small>` : ''; };
const parClasse = f => Object.entries(CLASSES).map(([k, c]) => { const t = f(DEFUNTS.filter(d => d.classe === k)); return t ? `<h3 style="color:${c.c}">Classe ${c.nom}</h3>${t}` : ''; }).join('');
const prixDef = q => 10 + q.lvl * 8;
const pDefunts = () => { ajusteEquipe(); const l = possedes(), cap = capacite(), complet = save.equipe.length >= cap, suivant = PALIERS_INVOCATEUR[cap]; ouvrir('Maison des défunts', bourse() + (l.length ? `<p>Équipe : ${save.equipe.length} sur ${cap}.${suivant ? ` Une place de plus à ${suivant} points d'Invocateur (salle de sport).` : ''} Deux façons de les renforcer : dépenser des lueurs ici, ou trouver un doublon en rêve (+1 niveau, sans limite).</p>` : '<p>Personne ne vit encore ici. Va dormir, ils t\'attendent en rêve.</p>') + parClasse(c => c.filter(d => save.defunts[d.id]).map(d => { const q = save.defunts[d.id], on = save.equipe.includes(d.id), p = prixDef(q), bon = Math.round(save.stats[d.aff] * PAR_POINT.lien * 100); return `<div class="row${on ? ' choisi' : ''}"><canvas data-d="${d.id}"></canvas><div>${carte(d, q)}<small>${d.desc}</small>${traits(d)}<small>Lié à ${STATS[d.aff].nom} : +${bon} % grâce à tes points</small></div><div class="acts"><button class="act ${on ? '' : 'y'}" data-f="eq" data-v="${d.id}" ${!on && complet ? 'disabled' : ''}>${on ? 'Laisser au village' : complet ? 'Équipe complète' : 'Mettre dans l\'équipe'}</button><button class="act" data-f="up" data-v="${d.id}" ${save.lueurs < p ? 'disabled' : ''}>Niveau +1 (${p} lueurs)</button></div></div>`; }).join('')) + '<p>Ta collection complète est dans le Menu, onglet Collection.</p>'); portraits();
  agir((f, v) => { const q = save.defunts[v]; if (f === 'eq') { if (save.equipe.includes(v)) save.equipe = save.equipe.filter(i => i !== v); else if (save.equipe.length < capacite()) save.equipe.push(v); } if (f === 'up' && save.lueurs >= prixDef(q)) { save.lueurs -= prixDef(q); q.lvl++; SON.niveau(); } sauver(); refaire(pDefunts); }); };
// Le dessin d'une arme sur sa fiche. Rien pour une armure.
const dessinArme = p => OBJETS[p.id].type === 'arme' ? `<canvas class="arme${p.n >= 10 ? ' dix' : ''}" data-a="${p.id}" data-n="${p.n}" style="--l:${PIX.armes.style(p.id).plus}"></canvas>` : '';
const peintArmes = () => $('pb').querySelectorAll('canvas[data-a]').forEach(c => { c.width = c.height = 48; c.getContext('2d').drawImage(PIX.armes.vignette(c.dataset.a, +c.dataset.n), 0, 0); });
// La fiche d'une pièce : nom et rareté, bonus, puis effets.
const detail = p => { const O = OBJETS[p.id], r = rarete(p), k = rang(p); return `<strong style="color:${r.c}">${O.nom}${p.n ? ' +' + p.n : ''}</strong><small class="ligne"><b style="color:${r.c}">${r.nom}</b>${p.n ? `<b>${O.type === 'arme' ? `+${p.n * 2 * FORCE_FAUX} dégâts` : `+${p.n * 6} vie`} d'amélioration</b>` : ''}</small>`
  + (O.depart ? `<small>${O.depart}</small>` : '') + p.s.map(b => `<small class="actuel">${BONUS[b].dit(BONUS[b].v[k])}</small>`).join('') + p.m.map(e => `<small class="effet"><b>${EFFETS[e].nom}</b> : ${EFFETS[e].dit(EFFETS[e].v[k - 1])}</small>`).join(''); };
const prixObjet = p => PRIX_AMELIORATION[p.n], rendu = p => rarete(p).vente + PRIX_AMELIORATION.slice(0, p.n).reduce((a, b) => a + b, 0) / 2; // vendre rend aussi la moitié des améliorations réussies
// Une tentative d'amélioration, payée dans tous les cas : 'reussi', 'rate' ou 'chute' (un niveau de perdu).
const ameliore = p => { save.lueurs -= prixObjet(p); if (Math.random() * 100 < REUSSITE[p.n]) { p.n++; return 'reussi'; } if (p.n + 1 >= CHUTE) { p.n--; return 'chute'; } return 'rate'; };
const vend = l => { for (const p of l) { save.lueurs += rendu(p); save.jetes.push(p.u); } save.sac = save.sac.filter(p => !l.includes(p)); };
const RESULTAT = { reussi: ['#7dffa0', p => `Réussi ! Elle passe à +${p.n}`], rate: ['#ffb05c', p => `Raté. Elle reste à +${p.n}`], chute: ['#ff9db0', p => `Raté. Elle redescend à +${p.n}`] };
let jeter = null, essai = null; // vente à confirmer, résultat de la dernière amélioration
const pGarage = () => { const li = t => { const l = save.sac.filter(p => OBJETS[p.id].type === t).sort((a, b) => (b.u === save[t]) - (a.u === save[t]) || rang(b) - rang(a) || b.n - a.n); return `<h3>${t === 'arme' ? 'Armes' : 'Armures'} (${l.length})</h3>` + l.map(p => { const on = p.u === save[t], c = prixObjet(p), O = OBJETS[p.id], max = p.n >= REUSSITE.length, R = essai?.u === p.u && RESULTAT[essai.r];
    return `<div class="row${dessinArme(p) ? '' : ' seul'} piece${on ? ' choisi' : ''}" style="--r:${rarete(p).c}">${dessinArme(p)}<div>${detail(p)}${p.id === 'pyjama' ? '' : `<small>${max ? 'Niveau maximum atteint' : `Passage à +${p.n + 1} : <b>${REUSSITE[p.n]} % de réussite</b>${p.n + 1 >= CHUTE ? '. Raté : elle perd 1 niveau' : ''}`}</small>`}${R ? `<small class="essai" role="status" style="color:${R[0]}">${R[1](p)}</small>` : ''}</div><div class="acts"><button class="act ${on ? '' : 'y'}" data-f="eq" data-v="${p.u}" ${on ? 'disabled' : ''}>${on ? 'Équipé' : 'Équiper'}</button>${p.id === 'pyjama' || max ? '' : `<button class="act" data-f="up" data-v="${p.u}" ${save.lueurs < c ? 'disabled' : ''}>Améliorer : ${t === 'arme' ? `+${2 * FORCE_FAUX} dégâts` : '+6 vie'} (${c} lueurs)</button>`}${on || O.depart ? '' : `<button class="act" data-f="vend" data-v="${p.u}">${jeter === p.u ? 'Sûr ? Appuie encore' : `Vendre : ${rendu(p)} lueurs`}</button>`}</div></div>`; }).join(''); };
  // Les communs jamais améliorés et pas portés peuvent partir d'un coup.
  const lot = save.sac.filter(p => OBJETS[p.id].rarete === 'commun' && !OBJETS[p.id].depart && !p.n && p.u !== save.arme && p.u !== save.armure), gain = lot.reduce((t, p) => t + rendu(p), 0);
  ouvrir('Garage', bourse() + (lot.length > 1 ? `<div class="acts lot"><button class="act" data-f="vend" data-v="lot">${jeter === 'lot' ? 'Sûr ? Appuie encore' : `Vendre les ${lot.length} communs en trop : ${gain} lueurs`}</button></div>` : '') + li('arme') + li('armure'), () => { jeter = essai = null; });
  agir((f, v) => { const p = save.sac.find(q => q.u === v); if (!p && v !== 'lot') return; essai = null; if (f === 'vend' && jeter !== v) { jeter = v; SON.mot(); refaire(pGarage); return; } jeter = null;
    if (f === 'eq') { save[OBJETS[p.id].type] = v; SON.prend(); } if (f === 'up' && p.n < REUSSITE.length && save.lueurs >= prixObjet(p)) { essai = { u: v, r: ameliore(p) }; essai.r === 'reussi' ? SON.niveau() : SON.aie(); emo(H, essai.r === 'reussi' ? 'joie' : 'triste'); } if (f === 'vend') { vend(p ? [p] : lot); SON.prend(); } sauver(); refaire(pGarage); }); };
// Le menu : quatre onglets. On y consulte tout, les améliorations restent dans les maisons du village.
const plein = () => { try { document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.catch(() => {}); } catch (e) {} };
let sur = 0, onglet = 'equipe', fiche = null;
const ONGLETS = {
  equipe: ['Équipe', () => save.equipe.length ? `<p>${save.equipe.length} défunt${save.equipe.length > 1 ? 's' : ''} sur ${capacite()} à tes côtés.</p>` + save.equipe.map(id => { const d = DEF[id], q = save.defunts[id], a = scene === 'donjon' && allies.find(z => z.id === id);
      return `<div class="row"><canvas data-d="${id}"></canvas><div>${carte(d, q)}<small>${d.desc}</small>${traits(d)}${a ? `<small class="mesure"><span>${a.ko ? 'À terre' : 'Vie'}</span>${jauge(a.hp / a.max, '#8ff3ee')}</small>` : ''}</div></div>`; }).join('') + '<p>Pour changer ou améliorer ton équipe : la maison des défunts, toit violet.</p>'
    : `<p>${possedes().length ? 'Ton équipe est vide. Compose-la dans la maison des défunts, toit violet.' : 'Personne pour l\'instant. Dors dans ta maison, toit rouge : ils t\'attendent en rêve.'}</p>`],
  heros: ['Héros', () => { const C = calc(), o = k => detail(porte1(k));
    return `<div class="row"><canvas data-h></canvas><div><strong>Niveau ${save.lvl}</strong><small class="mesure"><span>Exp.</span>${jauge(save.xp / xpHero(), '#ffd84a')}<span>${save.xp}/${xpHero()}</span></small><small>Verse tes lueurs à la salle de sport, toit bleu, pour monter de niveau.</small></div></div>
<div class="chiffres"><div><b>${C.vie}</b>Vie</div><div><b>${C.deg}</b>Dégâts</div>${Object.entries(STATS).map(([k, t]) => `<div><b>${save.stats[k]}</b>${t.nom}</div>`).join('')}</div>
${save.pts ? `<p class="purse">${save.pts} point${save.pts > 1 ? 's' : ''} à répartir à la salle de sport, toit bleu.</p>` : ''}
<h3>Équipement</h3><div class="row">${dessinArme(porte1('arme'))}<div>${o('arme')}</div></div><div class="row seul"><div>${o('armure')}</div></div>`; }],
  dex: ['Collection', () => { const n = possedes().length, d = fiche && DEF[fiche], q = d && save.defunts[fiche];
    return `<div class="compte"><strong>${n} sur ${TOTAL_DEFUNTS}</strong>${jauge(n / TOTAL_DEFUNTS, '#ffd84a')}</div>${q ? `<div class="row"><canvas data-d="${d.id}"></canvas><div>${carte(d, q)}<small>${d.desc}</small>${traits(d)}</div></div>` : `<p>${n ? 'Touche un défunt pour voir sa fiche.' : 'Chaque défunt rencontré en rêve prendra sa place ici.'}</p>`}
${parClasse(c => `<div class="dex">${c.map(e => save.defunts[e.id] ? `<button data-f="fiche" data-v="${e.id}" aria-label="${e.nom}" aria-pressed="${fiche === e.id}" style="--c:${RARETES[e.rarete].c}"><canvas data-d="${e.id}"></canvas></button>` : `<div style="--c:${RARETES[e.rarete].c}" title="${RARETES[e.rarete].nom}">?</div>`).join('')}</div>`)}<p>La couleur du cadre donne la rareté. ${DEFUNTS.length} défunts existent déjà dans cette version.</p>`; }],
  options: ['Options', () => `<div class="acts"><button class="act" data-f="son">Son : ${save.son ? 'activé' : 'coupé'}</button>${document.fullscreenEnabled ? `<button class="act" data-f="plein">${document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran'}</button>` : ''}</div>
${scene === 'donjon' ? `<h3>Ce rêve, en mode ${run.mode.nom.toLowerCase()}</h3><p>${(run.monde || run).G.escortes ? `Escorte ${ESCORTES} villageois, marqués d'un point d'exclamation, jusqu'à leur village. Sur la route, ${EMBUSCADES} embuscades : garde sa vie au-dessus de zéro. Chacun te donne un fragment de clef, et la clef complète ouvre la porte du Minotaure. Les autres villageois sauvés t'indiquent où chercher.` : `Allume les ${(run.monde || run).G.flammes.length} flammes sacrées, gardées dans des lieux éloignés, pour ouvrir la porte du Minotaure. Les villageois sauvés t'indiquent où chercher.`} </p>${ouverte() ? `<p>${run.meduse.vaincue ? 'Quête secrète : Méduse est vaincue.' : run.meduse.trou ? 'Quête secrète : un trou s\'est ouvert dans le sol. Il clignote en vert sur ta carte.' : `Quête secrète : retrouve les statues de pierre pour remonter jusqu'à la créature (${traces()} sur ${MEDUSE.statues}). La prochaine clignote en rose sur ta carte.`}</p>` : ''}<p>Les ${FONTAINES} fontaines soignent l'équipe, et ce sont les seuls endroits d'où tu peux rentrer au village. Elles s'affichent en bleu sur ta carte quand tu les as trouvées. Si tu tombes, les défunts et l'équipement trouvés dans ce rêve sont perdus, ${run.mode.risque ? 'et ses lueurs aussi' : 'tu gardes tes lueurs'}. Fermer le jeu en plein rêve les fait perdre aussi.${run.mode.failles ? ' Des failles peuvent s\'ouvrir près de toi : bats toute la horde pour des lueurs, ou fuis assez loin pour qu\'elles se referment.' : ''}${run.chances ? ` Secondes chances restantes : ${run.chances}.` : ''}</p>` : ''}<h3>Commandes</h3><dl class="keys"><dt>Croix</dt><dd>Bouger <kbd>Flèches</kbd> <kbd>ZQSD</kbd></dd><dt><canvas data-i="arme:${porte1('arme').id}"></canvas></dt><dd>Frapper en donjon. Devient une bulle pour parler, une main pour ramasser ou utiliser <kbd>Espace</kbd><br>Recharge : ${nombre(attente().attaque)} secondes</dd><dt><canvas data-i="chaussure"></canvas></dt><dd>Esquiver sans prendre de dégâts <kbd>Maj</kbd><br>Recharge : ${nombre(attente().esquive)} secondes</dd><dt><canvas data-i="rite"></canvas></dt><dd>Réveil : relève les défunts tombés, soigne et blesse les ennemis proches <kbd>E</kbd><br>Recharge : ${nombre(attente().reveil)} secondes</dd></dl>
<h3>Partie</h3><div class="acts"><button class="act" data-f="reset">Recommencer à zéro</button></div><p><claude-share></claude-share> <claude-comment></claude-comment></p>`],
};
const menuPause = () => { sur = 0; ajusteEquipe(); ouvrir('Menu', (ONGLETS[onglet][1])());
  $('onglets').hidden = false; $('onglets').innerHTML = Object.entries(ONGLETS).map(([k, [n]]) => `<button role="tab" data-o="${k}" aria-selected="${k === onglet}">${n}</button>`).join(''); portraits();
  portraitHeros();
  $('pb').querySelectorAll('canvas[data-i]').forEach(c => dessineIcone(c, c.dataset.i));
  agir((f, v, b) => { if (f === 'plein') { document.fullscreenElement ? document.exitFullscreen().catch(() => {}) : plein(); fermer(); } if (f === 'fiche') { fiche = v; refaire(menuPause); } if (f === 'son') { save.son = !save.son; b.textContent = 'Son : ' + (save.son ? 'activé' : 'coupé'); } if (f === 'reset') { if (!sur++) b.textContent = 'Tout effacer ? Appuie encore'; else { avant = null; save = neuf(save.gen + 1); apres = null; fiche = null; onglet = 'equipe'; fermer(); debut(); } } }); };
const vaOnglet = k => { onglet = k; SON.mot(); menuPause(); $('onglets').querySelector('[aria-selected=true]').focus({ preventScroll: true }); };
$('onglets').onclick = e => { const b = e.target.closest('[data-o]'); if (b) vaOnglet(b.dataset.o); };
$('onglets').addEventListener('keydown', e => { const p = { ArrowRight: 1, ArrowLeft: -1 }[e.code]; if (!p) return; const l = Object.keys(ONGLETS); e.preventDefault(); vaOnglet(l[(l.indexOf(onglet) + p + l.length) % l.length]); });
const bilan = (ok, choix) => { if (scene !== 'donjon') return; const l = butin(), garde = ok || choix; if (garde) avant = null; else perdButin(); sauver(); lacher();
const dur = enJeu(), dit = ok ? `Tu as retrouvé <b class="purse">le courage</b>, la première des 4 valeurs. ${run.mode === MODES.extreme ? 'Et en mode extrême : peu de rêveurs peuvent en dire autant.' : `Un mode plus dur t'attend, quand tu te sentiras ${save.look?.genre === 'femme' ? 'prête' : 'prêt'}.`}`
    : choix ? 'Tu rentres avec tout ce que tu as trouvé : défunts, équipement, tenues et lueurs.' : run.mode.risque ? 'En mode extrême, tomber fait tout perdre : défunts, équipement, tenues et lueurs de ce rêve. Tu gardes ce que tu avais avant de dormir.' : l ? 'Ce que tu as trouvé dans ce rêve y est resté. Tu gardes tes lueurs, et tout ce que tu avais avant de dormir.' : 'Tu n\'avais rien trouvé à perdre. Tu gardes tes lueurs.';
  ouvrir(ok ? 'Le Minotaure est vaincu' : choix ? 'Tu ouvres les yeux' : 'Réveil en sursaut', `<p>${dit}</p><p>${run.tues} ennemi${run.tues > 1 ? 's' : ''} dissipé${run.tues > 1 ? 's' : ''}, ${!garde && dur ? `${run.lueurs} lueurs perdues.` : `${run.lueurs} lueurs gagnées. Verse-les à la salle de sport, toit bleu, pour monter de niveau.`}</p>` + (l ? `<h3>${garde ? 'Ton butin' : 'Perdu cette nuit'}</h3><div${garde ? '' : ' class="perdu"'}>${l}</div>` : '') + '<button class="go" data-f="x">Se lever</button>', () => { vaMaison(true); sauver(); emo(H, ok ? 'fier' : choix ? 'joie' : 'triste', 2.6); });
  portraits(); agir(fermer); };

// ---------------- création du héros ----------------
// Style, coiffure et habits, choisis avant l'histoire. Une partie d'avant ce choix passe ici une seule fois et garde tout le reste.
// miroir = ouvert depuis la chambre : on part du look actuel, et fermer sans valider ne change rien.
const creation = (fin, miroir) => { const a = { ...(save.look || APPARENCE) }; let valide = !miroir; const dernier = { homme: Object.keys(COIFFURES.homme)[0], femme: Object.keys(COIFFURES.femme)[0], [a.genre]: a.coiffure };
  const toile = (c, im) => { c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); };
  const departs = Object.fromEntries(Object.entries(TENUES).filter(([, q]) => !q.rarete)), reves = Object.entries(TENUES).filter(([, q]) => q.rarete);
  // Au miroir, les tenues des rêves : celles trouvées, dans leur couleur de rareté, puis les autres en ombre.
  const vestiaire = () => miroir ? `<h3>Tenues des rêves <small>${save.tenues.length} sur ${reves.length}</small></h3><p class="note">Elles se cachent dans les coffres et sur les ennemis. Rentre de ton rêve pour les garder.</p><div class="cases">${[...reves].sort(([x], [y]) => save.tenues.includes(y) - save.tenues.includes(x)).map(([k, q]) => { const eu = save.tenues.includes(k); return `<button data-f="tenue" data-v="${k}" class="reve${eu ? '' : ' cachee'}" style="--r:${RARETES_OBJET[q.rarete].c}" aria-pressed="${a.tenue === k}"${eu ? '' : ' disabled aria-label="Tenue à trouver"'}><canvas></canvas><span>${eu ? q.nom : '?'}</span></button>`; }).join('')}</div>` : '';
  const page = () => { const cases = (f, table) => `<div class="cases">${Object.entries(table).map(([k, q]) => `<button data-f="${f}" data-v="${k}" aria-pressed="${a[f] === k}"><canvas></canvas><span>${q.nom}</span></button>`).join('')}</div>`;
    ouvrir(miroir ? 'Le miroir' : 'Qui es-tu ?', `<div class="apercu"><canvas width="64" height="64"></canvas><canvas width="32" height="36"></canvas></div><div class="choix"><h3>Style</h3><div class="duo">${Object.entries(GENRES).map(([k, n]) => `<button data-f="genre" data-v="${k}" aria-pressed="${a.genre === k}">${n}</button>`).join('')}</div><h3>Coiffure</h3>${cases('coiffure', COIFFURES[a.genre])}<h3>${miroir ? 'Habits' : 'Premiers habits'}</h3>${cases('tenue', departs)}${vestiaire()}<button class="go" data-f="ok">C'est moi</button></div>`, () => { if (valide) { save.look = { ...a }; PIX.habille(a); sauver(); if (miroir) emo(H, 'fier'); } fin(); });
    $('sheet').classList.add('creation'); $('sheet').classList.toggle('miroir', !!miroir); const arme = porte1('arme').id, d0 = PIX.apparence(a), d = { ...d0, cle: d0.cle + '-' + arme, arme: 'heros', heros: arme }, [tete, corps] = $('pb').querySelectorAll('.apercu canvas'); toile(tete, PIX.portrait(d));
    for (const b of $('pb').querySelectorAll('.cases button')) { const f = b.dataset.f, q = PIX.apparence({ ...a, [f]: b.dataset.v }); toile(b.firstChild, f === 'coiffure' ? PIX.portrait(q) : PIX.person({ ...q, arme: '' }, q.cle + 'V', 'd', 'r0')); }
    const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, m = corps.getContext('2d'); // il marche et se tourne, pour se montrer sous tous les angles
    const marche = t => { if (!corps.isConnected) return; m.clearRect(0, 0, 32, 36); m.drawImage(PIX.person(d, d.cle, calme ? 'd' : 'drul'[(t / 1600 | 0) % 4], calme ? 'r0' : 'm' + (t / 95 | 0) % 8), 0, 0); requestAnimationFrame(marche); }; marche(0); };
  page(); agir((f, v) => { if (f === 'ok') { valide = true; SON.ame(); return fermer(); } if (f === 'genre') { dernier[a.genre] = a.coiffure; a.genre = v; a.coiffure = dernier[v]; } else a[f] = v; SON.prend(); refaire(page); }); };

// ---------------- démarrage ----------------
const debut = () => { vaVillage(DEPART.x * TS + 8, DEPART.y * TS + 8); H.dir = 'u'; if (save.look) { PIX.habille(save.look); accueil(); } else creation(accueil); };
const accueil = () => { if (!save.intro) parler(INTRO.map(([w, t, e]) => [w, t, PIX.HERO, e]), () => { save.intro = true; sauver(); });
  else if (nouvelles) { nouvelles = false; sauver(); parler([['', `Les invocations ont changé : ${DEFUNTS.length} nouveaux personnages, en 3 classes, Force, Vagabond et Magicien. Ta collection repart de zéro.`, PIX.HERO], ['', 'Ton niveau, tes points, tes lueurs et ton équipement n\'ont pas bougé. Va dormir : au début du rêve, une tombe te laissera choisir ta première classe.', PIX.HERO]]); }
  else if (converti && !(rendus && save.pts)) { converti = false; sauver(); parler([['', 'Ton équipement a changé : les armes et les armures ont maintenant 4 raretés, avec des bonus et des effets de combat.', PIX.HERO], ['', 'Tu gardes tout ce que tu avais trouvé. Va voir au garage ce que chaque pièce sait faire.', PIX.HERO]]); }
  else if (rendus && save.pts) { rendus = false; sauver(); parler([['', `Tes caractéristiques ont changé : Puissance, Vitalité, Esprit et Invocateur. Tes ${save.pts} points t'ont été rendus.`, PIX.HERO], ['', 'Répartis-les à la salle de sport, toit bleu, avant de dormir : c\'est l\'Invocateur qui décide de la taille de ton équipe.', PIX.HERO]]); } };
// Sans écran tactile, la croix disparaît et les boutons montrent les touches du clavier. Un doigt posé sur l'écran les fait revenir.
document.body.classList.toggle('clavier', !navigator.maxTouchPoints && !matchMedia('(any-pointer:coarse)').matches);
addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && document.body.classList.contains('clavier')) { document.body.classList.remove('clavier'); taille(); } }, true);
// Le jeu remplit tout l'écran. L'échelle est un nombre entier de vrais pixels, pour garder des dessins nets ; la vue s'adapte à la forme de l'écran.
const taille = () => { const d = window.devicePixelRatio || 1, w = Math.round(innerWidth * d), h = Math.round(innerHeight * d), k = Math.max(1, Math.floor(Math.min(w, h) / 176)), debout = h > w;
  W = Math.ceil(w / k); HH = Math.ceil(h / k); Q = k % 3 === 0 ? 3 : k % 2 === 0 ? 2 : k; cv.width = W * Q; cv.height = HH * Q; g.imageSmoothingEnabled = false; cv.style.width = W * k / d + 'px'; cv.style.height = HH * k / d + 'px';
  const tactile = !document.body.classList.contains('clavier'), px = k / d; MARGE = debout ? [Math.round(90 / px), Math.round((tactile ? 210 : 80) / px)] : [0, 0]; if (map) camera(true); };
addEventListener('resize', taille); taille();
save = lire(); vaVillage(DEPART.x * TS, DEPART.y * TS); scene = 'title'; $('goal').hidden = true; if (save.intro) $('play').textContent = 'Continuer';
const pret = connecter();
$('play').onclick = async () => { audio(); if (!document.body.classList.contains('clavier')) plein(); // sur téléphone, le jeu prend tout l'écran si le navigateur l'accepte
  $('play').disabled = true; $('play').textContent = 'Chargement'; await Promise.race([pret, new Promise(r => setTimeout(r, 2500))]); $('title').hidden = true; debut(); };
let last = 0; const boucle = t => { requestAnimationFrame(boucle); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (!panelOpen()) maj(dt); dessine(); }; requestAnimationFrame(boucle);
try { window.claude?.hot?.snapshot?.(() => { sauver(); return {}; }); } catch (e) {}

// Accès pour les tests automatiques.
if (location.hash === '#test') window.JEU = { emo, get emos() { return emos; }, capacite, attente, debut, cam, verse, xpHero, calc, genere, vaDonjon, vaVillage, vaMaison, maj, H, inp, keys, solideDe: solide, lit, pSalle, pDefunts, pGarage, menuPause, fermer, suite, gagneDefunt, dessine, versHeros, flot,
  get save() { return save; }, set save(s) { save = propre(s); }, get run() { return run; }, get foes() { return foes; }, get allies() { return allies; }, get objs() { return objs; }, get scene() { return scene; }, get map() { return map; }, get talk() { return talk; }, set talk(v) { talk = v; }, propre, fusion, neuf, get items() { return items; }, coupFatal: meurt, ameliore, tireObjet, tirage, gagneObjet, gagneTenue, tireTenue, ouvre, bilan, acquis, creation, effet, bonus, rang, frappeCible, coup, get shots() { return shots; }, get boues() { return boues; }, get poses() { return poses; }, traits, get lames() { return lames; }, get pieges() { return pieges; }, get fx() { return fx; }, entreAntre, quitteAntre, petrifie, vue: () => [W, HH], get rideau() { return rideau; } };
}

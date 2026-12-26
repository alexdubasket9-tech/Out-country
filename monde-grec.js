// ============================================================
// LE MONDE GREC : le donjon du premier rêve.
// Un grand territoire tiré au hasard, découpé en 30 régions (5 x 6) séparées par des falaises percées de passages.
// La mer borde un côté. Cinq flammes sacrées, cachées loin les unes des autres, ouvrent la porte du Minotaure.
// Cases : 0 falaise, 1 sol, 2 colonne, 3 sceau de l'arène, 4 eau, 5 décor plein, 7 muret, 8 porte fermée.
// ============================================================
const GRECE = (() => {
const { cache, mk, R, forge, rampe, mele, coul, h2, doux, boucle, peindre, N, ombreSol } = PIX;
const { DEC, image, trireme, voilier, temple, portail, muret, BETES, bete, GENS } = OBJETS_GRECS;
const TS = 16, o = { trait: 1 }, B = { trait: 1, brille: 1 }, OR = '#f2b93a';
const NX = 5, NY = 6, RL = 30, RH = 26, GAUCHE = 5, HAUT = 7, LG = GAUCHE + NX * RL + 18, HT = HAUT + NY * RH + 10; // régions et marges, en cases
const FLAMMES = 5; // autant que de lieux dans SACRES
const hasard = (a, b) => a + Math.random() * (b - a);

// ------------------------------------------------------------ les régions
// sol : 0 sable, 1 prairie, 2 terre ocre, 3 rocaille. objets : [nom, nombre]. foes : le groupe qui garde la région.
// bois : ce qui pousse en bosquets. tresor : stèle ou coffre. pave : place dallée.
const LIEUX = {
  depart: { nom: 'La crique', sol: 0, objets: [['barque', 1], ['amphores', 1]], bois: ['palmier', 'rocher'], betes: ['mouette', 'mouette', 'crabe', 'crabe'] },
  hameau: { nom: 'Le hameau des pêcheurs', sol: 0, objets: [['cabane', 4], ['source', 1], ['sechoir', 1], ['filet', 2], ['panier', 2], ['barque', 1]], foes: ['satyre', 'satyre', 'satyre', 'harpie', 'harpie'], bois: ['palmier', 'rocher'], betes: ['mouette', 'mouette', 'crabe', 'poule'] },
  port: { nom: 'Le port', sol: 0, objets: [['maison', 1], ['caisses', 3], ['amphores', 2], ['ancre', 1], ['etal', 1]], foes: ['spartoi', 'spartoi', 'spartoi', 'jarre', 'harpie'], tresor: 'coffre', bois: ['palmier'], betes: ['mouette', 'mouette', 'crabe'], ponton: 1 },
  epave: { nom: 'L\'épave', sol: 0, objets: [['epave', 1], ['caisses', 1], ['ancre', 1], ['retournee', 1]], foes: ['harpie', 'harpie', 'harpie', 'jarre', 'jarre'], tresor: 'stele', bois: ['rocher', 'gros', 'palmier'], betes: ['mouette', 'crabe', 'crabe', 'tortue'] },
  baie: { nom: 'La baie des tortues', sol: 0, objets: [['barque', 2], ['filet', 1], ['caisses', 1]], foes: ['jarre', 'jarre', 'harpie'], tresor: 'coffre', bois: ['rocher', 'gros', 'palmier'], betes: ['tortue', 'tortue', 'tortue', 'crabe', 'mouette'] },
  palmeraie: { nom: 'La palmeraie', sol: 0, objets: [['cabane', 1], ['ruche', 1]], foes: ['satyre', 'satyre', 'satyre', 'centaure'], bois: ['palmier', 'palmier', 'laurier'], bosquets: 5, betes: ['tortue', 'crabe', 'mouette'] },
  village: { nom: 'Le village', sol: 1, objets: [['maison', 4], ['source', 1], ['etal', 2], ['metier', 1], ['charrette', 1], ['cloture', 1]], foes: ['spartoi', 'spartoi', 'spartoi', 'satyre', 'satyre', 'cyclope'], pave: 72, bois: ['olivier', 'laurier'], betes: ['ane', 'poule', 'poule', 'poule', 'chevre'] },
  quartier: { nom: 'Les villas', sol: 1, objets: [['villa', 2], ['maison', 1], ['source', 1], ['statue', 1], ['buste', 2], ['amphores', 1]], foes: ['spartoi', 'spartoi', 'gorgone', 'centaure', 'jarre'], pave: 84, tresor: 'coffre', bois: ['cypres', 'laurier'], betes: ['poule', 'ane'] },
  potier: { nom: 'L\'atelier du potier', sol: 2, objets: [['maison', 1], ['four', 1], ['tour', 1], ['amphores', 4], ['caisses', 1]], foes: ['jarre', 'jarre', 'jarre', 'satyre', 'satyre'], pave: 44, tresor: 'coffre', bois: ['olivier', 'rocher'], betes: ['poule', 'poule'] },
  oliveraie: { nom: 'L\'oliveraie', sol: 1, objets: [['maison', 1], ['meule', 1], ['charrette', 1], ['amphores', 1]], foes: ['satyre', 'satyre', 'satyre', 'centaure', 'centaure'], bois: ['olivier'], bosquets: 5, betes: ['chevre', 'chevre', 'ane'] },
  vigne: { nom: 'Le vignoble', sol: 2, objets: [['maison', 1], ['vigne', 7], ['charrette', 1], ['amphores', 1]], foes: ['satyre', 'satyre', 'satyre', 'satyre', 'harpie'], tresor: 'stele', bois: ['cypres'], betes: ['poule', 'chevre'] },
  bergerie: { nom: 'La bergerie', sol: 1, objets: [['cabane', 1], ['cloture', 4], ['meuleFoin', 2], ['ruche', 2]], foes: ['cyclope', 'satyre', 'satyre'], bois: ['pin', 'laurier'], betes: ['chevre', 'chevre', 'chevre', 'chevre', 'chevre'] },
  ruines: { nom: 'La cité perdue', sol: 3, objets: [['masure', 3], ['mur', 3], ['portique', 1], ['colonne', 5], ['colonneTombee', 2], ['gravats', 4]], foes: ['spartoi', 'spartoi', 'gorgone', 'gorgone', 'jarre'], pave: 58, tresor: 'stele', bois: ['cypres', 'laurier'], betes: ['tortue'] },
  theatre: { nom: 'Le théâtre', sol: 3, flamme: 1, objets: [['theatre', 1], ['colonne', 3], ['statue', 1], ['gravats', 2]], foes: ['spartoi', 'spartoi', 'satyre', 'satyre', 'centaure', 'centaure'], pave: 62, tresor: 'stele', bois: ['pin', 'cypres'], betes: ['tortue'] },
  necropole: { nom: 'La nécropole', sol: 2, flamme: 1, objets: [['tumulus', 2], ['tombe', 7], ['mur', 1], ['autel', 1]], foes: ['spartoi', 'spartoi', 'spartoi', 'spartoi', 'spartoi', 'jarre'], tresor: 'stele', bois: ['cypres'], betes: [] },
  camp: { nom: 'Le campement', sol: 2, objets: [['tente', 4], ['armes', 2], ['feu', 1], ['caisses', 2]], foes: ['spartoi', 'spartoi', 'spartoi', 'centaure', 'centaure', 'centaure'], tresor: 'coffre', bois: ['pin', 'rocher'], betes: ['ane'] },
  oasis: { nom: 'La source tranquille', sol: 1, objets: [['source', 1], ['buste', 1], ['ruche', 1]], bois: ['laurier', 'pin', 'olivier'], bosquets: 4, betes: ['chevre', 'tortue', 'tortue', 'chevre'] },
  marche: { nom: 'Le marché', sol: 2, objets: [['etal', 5], ['maison', 1], ['charrette', 2], ['caisses', 2], ['amphores', 2]], foes: ['satyre', 'satyre', 'jarre', 'jarre', 'spartoi'], pave: 80, tresor: 'coffre', bois: ['olivier'], bosquets: 1, betes: ['ane', 'poule', 'poule'] },
  carriere: { nom: 'La carrière de marbre', sol: 3, objets: [['gros', 3], ['colonneTombee', 3], ['colonne', 3], ['gravats', 4], ['charrette', 1], ['tente', 1]], foes: ['cyclope', 'cyclope', 'spartoi', 'spartoi'], tresor: 'coffre', bois: ['rocher'], betes: ['ane'] },
  pinede: { nom: 'La pinède', sol: 1, objets: [['ruche', 2], ['tente', 1], ['feu', 1]], foes: ['centaure', 'centaure', 'harpie', 'harpie'], tresor: 'stele', bois: ['pin'], bosquets: 7, betes: ['chevre', 'tortue'] },
  sanctuaire: { nom: 'Le petit sanctuaire', sol: 1, objets: [['autel', 1], ['portique', 2], ['statue', 2], ['buste', 2], ['source', 1]], foes: ['spartoi', 'spartoi', 'spartoi', 'gorgone'], pave: 66, bois: ['laurier', 'cypres'], betes: ['tortue', 'chevre'] },
  champs: { nom: 'Les champs', sol: 1, objets: [['meuleFoin', 4], ['cabane', 1], ['charrette', 2], ['cloture', 3]], foes: ['satyre', 'satyre', 'satyre', 'harpie', 'harpie'], bois: ['olivier'], bosquets: 1, betes: ['ane', 'chevre', 'poule', 'poule'] },
  abandon: { nom: 'Le village abandonné', sol: 2, objets: [['masure', 5], ['charrette', 1], ['cloture', 2], ['tombe', 2], ['puits', 1]], foes: ['jarre', 'jarre', 'spartoi', 'spartoi', 'gorgone'], pave: 50, tresor: 'stele', bois: ['cypres'], betes: [] },
  bosquet: { nom: 'Le bois sacré', sol: 1, objets: [['buste', 3], ['autel', 1], ['petrifie', 2]], foes: ['gorgone', 'gorgone', 'satyre', 'satyre'], tresor: 'coffre', bois: ['cypres', 'laurier'], bosquets: 6, betes: ['tortue', 'tortue'] },
  collines: { nom: 'Le hameau des collines', sol: 2, objets: [['cabane', 3], ['source', 1], ['four', 1], ['meule', 1], ['metier', 1]], foes: ['spartoi', 'spartoi', 'centaure', 'satyre', 'satyre'], bois: ['olivier', 'pin'], betes: ['poule', 'poule', 'ane'] },
  nid: { nom: 'Le nid des harpies', sol: 3, objets: [['pic', 4], ['gros', 2], ['rocher', 3]], foes: ['harpie', 'harpie', 'harpie', 'harpie', 'harpie'], tresor: 'coffre', bois: ['pin', 'rocher'], bosquets: 1, betes: [] },
  temple: { nom: 'Le temple en ruine', sol: 3, flamme: 1, objets: [['portique', 3], ['colonne', 6], ['colonneTombee', 2], ['mur', 1], ['gravats', 3]], foes: ['spartoi', 'spartoi', 'spartoi', 'centaure', 'centaure', 'cyclope'], pave: 76, tresor: 'coffre', bois: ['cypres'], betes: ['tortue'] },
  statues: { nom: 'Le jardin de pierre', sol: 1, flamme: 1, objets: [['petrifie', 9], ['mur', 1], ['buste', 1], ['colonne', 2]], foes: ['gorgone', 'gorgone', 'gorgone', 'harpie', 'harpie', 'jarre'], tresor: 'stele', bois: ['cypres', 'laurier'], betes: [] },
  rochers: { nom: 'Les rochers du Cyclope', sol: 3, flamme: 1, objets: [['pic', 5], ['gros', 5], ['rocher', 5], ['gravats', 2]], foes: ['cyclope', 'cyclope', 'cyclope', 'harpie', 'harpie'], tresor: 'coffre', bois: ['pin'], bosquets: 1, betes: ['chevre', 'chevre'] },
};
const COTE = ['hameau', 'port', 'epave', 'palmeraie', 'baie'], TERRE = ['village', 'quartier', 'potier', 'oliveraie', 'vigne', 'bergerie', 'ruines', 'camp', 'oasis', 'marche', 'carriere', 'pinede', 'sanctuaire', 'champs', 'abandon', 'bosquet', 'collines', 'nid'], SACRES = ['temple', 'statues', 'rochers', 'theatre', 'necropole'];
const LOGIS = ['maison', 'cabane', 'villa'];
const PEUR = ['Chut ! Moins fort, ils vont nous entendre.', 'C\'est fermé ! Et si tu as des cornes, c\'est encore plus fermé.', 'Il n\'y a personne ici. Enfin... personne de courageux.', 'Je sors dès qu\'ils sont partis. Ou l\'été prochain.', 'Tu les vois encore ? Moi j\'ai les yeux fermés.', 'Prends la chèvre si tu veux, mais laisse-nous tranquilles !', 'Ma soupe refroidit, mais la source est dehors. Et eux aussi.'];
const MERCI = ['Ils sont partis ? Pour de vrai ? Viens là que je t\'embrasse !', 'J\'allais sortir m\'en occuper. À une minute près.', 'On respire de nouveau. Merci, toi et tes drôles d\'amis.', 'Bois à la source si tu es blessé, elle fait des miracles.', 'Rien de cassé, à part trois amphores. Elles étaient moches.'];

// ------------------------------------------------------------ la carte, tirée au hasard
const essai = r => {
  const ri = (a, b) => a + Math.floor(r() * (b - a + 1)), melange = l => l.map(v => [r(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
  const w = LG, h = HT, mer = r() < .5 ? 1 : -1, X = (x, l = 1) => mer > 0 ? x : w - x - l; // tout est pensé avec la mer à droite, puis retourné une fois sur deux
  // 1. Qui touche qui : un arbre au hasard, plus quelques passages en trop. Le Minotaure n'a qu'une entrée, loin du départ.
  const regs = []; for (let b = 0; b < NY; b++) for (let a = 0; a < NX; a++) regs.push({ a, b, id: a + b * NX, liens: [] });
  const depart = regs[NX - 1 + ri(0, NY - 1) * NX], ecart = (p, q) => Math.abs(p.a - q.a) + Math.abs(p.b - q.b), voisins = p => regs.filter(q => ecart(p, q) === 1);
  const boss = melange(regs.filter(q => q.a < NX - 1 && ecart(q, depart) >= 5))[0], liens = [];
  const lie = (p, q, large) => { const l = { p, q, vert: p.a === q.a, t: 0, large }; p.liens.push(l); q.liens.push(l); liens.push(l); return l; };
  const vus = new Set([depart]); while (vus.size < regs.length - 1) { const l = [...vus], p = r() < .6 ? l[l.length - 1] : l[ri(0, l.length - 1)], c = melange(voisins(p).filter(q => !vus.has(q) && q !== boss)); if (c.length) { lie(p, c[0], r() < .3); vus.add(c[0]); } else { vus.delete(p); vus.add(p); const m = l.find(q => voisins(q).some(z => !vus.has(z) && z !== boss)); if (!m) break; vus.delete(m); vus.add(m); } }
  for (const p of regs) for (const q of voisins(p)) if (p.id < q.id && p !== boss && q !== boss && !p.liens.some(l => l.p === q || l.q === q) && r() < .26) lie(p, q, r() < .3);
  const seuil = melange(voisins(boss).filter(q => q.b >= boss.b))[0]; if (!seuil) return null; const entree = lie(boss, seuil, false); entree.boss = true;
  for (const l of liens) l.t = l === entree ? l.vert ? 15 : 20 : l.vert ? ri(9, 20) : ri(8, 17); // où se trouve le passage, le long de la frontière
  depart.d = 0; for (const f = [depart]; f.length;) { const p = f.shift(); for (const l of p.liens) { const q = l.p === p ? l.q : l.p; if (q.d === undefined) { q.d = p.d + 1; f.push(q); } } } if (regs.some(q => q.d === undefined)) return null;
  // 2. Quel lieu va où : les flammes sacrées d'abord, le plus loin possible les unes des autres.
  const libres = regs.filter(q => q !== depart && q !== boss), dedans = libres.filter(q => q.a < NX - 1); let sacres = null, best = -1;
  for (let i = 0; i < 90; i++) { const s = melange(dedans).slice(0, FLAMMES), v = Math.min(...s.flatMap((p, i) => s.slice(i + 1).map(q => ecart(p, q)))) * 2 + Math.min(...s.map(q => Math.min(4, q.d))) + s.reduce((n, q) => n + Math.min(8, q.d), 0) / 20; if (v > best) { best = v; sacres = s; } }
  const T = melange(TERRE), C = melange(COTE); melange(SACRES).forEach((k, i) => sacres[i].lieu = k); depart.lieu = 'depart'; boss.lieu = 'arene'; for (const q of melange(libres)) q.lieu ||= q.a === NX - 1 ? C.pop() : T.pop();
  // 3. Le relief.
  const f = [r(), r(), r(), r()].map(v => v * 6.28), g = ri(0, 9999), cote = y => GAUCHE + NX * RL - 3 + 4.4 * Math.sin(y * .075 + f[0]) + 1.8 * Math.sin(y * .19 + f[1]) + .8 * Math.sin(y * .43 + f[2]);
  const tortue = (x, y, s) => (doux(x, y, 5, s + g) - .5) * 5, epais = (x, y) => 1.3 + doux(x, y, 4, 310 + g) * 2.4;
  const mur = (x, y) => { const u = x - GAUCHE + tortue(x, y, 311), v = y - HAUT + tortue(x, y, 312); if (u < 1.2 || v < 1.2 || v > NY * RH - 1.2) return true; const a = Math.min(NX - 1, u / RL | 0), b = Math.min(NY - 1, v / RH | 0), p = regs[a + b * NX], s = u - a * RL, t = v - b * RH, e = epais(x, y); if (p === boss) return true;
    const bord = (dist, da, db, le) => { if (dist > e) return false; const q = regs[a + da + (b + db) * NX]; if (a + da >= NX) return false; const l = p.liens.find(l => l.p === q || l.q === q); return !l || Math.abs(le - l.t) > (l.boss ? 2.4 : l.large ? 9 : 3.8 + (l.t % 3) * .7); };
    return a > 0 && bord(s, -1, 0, t) || bord(RL - s, 1, 0, t) || b > 0 && bord(t, 0, -1, s) || b < NY - 1 && bord(RH - t, 0, 1, s); };
  const m = Array.from({ length: h }, (_, y) => { const l = new Array(w); for (let x = 0; x < w; x++) l[X(x)] = x + .5 > cote(y + .5) + 1.2 ? 4 : mur(x + .5, y + .5) ? 0 : 1; return l; });
  const ox = q => GAUCHE + q.a * RL, oy = q => HAUT + q.b * RH;
  const pose1 = (x, y) => { if (m[y] && m[y][X(x)] === 0) m[y][X(x)] = 1; };
  // l'arène au milieu des falaises, son parvis, et le défilé qui y mène
  const bx = ox(boss), by = oy(boss), arene = { t: 'boss', theme: 'arene', d: boss.d, x: X(bx + 8, 13), y: by + 6, w: 13, h: 10 }; arene.cx = arene.x + 6; arene.cy = arene.y + 5;
  for (let y = 0; y < 10; y++) for (let x = 0; x < 13; x++) m[arene.y + y][arene.x + x] = 1; for (const [a, b] of [[2, 2], [10, 2], [2, 7], [10, 7]]) m[arene.y + b][arene.x + a] = 2;
  for (let y = 17; y < 24; y++) for (let x = 5; x < 25; x++) { const u = (x - 14.5) / 10, v = (y - 20) / 4; if (u * u + v * v < 1.1) pose1(bx + x, by + y); }
  for (let x = 0; x < 13; x++) m[arene.y + 10][arene.x + x] = Math.abs(x - 6) < 2 ? 8 : 7;
  if (entree.vert) for (let y = 20; y < 31; y++) for (let i = -2; i < 3; i++) pose1(bx + 15 + i, by + y); else { const s = seuil.a > boss.a ? 1 : -1; for (let i = 0; i < 20; i++) for (let j = -2; j < 3; j++) pose1(bx + 14 + s * i, by + 20 + j); }
  // 4. Tout doit communiquer ; les recoins fermés redeviennent de la falaise.
  const remplit = () => { const v = new Uint8Array(w * h), f = [X(ox(depart) + 14) + (oy(depart) + 12) * w]; if (m[f[0] / w | 0][f[0] % w] !== 1) return null; v[f[0]] = 1; while (f.length) { const i = f.pop(); for (const j of [i - 1, i + 1, i - w, i + w]) { const c = m[j / w | 0]?.[j % w]; if (!v[j] && c === 1) { v[j] = 1; f.push(j); } } } return v; };
  const v = remplit(); if (!v) return null; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m[y][x] === 1 && !v[x + y * w] && !(x >= arene.x && x < arene.x + 13 && y >= arene.y && y < arene.y + 10)) m[y][x] = 0;
  const cells = []; for (const q of [depart, ...regs.filter(q => q !== depart && q !== boss)]) { const L = LIEUX[q.lieu], c = { t: q === depart ? 'depart' : 'salle', d: q.d, theme: q.lieu, L, reg: q, x: X(ox(q) + 8, 14), y: oy(q) + 7, w: 14, h: 12, cx: X(ox(q) + 14), cy: oy(q) + 12 }; if (!v[c.cx + c.cy * w]) return null; cells.push(c); q.c = c; }
  const parvis = { t: 'salle', d: boss.d, theme: 'parvis', L: { nom: 'Le parvis', foes: ['cerbere', 'spartoi', 'spartoi'], objets: [] }, x: X(bx + 8, 14), y: by + 17, w: 14, h: 6, cx: X(bx + 14), cy: by + 20 }; cells.push(parvis, arene);
  // 5. Les objets. Le tour de chacun reste libre : aucun passage ne peut être bouché. Le centre de la région reste dégagé pour se battre.
  const decor = [], betes = [], pontons = [], nb = {};
  const pose = (k, x, y, q, marge = 1, plus) => { const D = DEC[k], a = D.w, b = D.h; if (y < 3 || y + b > h - 4) return null; for (let j = -marge; j < b + marge; j++) for (let i = -marge; i < a + marge; i++) if (!m[y + j] || m[y + j][x + i] !== 1) return null;
    if (q && Math.abs(x + a / 2 - q.cx - .5) < a / 2 + 3 && Math.abs(y + b / 2 - q.cy - .5) < b / 2 + 2.6) return null; for (const l of liens) { const c = passage(l); if (Math.hypot(x + a / 2 - c[0], y + b / 2 - c[1]) < 4 + a / 2) return null; }
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) if (!D.plein || D.plein[i]) m[y + j][x + i] = 5; const s = D.n || 1; nb[k] ??= ri(0, s - 1); const e = { k, x, y, w: a, h: b, q, v: nb[k]++ % s, f: r() * 6, ...plus }; if (s > 4) nb[k] += ri(0, 1); decor.push(e); return e; }; // les variantes se suivent : deux voisins ne se ressemblent pas
  const passage = l => { const q = l.p; return l.vert ? [X(ox(q) + l.t), oy(l.q.b > q.b ? l.q : q)] : [X(ox(l.q.a > q.a ? l.q : q)), oy(q) + l.t]; };
  const flammes = [], sources = [];
  for (const q of cells) { const L = q.L; if (!L) continue; const rx = q.reg ? ox(q.reg) : bx, ry = q.reg ? oy(q.reg) : by;
    if (L.ponton) { const y = ry + 12, x0 = Math.floor(Math.min(cote(y), cote(y + 1))) - 1, l = 8; for (let j = 0; j < 2; j++) for (let i = 0; i < l; i++) m[y + j][X(x0 + i)] = 1; pontons.push({ x: X(x0, l), y, l }); decor.push({ k: 'trireme', eau: 1, px: X(x0 + 3) * TS + 8 + mer * 48, py: y * TS - 8, f: r() * 6 }); }
    if (L.flamme) for (let e = 0; e < 60; e++) { const g = pose('vasque', q.cx + ri(-3, 2), ry + ri(4, 6), q, 2); if (g) { flammes.push({ g, q, x: (g.x + 1) * TS, y: (g.y + 2) * TS, on: false }); break; } }
    for (const [k, n] of L.objets) for (let i = 0; i < n; i++) for (let e = 0; e < 60; e++) { const D = DEC[k], logis = LOGIS.includes(k), grand = logis || D.w > 3 || k === 'masure' || k === 'tente', tout = e > 40 ? 0 : 1;
      let x = X(rx + ri(2, RL - 2 - D.w), D.w), y = ry + ri(3, RH - 3 - D.h); if (logis && e < 30) y = ry + ri(3, 11); if (k === 'barque' || k === 'retournee' || k === 'epave') x = X(Math.floor(cote(y)) - D.w - ri(0, 2), D.w); if (k === 'vigne') { x = X(rx + 4 + i % 4 * 6, 3); y = ry + (i < 4 ? 5 : 19) + (e / 20 | 0); }
      const g = pose(k, x, y, q, 1 + tout + (grand && e < 40 ? 1 : 0), logis ? { gens: GENS[ri(0, GENS.length - 1)], peur: ri(0, PEUR.length - 1), merci: ri(0, MERCI.length - 1) } : null); if (g) { if (k === 'source') sources.push({ g, q, x: (g.x + 1) * TS, y: (g.y + 2) * TS }); break; } }
    // bosquets : quelques arbres serrés, puis du vide
    for (let i = 0; i < (L.bosquets ?? 2); i++) for (let e = 0; e < 12; e++) { const x = rx + ri(3, RL - 4), y = ry + ri(3, RH - 4); if (!L.bois || Math.abs(x - rx - 14) < 7 && Math.abs(y - ry - 12) < 6) continue; let n = 0; for (let j = 0, max = ri(2, 4); j < max * 3 && n < max; j++) { const k = L.bois[ri(0, L.bois.length - 1)]; if (pose(k, X(x + ri(-3, 3), DEC[k].w), y + ri(-3, 3), q)) n++; } if (n) break; }
    for (const k of L.betes || []) for (let e = 0; e < 40; e++) { const y = ry + ri(5, RH - 5), x = k === 'crabe' ? X(Math.floor(cote(y)) - ri(0, 1)) : X(rx + ri(4, RL - 5)); if (m[y][x] === 1) { betes.push({ k, type: k, x: x * TS + 8, y: y * TS + 10, x0: x * TS + 8, y0: y * TS + 10, face: r() < .5 ? 1 : -1, t: r() * 3, act: 'pause', vx: 0, vy: 0, z: 0, pas: 0, hw: 3 }); break; } } }
  // Des patrouilles, à l'écart du camp : l'exploration réserve des rencontres.
  const patrouilles = []; for (const q of cells) if (q.reg && q.L.foes && q.d > 0) for (let e = 0; e < 14; e++) { const x = X(ox(q.reg) + ri(2, RL - 9), 6), y = oy(q.reg) + ri(3, RH - 9); if (Math.abs(x + 3 - q.cx) < 11 && Math.abs(y + 3 - q.cy) < 10) continue; let n = 0; for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) n += m[y + j]?.[x + i] === 1; if (n > 32 && m[y + 3][x + 3] === 1) { patrouilles.push({ x, y, w: 6, h: 6, cx: x + 3, cy: y + 3, d: q.d }); break; } }
  if (flammes.length < FLAMMES || sources.length < 4) return null;
  for (let i = 0; i < 7; i++) decor.push({ k: 'voilier', eau: 1, c: ['#3f86c8', '#d8485a', '#f2a03a'][i % 3], px: X(LG - ri(3, 6)) * TS, py: (12 + i * 22 + ri(0, 12)) * TS, f: r() * 6 });
  const rive = new Float32Array(h * TS); for (let y = 0; y < rive.length; y++) rive[y] = cote(y / TS) * TS + (doux(y, 3, 11, 210) - .5) * 7; // bord de l'eau, au pixel, compté mer à droite
  // 6. Les chemins de terre, d'une région à l'autre. Aucun ne mène au Minotaure.
  const routes = []; for (const l of liens) if (l !== entree && r() < .8) for (const q of [l.p, l.q]) { const [x, y] = passage(l); routes.push([(q.c.cx + .5) * TS, (q.c.cy + .5) * TS, (x + .5) * TS, (y + .5) * TS]); }
  const genres = new Uint8Array(NX * NY); regs.forEach(q => genres[q.id] = LIEUX[q.lieu]?.sol ?? 3);
  return { m, w, h, cells, boss: arene, r, ri, mer, decor, betes, pontons, rive, routes, genres, flammes, sources, patrouilles, maisons: decor.filter(d => LOGIS.includes(d.k)), gens: [], places: cells.filter(q => q.L?.pave).map(q => [(q.cx + .5) * TS, (q.cy + .5) * TS, q.L.pave, q.theme]) }; };
const genere = r => { for (;;) { const G = essai(r); if (G) return G; } };
// Distance à la mer en pixels : positive dans l'eau.
const prof = (G, x, y) => { const Y = Math.max(0, Math.min(G.rive.length - 1, y | 0)); return (G.mer > 0 ? x : G.w * TS - 1 - x) - G.rive[Y]; };
const surPonton = (G, x, y) => G.pontons.some(p => x >= p.x * TS && x < (p.x + p.l) * TS && y >= p.y * TS - 2 && y < p.y * TS + 34);
const mouille = (G, x, y) => prof(G, x, y) > 1 && !surPonton(G, x, y);

// ------------------------------------------------------------ le sol, peint morceau par morceau autour du joueur
const SABLE = N('#cf9f62', '#e2bc80', '#f0d49c', '#f8e4b6', '#fff4d4'), HUMIDE = N('#a87f5c', '#c09a70', '#d0ae82'), MER = N('#9fe8dc', '#6cd4dc', '#44b4e0', '#3192d4', '#2873bc', '#2360a4'), ROCHE = N('#6a5268', '#96787c', '#bd9f8e', '#dac2a2', '#f2e2c2'), MAQUIS = N('#3a7548', '#53914c', '#6fac56', '#8fc466', '#b4dc82'), PAVE = N('#a08a78', '#c4b098', '#d8c8ae', '#e8dcc4', '#f6eeda');
const PRE = N('#6f9a4a', '#8fb45a', '#a8c868', '#bcd67a', '#dcec9c'), OCRE = N('#b07848', '#c8925a', '#daa86c', '#e6bc80', '#f4d6a0'), ROCAILLE = N('#94827c', '#b4a294', '#c8b8a6', '#d8cab8', '#ece2d2'), GRIS = N('#54506c', '#7f7a94', '#a6a2b6', '#c8c4d0', '#e8e4ec'), ROSE = N('#6a4858', '#9c6c68', '#c48c7c', '#dcac94', '#f2d0b4');
const SOLS = [SABLE, PRE, OCRE, ROCAILLE], PAROIS = [ROCHE, ROCHE, ROSE, GRIS];
const MARBRE = N('#6f6794', '#9a93ba', '#bdb8d4', '#dcd8e8', '#f6f3fa'), ROUGE = N('#8a4048', '#b05c50', '#c8745c', '#d88c6c'), GREC = ['#######.', '#.....#.', '#.###.#.', '#.#.#.#.', '###.#.##'];
const large = (x, y) => { const n = boucle(x, y * 2, 16, 220) * .65 + boucle(x, y * 2, 8, 221) * .35; return MER[n > .64 ? 3 : n < .36 ? 5 : 4]; };
const maquis = (x, y) => { const n = boucle(x, y, 16, 222) * .6 + boucle(x, y, 8, 223) * .4, a = x >> 2, b = y >> 2, p = h2(a & 63, b & 63, 224); let k = n > .6 ? 3 : n > .42 ? 2 : 1; if (p < .22 && (x & 3) + (y & 3) < 3 && (x & 3) && (y & 3)) k++; return MAQUIS[k]; };
const solArene = (G, x, y) => { const q = G.boss, cx = (q.x + q.w / 2) * TS, cy = (q.y + q.h / 2) * TS, X = x >> 4, Y = y >> 4, u = x & 15, w = y & 15;
  const dx = x + .5 - cx, dy = (y + .5 - cy) * 1.08, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), bx = Math.min(x - q.x * TS, (q.x + q.w) * TS - 1 - x), by = Math.min(y - q.y * TS, (q.y + q.h) * TS - 1 - y), b = Math.min(bx, by);
  if (doux(x, y, 9, 230) + doux(x, y, 4, 231) * .35 > 1.02 + Math.min(b, 34) * .008) return SABLE[h2(x, y, 232) > .85 ? 3 : 2]; // du sable poussé par le vent
  if (d < 46) { const k = d / 6 | 0; if (d > 43) return ROUGE[0]; if (d < 5) return coul(OR); const joint = d % 6 < 1.6, t = z => Math.abs(((a + k * 2.1) % 6.283 + 6.283) % 6.283 - z); return !joint && d % 6 < 3.6 && t(3.1) >= 5 / d || joint && t(3.9) < 1.6 / d ? ROUGE[1] : MARBRE[d % 6 > 5 ? 3 : 4]; }
  if (b < 3) return MARBRE[b === 0 ? 1 : 4]; if (b >= 6 && b < 13) { if (b === 6 || b === 12) return ROUGE[0]; return GREC[b - 7][(bx < by ? y : x) & 7] === '#' ? MARBRE[4] : ROUGE[1]; }
  const P = (X + Y) & 1 ? MARBRE : ROUGE, M = (X + Y) & 1 ? [2, 3, 3, 4] : [0, 1, 2, 3]; return P[u === 15 || w === 15 ? M[0] : u === 0 || w === 0 ? M[3] : doux(x, y, 9, 81) > .62 ? M[1] : M[2]]; };
const M = 192, HAUT_MARGE = 6, BAS_MARGE = 27; // un morceau de sol, en pixels
const morceau = (G, X0, Y0) => { const { m, w, h, boss, mer } = G, W = M, H = M, PH = H + HAUT_MARGE + BAS_MARGE;
  const zero = (x, y) => +(m[Math.max(0, Math.min(h - 1, y))][Math.max(0, Math.min(w - 1, x))] === 0);
  // la falaise, aux bords arrondis ; pied = distance jusqu'au bas de la paroi
  const part = new Float32Array(W * PH), pied = new Uint8Array(W * PH).fill(99);
  for (let j = 0; j < PH; j++) { const y = Y0 + j - HAUT_MARGE, v = (y + .5) / TS - .5, b = Math.floor(v), q = v - b; for (let i = 0; i < W; i++) { const x = X0 + i, u = (x + .5) / TS - .5, a = Math.floor(u), p = u - a, z = (zero(a, b) * (1 - p) + zero(a + 1, b) * p) * (1 - q) + (zero(a, b + 1) * (1 - p) + zero(a + 1, b + 1) * p) * q; part[i + j * W] = z > 0 && z < 1 ? z + (doux(x, y, 6, 240) - .5) * .3 : z; } }
  for (let i = 0; i < W; i++) { let d = 99; for (let j = PH - 1; j >= 0; j--) { const k = i + j * W; d = part[k] <= .5 ? 0 : Math.min(99, d + 1); pied[k] = d; } }
  const pres = (l, r) => l.filter(([a, b]) => a > X0 - r && a < X0 + W + r && b > Y0 - r && b < Y0 + H + r), places = pres(G.places, 150);
  const routes = G.routes.filter(([a, b, c, d]) => Math.max(a, c) > X0 - 40 && Math.min(a, c) < X0 + W + 40 && Math.max(b, d) > Y0 - 40 && Math.min(b, d) < Y0 + H + 40);
  const arx = boss.x * TS, ary = boss.y * TS, arw = boss.w * TS, arh = boss.h * TS;
  // nature du sol à cet endroit ; les frontières entre régions ondulent
  const genre = (x, y) => { const e = mer > 0 ? x : w * TS - 1 - x, a = Math.max(0, Math.min(NX - 1, Math.floor((e / TS - GAUCHE + (doux(x, y, 60, 300) - .5) * 9 + (doux(x, y, 9, 302) - .5) * 1.6) / RL))), b = Math.max(0, Math.min(NY - 1, Math.floor((y / TS - HAUT + (doux(x, y, 60, 301) - .5) * 9 + (doux(x, y, 9, 303) - .5) * 1.6) / RH))); return G.genres[a + b * NX]; };
  const point = (x, y) => { if (x >= arx && x < arx + arw && y >= ary && y < ary + arh + 16) { const t = y - ary; if (t < arh) return t < 6 ? mele(solArene(G, x, y), '#3a2468', t < 3 ? .45 : .25) : solArene(G, x, y); return MARBRE[(y & 15) > 13 ? 1 : (x + 4 & 15) === 0 ? 2 : 3]; }
    const i = x - X0 + (y - Y0 + HAUT_MARGE) * W, z = part[i], d = (mer > 0 ? x : w * TS - 1 - x) - G.rive[y];
    if (z > .5) { const f = pied[i]; // paroi rocheuse, puis le maquis au-dessus
      if (f <= 26) { const P = PAROIS[genre(x, y)]; if (f > 23) return MAQUIS[f === 24 ? 0 : (x * 7 + (x >> 2)) % 5 < 2 ? 1 : 3]; if (f === 1) return P[0]; const c = doux(x, y * .5, 7, 241) * .6 + doux(x, y, 3, 242) * .4, l = (f + (doux(x, 0, 12, 243) * 9 | 0)) % 9; if (f > 19 && h2(x >> 1, 1, 244) > .45) return MAQUIS[f > 21 ? 1 : 0]; if (l === 0) return P[1]; return P[c > .62 ? 4 : c > .44 ? 3 : c > .3 ? 2 : 1]; }
      if (z < .6) return MAQUIS[0]; if (z < .68) return MAQUIS[3]; return maquis(x, y); }
    // l'eau, de plus en plus profonde
    if (d > 0) { const n = d + (doux(x, y, 13, 245) - .5) * 26 + (doux(x, y * 2, 5, 246) - .5) * 8; if (d > 150) return large(x, y); const g = h2(x, y, 247); if (d < 3) return MER[0]; if (n < 14) return g > .97 ? MER[1] : mele(MER[0], SABLE[1], .28); if (n < 32) return doux(x, y * 2, 7, 248) > .66 ? MER[0] : MER[1]; if (n < 66) return doux(x, y * 2, 9, 248) > .68 ? MER[1] : MER[2]; if (n < 112) return doux(x, y * 2, 9, 249) > .7 ? MER[2] : MER[3]; return large(x, y); }
    const S = c => z > .24 || pied[i - 6 * W] > 0 ? mele(c, '#5a3a68', .24) : c, n = doux(x, y, 5, 250) - .5;
    if (d > -13 + n * 5) return d > -2 ? HUMIDE[0] : HUMIDE[d > -9 ? 1 : 2];
    const G0 = d > -100 + n * 40 + (doux(x, y, 30, 304) - .5) * 60 ? 0 : genre(x, y), C = SOLS[G0];
    for (const [a, b, q, th] of places) { const l = q * .5, e = Math.hypot(x - a, (y - b) * 1.15) + n * 30 + (doux(x, y, 24, 254) - .5) * 44; if (e < q) {
      if (th === 'temple' || th === 'theatre' || th === 'ruines') { const u = Math.abs(x - a), v = Math.abs(y - b); if (Math.max(u, v) < l * .8 && doux(x, y, 8, 305) > .34) { const t = Math.hypot(u, v), k = t / 5 | 0; if (t < l * .7) return S(k % 2 ? (((Math.atan2(y - b, x - a) + 3.15) * 8 / 3.1416 | 0) + k) % 2 ? ROUGE[1] : MARBRE[3] : MARBRE[4]); return S((x >> 2) + (y >> 2) & 1 ? coul('#4a62b0') : MARBRE[3]); } }
      const j = y / 7 | 0, i2 = x + h2(j, 3, 255) * 12 | 0, c = h2(i2 / 11 | 0, j, 256), P = ['village', 'potier', 'marche', 'abandon'].includes(th) ? PAVE : MARBRE; if (e > q - 8 && c > .5) break; if (th !== 'quartier' && c > .93) break; return S(y % 7 === 6 || i2 % 11 === 10 ? P[0] : y % 7 === 0 || i2 % 11 === 0 ? P[4] : P[c > .75 ? 1 : c > .35 ? 2 : 3]); } }
    if (G0 !== 1) { const herb = z * 1.3 + (doux(x, y, 22, 251) - .5) * (G0 ? .95 : .7) + n * .35 - Math.max(0, (d + 190) / 260); if (herb > .36) return S(herb < .4 ? MAQUIS[1] : h2(x, y, 252) < .05 ? MAQUIS[4] : doux(x, y, 9, 253) > .5 ? MAQUIS[3] : MAQUIS[2]); }
    for (const [a, b, c, q] of routes) { const u = c - a, v = q - b, t = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v))), k = Math.hypot(x - a - u * t + (doux(x, y, 26, 306) - .5) * 26, y - b - v * t + (doux(x, y, 26, 307) - .5) * 26) + n * 8; if (k < 13) { const A = G0 === 0 ? SABLE : OCRE; return S(k > 11.4 ? C[0] : h2(x, y, 308) < .03 ? A[1] : doux(x, y, 8, 309) > .5 ? A[4] : A[3]); } }
    const g = h2(x, y, 257), t = doux(x, y, 34, 258) * .65 + doux(x, y, 11, 259) * .35; if (g < .012) return S(C[0]); if (g > .99) return S(C[4]);
    if (G0 === 1) { const a = x >> 3, b = y >> 3, q = h2(a, b, 3); if (q < .3) { const u = (x & 7) - 2 - (q * 60 & 1), v = (y & 7) - 2 - (q * 97 & 1); if (v === 2 && u === 1 || v === 1 && (u === 0 || u === 2) || v === 0 && u === 3) return S(C[0]); } }
    else if (G0 === 3) { const a = doux(x, y, 6, 262); if (a > .485 && a < .5 && doux(x, y, 30, 263) > .4) return S(C[0]); if (a >= .5 && a < .515) return S(C[4]); }
    else if (Math.sin(y * .75 + doux(x, y, 17, 260) * 13) > .93 && doux(x, y, 26, 261) > .56) return S(C[1]);
    return S(t > .6 ? C[3] : t > .36 ? C[2] : t > .33 && (x + y & 1) ? C[2] : C[1]); };
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), im = c.createImageData(W, H), D = im.data, job = { cv, y: 0, fait: false, vu: 0, X0, Y0 };
  job.avance = fin => { do { const y = Y0 + job.y; let k = job.y * W * 4; for (let i = 0; i < W; i++, k += 4) { const x = X0 + i, n = y >= 0 && y < h * TS && x >= 0 && x < w * TS ? point(x, y) : 0; D[k] = n >> 16; D[k + 1] = n >> 8 & 255; D[k + 2] = n & 255; D[k + 3] = 255; } if (++job.y >= H) { c.putImageData(im, 0, 0); c.translate(-X0, -Y0); details(G, c, X0, Y0, genre); job.fait = true; } } while (!job.fait && performance.now() < fin); return job.fait; };
  return job; };
// Ce qui est posé à plat : coquillages, touffes, fleurs, pontons, et les arbres du haut des falaises.
const details = (G, c, X0, Y0, genre) => { const { m, w, h, boss } = G, ta = X0 / TS, tb = Y0 / TS, n = M / TS;
  for (let y = Math.max(1, tb - 2); y < Math.min(h - 1, tb + n + 5); y++) for (let x = Math.max(1, ta - 3); x < Math.min(w - 1, ta + n + 3); x++) { const q = m[y][x], r = h2(x, y, 270), a = x * TS, b = y * TS, dd = prof(G, a + 8, b + 8);
    if (q === 1 && !surPonton(G, a + 8, b + 8) && !(x >= boss.x && x < boss.x + boss.w && y >= boss.y && y <= boss.y + boss.h)) { if (dd > -22) { if (dd < -2) { if (r < .1) c.drawImage(menu(r < .035 ? 0 : r < .07 ? 1 : 2), a + 2, b + 4); else if (r > .9) c.drawImage(menu(3), a, b + 6); } } else { const s = dd > -100 ? 0 : genre(a + 8, b + 8); if (s === 0) { if (r < .04) c.drawImage(menu(4), a, b); else if (r > .98) c.drawImage(menu(1), a + 3, b + 5); else if (r > .965) c.drawImage(PIX.caillou(), a + 2, b + 4); } else if (s === 1) { if (doux(x, y, 4, 271) > .66 ? r < .24 : r < .015) c.drawImage(menu(7 + (doux(x, y, 9, 272) * 8 | 0) % 3), a, b); } else if (s === 2) { if (r < .05) c.drawImage(menu(r < .025 ? 10 : 4), a, b); else if (r > .97) c.drawImage(PIX.caillou(), a + 2, b + 4); } else if (r < .035) c.drawImage(PIX.caillou(), a + 2, b + 4); else if (r > .97) c.drawImage(menu(10), a, b); } }
    if (q === 4 && dd > 30 && dd < 90 && r < .035) c.drawImage(menu(5), a, b);
    let ok = q === 0; for (let j = -3; ok && j < 3; j++) for (let i = -1; i < 2; i++) if (m[y + j] && m[y + j][x + i] !== 0) ok = false;
    if (ok && r < .2 && !(y < boss.y && y > boss.y - 9 && Math.abs(x - boss.cx) < 7)) { const s = genre(a, b), k = r < .07 ? 'cypres' : s === 0 ? 'palmier' : r < .14 ? 'pin' : 'olivier', t = image(k, r * 1000 | 0); ombreSol(c, a + 11, b + 14, 12, 4, .22); c.drawImage(t, a + 8 - t.width / 2 + r * 9 | 0, b + 16 - t.height); } }
  for (const p of G.pontons) { const a = p.x * TS, b = p.y * TS, l = p.l * TS; c.fillStyle = 'rgba(28,40,96,.4)'; c.fillRect(a, b + 32, l, 6); for (let x = 0; x < l; x += 5) { const k = h2(x, p.y, 271); R(c, a + x, b, 5, 32, k > .6 ? '#c8925c' : k > .25 ? '#b8824e' : '#a87444'); R(c, a + x, b, 1, 32, '#7a4c34'); R(c, a + x + 1, b, 1, 32, '#dcaa74'); R(c, a + x + 3, b + 3, 1, 1, '#5a3828'); R(c, a + x + 3, b + 27, 1, 1, '#5a3828'); } R(c, a, b, l, 2, '#e8bc84'); R(c, a, b + 30, l, 2, '#6a4030'); R(c, a, b + 32, l, 2, '#4a2c30'); for (let x = 6; x < l; x += 30) for (const j of [-6, 26]) c.drawImage(menu(6), a + x, b + j); } };
// petits détails posés à plat : étoile de mer, coquillage, conque, algues, touffe d'herbe, rocher dans l'eau, poteau, fleurs, thym
const menu = k => cache('menuPlage' + k, () => forge(16, 16, [
  P => { for (let i = 0; i < 5; i++) { const a = -1.57 + i * 1.257; P.m(7, 6, 7 + Math.cos(a) * 4.6, 6 + Math.sin(a) * 4.2, 1.6, .8, '#f0784a'); } P.p(7, 6, '#ffd0a0'); P.p(7, 4, '#ffd0a0'); },
  P => { P.e(6, 5, 3.4, 3, '#ffe4d8', B); for (const x of [4, 6, 8]) P.l(x, 3, 6, 8, '#e8a898'); },
  P => { P.m(3, 6, 9, 5, 1.2, 3, '#f8d0a8', B); P.e(9, 6, 1.6, 2, '#f08a8a'); P.p(5, 5, '#c89068'); },
  P => { for (let i = 0; i < 4; i++) P.l(1 + i * 3, 4 + i % 2 * 2, 5 + i * 3, 3 + (i + 1) % 2 * 3, i % 2 ? '#5a8a4a' : '#7a9a4a'); },
  P => { for (const [x, l] of [[3, 5], [5, 8], [7, 10], [9, 7], [11, 5]]) P.l(8 + (x - 7) * .4, 13, x, 13 - l, x % 4 === 1 ? '#a8b05a' : '#7f9a4c'); },
  P => { P.e(7, 7, 6, 4.6, '#8a7a84', B); P.r(2, 11, 11, 1, '#e8fcff'); P.r(4, 12, 7, 1, '#e8fcff'); },
  P => { P.m(3, 3, 3, 11, 1.6, 1.6, '#8a5636', o); P.e(3, 2.4, 1.8, 1.2, '#dcaa74'); P.r(1, 6, 4, 2, '#f4ead0'); },
  ...['#e8483c', '#ffffff', '#a88af0'].map((f, n) => P => { for (let i = 0; i < 5; i++) { const x = 2 + (i * 5 + n * 3) % 12, y = 3 + (i * 7 + n * 2) % 9; P.r(x, y + 2, 1, 3, '#5a8a44'); P.r(x - 1, y, 3, 1, f); P.r(x, y - 1, 1, 3, f); P.p(x, y, n ? '#ffd95a' : '#3a2030'); } }),
  P => { for (const [x, y] of [[4, 9], [9, 7], [8, 11]]) { P.e(x, y, 3, 2, '#7a8a5a', { lum: .1 }); P.p(x - 1, y - 2, '#c8a0e8'); P.p(x + 1, y - 1, '#c8a0e8'); } },
][k], { cerne: ![3, 4, 7, 8, 9, 10].includes(k) }));
// Le sol visible est toujours prêt ; le reste se peint petit à petit, quelques millisecondes par image.
const terrain = (g, G, cx, cy, W, HH, t) => { G.sols ||= new Map(); fond(g, G, cx, cy, W, HH); const prend = (a, b) => { const k = a + b * 999; let j = G.sols.get(k); if (!j) G.sols.set(k, j = morceau(G, a * M, b * M)); j.vu = t; return j; };
  const A = Math.floor(cx / M), Z = Math.floor((cx + W) / M), C = Math.floor(cy / M), E = Math.floor((cy + HH) / M), bon = (a, b) => a >= 0 && b >= 0 && a * M < G.w * TS && b * M < G.h * TS;
  for (let b = C; b <= E; b++) for (let a = A; a <= Z; a++) if (bon(a, b)) { const j = prend(a, b); if (!j.fait) j.avance(1e15); g.drawImage(j.cv, a * M, b * M); }
  const fin = performance.now() + 2.5; for (let b = C - 1; b <= E + 1; b++) for (let a = A - 1; a <= Z + 1; a++) if (bon(a, b)) { const j = prend(a, b); if (!j.fait && (performance.now() >= fin || !j.avance(fin))) return; }
  // Les dessins des objets se préparent d'avance, un par image, en commençant par les lieux proches du départ.
  G.aDessiner ||= G.decor.filter(d => !d.eau).sort((a, b) => (b.q?.d ?? 0) - (a.q?.d ?? 0)); const d = G.aDessiner.pop(); if (d) image(d.k, d.v);
  if (G.sols.size > 70) for (const [k, j] of G.sols) if (t - j.vu > 5) G.sols.delete(k); };
// Au-delà de la carte, sur les très grands écrans : le large d'un côté, le maquis de l'autre.
const motif = k => cache('motif' + k, () => peindre(256, 256, k ? large : maquis));
const fond = (g, G, cx, cy, W, HH) => { if (cx >= 0 && cy >= 0 && cx + W <= G.w * TS && cy + HH <= G.h * TS) return; for (let y = Math.floor(cy / 256) * 256; y < cy + HH; y += 256) for (let x = Math.floor(cx / 256) * 256; x < cx + W; x += 256) g.drawImage(motif(+(G.mer > 0 ? x + 128 > G.w * 8 : x + 128 < G.w * 8)), x, y); };
// ------------------------------------------------------------ ce qui bouge
const vagues = (g, G, cx, cy, W, HH, t) => { const LW = G.w * TS, y0 = Math.max(0, cy & ~1), y1 = Math.min(G.h * TS, cy + HH);
  const trait = (d, l, y, c) => { const x = G.mer > 0 ? d : LW - d - l; if (x < cx + W && x + l > cx) R(g, Math.round(x), y, l, 2, c); };
  for (let y = y0; y < y1; y += 2) { if (G.pontons.some(p => y >= p.y * TS - 2 && y < p.y * TS + 34)) continue; const c = G.rive[y], bas = G.m[y >> 4][Math.max(0, Math.min(G.w - 1, G.mer > 0 ? (c >> 4) - 1 : G.w - (c >> 4)))] === 0;
    if (c > (G.mer > 0 ? cx + W : LW - cx) + 60) continue;
    if (bas) { const k = 22; trait(c + k + Math.sin(t * 1.4 + y * .11) * 1.5, 3, y, '#ffffff'); if (h2(y >> 2, 3, 280) > .4) trait(c + k + 6 + Math.sin(t + y * .07) * 2, 3, y, '#c8f4f0'); continue; }
    const f = Math.sin(t * .8 + Math.sin(y * .021) * 2.2), a = c - 5 + f * 5 + Math.sin(y * .19) * 1.2, l = Math.max(1, Math.round(c - a) + 3); // la vague qui monte et redescend
    trait(a, l, y, '#a8e8dc'); trait(a - 1, 2, y, '#ffffff'); if (h2(y >> 1, 1, 281) > .55) trait(a + 3, 2, y, '#ffffff');
    for (let i = 0; i < 2; i++) { const p = (t * .13 + i * .5) % 1, z = doux(y, i * 50 + Math.floor(t * .13 + i * .5) * 9, 23, 282); if (z > .42) { g.globalAlpha = Math.min(1, p * 4) * .85; trait(c + 46 - p * 42 + Math.sin(y * .08 + i) * 3, z > .56 ? 3 : 2, y, '#ffffff'); g.globalAlpha = 1; } } }
  for (let y = (cy >> 4) - 1; y < (cy + HH) / TS; y++) for (let x = (cx >> 4) - 1; x < (cx + W) / TS; x++) { const v = (x * 5 + y * 3 + (t * 1.4 | 0)) % 11; if (v < 2 && y > 0 && y < G.h && prof(G, x * TS + 8, y * TS + 8) > 56) { const a = x * TS + (h2(x, y, 283) * 9 | 0), b = y * TS + (h2(x, y, 284) * 12 | 0); R(g, a, b, v ? 3 : 6, 1, v ? '#8fdcf0' : '#e8fcff'); } } };
// Ronds dans l'eau sous les pieds de ceux qui marchent dans les vagues.
const ronds = (g, G, l, t) => { for (const e of l) if (!e.mort && !e.ko && mouille(G, e.x, e.y)) { const r = 7 + (t * 6 + e.x * .1 | 0) % 3; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; R(g, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * .45, 2, 1, i % 3 ? '#ffffff' : '#c8f4f0'); } } };

const loin = (e, l, r) => { let b = null, d = r; for (const f of l) { const q = Math.hypot(f.x - e.x, f.y - e.y); if (q < d) { d = q; b = f; } } return b; };
const VIT = { chevre: 15, ane: 0, poule: 17, mouette: 10, crabe: 24, tortue: 4 };
// H héros, foes ennemis, bouge et libre : déplacements du jeu
const maj = (G, dt, t, { H, foes, bouge, libre }) => { const agites = foes.filter(f => !f.dort && !f.mort && !f.boss), gene = [H, ...agites];
  for (const b of G.betes) { if (Math.abs(b.x - H.x) + Math.abs(b.y - H.y) > 420) { b.vuX = undefined; continue; } b.t -= dt;
    if (b.act === 'vol') { b.x += b.vx * dt; b.y += b.vy * dt; b.z += 26 * dt; if (b.t < 0) { b.act = 'absent'; b.t = hasard(6, 14); } continue; }
    if (b.act === 'absent') { if (b.t < 0) { b.t = 2; if (Math.hypot(b.x0 - H.x, b.y0 - H.y) > 150 && !loin({ x: b.x0, y: b.y0 }, agites, 100)) { b.act = 'pause'; b.x = b.x0; b.y = b.y0; b.z = 0; } } continue; }
    const p = b.k === 'tortue' || b.k === 'ane' ? null : loin(b, gene, b.k === 'mouette' ? 42 : 30);
    if (p && b.act !== 'fuite') { const a = Math.atan2(b.y - p.y, b.x - p.x) + hasard(-.4, .4); if (b.k === 'mouette') { b.act = 'vol'; b.t = 5; b.vx = Math.cos(a) * 62; b.vy = Math.sin(a) * 40 - 26; b.face = b.vx < 0 ? -1 : 1; continue; } b.act = 'fuite'; b.t = hasard(.7, 1.3); b.vx = Math.cos(a) * 52; b.vy = Math.sin(a) * (b.k === 'crabe' ? 14 : 52); }
    else if (b.t < 0) { if (b.act === 'marche' || !VIT[b.k]) { b.act = Math.random() < .5 ? 'broute' : 'pause'; b.vx = b.vy = 0; b.t = hasard(1.2, 4); } else { b.act = 'marche'; const l = Math.hypot(b.x0 - b.x, b.y0 - b.y) > 42, a = l ? Math.atan2(b.y0 - b.y, b.x0 - b.x) : hasard(0, 6.28); b.vx = Math.cos(a) * VIT[b.k]; b.vy = Math.sin(a) * VIT[b.k] * (b.k === 'crabe' ? .2 : 1); b.t = hasard(.8, 2.2); } }
    if (b.vx || b.vy) { if (Math.abs(b.vx) > 2) b.face = b.vx < 0 ? -1 : 1; if (!bouge(b, b.vx * dt, b.vy * dt)) b.t = 0; } }
  // Quand la place est nettoyée, les gens sortent.
  for (const m of G.maisons) { const x = (m.x + m.w / 2) * TS, y = (m.y + m.h) * TS; if (Math.abs(x - H.x) + Math.abs(y - H.y) > 420) continue; m.danger = !!loin({ x, y }, gene, 44); if (!m.sorti && Math.hypot(H.x - x, H.y - y) < 130 && !foes.some(f => !f.mort && f.q === m.q) && !loin({ x, y }, agites, 130)) { m.sorti = true; G.gens.push({ m, d: m.gens, x, y: y + 6, x0: x, y0: y + 14, dir: 'd', pas: 0, t: 1.6, joie: 1.6, vx: 0, vy: 0, hw: 4 }); } }
  for (const v of G.gens) { v.t -= dt; v.joie -= dt; if (v.t < 0) { if (v.vx || v.vy) { v.vx = v.vy = 0; v.t = hasard(1.5, 4); if (Math.random() < .4) v.joie = .9; } else { const a = Math.hypot(v.x0 - v.x, v.y0 - v.y) > 26 ? Math.atan2(v.y0 - v.y, v.x0 - v.x) : hasard(0, 6.28); v.vx = Math.cos(a) * 18; v.vy = Math.sin(a) * 18; v.t = hasard(.6, 1.6); } }
    if (v.vx || v.vy) { v.dir = Math.abs(v.vx) > Math.abs(v.vy) ? v.vx > 0 ? 'r' : 'l' : v.vy > 0 ? 'd' : 'u'; const nx = v.x + v.vx * dt * 5, ny = v.y + v.vy * dt * 5; if (Math.hypot(H.x - nx, H.y - ny) < 13 || !bouge(v, v.vx * dt, v.vy * dt)) v.t = 0; } }
  // Un dauphin saute de temps en temps, au large.
  const d = G.dauphin ||= { t: 3, x: 0, y: 0 }; d.t -= dt; if (d.t < -1.5) d.t = hasard(3, 7); if (d.t > 0) { d.y = H.y + hasard(-80, 60) | 0; const Y = Math.max(20, Math.min(G.rive.length - 20, d.y)), r = G.rive[Y] + hasard(52, 96); d.y = Y; d.x = G.mer > 0 ? r : G.w * TS - r; d.s = d.s && Math.random() < .5 ? -d.s : d.s || 1; } };
// Une fois rassurés, ils indiquent (et marquent sur la carte) une flamme encore éteinte, ou l'arène quand elles brûlent toutes.
const POINTS = ['l\'est', 'le sud-est', 'le sud', 'le sud-ouest', 'l\'ouest', 'le nord-ouest', 'le nord', 'le nord-est'];
const vers = (x, y, a, b) => POINTS[(Math.round(Math.atan2(b - y, a - x) / .7854) + 8) % 8];
const REPERE = { temple: 'un vieux temple en ruine', statues: 'un jardin rempli de gens en pierre', rochers: 'les grands rochers du Cyclope', theatre: 'un théâtre à moitié écroulé', necropole: 'de vieilles tombes' };
const indice = (G, m, x, y) => { const l = G.flammes.filter(f => !f.on); if (!l.length) return 'La porte du Minotaure ? Mon grand-père disait : cherche vers ' + vers(x, y, G.boss.cx * TS, G.boss.cy * TS) + ', dans les falaises.'; const f = l.sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y))[0]; f.connu = true; return 'Une flamme sacrée dort vers ' + vers(x, y, f.x, f.y) + ' d\'ici. Tu verras ' + REPERE[f.q.theme] + '.'; };
// Paroles : à la porte tant qu'ils ont peur, de vive voix ensuite.
const rencontres = (G, H) => { const pres = (x, y) => Math.abs(x - H.x) < 40 && Math.abs(y - H.y) < 50; return [...G.maisons.filter(m => !m.sorti && pres((m.x + m.w / 2) * TS, (m.y + m.h) * TS)).map(m => ({ x: (m.x + m.w / 2) * TS, y: (m.y + m.h) * TS - 8, qui: m.gens, nom: m.gens.nom + ', derrière la porte', dit: () => [PEUR[m.peur++ % PEUR.length]] })), ...G.gens.filter(v => pres(v.x, v.y)).map(v => ({ x: v.x, y: v.y - 6, v, qui: v.d, nom: v.d.nom, dit: () => [MERCI[v.m.merci++ % MERCI.length], indice(G, v.m, v.x, v.y)] }))]; };

const scene = (g, G, add, vu, t, perso, glisse, H) => { const masque = (X, Y, l, h) => H.y < Y - 4 && H.y > Y - h && Math.abs(H.x - X) < l / 2 + 4; // le héros est derrière : l'objet devient transparent
  const im = (i, x, y) => g.drawImage(i, Math.round(x), Math.round(y));
  if (vu(G.boss.cx * TS + 8, G.boss.y * TS - 40, 120)) add(G.boss.y * TS - 20, () => im(temple(), (G.boss.x + G.boss.w / 2) * TS - 86, G.boss.y * TS - 22 - 84));
  const RY = G.boss.y + G.boss.h, feux = G.flammes.filter(f => f.on).length;
  if (vu(G.boss.cx * TS + 8, RY * TS, 140)) for (let x = G.boss.x; x < G.boss.x + G.boss.w; x++) { const q = G.m[RY][x]; if (q === 7) add(RY * TS + 13, () => im(muret(+(h2(x, 1, 290) > .6)), x * TS - 2, RY * TS - 7)); if (q === 3) add(RY * TS + 13, () => { for (let i = 0; i < 5; i++) { const k = Math.sin(t * 4 + i + x) * 2 | 0; R(g, x * TS + i * 3 + 1, RY * TS - 12 + k, 2, 26, i % 2 ? '#6fe6e0' : '#ffffff'); } R(g, x * TS, RY * TS + 12, 16, 3, '#1c2a50'); }); if (q === 8 && x === G.boss.cx) add(RY * TS + 13, () => im(portail(feux), x * TS + 8 - 28, RY * TS + 16 - 60)); }
  for (const d of G.decor) { if (d.eau) { const b = Math.sin(t * 1.1 + d.f) * 1.6; if (d.k === 'trireme' ? vu(d.px, d.py - 40, 120) : vu(d.px, d.py, 50)) add(d.py, () => { const i = d.k === 'trireme' ? trireme() : voilier(d.c), x = d.px - i.width / 2, y = d.py - i.height + 8 + b; for (let k = 0; k < i.width - 16; k += 6) R(g, x + 8 + k + (t * 3 + k | 0) % 4, d.py + 4 + (k >> 2) % 2 * 2, 5, 1, '#e8fcff'); im(i, x, y); }); continue; }
    const X = d.x * TS + d.w * 8, Y = (d.y + d.h) * TS; if (!vu(X, Y - 20, 80)) continue;
    const D = DEC[d.k], arbre = ['olivier', 'palmier', 'cypres', 'pin'].includes(d.k), x = X - D.iw / 2, y = Y - D.ih;
    add(Y - 3, () => { if (d.k !== 'portique') ombreSol(g, X + 2, Y - 3, arbre ? D.iw * .24 : D.iw / 2 - 1, arbre ? 4 : D.w > 2 ? 5 : 3, .23); if (D.ih > 40 && masque(X, Y, D.iw - 6, D.ih)) g.globalAlpha = .5; im(image(d.k, d.v), x, y); g.globalAlpha = 1; if (D.fen && !d.sorti) regards(g, d, D, x, y, t); if (D.flamme) PIX.flamme(g, x + D.flamme[0] | 0, y + D.flamme[1], t);
      if (d.k === 'four') for (let i = 0; i < 4; i++) { const q = (t * .3 + i / 4) % 1, r = 2 + q * 4 | 0; g.fillStyle = `rgba(244,240,255,${.5 * (1 - q)})`; g.fillRect(X - r + q * 8 | 0, Y - 46 - q * 24 | 0, r * 2, r * 2 - 1); }
      if (d.k === 'vasque') { if (d.on) { PIX.flamme(g, X | 0, y + 15, t); PIX.flamme(g, X - 7 | 0, y + 16, t + .3); PIX.flamme(g, X + 7 | 0, y + 16, t + .6); PIX.halo(g, X, y + 6, 40, '#ff9a3c', .06); } else for (let i = 0; i < 3; i++) R(g, X - 8 + i * 8 + Math.sin(t * 2 + i) * 2, y + 6 - (t * 9 + i * 7) % 16, 2, 2, '#ffd84a'); }
      if (d.k === 'source') for (let i = 0; i < 3; i++) R(g, X - 9 + i * 7, y + 32 + (t * 4 + i | 0) % 3, 4, 1, '#ffffff'); }); }
  for (const b of G.betes) if (b.act !== 'absent' && vu(b.x, b.y - b.z)) add(b.act === 'vol' ? b.y + 40 : b.y, () => glisse(b, () => { const [iw, ih] = BETES[b.k], v = b.act === 'vol', marche = b.bouge, q = b.k === 'ane' ? +(Math.sin(t * 1.7 + b.x) > .8) : b.k === 'mouette' ? v ? 2 + (t * 7 | 0) % 2 : +(b.act === 'broute' && (t * 3 | 0) % 2) : b.k === 'crabe' || b.k === 'tortue' ? marche ? Math.floor(b.pas * 4) % 2 : 0 : marche ? Math.floor(b.pas * 2) % 2 : b.act === 'broute' ? 2 : 0; ombreSol(g, b.x, b.y, iw * .3, 2, v ? .14 : .22); im(bete(b.k, q, b.face < 0), Math.round(b.x) - iw / 2, Math.round(b.y) - ih + 2 - Math.round(b.z)); }));
  for (const v of G.gens) if (vu(v.x, v.y)) add(v.y, () => { const h = v.joie > 0 ? Math.abs(Math.sin(v.joie * 7)) * 4 : 0; v.y -= h; glisse(v, () => perso(v.d, v, v.dir)); v.y += h; });
  const d = G.dauphin; if (d && d.t <= 0 && vu(d.x, d.y)) add(d.y, () => { const p = -d.t / 1.5, h = Math.sin(p * 3.14) * 24, x = d.x + d.s * (p - .5) * 60; g.save(); g.beginPath(); g.rect(x - 40, d.y - 70, 80, 70); g.clip(); im(bete('dauphin', p < .35 ? 2 : p < .65 ? 1 : 0, d.s < 0), x - 20, d.y - h - 6); g.restore(); if (p < .25 || p > .75) for (let i = 0; i < 7; i++) R(g, x + (i - 3) * 4, d.y - (i * 5 + t * 20 | 0) % 6, 2, 2, '#ffffff'); }); };
// Des têtes tremblantes aux fenêtres, qui disparaissent dès qu'on s'approche trop.
const regards = (g, m, D, X, Y, t) => D.fen.forEach(([u, v], s) => { const x = Math.round(X) + u, y = Math.round(Y) + v, c = (t * .35 + m.x * .37 + s * .5) % 1, monte = m.danger ? 0 : c < .7 ? Math.min(6, c * 40, (.7 - c) * 40) | 0 : 0; if (!monte) { if (m.danger && (t * 1.3 + s | 0) % 3) { R(g, x + 2, y + 5, 1, 1, '#ffffff'); R(g, x + 5, y + 5, 1, 1, '#ffffff'); } return; }
  const p = m.gens.p, a = x + 1 + (Math.sin(t * 22) > 0 ? 1 : 0), b = y + 10 - monte; g.save(); g.beginPath(); g.rect(x, y, 9, 10); g.clip(); R(g, a, b, 7, 3, p.h); R(g, a, b + 2, 7, 6, p.s); R(g, a, b + 2, 1, 3, p.h); R(g, a + 6, b + 2, 1, 3, p.h); if (c < .33 || c > .36) { R(g, a + 1, b + 3, 2, 2, '#ffffff'); R(g, a + 4, b + 3, 2, 2, '#ffffff'); R(g, a + 2, b + 3, 1, 2, '#1c1038'); R(g, a + 4, b + 3, 1, 2, '#1c1038'); } g.restore(); });
// Par-dessus la scène : ombres de nuages et mouettes de passage.
const ciel = (g, cx, cy, W, HH, t) => { g.globalAlpha = .1; const n = PIX.nuages(), ox = (t * 6 | 0) % 256, oy = (t * 2 | 0) % 256; for (let y = Math.floor((cy - oy) / 256) * 256 + oy; y < cy + HH; y += 256) for (let x = Math.floor((cx - ox) / 256) * 256 + ox; x < cx + W; x += 256) g.drawImage(n, x, y); g.globalAlpha = 1;
  for (let i = 0; i < 2; i++) { const L = W + 300, x = ((t * (26 + i * 9) + i * 340 - cx * .3) % L + L) % L - 60 + cx, y = cy + HH * (.22 + i * .33) + Math.sin(t * .6 + i * 2) * 18; g.drawImage(bete('mouette', 2 + ((t * 3 + i | 0) % 4 ? 0 : 1)), Math.round(x), Math.round(y)); ombreSol(g, x + 20, y + 74, 6, 2, .12); } };
// Le nom du lieu où se trouve le héros, pour l'annoncer à l'arrivée.
const lieu = (G, x, y) => G.cells.find(q => q.L && Math.abs(x / TS - q.cx) < 10 && Math.abs(y / TS - q.cy) < (q.theme === 'parvis' ? 4 : 9));
return { genere, terrain, vagues, ronds, maj, scene, ciel, rencontres, lieu, vers, mouille, prof, FLAMMES };
})();

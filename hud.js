// ============================================================
// L'HABILLAGE DE L'ÉCRAN : cadres, boutons, médaillon et fenêtres, dessinés au pixel.
// Un habillage par lieu. Pour un nouveau monde : ajouter une entrée dans HABITS (couleurs + dessins),
// puis donner son nom à HUD.pose. Les couleurs et les images arrivent dans style.css sous forme de variables.
// ============================================================
const HUD = (() => {
  const { R, mk, mele } = PIX;
  // Un dessin en lettres : chaque lettre est une couleur de la palette, le point est vide.
  const motif = (c, rows, x, y, p) => rows.forEach((r, j) => [...r].forEach((q, i) => { if (p[q]) R(c, x + i, y + j, 1, 1, p[q]); }));
  const taille = rows => [Math.max(...rows.map(r => r.length)), rows.length];
  const image = (rows, p) => mk(...taille(rows), c => motif(c, rows, 0, 0, p));

  // Un cadre extensible : n pixels de bord. haut / bas = une couleur par pixel de bord, du dehors vers le dedans.
  // r = arrondi du coin, frise = motif répété sur les 4 côtés, coin = petit dessin posé aux 4 coins, fond = couleur du milieu.
  const cadre = ({ n, r = 0, haut, bas = haut, frise, y = 1, encre, coin, encreCoin = encre, fond }) => { const per = frise ? frise[0].length : 4, s = 2 * n + per;
    return mk(s, s, c => {
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const a = Math.min(i, s - 1 - i), b = Math.min(j, s - 1 - j), d = a < r && b < r ? Math.floor(r - Math.hypot(r - a - .5, r - b - .5) + .3) : Math.min(a, b);
        if (d >= 0) R(c, i, j, 1, 1, d < n ? (i + j < s ? haut : bas)[d] : fond); }
      if (frise) for (let k = 0; k < 4; k++) { c.setTransform(...[[1, 0, 0, 1, 0, 0], [0, 1, -1, 0, s, 0], [-1, 0, 0, -1, s, s], [0, -1, 1, 0, 0, s]][k]); motif(c, frise, n, y, encre); }
      c.setTransform(1, 0, 0, 1, 0, 0);
      if (coin) { const [w, h] = taille(coin); for (const [x, z] of [[0, 0], [s - w, 0], [0, s - h], [s - w, s - h]]) motif(c, coin, x, z, encreCoin); } }); };

  // Un anneau rond : une couleur par pixel d'épaisseur, claire en haut à gauche, sombre en bas à droite. dents = nombre de crans gravés.
  const anneau = (d, { clair, sombre, dents = 0, cran }) => mk(d, d, c => { const m = d / 2; for (let j = 0; j < d; j++) for (let i = 0; i < d; i++) { const x = i + .5 - m, y = j + .5 - m, e = Math.floor(m - Math.hypot(x, y)); if (e < 0 || e >= clair.length) continue;
    const t = dents && e > 0 && e < clair.length - 1 && Math.floor((Math.atan2(y, x) / 6.2832 + 1) * dents * 2) % 2; R(c, i, j, 1, 1, t ? cran : (x + y < 0 ? clair : sombre)[e]); } });
  const pochoir = (d, dehors, n) => anneau(d, { clair: [...Array(dehors).fill('#0000'), ...Array(n).fill('#fff')], sombre: [...Array(dehors).fill('#0000'), ...Array(n).fill('#fff')] });

  // La croix de direction : quatre branches biseautées et leurs flèches.
  const croix = (o) => mk(62, 62, c => { const b = (x, y, w, h, f) => R(c, x, y, w, h, f);
    b(20, 1, 22, 60, o.trait); b(1, 20, 60, 22, o.trait); b(21, 2, 20, 58, o.fond); b(2, 21, 58, 20, o.fond);
    b(21, 2, 20, 1, o.clair); b(21, 2, 1, 19, o.clair); b(2, 21, 19, 1, o.clair); b(2, 21, 1, 20, o.clair); b(41, 21, 19, 1, o.clair); b(21, 41, 1, 19, o.clair);
    b(21, 59, 20, 1, o.ombre); b(40, 2, 1, 19, o.ombre); b(40, 41, 1, 19, o.ombre); b(2, 40, 19, 1, o.ombre); b(41, 40, 19, 1, o.ombre); b(59, 21, 1, 20, o.ombre);
    for (let k = 0; k < 4; k++) { c.setTransform(...[[1, 0, 0, 1, 0, 0], [0, 1, -1, 0, 62, 0], [-1, 0, 0, -1, 62, 62], [0, -1, 1, 0, 0, 62]][k]); motif(c, o.fleche, 31 - (o.fleche[0].length >> 1) - 1, 5, { x: o.encre }); } });

  // ---------- petits dessins partagés ----------
  const CRANE = ['...kkkkkkk...', '..kwwwwwwwk..', '.kwwwwwwwwsk.', 'kwwwwwwwwwwsk', 'kwwwwwwwwwwsk', 'kwkkkwwwkkksk', 'kwkokwwwkokdk', 'kwkkkwkwkkksk', '.kwwwkkkwwsk.', '..kwwwwwwsk..', '..kwkwkwksk..', '..kskskskdk..', '...kkkkkkk...'];
  const crane = o => ({ k: '#1a1024', w: '#f6ecd2', s: '#cdb894', d: '#a08a74', o });
  const FLAMME = ['.....a......', '.....aa.....', '....aab.a...', '..a.abbaa...', '..aabbbba...', '.aabbccbba..', '.abbcccbba..', '.abbccccba..', '..abcccba...', '...abbba....'], VASQUE = ['kkkkkkkkkkkk', 'khhhhhhhhmmk', '.kmmmmmmmsk.', '..kkmmmskk..', '....kmsk....', '...khmmsk...', '..kkkkkkkk..'];
  const vasque = (on, p) => mk(12, 16, c => { if (on) motif(c, FLAMME, 0, 0, { a: '#ff7a2c', b: '#ffb83c', c: '#fff3b0' }); else motif(c, ['..kk..k.kk..', '.kddkkdkddk.'], 0, 7, { k: '#1a1024', d: '#5a4c60' }); motif(c, VASQUE, 0, 9, p); });
  const STATUE = ['.k.kkk.k..', 'kmkmkmkmk.', '.kmmmmmk..', 'kmmmmmmmk.', 'kmkkmkksk.', 'kmmmmmmsk.', '.kmmkmsk..', '..kmmsk...', '.kkmmskk..', 'kmmmmmmsk.', 'kkkkkkkkk.'];
  const statue = on => image(STATUE, on ? { k: '#3a1040', m: '#ff9ade', s: '#c85aa8' } : { k: '#1a1024', m: '#6a6080', s: '#4a4260' });
  const AME = ['...kk...', '..kbk...', '..kbbk..', '.kbbbbk.', 'kbbwwbbk', 'kbkwwkbk', 'kbkwwkbk', 'kbbwwbbk', '.kbbbbk.', '..kkkk..'];
  const ame = (b, w) => image(AME, { k: '#1a1024', b, w });

  // ---------- les habillages ----------
  const OR = { k: '#1a1024', h: '#ffe9a0', m: '#e0a83c', s: '#9a5c24', t: '#c65f36', n: '#23142c', v: '#8a5ad0' };
  const GRECQUE = ['mmmmm.', 'm...m.', 'm.mmm.', 'm.....', 'mmmmmm']; // la frise grecque
  const PETITE = ['mmm.', 'm.m.', 'm.mm'];
  const ROSACE = ['kkkkkkkk', 'khhhhhmk', 'khtttmsk', 'khthmtsk', 'khtmmtsk', 'khmtttsk', 'kmssssnk', 'kkkkkkkk'];
  const CLOU = ['kkkkkk', 'khhhmk', 'khtmsk', 'khmmsk', 'kmsssk', 'kkkkkk'];
  const LAURIER = ['.kk....', 'kggk...', 'kgdk.k.', '.kdkkgk', 'kkkkggk', 'kggkgdk', 'kgddkdk', '.kkdkk.', 'kkkkkgk', 'kggkggk', '.kgdkdk', '..kkdk.', 'kkk.kk.', 'kggkkgk', '.kgdkgk', '..kkkk.'];
  const BLOC = { k: '#1c1a30', h: '#ffffff', m: '#d9dcea', s: '#8f95b4', c: '#ff6f61', n: '#26304f' };
  const HABITS = {
    // Le rêve grec : céramique noire, or et terre cuite, avec les ossements du nécromancien.
    grec: {
      couleurs: { deep: '#a8432a', ink: '#1a1024', sun: '#ffcf5a', fond1: '#4a2436', fond2: '#23142c', case: '#1c1024', texte2: '#e2cdb4', bouton: '#7a3f34', filet: '#e0a83c', rubis: '#e04848', rubis2: '#8a1f3c', nom: '#a8432a', papier: '#f7e7c0', portee: '#c79a5a' },
      cadre: () => cadre({ n: 8, haut: ['#1a1024', '#ffe9a0', '#23142c', '#23142c', '#23142c', '#23142c', '#23142c', '#1a1024'], bas: ['#1a1024', '#9a5c24', '#23142c', '#23142c', '#23142c', '#23142c', '#23142c', '#1a1024'], frise: GRECQUE, y: 2, encre: { m: '#e0a83c' }, coin: ROSACE, encreCoin: OR, fond: '#0000' }),
      moyen: () => cadre({ n: 6, haut: ['#1a1024', '#ffe9a0', '#c65f36', '#c65f36', '#c65f36', '#1a1024'], bas: ['#1a1024', '#9a5c24', '#c65f36', '#c65f36', '#c65f36', '#1a1024'], frise: PETITE, y: 2, encre: { m: '#2a1526' }, coin: CLOU, encreCoin: OR, fond: '#1a1024b8' }),
      plaque: () => cadre({ n: 4, haut: ['#1a1024', '#ffe9a0', '#b8742c', '#23142ce0'], bas: ['#1a1024', '#b8742c', '#6b3a24', '#23142ce0'], coin: ['kkkk', 'khmk', 'kmsk', 'kkkk'], encreCoin: OR, fond: '#23142ce0' }),
      carte: () => cadre({ n: 4, haut: ['#1a1024', '#ffe9a0', '#b8742c', '#1a10246e'], bas: ['#1a1024', '#b8742c', '#6b3a24', '#1a10246e'], coin: ['kkkk', 'khmk', 'kmsk', 'kkkk'], encreCoin: OR, fond: '#1a10246e' }), // la mini-carte et la quête : cadre fin, fond presque vide
      page: () => cadre({ n: 8, haut: ['#1a1024', '#e0a83c', '#f7e7c0', '#f7e7c0', '#f7e7c0', '#f7e7c0', '#f7e7c0', '#c98a4a'], bas: ['#1a1024', '#9a5c24', '#f7e7c0', '#f7e7c0', '#f7e7c0', '#f7e7c0', '#f7e7c0', '#c98a4a'], frise: GRECQUE, y: 2, encre: { m: '#b8502e' }, coin: ROSACE, encreCoin: OR, fond: '#f7e7c0' }),
      tube: () => cadre({ n: 3, haut: ['#1a1024', '#ffe9a0', '#1a1024'], bas: ['#1a1024', '#b8742c', '#1a1024'], coin: ['kkk', 'khk', 'kkk'], encreCoin: OR, fond: '#0000' }),
      bague: d => anneau(d, { clair: ['#1a1024', '#ffe9a0', '#e0a83c', '#b8742c', '#1a1024'], sombre: ['#1a1024', '#e0a83c', '#b8742c', '#6b3a24', '#1a1024'], dents: d >> 1, cran: '#8a4a28' }),
      croix: () => croix({ trait: '#1a1024b0', fond: '#f7e7c04d', clair: '#ffe9a0c0', ombre: '#6b3a2490', encre: '#ffe9a0d8', fleche: ['...x...', '..xxx..', '.xxxxx.', '..xxx..', '...x...', '...x...', '...x...'] }),
      pommeau: () => mk(25, 25, c => { const a = anneau(25, { clair: ['#1a1024', '#ffe9a0', '#b8742c', ...Array(10).fill('#4a2a5ae8')], sombre: ['#1a1024', '#b8742c', '#6b3a24', ...Array(10).fill('#33203ce8')] }); c.drawImage(a, 0, 0); motif(c, CRANE, 6, 6, crane('#b88aff')); }),
      medaille: (c, tete) => { c.drawImage(anneau(30, { clair: Array(15).fill('#5a3a7a'), sombre: Array(15).fill('#3a2450') }), 2, 1); tete(17, 16, 12); c.drawImage(anneau(30, { clair: ['#1a1024', '#ffe9a0', '#e0a83c', '#1a1024'], sombre: ['#1a1024', '#e0a83c', '#9a5c24', '#1a1024'] }), 2, 1);
        const p = { k: '#1a1024', g: '#b8d060', d: '#6a8a3c' }; motif(c, LAURIER, 0, 12, p); c.save(); c.translate(34, 0); c.scale(-1, 1); motif(c, LAURIER, 0, 12, p); c.restore(); },
      emblemes: { feu1: () => vasque(true, OR), feu0: () => vasque(false, { ...OR, h: '#a89a9c', m: '#7a6a74', s: '#4e4254' }), ame: () => ame('#ffc94a', '#fff6cc'), sceau: () => image(CRANE, crane('#ff5a4a')) },
    },
    // Le village : un petit appareil de poche en plastique clair, coins ronds, écran bleu nuit et touches corail.
    village: {
      couleurs: { deep: '#d9483f', ink: '#1c1a30', sun: '#ffd84a', fond1: '#35568c', fond2: '#233456', case: '#1b2744', texte2: '#cfdcf2', bouton: '#4a6ea8', filet: '#d9dcea', rubis: '#ff5a5f', rubis2: '#a82850', nom: '#c93d45', papier: '#fbfaf4', portee: '#9fc4d8' },
      cadre: () => cadre({ n: 8, r: 7, haut: ['#1c1a30', '#ffffff', '#eceef6', '#d9dcea', '#d9dcea', '#b4b9d0', '#ff6f61', '#1c1a30'], bas: ['#1c1a30', '#8f95b4', '#b4b9d0', '#d9dcea', '#d9dcea', '#eceef6', '#ff6f61', '#1c1a30'], fond: '#0000' }),
      moyen: () => cadre({ n: 6, r: 6, haut: ['#1c1a30', '#ffffff', '#d9dcea', '#d9dcea', '#8f95b4', '#1c1a30'], bas: ['#1c1a30', '#8f95b4', '#b4b9d0', '#d9dcea', '#ffffff', '#1c1a30'], fond: '#26304fd0' }),
      plaque: () => cadre({ n: 4, r: 4, haut: ['#1c1a30', '#ffffff', '#b4b9d0', '#26304fe0'], bas: ['#1c1a30', '#b4b9d0', '#8f95b4', '#26304fe0'], fond: '#26304fe0' }),
      page: () => cadre({ n: 8, r: 7, haut: ['#1c1a30', '#ffffff', '#d9dcea', '#b4b9d0', '#1c1a30', '#fbfaf4', '#fbfaf4', '#fbfaf4'], bas: ['#1c1a30', '#8f95b4', '#b4b9d0', '#d9dcea', '#1c1a30', '#fbfaf4', '#fbfaf4', '#fbfaf4'], fond: '#fbfaf4' }),
      tube: () => cadre({ n: 3, r: 2, haut: ['#1c1a30', '#ffffff', '#1c1a30'], bas: ['#1c1a30', '#b4b9d0', '#1c1a30'], fond: '#0000' }),
      bague: d => anneau(d, { clair: ['#1c1a30', '#ffffff', '#eceef6', '#d9dcea', '#1c1a30'], sombre: ['#1c1a30', '#b4b9d0', '#a0a6c2', '#8f95b4', '#1c1a30'] }),
      croix: () => croix({ trait: '#1c1a30b0', fond: '#e8ebf65c', clair: '#ffffffd0', ombre: '#5a628a90', encre: '#ffffffe0', fleche: ['...x...', '..xxx..', '.xxxxx.', 'xxxxxxx'] }),
      pommeau: () => mk(25, 25, c => { c.drawImage(anneau(25, { clair: ['#1c1a30', '#ffb0a0', ...Array(11).fill('#ff6f61')], sombre: ['#1c1a30', '#a8323c', ...Array(11).fill('#e2524e')] }), 0, 0); motif(c, ['.hhhh.', 'hhhh..', 'hh....', 'h.....'], 6, 5, { h: '#ffd8cc' }); }),
      medaille: (c, tete) => { const f = (x, y, w, h, q) => { R(c, x + 2, y, w - 4, h, q); R(c, x + 1, y + 1, w - 2, h - 2, q); R(c, x, y + 2, w, h - 4, q); }; f(2, 1, 30, 30, '#1c1a30'); f(3, 2, 28, 28, '#ffffff'); f(4, 3, 27, 27, '#b4b9d0'); f(4, 3, 26, 26, '#d9dcea'); f(5, 5, 24, 24, '#1c1a30'); f(6, 6, 22, 22, '#7fc4dc'); R(c, 6, 20, 22, 6, '#5fa0c4'); tete(17, 17, 0, 6, 6, 22, 22); R(c, 12, 3, 10, 1, '#ff6f61'); },
      emblemes: { ame: () => ame('#ffc94a', '#fff6cc') },
    },
  };

  // ---------- pose à l'écran ----------
  const racine = document.documentElement, fait = {}; let actuel = '';
  // Agrandi 4 fois sans flou : les images restent nettes même si le navigateur lisse les fonds.
  const url = im => `url(${mk(im.width * 4, im.height * 4, c => { c.imageSmoothingEnabled = false; c.drawImage(im, 0, 0, im.width * 4, im.height * 4); }).toDataURL()})`;
  const prepare = n => fait[n] ||= (() => { const h = HABITS[n], g = HABITS.grec.emblemes, v = {};
    for (const k in h.couleurs) v['--' + k] = h.couleurs[k];
    for (const k of ['cadre', 'moyen', 'plaque', 'page', 'tube', 'croix', 'pommeau']) v['--i-' + k] = url(h[k]()); v['--i-carte'] = url((h.carte || h.plaque)());
    for (const [k, d] of [['grande', 48], ['petite', 39], ['socle', 76]]) v['--i-' + k] = url(h.bague(d));
    for (const [k, f] of Object.entries({ ...g, ...h.emblemes })) v['--i-' + k] = url(f());
    v['--i-pierre1'] = url(statue(true)); v['--i-pierre0'] = url(statue(false)); return v; })();
  for (const [k, d] of [['grande', 48], ['petite', 39]]) racine.style.setProperty('--i-halo-' + k, url(pochoir(d, 4, 3)));
  const pose = n => { if (n === actuel) return; actuel = n; const v = prepare(n); for (const k in v) racine.style.setProperty(k, v[k]); racine.dataset.hud = n; };
  // Le médaillon : le vrai visage du héros, avec sa coiffure et sa tenue du moment.
  let vu = '';
  const visage = (toile, d) => { const k = actuel + d.cle; if (vu === k) return; vu = k; toile.width = 34; toile.height = 32; const c = toile.getContext('2d'), im = PIX.person({ ...d, arme: '' }, d.cle + 'v', 'd', 0);
    HABITS[actuel].medaille(c, (x, y, r, bx, by, bw, bh) => { c.save(); c.beginPath(); if (r) { for (let j = -r; j < r; j++) { const w = Math.floor(Math.sqrt(r * r - (j + .5) ** 2)); c.rect(x - w, y + j, 2 * w, 1); } } else c.rect(bx, by, bw, bh); c.clip(); c.drawImage(im, x - 16, y - 13); c.restore(); }); };
  pose('village');
  return { HABITS, pose, visage, get nom() { return actuel; } };
})();

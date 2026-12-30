// ============================================================
// LES BULLES D'ÉMOTION : une petite tête dans une bulle, au-dessus de qui parle ou de qui réagit.
// PIX.emotion(nom) donne le dessin ; EMOTIONS liste les noms. Qui ressent quoi est décidé dans jeu.js et donnees.js.
// ============================================================
{
const { R, mk, cache } = PIX, K = '#2a1a34';
const lettres = (c, rows, x, y, p) => rows.forEach((r, j) => [...r].forEach((q, i) => { if (p[q]) R(c, x + i, y + j, 1, 1, p[q]); }));
// Une tête ronde de 13 x 13 : couleur, reflet, ombre.
const ROND = ['....kkkkk....', '..kkhhhhhkk..', '.khhhmmmmmmk.', '.khmmmmmmmmk.', 'khhmmmmmmmmsk', 'khmmmmmmmmmsk', 'khmmmmmmmmmsk', 'khmmmmmmmmmsk', 'kmmmmmmmmmssk', '.kmmmmmmmmsk.', '.kmmmmmmsssk.', '..kksssssskk.', '....kkkkkk...'];
const tete = (h, m, s, traits, plus) => c => { lettres(c, ROND, 5, 3, { k: K, h, m, s }); lettres(c, traits, 6, 6, { k: K, w: '#ffffff', r: '#e5484d', b: '#4fb0f0', B: '#d8f2ff', o: '#ff8aa0' }); plus && plus(c); };
const JAUNE = ['#fff3a8', '#ffd84a', '#e8a22c'];
const goutte = (c, x, y) => lettres(c, ['.b.', '.b.', 'bBb', 'bbb', '.b.'], x, y, { b: '#3a9ae8', B: '#d8f2ff' });
const EMOTIONS = {
  joie: tete(...JAUNE, ['...........', '..k.....k..', '.k.k...k.k.', '...........', 'oo.......oo', '..kkkkkkk..', '...krrrk...', '....kkk....']),
  fier: tete(...JAUNE, ['kkkk...kkkk', '...........', '..kk....kk.', '..kk....kk.', '...........', '.........k.', '...kkkkkk..'], c => lettres(c, ['..y..', '..y..', 'yywyy', '..y..', '..y..'], 15, 1, { y: '#ffb020', w: '#ffffff' })),
  gene: tete(...JAUNE, ['...........', '.kkk...kkk.', '...........', '...........', 'oo.......oo', '...k.k.k...', '..k.k.k.k..'], c => goutte(c, 16, 2)),
  triste: tete('#c4e4ff', '#8cc0f4', '#5a8cd0', ['..k.....k..', 'kk.......kk', '..kk...kk..', '..kk...kk..', '..b.....b..', '..B.kkk.B..', '..bk...kb..', '..b.....b..']),
  colere: tete('#ffb08a', '#f2604a', '#b8323c', ['kk.......kk', '.kkk...kkk.', '..wk...kw..', '..kk...kk..', '...........', '..kkkkkkk..', '..kwkwkwk..', '..kkkkkkk..'], c => lettres(c, ['r.r', '...', 'r.r'], 17, 2, { r: '#e5484d' })),
  peur: tete('#e6dcff', '#b9a4ee', '#8468c4', ['kkk.....kkk', 'kwwk...kwwk', 'kwkk...kkwk', '.kkk...kkk.', '...........', '..k.kk.kk..', '.k.k..k..k.'], c => goutte(c, 3, 1)),
  surprise: c => lettres(c, ['.kkkkk.', 'krrrrrk', 'krhrrrk', 'krhrrrk', 'krrrrrk', '.krrrk.', '.krrrk.', '.krrrk.', '..kkk..', '.krrrk.', '.krhrk.', '.krrrk.', '..kkk..'], 8, 3, { k: K, r: '#f2503c', h: '#ffc0a0' }),
  question: c => lettres(c, ['..kkkkk..', '.kbbbbbk.', 'kbbkkkbbk', 'kbbk.kbbk', '.kk.kbbbk', '...kbbbk.', '..kbbbk..', '..kbbk...', '...kk....', '..kbbk...', '..kbbk...', '...kk....'], 7, 3, { k: K, b: '#3a8ae0' }),
  coeur: c => lettres(c, ['..kkk...kkk..', '.krrrk.krrrk.', 'krhhrrkrrrrsk', 'krhrrrrrrrrsk', 'krrrrrrrrrrsk', 'krrrrrrrrrrsk', '.krrrrrrrrsk.', '..krrrrrrsk..', '...krrrrsk...', '....krrsk....', '.....ksk.....', '......k......'], 5, 4, { k: K, r: '#ff5a7a', h: '#ffd0d8', s: '#c42e56' }),
};
// La bulle blanche : 23 x 23, la pointe en bas au milieu.
const bulle = c => { const b = (x, y, w, h, f) => R(c, x, y, w, h, f); b(3, 0, 17, 19, K); b(1, 1, 21, 17, K); b(0, 3, 23, 13, K); b(9, 19, 6, 1, K); b(10, 20, 4, 1, K); b(11, 21, 2, 1, K);
  b(3, 1, 17, 17, '#ffffff'); b(2, 2, 19, 15, '#ffffff'); b(1, 3, 21, 13, '#ffffff'); b(3, 17, 17, 1, '#c9c2dc'); b(2, 16, 1, 1, '#c9c2dc'); b(20, 16, 1, 1, '#c9c2dc'); b(10, 18, 4, 1, '#ffffff'); b(11, 19, 2, 2, '#ffffff'); };
PIX.emotion = n => cache('emotion' + n, () => mk(23, 23, c => { bulle(c); EMOTIONS[n](c); }));
PIX.EMOTIONS = Object.keys(EMOTIONS);
}

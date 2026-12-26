// ============================================================
// LE PINCEAU : le moteur de dessin du jeu.
// On décrit des volumes simples (boules, membres, tissus) et il en tire du pixel art
// ombré : lumière en haut à gauche, 6 tons par couleur, contour teinté.
// ============================================================
const PIX = (() => {
  const R = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x | 0, y | 0, w | 0, h | 0); };
  const mk = (w, h, f) => { const v = document.createElement('canvas'); v.width = w; v.height = h; f(v.getContext('2d', { willReadFrequently: true })); return v; };
  const memo = new Map();
  const cache = (k, f) => { let v = memo.get(k); if (!v) memo.set(k, v = f()); return v; };

  // ---------- couleurs ----------
  const coul = h => { if (typeof h === 'number') return h; let s = h.slice(1); if (s.length === 3) s = [...s].map(c => c + c).join(''); return parseInt(s, 16); };
  const mele = (a, b, t) => { a = coul(a); b = coul(b); let o = 0; for (const d of [16, 8, 0]) o |= Math.round((a >> d & 255) * (1 - t) + (b >> d & 255) * t) << d; return o; };
  const css = n => '#' + n.toString(16).padStart(6, '0');
  // Une couleur donne 6 tons : contour, creux, ombre, moyen, clair, éclat. Les ombres tirent vers le violet, les lumières vers le jaune.
  const lumi = c => { c = coul(c); return ((c >> 16) * .3 + (c >> 8 & 255) * .59 + (c & 255) * .11) / 255; };
  const rampe = c => Array.isArray(c) ? c : cache('r' + c, () => { const k = Math.min(1, .3 + lumi(c) * 1.3); return [mele(mele(c, 0, .62), '#1c1038', .4), mele(mele(c, '#2b1a5e', .5), 0, .12), mele(c, '#3a2470', .28), coul(c), mele(c, '#fff0b8', .34 * k), mele(c, '#fffdf0', .7 * k)]; });

  // ---------- volumes ----------
  const forge = (w, h, dessin, opt = {}) => {
    const px = new Int32Array(w * h).fill(-1);
    const P = {
      w, h, px, k: 1, ox: 0, oy: 0, // k, ox, oy : échelle et décalage de tout ce qui se dessine ensuite
      p(x, y, c) { x = Math.floor(x * P.k + P.ox + .001); y = Math.floor(y * P.k + P.oy + .001); if (x >= 0 && y >= 0 && x < w && y < h) px[x + y * w] = coul(c); },
      r(x, y, a, b, c) { const n = Math.max(1, Math.round(a * P.k)), m = Math.max(1, Math.round(b * P.k)); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) P.p(x + i / P.k, y + j / P.k, c); },
      // dans(x, y) rend null (dehors) ou [nx, ny], l'orientation de la surface.
      forme(x0, y0, x1, y1, dans, c, o = {}) {
        const T = rampe(c), m = new Map();
        const { k, ox, oy } = P; x0 = Math.max(0, Math.floor(x0 * k + ox)); y0 = Math.max(0, Math.floor(y0 * k + oy)); x1 = Math.min(w - 1, Math.ceil(x1 * k + ox)); y1 = Math.min(h - 1, Math.ceil(y1 * k + oy));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const n = dans((x + .5 - ox) / k, (y + .5 - oy) / k); if (!n || (o.sur && px[x + y * w] < 0)) continue;
          const nz = Math.sqrt(Math.max(0, 1 - n[0] * n[0] - n[1] * n[1])), l = -.46 * n[0] - .62 * n[1] + .64 * nz + (o.lum || 0);
          m.set(x + y * w, o.ton !== undefined ? o.ton : l < -.12 ? 1 : l < .4 ? 2 : l < .86 ? 3 : l < .975 || !o.brille ? 4 : 5); }
        if (o.trait) for (const i of m.keys()) for (const d of [-1, 1, -w, w]) { const j = i + d; if (j >= 0 && j < px.length && px[j] >= 0 && !m.has(j) && !(Math.abs(d) === 1 && (i / w | 0) !== (j / w | 0))) px[j] = T[0]; }
        for (const [i, t] of m) px[i] = T[t];
        return P;
      },
      // boule : centre, rayons, couleur ; o.a = inclinaison
      e(cx, cy, rx, ry, c, o = {}) { const a = o.a || 0, C = Math.cos(a), S = Math.sin(a), m = Math.max(rx, ry) + 1;
        return P.forme(cx - m, cy - m, cx + m, cy + m, (x, y) => { const dx = x - cx, dy = y - cy, u = (dx * C + dy * S) / rx, v = (dy * C - dx * S) / ry; return u * u + v * v > 1 ? null : [(u * C - v * S) * .95, (v * C + u * S) * .95]; }, c, o); },
      // membre : d'un point à un autre, avec une épaisseur à chaque bout
      m(x1, y1, x2, y2, r1, r2, c, o) { const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy || 1e-6, m = Math.max(r1, r2) + 1;
        return P.forme(Math.min(x1, x2) - m, Math.min(y1, y2) - m, Math.max(x1, x2) + m, Math.max(y1, y2) + m, (x, y) => { const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / L)), r = r1 + (r2 - r1) * t, u = (x - x1 - dx * t) / r, v = (y - y1 - dy * t) / r; return u * u + v * v > 1 ? null : [u * .95, v * .95]; }, c, o); },
      // tissu : un polygone, bombé dans le sens de la largeur ; o.n = orientation fixe
      t(pts, c, o = {}) { const X = pts.map(p => p[0]), Y = pts.map(p => p[1]);
        const bords = y => { const l = []; for (let i = 0; i < pts.length; i++) { const [a, b] = pts[i], [d, e] = pts[(i + 1) % pts.length]; if ((b <= y) !== (e <= y)) l.push(a + (y - b) / (e - b) * (d - a)); } return l.sort((p, q) => p - q); };
        const lignes = {};
        return P.forme(Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y), (x, y) => { const b = lignes[y] ||= bords(y); for (let i = 0; i + 1 < b.length; i += 2) if (x >= b[i] && x < b[i + 1]) return o.n || [((x - b[i]) / (b[i + 1] - b[i]) * 2 - 1) * .85, o.ny || 0]; return null; }, c, o); },
      // motif en lettres, posé tel quel
      d(rows, x, y, pal) { rows.forEach((r, j) => [...r].forEach((q, i) => { if (pal[q] !== undefined) P.p(x + i, y + j, pal[q]); })); return P; },
      // ligne d'un pixel
      l(x1, y1, x2, y2, c) { const n = Math.max(1, Math.round(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) * P.k)); for (let i = 0; i <= n; i++) P.p(x1 + (x2 - x1) * i / n + .01, y1 + (y2 - y1) * i / n + .01, c); return P; },
      // assombrit ou éclaircit ce qui est déjà peint dans une zone
      voile(dans, c, t) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = x + y * w; if (px[i] >= 0 && dans(x + .5, y + .5)) px[i] = mele(px[i], c, t); } return P; },
    };
    dessin(P);
    if (opt.cerne !== false) { const q = px.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = x + y * w; if (q[i] >= 0) continue; const v = y + 1 < h && q[i + w] >= 0 ? q[i + w] : x + 1 < w && q[i + 1] >= 0 ? q[i + 1] : x && q[i - 1] >= 0 ? q[i - 1] : y && q[i - w] >= 0 ? q[i - w] : -1; if (v >= 0) px[i] = mele(mele(v, 0, .66), '#1c1038', .5); } }
    return mk(w, h, c => { const im = c.createImageData(w, h), D = im.data; for (let i = 0; i < px.length; i++) if (px[i] >= 0) { D[i * 4] = px[i] >> 16; D[i * 4 + 1] = px[i] >> 8 & 255; D[i * 4 + 2] = px[i] & 255; D[i * 4 + 3] = 255; } c.putImageData(im, 0, 0);
      if (opt.flip) { const t = mk(w, h, q => q.drawImage(c.canvas, 0, 0)); c.clearRect(0, 0, w, h); c.translate(w, 0); c.scale(-1, 1); c.drawImage(t, 0, 0); } });
  };

  // ---------- lettres de 3 x 5 ----------
  const F = { A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11152', K: '55655', L: '44447', M: '57755', N: '65555', O: '75557', P: '75744', Q: '75571', R: '65655', S: '34216', T: '72222', U: '55557', V: '55552', W: '55775', X: '55255', Y: '55222', Z: '71247', 0: '75557', 1: '26227', 2: '71747', 3: '71717', 4: '55711', 5: '74717', 6: '74757', 7: '71111', 8: '75757', 9: '75717', '+': '02720', '/': '11244', '.': '00002', '!': '22202', '-': '00700', '>': '42124', '?': '71202' };
  const T = (c, s, x, y, f, k = 1) => { for (const ch of s) { const q = F[ch]; if (q) for (let r = 0; r < 5; r++) for (let b = 0; b < 3; b++) if (+q[r] & 4 >> b) R(c, x + b * k, y + r * k, k, k, f); x += 4 * k; } };

  // Silhouette d'une seule couleur (éclat quand on est touché, liseré).
  const white = (img, k, col = '#fff') => cache('w' + k + col, () => mk(img.width, img.height, c => { c.drawImage(img, 0, 0); c.globalCompositeOperation = 'source-in'; R(c, 0, 0, img.width, img.height, col); }));
  // Rotation au pixel près (aucun flou) autour du point (px, py). L'image tournée est centrée dans une toile de 88 x 88.
  const TOURS = 48, RT = 88;
  const rot = (key, img, px, py, angle, flip) => { const n = ((Math.round(angle / 6.2832 * TOURS) % TOURS) + TOURS) % TOURS;
    return cache(['rot', key, n, !!flip].join(), () => mk(RT, RT, c => { const w = img.width, h = img.height, src = img.getContext('2d').getImageData(0, 0, w, h).data, out = c.createImageData(RT, RT), a = n / TOURS * 6.2832, co = Math.cos(a), si = Math.sin(a), m = RT / 2;
      for (let y = 0; y < RT; y++) for (let x = 0; x < RT; x++) { const dx = x - m, dy = y - m, u = Math.round(co * dx + si * dy + px), v = Math.round((flip ? -1 : 1) * (co * dy - si * dx) + py); if (u < 0 || v < 0 || u >= w || v >= h) continue; const i = (u + v * w) * 4, j = (x + y * RT) * 4; for (let k = 0; k < 4; k++) out.data[j + k] = src[i + k]; }
      c.putImageData(out, 0, 0); })); };
  return { R, T, mk, cache, coul, mele, css, rampe, forge, white, rot, RT };
})();

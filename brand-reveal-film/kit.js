// Shared kit. Every time value `f` is a frame number of the 30 fps reference, so measured beats are used as they are.
export const W = 1920, H = 1080;
export let g = null;
export const use = (c) => { g = c; };
export const on = (c, fn) => { const p = g; g = c; fn(); g = p; };
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const seg = (f, a, b) => cl((f - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const oCub = (k) => 1 - (1 - k) ** 3, oExp = (k) => (k >= 1 ? 1 : 1 - 2 ** (-10 * k)), sm = (k) => k * k * (3 - 2 * k);
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// monotone cubic through measured keys [[frame, value], ...]: follows the measurement without overshoot
export function key(f, K) {
  const n = K.length; if (f <= K[0][0]) return K[0][1]; if (f >= K[n - 1][0]) return K[n - 1][1];
  let i = 0; while (f > K[i + 1][0]) i++;
  const d = (j) => (K[j + 1][1] - K[j][1]) / (K[j + 1][0] - K[j][0]);
  const m = (j) => { if (j === 0) return d(0); if (j === n - 1) return d(n - 2); const a = d(j - 1), b = d(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const h = K[i + 1][0] - K[i][0], t = (f - K[i][0]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * K[i][1] + (t3 - 2 * t2 + t) * h * m(i) + (-2 * t3 + 3 * t2) * K[i + 1][1] + (t3 - t2) * h * m(i + 1);
}
// same for rows [frame, a, b, c, ...]
export const keys = (f, K) => K[0].slice(1).map((_, i) => key(f, K.map((k) => [k[0], k[i + 1]])));
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const fill = (c) => { g.fillStyle = c; g.fillRect(-60, -60, W + 120, H + 120); };
export const at = (x, y, s, fn, r = 0) => { g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(s, s); fn(); g.restore(); };
export const alpha = (a, fn) => { if (a <= .003) return; g.save(); g.globalAlpha *= cl(a); fn(); g.restore(); };
export const rr = (x, y, w, h, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
export const box = (x, y, w, h, r, c) => { rr(x, y, w, h, r); g.fillStyle = c; g.fill(); };
export const poly = (pts, c) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } };
// smooth closed blob through points
export const blob = (pts, c) => { const n = pts.length, mid = (i) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2]; g.beginPath(); g.moveTo(...mid(n - 1)); for (let i = 0; i < n; i++) g.quadraticCurveTo(...pts[i], ...mid(i)); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } };
export const line = (x0, y0, x1, y1, c, w = 1) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
export const lin = (x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
export const rad = (x, y, r, ...s) => { const q = g.createRadialGradient(x, y, 0, x, y, r); s.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
export const glow = (x, y, r, c, a = 1) => { const [R, G, B] = hex(c); g.fillStyle = rad(x, y, r, [0, `rgba(${R},${G},${B},${a})`], [.35, `rgba(${R},${G},${B},${a * .55})`], [.7, `rgba(${R},${G},${B},${a * .13})`], [1, `rgba(${R},${G},${B},0)`]); g.fillRect(x - r, y - r, 2 * r, 2 * r); };
export const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join()})`; };
export const F = (w, s) => `${w} ${s}px Manrope`;
const MC = canvas(8, 8).getContext('2d');
export const width = (s, font, ls = 0) => { MC.font = font; MC.letterSpacing = `${ls}px`; return MC.measureText(s).width; };
// the wordmark has its own face (Syne), sized so that it fills the same width as the reference wordmark
export const WM = (w, s) => `${{ 500: 560, 600: 620, 700: 660 }[w]} ${s * .95}px Syne`;
export function txt(s, x, y, font, c, ls = 0, align = 'left') { g.font = font; g.letterSpacing = `${ls}px`; g.fillStyle = c; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillText(s, x, y); g.letterSpacing = '0px'; }
export const para = (lines, x, y, lh, font, c, ls = 0) => lines.forEach((s, i) => txt(s, x, y + i * lh, font, c, ls));
export const blur = (px, fn) => { g.save(); g.filter = `blur(${px}px)`; fn(); g.restore(); };
// colour mesh: rows of sampled hex colours -> a smooth full-size gradient image
const catm = (a, b, c, d, t) => b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
export function mesh(rows, w = 192, h = 108) {
  const P = rows.map((r) => r.trim().split(/\s+/).map((c) => hex('#' + c))), ny = P.length, nx = P[0].length, c = canvas(w, h), x = c.getContext('2d'), d = x.createImageData(w, h);
  const G = (i, j) => P[cl(j, 0, ny - 1)][cl(i, 0, nx - 1)];
  for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) {
    const X = (u + .5) / w * nx - .5, Y = (v + .5) / h * ny - .5, i = Math.floor(X), j = Math.floor(Y), o = (v * w + u) * 4;
    for (let k = 0; k < 3; k++) { const r = [-1, 0, 1, 2].map((q) => catm(G(i - 1, j + q)[k], G(i, j + q)[k], G(i + 1, j + q)[k], G(i + 2, j + q)[k], X - i)); d.data[o + k] = catm(...r, Y - j); }
    d.data[o + 3] = 255;
  }
  x.putImageData(d, 0, 0); return c;
}
export const img = (c, x = 0, y = 0, w = W, h = H) => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, x, y, w, h); };
const lay = [];
// draw fn on a scratch layer, let mask() cut it (destination-in), then put it on the stage
export function layer(fn, mask, i = 0) {
  const c = (lay[i] ||= canvas(W, H)), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.filter = 'none'; x.clearRect(0, 0, W, H);
  on(x, () => { g.save(); fn(); g.restore(); if (mask) { g.save(); g.globalCompositeOperation = 'destination-in'; mask(); g.restore(); } });
  g.drawImage(c, 0, 0);
}
// soft diagonal wipe from the bottom-left corner: p is the distance (in 1920 px) along the normal (.84, -.54)
export const wipeMask = (p, soft = 300) => { const nx = .84, ny = -.54; g.fillStyle = lin(nx * (p - soft / 2), H + ny * (p - soft / 2), nx * (p + soft / 2), H + ny * (p + soft / 2), [0, '#000'], [.25, 'rgba(0,0,0,.9)'], [.5, 'rgba(0,0,0,.5)'], [.75, 'rgba(0,0,0,.1)'], [1, 'rgba(0,0,0,0)']); g.fillRect(0, 0, W, H); };

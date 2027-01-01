// Shared kit. `f` is always a frame number of the 30 fps reference; lengths are in a 960x540 space (drawn at twice the size).
export const W = 960, H = 540;
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const seg = (f, a, b) => cl((f - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const out3 = (k) => 1 - (1 - k) ** 3, in3 = (k) => k ** 3;
export const smooth = (k) => k * k * k * (k * (k * 6 - 15) + 10);
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// monotone cubic through measured keys [[frame, value], ...]: follows the measurement without overshoot
export function key(f, K, c = 1) {
  const n = K.length; if (f <= K[0][0]) return K[0][c]; if (f >= K[n - 1][0]) return K[n - 1][c];
  let i = 0; while (f > K[i + 1][0]) i++;
  const d = (j) => (K[j + 1][c] - K[j][c]) / (K[j + 1][0] - K[j][0]);
  const m = (j) => { if (j === 0) return d(0); if (j === n - 1) return d(n - 2); const a = d(j - 1), b = d(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const h = K[i + 1][0] - K[i][0], t = (f - K[i][0]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * K[i][c] + (t3 - 2 * t2 + t) * h * m(i) + (-2 * t3 + 3 * t2) * K[i + 1][c] + (t3 - t2) * h * m(i + 1);
}
export const keys = (f, K) => K[0].slice(1).map((_, i) => key(f, K, i + 1));
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const sheet = (w, h) => canvas(w, h).getContext('2d', { willReadFrequently: true });
export const alpha = (g, a, fn) => { if (a <= .003) return; g.save(); g.globalAlpha *= cl(a); fn(); g.restore(); };
export const at = (g, x, y, s, fn, r = 0, sy = s) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, sy); fn(); g.restore(); };
export const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
export const grad = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([o, c]) => q.addColorStop(cl(o), c)); return q; };
export const FONT = (size, weight = 400) => `${weight} ${size}px Inter`;
export const INK = '#1b1a1f', MUTE = '#9b9aa0';
const M = canvas(8, 8).getContext('2d');
export const wide = (s, size, weight = 400) => { M.font = FONT(size, weight); M.letterSpacing = '0px'; return M.measureText(s).width; };
export const ink = (s, size, weight = 400) => { M.font = FONT(size, weight); M.letterSpacing = '0px'; const q = M.measureText(s); return [q.actualBoundingBoxLeft, q.actualBoundingBoxRight]; }; // black edges left and right of the origin
export function txt(g, s, x, y, size, color, weight = 400, align = 'left', track = 0) {
  g.font = FONT(size, weight); g.letterSpacing = `${track}px`; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillStyle = color; g.fillText(s, x, y); g.letterSpacing = '0px';
}
// a soft shadow of the current path, without the shape itself: shape(g) builds the path
const FAR = 40000; // the shape itself is drawn this far off screen: further than the nearest phone is long
export function shadow(g, shape, blur, dy, color) { // canvas shadows ignore the transform, so the far-away offset is worked out from it
  const m = g.getTransform(), det = m.a * m.d - m.b * m.c, k = Math.sqrt(Math.abs(det)); if (k < .01) return;
  g.save(); g.shadowColor = color; g.shadowBlur = blur * k; g.shadowOffsetX = FAR; g.shadowOffsetY = dy * k; g.translate(-FAR * m.d / det, FAR * m.b / det); g.fillStyle = '#000'; shape(g); g.fill(); g.restore();
}

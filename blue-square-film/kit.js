// Shared kit. Everything is drawn in the reference's units (720x1280); main.js scales that to 1080x1920.
// Every `f` is a frame number of the 30 fps reference, fractions allowed.
export const W = 720, H = 1280, SCALE = 1.5;
export const LIGHT = '#f0edf3', DARK = '#0e0b11', INK = '#100e14', BLUE = '#224ffe', PAPER = '#d7d4da', WHITE = '#fcfbfe';
export let g = null;
export const use = (c) => { g = c; };
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const seg = (f, a, b) => cl((f - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (k) => k * k * k * (k * (k * 6 - 15) + 10);
export const out = (dt, rate = 1.4) => (dt <= 0 ? 0 : 1 - Math.exp(-rate * dt)); // the reference's own ease: fast away, long landing
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// monotone cubic through measured keys [[frame, value], ...]: follows the measurement without overshoot
export function key(f, K, c = 1) {
  const n = K.length; if (f <= K[0][0]) return K[0][c]; if (f >= K[n - 1][0]) return K[n - 1][c];
  let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (K[m][0] <= f) lo = m; else hi = m; }
  const i = lo, d = (j) => (K[j + 1][c] - K[j][c]) / (K[j + 1][0] - K[j][0]);
  const m = (j) => { if (j === 0) return d(0); if (j === n - 1) return d(n - 2); const a = d(j - 1), b = d(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const h = K[i + 1][0] - K[i][0], t = (f - K[i][0]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * K[i][c] + (t3 - 2 * t2 + t) * h * m(i) + (-2 * t3 + 3 * t2) * K[i + 1][c] + (t3 - t2) * h * m(i + 1);
}
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const fill = (c) => { g.fillStyle = c; g.fillRect(-4, -4, W + 8, H + 8); };
export const save = (fn) => { g.save(); fn(); g.restore(); };
export const alpha = (a, fn) => { if (a <= .003) return; g.save(); g.globalAlpha *= cl(a); fn(); g.restore(); };
export const at = (x, y, s, fn, r = 0) => { g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(s, s); fn(); g.restore(); };
export const clip = (x, y, w, h, fn, r = 0) => { g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.clip(); fn(); g.restore(); };
export const on = (c, fn) => { const p = g; g = c; fn(); g = p; };
export const rr = (x, y, w, h, r, c) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (c) { g.fillStyle = c; g.fill(); } };
export const lin = (x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
export const rad = (x, y, r, ...s) => { const q = g.createRadialGradient(x, y, 0, x, y, r); s.forEach(([o, c]) => q.addColorStop(o, c)); return q; };

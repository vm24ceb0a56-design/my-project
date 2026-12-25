// Shared kit. Units: the reference card is 960 x 540, so every measured coordinate is used as it is (canvas scale 2).
// Every time value `f` is a frame number of the 30 fps reference.
export const W = 960, H = 540, S = 2;
export let g = null;
export const use = (c) => { g = c; };
export const on = (c, fn) => { const p = g; g = c; fn(); g = p; };
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const seg = (f, a, b) => cl((f - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (k) => k * k * (3 - 2 * k);
export const oCub = (k) => 1 - (1 - k) ** 3, iCub = (k) => k ** 3;
// damped spring from 0 to 1, starting at rest: w = angular speed per frame, z = damping ratio
export const spring = (t, w, z) => { if (t <= 0) return 0; const d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t)); };
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const noise = (x, y = 0) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j), h = (a, b) => hash(a + b * 57.31); return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); };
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
export const at = (x, y, fn, r = 0, sx = 1, sy = sx) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(sx, sy); fn(); g.restore(); };
export const alpha = (a, fn) => { if (a <= .003) return; g.save(); g.globalAlpha *= cl(a); fn(); g.restore(); };
export const mode = (m, fn) => { g.save(); g.globalCompositeOperation = m; fn(); g.restore(); };
export const poly = (pts, close = true) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
export const disc = (x, y, r, c) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); if (c) { g.fillStyle = c; g.fill(); } };
export const lin = (x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([o, c]) => q.addColorStop(cl(o), c)); return q; };
export const rad = (x, y, r, ...s) => { const q = g.createRadialGradient(x, y, 0, x, y, Math.max(.01, r)); s.forEach(([o, c]) => q.addColorStop(cl(o), c)); return q; };
export const glow = (x, y, r, c, a = 1) => alpha(a, () => { g.fillStyle = rad(x, y, r, [0, `rgba(${c},1)`], [.25, `rgba(${c},.62)`], [.55, `rgba(${c},.2)`], [1, `rgba(${c},0)`]); g.fillRect(x - r, y - r, 2 * r, 2 * r); });
const MC = canvas(8, 8).getContext('2d');
export const width = (s, font) => { MC.font = font; return MC.measureText(s).width; };
export function txt(s, x, y, font, c, align = 'left') { g.font = font; g.fillStyle = c; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillText(s, x, y); }
// smooth curve through points (Catmull-Rom), sampled
export function spline(P, n = 14) {
  const o = [], q = (i) => P[cl(i, 0, P.length - 1)];
  for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < n; j++) { const t = j / n; o.push(q(i).map((_, c) => .5 * (2 * q(i)[c] + (q(i + 1)[c] - q(i - 1)[c]) * t + (2 * q(i - 1)[c] - 5 * q(i)[c] + 4 * q(i + 1)[c] - q(i + 2)[c]) * t * t + (3 * q(i)[c] - q(i - 1)[c] - 3 * q(i + 1)[c] + q(i + 2)[c]) * t ** 3))); }
  o.push(P[P.length - 1]); return o;
}

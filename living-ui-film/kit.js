// Shared drawing and motion kit. Units are the reference frame (720 wide); `u` is device pixels per unit.
export const HZ = 240, STEP = 1 / HZ;
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const seg = (x, a, b) => cl((x - a) / (b - a));
export const smooth = (k) => k * k * (3 - 2 * k);
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// A damped spring. `w` is its natural speed in rad/s, `z` its damping (1 = no overshoot).
export class Spring {
  constructor(x, w, z = 1) { this.x = x; this.to = x; this.v = 0; this.w = w; this.z = z; }
  step(h) { this.v += (this.w * this.w * (this.to - this.x) - 2 * this.z * this.w * this.v) * h; this.x += this.v * h; return this.x; }
  set(x) { this.x = this.to = x; this.v = 0; }
}

// Measured keys [[frame, v0, v1, ...], ...]: cubic, monotone between keys, so it never overshoots a measurement.
function slope(K, j, c) {
  const n = K.length, d = (i) => (K[i + 1][c] - K[i][c]) / (K[i + 1][0] - K[i][0]);
  if (j === 0) return d(0);
  if (j === n - 1) return d(n - 2);
  const a = d(j - 1), b = d(j);
  if (a * b <= 0) return 0;
  const m = (a + b) / 2;
  return Math.sign(m) * Math.min(Math.abs(m), 3 * Math.min(Math.abs(a), Math.abs(b)));
}
export function key(f, K, c = 1) {
  const n = K.length;
  if (f <= K[0][0]) return K[0][c];
  if (f >= K[n - 1][0]) return K[n - 1][c];
  let i = 0; while (f > K[i + 1][0]) i++;
  const h = K[i + 1][0] - K[i][0], t = (f - K[i][0]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * K[i][c] + (t3 - 2 * t2 + t) * h * slope(K, i, c) + (3 * t2 - 2 * t3) * K[i + 1][c] + (t3 - t2) * h * slope(K, i + 1, c);
}

// Fixed-step simulation that can be asked for any moment: it runs on from where it is, or starts again when asked to go back.
export function runner(make, step, f0) {
  let s = null, k = 0;
  return (f) => {
    const n = Math.max(0, Math.round(((f - f0) / 30) * HZ));
    if (!s || n < k) { s = make(); k = 0; }
    while (k < n) { step(s, STEP, f0 + (k * 30) / HZ); k++; }
    return s;
  };
}

export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
export const FILTERS = (() => { const x = canvas(1, 1).getContext('2d'); return 'filter' in x; })();
export const scaleOf = (g) => { const m = g.getTransform(); return Math.hypot(m.a, m.b); };
export const group = (g, fn) => { g.save(); fn(); g.restore(); };
// Draws with a blur of `r` units and an opacity.
export function soft(g, r, a, fn) {
  if (a <= .004) return;
  g.save(); g.globalAlpha *= cl(a); if (r > .05 && FILTERS) g.filter = `blur(${(r * scaleOf(g)).toFixed(2)}px)`; fn(); g.restore();
}
// A second picture of the same size and transform, drawn and then laid over the first.
const pool = new Map();
export function layer(g, id, fn) {
  const { width, height } = g.canvas, k = `${id}:${width}x${height}`;
  if (!pool.has(k)) pool.set(k, canvas(width, height).getContext('2d'));
  const c = pool.get(k); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, width, height); c.setTransform(g.getTransform());
  c.save(); fn(c); c.restore(); return c.canvas;
}
// A picture that never changes at this size and place, so it is drawn once and then only copied.
const still = new Map();
export function fixed(g, id, fn) {
  const m = g.getTransform(), k = [m.a, m.e, m.f, g.canvas.width, g.canvas.height].map((v) => v.toFixed(2)).join(' '); let s = still.get(id);
  if (!s || s.k !== k) { const c = canvas(g.canvas.width, g.canvas.height).getContext('2d'); c.setTransform(m); fn(c); s = { k, img: c.canvas }; still.set(id, s); } lay(g, s.img);
}
export const lay = (g, img) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(img, 0, 0); g.restore(); };

export const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
export const lin = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
export const rad = (g, x, y, r, ...s) => { const q = g.createRadialGradient(x, y, 0, x, y, r); s.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const rgba = (h, a) => `rgba(${rgb(h).join(',')},${a})`;
export const mix = (a, b, k) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], cl(k)))).join(',')})`; };
export const shade = (h, k) => `rgb(${rgb(h).map((v) => Math.round(cl(v * k, 0, 255))).join(',')})`;

export const font = (w, px, fam = 'Inter', it = '') => `${it} ${w} ${px}px ${fam}, system-ui, sans-serif`;
export function txt(g, s, x, y, f, c, align = 'left', track = 0) {
  g.font = f; g.fillStyle = c; g.textAlign = align; g.textBaseline = 'alphabetic'; if ('letterSpacing' in g) g.letterSpacing = `${track}px`; g.fillText(s, x, y);
}
const M = canvas(4, 4).getContext('2d');
export const width = (s, f, track = 0) => { M.font = f; if ('letterSpacing' in M) M.letterSpacing = `${track}px`; return M.measureText(s).width; };
// Letters that arrive or leave one after another through blur. `k(i)` is 1 when letter i is fully there, 0 when gone; `dir` is where it goes to.
export function letters(g, s, x, y, f, c, track, k, blur, rise) {
  [...s].forEach((ch, i) => {
    const v = cl(k(i)); if (v <= .01) return;
    const px = x + width(s.slice(0, i + 1), f, track) - width(ch, f, track);
    soft(g, (1 - v) * blur, v ** 1.5, () => txt(g, ch, px, y + (1 - v) * rise, f, c, 'left', track));
  });
}
// The house's own mark: a disc cut down the middle, its halves slipped past each other.
export function mark(g, x, y, s) { g.beginPath(); markPath(g, x, y, s); }
export function markPath(g, x, y, s) {
  const r = s * .5, d = s * .17, q = s * .035;
  g.moveTo(x - q, y - d - r); g.arc(x - q, y - d, r, -Math.PI / 2, Math.PI / 2, true); g.closePath(); g.moveTo(x + q, y + d - r); g.arc(x + q, y + d, r, -Math.PI / 2, Math.PI / 2); g.closePath();
}
export const chevron = (g, x, y, s, dir) => { g.beginPath(); if (dir === 'down') { g.moveTo(x - s, y - s * .5); g.lineTo(x, y + s * .5); g.lineTo(x + s, y - s * .5); } else { const d = dir === 'left' ? -1 : 1; g.moveTo(x - d * s * .5, y - s); g.lineTo(x + d * s * .5, y); g.lineTo(x - d * s * .5, y + s); } g.stroke(); };
// White pointing hand with a black outline; (x, y) is the fingertip.
export function hand(g, x, y, s, a = 0) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.lineJoin = g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-3.2, 0, -4.6, 2, -4, 5); g.lineTo(-1.2, 19.5); g.bezierCurveTo(-4.4, 16.6, -8.6, 14.6, -10.6, 17); g.bezierCurveTo(-12, 19, -9.6, 21.6, -7.4, 24.4);
  g.bezierCurveTo(-4.8, 27.8, -3.4, 31, -.2, 33.2); g.lineTo(.4, 37); g.lineTo(18.4, 35.4); g.lineTo(18.4, 32); g.bezierCurveTo(21.6, 28, 22.8, 23, 21.6, 16.4);
  g.bezierCurveTo(21, 13.4, 17.2, 13, 16.4, 15.4); g.bezierCurveTo(15.8, 12, 11.4, 11.6, 10.6, 14.4); g.bezierCurveTo(9.8, 11, 5.8, 11, 5.2, 13.6); g.lineTo(3.8, 3.6); g.bezierCurveTo(3.2, 1.2, 2, 0, 0, 0); g.closePath();
  g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 3 * s * 1.5; g.shadowOffsetY = 2 * s; g.strokeStyle = '#08070a'; g.lineWidth = 3.6; g.stroke(); g.restore();
  g.fillStyle = '#fff'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#08070a';
  g.beginPath(); for (const i of [0, 1, 2]) { g.moveTo(4 + i * 4.4, 21.4); g.lineTo(4.6 + i * 4.4, 28.4); } g.stroke(); g.restore();
}

// Drawing kit. Units are the reference frame (1280 x 720); time `f` is a reference frame number at 30 fps.
export const W = 1280, H = 720, S = 1.5;
export const LIME = '#ECFF1A', WARM = '#F9FF42', INK = '#050003';
export let g = null;
export const use = (c) => { g = c; };
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const seg = (f, a, b) => cl((f - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (k) => k * k * (3 - 2 * k);
export const out3 = (k) => 1 - (1 - k) ** 3;
export const out4 = (k) => 1 - (1 - k) ** 4;
export const io = (k) => (k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// Measured keys [[frame, v0, v1, ...], ...] read with a cubic that is monotone between keys, so it never overshoots.
function slope(K, j, c) {
  const n = K.length, d = (i) => (K[i + 1][c] - K[i][c]) / (K[i + 1][0] - K[i][0]);
  if (j === 0) return d(0);
  if (j === n - 1) return d(n - 2);
  const a = d(j - 1), b = d(j);
  if (a * b <= 0) return 0;
  const m = (a + b) / 2, lim = 3 * Math.min(Math.abs(a), Math.abs(b));
  return Math.sign(m) * Math.min(Math.abs(m), lim);
}
export function key(f, K, c = 1) {
  const n = K.length;
  if (f <= K[0][0]) return K[0][c];
  if (f >= K[n - 1][0]) return K[n - 1][c];
  let i = 0; while (f > K[i + 1][0]) i++;
  const h = K[i + 1][0] - K[i][0], t = (f - K[i][0]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * K[i][c] + (t3 - 2 * t2 + t) * h * slope(K, i, c) + (3 * t2 - 2 * t3) * K[i + 1][c] + (t3 - t2) * h * slope(K, i + 1, c);
}
export const keys = (f, K) => K[0].slice(1).map((_, i) => key(f, K, i + 1));

export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
export const on = (ctx, fn) => { const p = g; g = ctx; try { fn(); } finally { g = p; } };
// A picture drawn once at `k` pixels per unit and then reused.
const store = new Map();
export function plate(id, w, h, k, fn) {
  if (!store.has(id)) { const c = canvas(w * k, h * k), x = c.getContext('2d'); x.scale(k, k); on(x, fn); store.set(id, c); }
  return store.get(id);
}
export const group = (fn) => { g.save(); fn(); g.restore(); };
export const alpha = (a, fn) => { if (a <= .002) return; g.save(); g.globalAlpha *= cl(a); fn(); g.restore(); };
export const at = (x, y, s, fn, r = 0) => { g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(s, s); fn(); g.restore(); };
export const clip = (path, fn) => { g.save(); path(); g.clip(); fn(); g.restore(); };
export const poly = (p) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
export const rr = (x, y, w, h, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
export const box = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
export const full = (c) => box(c, -20, -20, W + 40, H + 40);
export const fillPoly = (p, c) => { poly(p); g.fillStyle = c; g.fill(); };
export const line = (x0, y0, x1, y1, c, w = 1) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
export const lin = (x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
export const rad = (x, y, r, ...s) => { const q = g.createRadialGradient(x, y, 0, x, y, r); s.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
export const mix = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => lerp(v, B[i], cl(k)).toFixed(1)).join(' ')})`; };
export const rgba = (h, a) => `rgb(${[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(' ')} / ${a})`;

export const font = (w, px, fam = 'Inter', extra = '') => `${extra} ${w} ${px}px ${fam}`;
export function txt(s, x, y, f, c, align = 'left', track = 0) {
  g.font = f; g.fillStyle = c; g.textAlign = align; g.textBaseline = 'alphabetic'; g.letterSpacing = `${track}px`; g.fillText(s, x, y);
}
const MC = canvas(8, 8).getContext('2d');
// Text fitted to a measured box: cap height sets the size, horizontal stretch sets the width.
export function fit(s, x0, x1, base, cap, weight, c, fam = 'Inter', extra = '') {
  const px = cap / (fam === 'Inter' ? .727 : .686); MC.font = font(weight, px, fam, extra);
  const m = MC.measureText(s), w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, k = (x1 - x0) / w;
  g.save(); g.translate(x0, base); g.scale(k, 1); txt(s, m.actualBoundingBoxLeft, 0, font(weight, px, fam, extra), typeof c === 'function' ? c(k, x0, base) : c); g.restore();
}
// A line that rises from behind a straight mask edge; k = 0 hidden, 1 in place.
export const rise = (k, x, w, top, bottom, fn) => { if (k <= 0) return; g.save(); if (k < 1) { g.beginPath(); g.rect(x, top, w, bottom - top); g.clip(); } g.translate(0, (1 - k) * (bottom - top)); fn(); g.restore(); };

// Slanted wipe. `x` is where the edge crosses y = 360, `sl` its lean (dx/dy, positive leans like a slash), `soft` its softness.
// side = -1 paints everything left of the edge, side = 1 everything right of it.
export function wipe(x, sl, soft, col, side = -1) {
  const n = Math.hypot(1, sl), ux = 1 / n, uy = sl / n, r = soft * ux;
  const px = x, py = 360, A = rgba(col, 1), B = rgba(col, 0), q = g.createLinearGradient(px - ux * r / 2, py - uy * r / 2, px + ux * r / 2, py + uy * r / 2);
  for (let i = 0; i <= 8; i++) { const t = i / 8, a = smooth(t); q.addColorStop(t, side < 0 ? rgba(col, 1 - a) : rgba(col, a)); }
  if (soft < .5) q.addColorStop(.5, side < 0 ? A : B);
  full(q);
}
export const affine = (m) => g.transform(m[0], m[3], m[1], m[4], m[2], m[5]);
// The same line held `dy` below its place, cut off at a straight edge under it.
export const below = (dy, cut, fn) => group(() => { if (dy > .01) { g.beginPath(); g.rect(-20, -20, W + 40, cut + 20); g.clip(); g.translate(0, dy); } fn(); });
// Lifted by `dy` and cut off at a straight edge above it.
export const above = (dy, cut, fn) => group(() => { if (dy > .01) { g.beginPath(); g.rect(-20, cut, W + 40, H); g.clip(); g.translate(0, -dy); } fn(); });
// Text colour that changes across slanted edges: stops = [[x at mid height, colour], ...] left to right.
export const slanted = (stops, sl) => (k, x0, base) => {
  const c = (x) => x + sl * 360 - x0 - sl * base, a = c(stops[0][0]), b = c(stops[stops.length - 1][0]), n = k * k + sl * sl;
  const q = g.createLinearGradient(a * k / n, a * sl / n, b * k / n, b * sl / n);
  stops.forEach(([x, col]) => q.addColorStop(cl((c(x) - a) / (b - a)), col)); return q;
};
// Stone-like grain: layered value noise above a threshold, as a transparent picture in one colour.
export function grain(w, h, cell, seed, cut, col, gain = 2.2) {
  const c = canvas(w, h), x = c.getContext('2d'), d = x.createImageData(w, h), rgb = [1, 3, 5].map((i) => parseInt(col.slice(i, i + 2), 16));
  const at2 = (i, j, o) => hash(i * 1.37 + j * 57.31 + o * 13.7 + seed), v = (px, py, o) => { const i = Math.floor(px), j = Math.floor(py), a = smooth(px - i), b = smooth(py - j); return lerp(lerp(at2(i, j, o), at2(i + 1, j, o), a), lerp(at2(i, j + 1, o), at2(i + 1, j + 1, o), a), b); };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let s = 0, a = .5, f = 1 / cell; for (let o = 0; o < 5; o++) { s += a * v(i * f * (.8 + .06 * o), j * f * 1.25, o); a *= .55; f *= 2.1; }
    const k = (j * w + i) * 4; d.data[k] = rgb[0]; d.data[k + 1] = rgb[1]; d.data[k + 2] = rgb[2]; d.data[k + 3] = 255 * cl((s - cut) * gain);
  }
  x.putImageData(d, 0, 0); return c;
}

// Shapes as distance fields: draw anything, get a field, mix fields, read a crisp outline back as a Path2D.
// This one idea gives the shape morph, the letters that swell from hairlines and every liquid blob.
import { canvas, clamp, lerp, layer, sizeOf } from './kit.js';
const BIG = 1e12;

function sweep1d(f, n, d, v, z) { // squared distance to the nearest zero, one row (Felzenszwalb and Huttenlocher)
  let k = 0; v[0] = 0; z[0] = -BIG; z[1] = BIG;
  for (let q = 1; q < n; q++) {
    let s; do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (2 * (q - r)); } while (s <= z[k] && --k > -1);
    k++; v[k] = q; z[k] = s; z[k + 1] = BIG;
  }
  for (let q = 0, i = 0; q < n; q++) { while (z[i + 1] < q) i++; const r = v[i]; d[q] = f[r] + (q - r) ** 2; }
}
function distances(grid, w, h) {
  const n = Math.max(w, h), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = grid[y * w + x]; sweep1d(f, h, d, v, z); for (let y = 0; y < h; y++) grid[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = grid[y * w + x]; sweep1d(f, w, d, v, z); for (let x = 0; x < w; x++) grid[y * w + x] = Math.sqrt(d[x]); }
  return grid;
}
// paint(g) draws a solid shape (text, logo, drawImage of a transparent picture) in a w x h box. Values: px inside the edge, negative outside.
export function field(paint, w, h, step = 3) {
  const c = canvas(w / step + 2, h / step + 2), g = c.getContext('2d', { willReadFrequently: true });
  g.setTransform(1 / step, 0, 0, 1 / step, 1, 1); paint(g);
  const W = c.width, H = c.height, px = g.getImageData(0, 0, W, H).data, out = new Float64Array(W * H), inn = new Float64Array(W * H);
  for (let i = 0; i < W * H; i++) { const a = px[i * 4 + 3] / 255, e = .5 - a; out[i] = a >= 1 ? 0 : a <= 0 ? BIG : Math.max(0, e) ** 2; inn[i] = a <= 0 ? 0 : a >= 1 ? BIG : Math.max(0, -e) ** 2; }
  distances(out, W, H); distances(inn, W, H);
  const v = new Float32Array(W * H); let deepest = 0;
  for (let i = 0; i < v.length; i++) { v[i] = (inn[i] - out[i]) * step; deepest = Math.max(deepest, v[i]); }
  return { v, W, H, step, deepest };
}
function soften(f) { // evens out grid noise, which would show as bumps while a shape is melting
  const { v, W, H } = f, o = v.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; o[i] = v[i] / 4 + (v[i - 1] + v[i + 1] + v[i - W] + v[i + W]) / 8 + (v[i - W - 1] + v[i - W + 1] + v[i + W - 1] + v[i + W + 1]) / 16; } return { ...f, v: o };
}
export const mixFields = (a, b, k) => ({ ...a, v: a.v.map((x, i) => lerp(x, b.v[i], k)) });

// Marching squares with joined, smoothed outlines. `level` px inside the edge: above 0 thins the shape, below 0 fattens it.
export function outline({ v, W, H, step }, level = 0) {
  const val = (x, y) => (x <= 0 || y <= 0 || x >= W - 1 || y >= H - 1 ? -1e-3 : v[y * W + x] - level), next = new Map(), pt = new Map();
  const edge = (x, y, vertical, a, b) => { const id = (y * W + x) * 2 + (vertical ? 1 : 0); if (!pt.has(id)) { const k = clamp(a / (a - b)); pt.set(id, [(x + (vertical ? 0 : k) - 1 + .5) * step, (y + (vertical ? k : 0) - 1 + .5) * step]); } return id; };
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    const a = val(x, y), b = val(x + 1, y), c = val(x + 1, y + 1), d = val(x, y + 1), m = (a > 0) | (b > 0) << 1 | (c > 0) << 2 | (d > 0) << 3;
    if (!m || m === 15) continue;
    const T = () => edge(x, y, false, a, b), R = () => edge(x + 1, y, true, b, c), B = () => edge(x, y + 1, false, d, c), L = () => edge(x, y, true, a, d), go = (p, q) => next.set(p, q);
    switch (m) {
      case 1: go(L(), T()); break; case 2: go(T(), R()); break; case 3: go(L(), R()); break; case 4: go(R(), B()); break;
      case 5: go(L(), T()); go(R(), B()); break; case 6: go(T(), B()); break; case 7: go(L(), B()); break; case 8: go(B(), L()); break;
      case 9: go(B(), T()); break; case 10: go(T(), R()); go(B(), L()); break; case 11: go(B(), R()); break; case 12: go(R(), L()); break;
      case 13: go(R(), T()); break; default: go(T(), L());
    }
  }
  const path = new Path2D(), half = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  while (next.size) {
    const [first] = next.keys(), P = []; let id = first;
    while (next.has(id)) { const n = next.get(id); next.delete(id); P.push(pt.get(id)); id = n; }
    if (P.length < 3) continue;
    path.moveTo(...half(P[P.length - 1], P[0]));
    P.forEach((p, i) => path.quadraticCurveTo(...p, ...half(p, P[(i + 1) % P.length])));
    path.closePath();
  }
  return path;
}

// 8 SHAPE MORPH  one shape melts into the next. a, b: fields of the same size. p 0..1
export const morph = (a, b, p) => outline(p <= 0 ? a : p >= 1 ? b : soften(soften(mixFields(a, b, p))));
// The reference's version: letters swell out of hairlines, the thick strokes first. Reference: 0.23 s between letters, 0.55 s each.
export const swell = (f, p) => outline(f, f.deepest * .985 * (1 - clamp(p)) ** 1.6);

// 16 LIQUID MOTION  drops [{ x, y, r }] stretch towards each other and join. Returns the outline to fill or clip with.
export function goo(drops, w, h, step = 8) {
  const W = Math.ceil(w / step) + 3, H = Math.ceil(h / step) + 3, v = new Float32Array(W * H), live = drops.filter((d) => d.r > .5);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    let s = 0; const x = (i - .5) * step, y = (j - .5) * step;
    for (const d of live) s += d.r * d.r / ((x - d.x) ** 2 + (y - d.y) ** 2 + .01);
    v[j * W + i] = s > 0 ? 1 - 1 / Math.sqrt(s) : -1; // close to a true distance, so edges stay round
  }
  return outline({ v, W, H, step });
}
// Drops that follow a pointer with lag: path(t) gives [x, y]. The tail thins out and breaks away, like the reference's hover reveal.
export const tail = (path, t, { n = 9, r = 90, lag = .045, seed = 1 } = {}) => Array.from({ length: n }, (_, i) => {
  const [x, y] = path(t - i * lag), k = 1 - i / n; return { x: x + Math.sin(t * 5 + i * 1.7 + seed) * r * .1, y: y + Math.cos(t * 4 + i * 2.3 + seed) * r * .1, r: r * (.25 + .75 * k) * (1 + .1 * Math.sin(t * 7 + i * 2 + seed)) };
});
// Show `under` only inside the liquid. The outline is in the picture's own pixels.
export function reveal(g, under, path, x = 0, y = 0) {
  const c = layer('reveal', ...sizeOf(under), (q) => { q.fill(path); q.globalCompositeOperation = 'source-in'; q.drawImage(under, 0, 0); }); g.drawImage(c, x, y);
}

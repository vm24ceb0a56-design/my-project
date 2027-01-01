// Picture treatments, all plain canvas pixels: they work on any image or cut-out you hand them.
import { canvas, hash } from './kit.js';
export const toCanvas = (img, w = img.width, h = Math.round(img.height * w / img.width)) => { const c = canvas(w, h); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c; };
const data = (c) => c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height);
const put = (d) => { const c = canvas(d.width, d.height); c.getContext('2d').putImageData(d, 0, 0); return c; };
export const lum = (p, i) => (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / 255;

// brightness -> colour ramp [[0, r, g, b], ..., [1, r, g, b]]; gain and lift act on the brightness first
export function duotone(src, ramp, { gain = 1, lift = 0, gamma = 1, solid = false } = {}) {
  const c = toCanvas(src), d = data(c), p = d.data, L = new Uint8ClampedArray(256 * 3);
  for (let v = 0; v < 256; v++) { const k = Math.max(0, Math.min(1, (v / 255) ** gamma * gain + lift)); let j = 0; while (j < ramp.length - 2 && k > ramp[j + 1][0]) j++; const a = ramp[j], b = ramp[j + 1], t = (k - a[0]) / (b[0] - a[0]); for (let q = 0; q < 3; q++) L[v * 3 + q] = a[q + 1] + (b[q + 1] - a[q + 1]) * t; }
  for (let i = 0; i < p.length; i += 4) { const v = Math.round(lum(p, i) * 255); p[i] = L[v * 3]; p[i + 1] = L[v * 3 + 1]; p[i + 2] = L[v * 3 + 2]; if (solid) p[i + 3] = 255; }
  return put(d);
}
// 0..1 brightness field, softly blurred by `r` pixels
function field(src, r = 0, withAlpha = true) {
  let c = toCanvas(src); if (r) { const b = canvas(c.width, c.height), q = b.getContext('2d'); q.filter = `blur(${r}px)`; q.drawImage(c, 0, 0); c = b; }
  const d = data(c), f = new Float32Array(c.width * c.height); for (let i = 0; i < f.length; i++) f[i] = lum(d.data, i * 4) * (withAlpha ? d.data[i * 4 + 3] / 255 : 1); return { f, w: c.width, h: c.height };
}
// blacks closed: everything under `k` (0-255) becomes black, the rest stretches
export function crush(src, k) { const c = toCanvas(src), d = data(c), p = d.data; for (let i = 0; i < p.length; i += 4) { const m = Math.max(p[i], p[i + 1], p[i + 2], 1), r = Math.max(0, (m - k) * 255 / (255 - k)) / m; for (let q = 0; q < 3; q++) p[i + q] *= r; } return put(d); }
// photo turned into an ink drawing: dark where brightness changes, in one colour with alpha
// `extra(x, y)` returns [hatching 0..1, how much of the line to keep] for every pixel
export function drawing(src, [r, gr, b], { gain = 5, floor = .05, blur = .8, gamma = .5, extra = null } = {}) {
  const near = field(src, blur), wide = field(src, blur * 2).f, { f, w, h } = near, c = canvas(w, h), q = c.getContext('2d'), d = q.createImageData(w, h), pow = (z) => { const v = new Float32Array(z.length); for (let i = 0; i < z.length; i++) v[i] = z[i] ** gamma; return v; };
  const v = pow(f), u = pow(wide), slope = (v, i) => Math.hypot(v[i - w + 1] + 2 * v[i + 1] + v[i + w + 1] - v[i - w - 1] - 2 * v[i - 1] - v[i + w - 1], v[i + w - 1] + 2 * v[i + w] + v[i + w + 1] - v[i - w - 1] - 2 * v[i - w] - v[i - w + 1]) / 4;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, [hatch, keep] = extra ? extra(x, y, i) : [0, 1], e = Math.min(1, Math.max(0, slope(v, i) - floor) * gain * keep), soft = Math.min(.22, slope(u, i) * gain * .5) * keep;
    d.data[i * 4] = r; d.data[i * 4 + 1] = gr; d.data[i * 4 + 2] = b; d.data[i * 4 + 3] = (1 - (1 - e) * (1 - soft) * (1 - hatch)) * 255;
  }
  q.putImageData(d, 0, 0); return c;
}
// grey relief lit from the lower right, like a height map; `gamma` < 1 opens the shadows so grain shows
export function emboss(src, { base = 46, gain = 900, gamma = .5, blur = .6, tint = .45, step = 1 } = {}) {
  const { f, w, h } = field(src, blur, false), c = canvas(w, h), q = c.getContext('2d'), d = q.createImageData(w, h), v = f.map((x) => x ** gamma);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, a = Math.max(0, y - step) * w + Math.max(0, x - step), b = Math.min(h - 1, y + step) * w + Math.min(w - 1, x + step);
    const s = base + (v[b] - v[a]) * gain + v[i] * 255 * tint; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = s; d.data[i * 4 + 3] = 255;
  }
  q.putImageData(d, 0, 0); return c;
}
// average colour and coverage of every cell of a grid laid over a picture: cells(img, box in picture pixels, columns, rows)
export function cells(src, x, y, w, h, cols, rows) {
  const c = canvas(cols, rows), q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; const mid = canvas(cols * 6, rows * 6); mid.getContext('2d').imageSmoothingQuality = 'high'; mid.getContext('2d').drawImage(src, x, y, w, h, 0, 0, cols * 6, rows * 6);
  const p = data(mid).data, out = []; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { let a = 0, l = 0; for (let v = 0; v < 6; v++) for (let u = 0; u < 6; u++) { const k = ((j * 6 + v) * cols * 6 + i * 6 + u) * 4; a += p[k + 3] / 255; l += lum(p, k) * p[k + 3] / 255; } out.push({ i, j, a: a / 36, l: l / 36 }); } return out;
}
// ink box of a cut-out, in its own pixels
export function inkBox(src, th = 40) { const c = toCanvas(src), p = data(c).data, w = c.width; let a = 1e9, b = 1e9, x = 0, y = 0; for (let i = 3, n = 0; i < p.length; i += 4, n++) if (p[i] > th) { const u = n % w, v = (n / w) | 0; if (u < a) a = u; if (u > x) x = u; if (v < b) b = v; if (v > y) y = v; } return [a, b, x + 1, y + 1]; }
// horizontal bands torn sideways: draw(dx) is called once per band inside its clip
export function tear(g, x, y, w, h, seed, amount, draw, density = .5) {
  let v = y, n = 0; while (v < y + h) { const bh = Math.min(3 + hash(n, seed) * 26, y + h - v), dx = hash(n, seed + 7) < density ? (hash(n, seed + 3) - .5) * 2 * amount : 0; g.save(); g.beginPath(); g.rect(x - amount - 80, v, w + amount * 2 + 160, bh + .4); g.clip(); draw(dx, n); g.restore(); v += bh; n++; }
}
// smooth value noise, 0..1, summed over three sizes; the same everywhere for the same x, y
export function cloud(x, y) {
  const one = (u, v) => { const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b); return (hash(i, j) * (1 - s) + hash(i + 1, j) * s) * (1 - t) + (hash(i, j + 1) * (1 - s) + hash(i + 1, j + 1) * s) * t; };
  return one(x, y) * .55 + one(x * 2.1 + 9, y * 2.1) * .29 + one(x * 4.3, y * 4.3 + 5) * .16;
}

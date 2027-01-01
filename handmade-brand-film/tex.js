// Procedural textures and perspective warps, all painted once per plate.
import { canvas, rng, cl, hash } from './kit.js';

const N = 256, LAT = (() => { const r = rng(11), a = new Float32Array(N * N); for (let i = 0; i < a.length; i++) a[i] = r(); return a; })();
// Value noise that repeats every `per` cells.
export function noise(x, y, per = N) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), m = (n) => ((n % per) + per) % per;
  const x0 = m(xi), x1 = m(xi + 1), y0 = m(yi) * N, y1 = m(yi + 1) * N, a = LAT[y0 + x0], b = LAT[y0 + x1], c = LAT[y1 + x0], d = LAT[y1 + x1];
  return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v;
}
export function fbm(x, y, oct = 4, per = N) { let s = 0, a = .5, t = 0; for (let i = 0; i < oct; i++) { s += a * noise(x + i * 17, y + i * 31, per); t += a; a *= .5; x *= 2; y *= 2; per = Math.min(N, per * 2); } return s / t; }

const tiles = {};
// Tileable grey tile: 128 is neutral for the overlay and soft-light blends.
export function tile(name, size, fn) {
  if (tiles[name]) return tiles[name];
  const c = canvas(size, size), g = c.getContext('2d'), im = g.createImageData(size, size), d = im.data;
  for (let y = 0, i = 0; y < size; y++) for (let x = 0; x < size; x++, i += 4) { const v = fn(x, y); if (Array.isArray(v)) { d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; d[i + 3] = v[3] ?? 255; } else { d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } }
  g.putImageData(im, 0, 0); return (tiles[name] = c);
}
const grain = (s) => (hash(s) + hash(s + .37) - 1);
export const TEX = {
  fine: () => tile('fine', 512, (x, y) => 128 + 95 * grain(x * 1.13 + y * 517.3)),
  concrete: () => tile('concrete', 512, (x, y) => 128 + 90 * (fbm(x / 8, y / 8, 4, 64) - .5) + 70 * grain(x + y * 511.7) + (hash(x * 3.1 + y * 77.7) > .992 ? -55 : 0)),
  rough: () => tile('rough', 512, (x, y) => { const a = fbm(x / 4, y / 4, 3, 128), b = fbm(x / 4 + .5, y / 4 + .5, 3, 128); return 128 + 520 * (a - b) + 60 * grain(x + y * 511.7); }),
  cloud: () => tile('cloud', 512, (x, y) => 128 + 200 * (fbm(x / 64, y / 64, 5, 8) - .5)),
  cloth: () => tile('cloth', 512, (x, y) => 128 + 26 * Math.sin(x * Math.PI / 2) + 26 * Math.sin(y * Math.PI / 2) + 60 * grain(x + y * 511.7) + 90 * (fbm(x / 32, y / 32, 4, 16) - .5)),
  slub: () => tile('slub', 512, (x, y) => 128 + 150 * (fbm(x / 2, y / 128, 3, 256) - .5) + 110 * (fbm(x / 128, y / 2, 3, 256) - .5) + 50 * grain(x + y * 511.7)),
  brushed: () => tile('brushed', 512, (x, y) => 128 + 130 * (fbm(x / 64, y / 1.5, 3, 256) - .5) + 40 * grain(x + y * 511.7)),
  felt: () => tile('felt', 512, (x, y) => { const a = noise(x / 2.5, y / 2.5, 204), b = noise(x / 2.5 + .7, y / 2.5 + .7, 204); return 128 + 260 * (a - b) + 80 * grain(x + y * 511.7); }),
};
// Lay a texture over whatever is painted inside the current clip.
export function lay(g, tex, alpha = 1, mode = 'overlay', scale = 1, ang = 0) {
  g.save(); g.globalAlpha *= alpha; g.globalCompositeOperation = mode; const p = g.createPattern(TEX[tex](), 'repeat'); p.setTransform(new DOMMatrix().rotate(ang).scale(scale)); g.fillStyle = p; g.fillRect(-3000, -3000, 8000, 8000); g.restore();
}
export const inside = (g, P, fn) => { g.save(); g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip(); fn(); g.restore(); };

// Solve the 3x3 projective map that sends the unit rectangle (0,0,w,h) to four corners: tl, tr, br, bl.
export function homography(w, h, Q) {
  const S = [[0, 0], [w, 0], [w, h], [0, h]], A = [];
  S.forEach(([x, y], i) => { const [u, v] = Q[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]); });
  for (let c = 0; c < 8; c++) { let p = c; for (let r = c; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; for (let r = 0; r < 8; r++) if (r !== c) { const k = A[r][c] / A[c][c]; for (let j = c; j < 9; j++) A[r][j] -= k * A[c][j]; } }
  return [...A.map((r, i) => r[8] / r[i]), 1];
}
export const mapPt = (m, x, y) => { const w = m[6] * x + m[7] * y + 1; return [(m[0] * x + m[1] * y + m[2]) / w, (m[3] * x + m[4] * y + m[5]) / w]; };
function invert(m) { const [a, b, c, d, e, f, g, h, i] = m, A = e * i - f * h, B = f * g - d * i, C = d * h - e * g; return [A, c * h - b * i, b * f - c * e, B, a * i - c * g, c * d - a * f, C, b * g - a * h, a * e - b * d]; }

// Paint `fn` on a flat w x h sheet, then lay that sheet into four corners of the plate `g` (true perspective, soft edges).
export function warp(g, w, h, Q, fn, o = {}) {
  const T = g.getTransform(), ss = T.a, D = Q.map(([x, y]) => [x * T.a + T.e, y * T.d + T.f]), len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const den = Math.max(len(D[0], D[1]) / w, len(D[3], D[2]) / w, len(D[0], D[3]) / h, len(D[1], D[2]) / h) * 1.15, src = canvas(Math.ceil(w * den), Math.ceil(h * den)), sg = src.getContext('2d', { willReadFrequently: true });
  sg.setTransform(den, 0, 0, den, 0, 0); fn(sg); const sw = src.width, sh = src.height, sd = sg.getImageData(0, 0, sw, sh).data;
  const xs = D.map((p) => p[0]), ys = D.map((p) => p[1]), x0 = Math.max(0, Math.floor(Math.min(...xs)) - 1), y0 = Math.max(0, Math.floor(Math.min(...ys)) - 1), x1 = Math.min(g.canvas.width, Math.ceil(Math.max(...xs)) + 1), y1 = Math.min(g.canvas.height, Math.ceil(Math.max(...ys)) + 1);
  if (x1 <= x0 || y1 <= y0) return; const out = canvas(x1 - x0, y1 - y0), og = out.getContext('2d'), im = og.createImageData(out.width, out.height), od = im.data, M = invert(homography(sw, sh, D));
  const area = D.reduce((s, p, i) => { const q = D[(i + 1) % 4]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? 1 : -1, E = D.map((p, i) => { const q = D[(i + 1) % 4], l = len(p, q) || 1; return [-(q[1] - p[1]) / l * area, (q[0] - p[0]) / l * area, p]; });
  for (let y = y0, i = 0; y < y1; y++) for (let x = x0; x < x1; x++, i += 4) {
    const px = x + .5, py = y + .5; let cov = 1; for (const [nx, ny, p] of E) cov = Math.min(cov, (px - p[0]) * nx + (py - p[1]) * ny + .5); if (cov <= 0) continue;
    const k = M[6] * px + M[7] * py + M[8], u = cl((M[0] * px + M[1] * py + M[2]) / k - .5, 0, sw - 1.001), v = cl((M[3] * px + M[4] * py + M[5]) / k - .5, 0, sh - 1.001), ui = u | 0, vi = v | 0, fx = u - ui, fy = v - vi, a = (vi * sw + ui) * 4, b = a + 4, c = a + sw * 4, d = c + 4;
    const wa = (1 - fx) * (1 - fy) * sd[a + 3], wb = fx * (1 - fy) * sd[b + 3], wc = (1 - fx) * fy * sd[c + 3], wd = fx * fy * sd[d + 3], al = wa + wb + wc + wd; if (al < .5) continue;
    for (let j = 0; j < 3; j++) od[i + j] = (wa * sd[a + j] + wb * sd[b + j] + wc * sd[c + j] + wd * sd[d + j]) / al; od[i + 3] = al * Math.min(1, cov);
  }
  og.putImageData(im, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if (o.mode) g.globalCompositeOperation = o.mode; g.globalAlpha = o.alpha ?? 1; if (o.blur) g.filter = `blur(${o.blur * ss}px)`; g.drawImage(out, x0, y0); g.restore();
}

// A plate is one mock-up painted once, in the coordinates of its reference frame, with spare margin for camera moves.
const cache = {};
export function plate(name, [x0, y0, x1, y1], ss, paint) {
  return { draw(g) { const c = cache[name] || make(); g.drawImage(c, x0, y0, x1 - x0, y1 - y0); }, get c() { return cache[name] || make(); }, area: [x0, y0, x1, y1] };
  function make() { const c = canvas((x1 - x0) * ss, (y1 - y0) * ss), g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(ss, 0, 0, ss, -x0 * ss, -y0 * ss); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); paint(g); return (cache[name] = c); }
}

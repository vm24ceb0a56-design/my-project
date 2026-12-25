// Small shared helpers for the card scenes
import { layer, hash, clamp } from '../kit.js';
import { FIELD } from './cards-data.js';

export const put = (g, s, x, y, size, color, o = {}) => {
  g.save(); g.font = `${o.w || 400} ${size}px ${o.f || 'Inter'}, Inter, sans-serif`; g.letterSpacing = `${o.ls || 0}px`; g.textAlign = o.a || 'left'; g.textBaseline = o.b || 'alphabetic'; g.fillStyle = color;
  if (o.sx) { g.translate(x, y); g.scale(o.sx, 1); g.fillText(s, 0, 0); } else g.fillText(s, x, y);
  const w = g.measureText(s).width * (o.sx || 1); g.restore(); return w; };
export const wide = (g, s, size, o = {}) => { g.save(); g.font = `${o.w || 400} ${size}px ${o.f || 'Inter'}, Inter, sans-serif`; g.letterSpacing = `${o.ls || 0}px`; const w = g.measureText(s).width; g.restore(); return w; };
export const fill = (g, c, x = 0, y = 0, w = 1280, h = 720) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
export const lin = (g, x0, y0, x1, y1, stops) => { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
export const rad = (g, x, y, r, stops, r0 = 0) => { const q = g.createRadialGradient(x, y, r0, x, y, r); stops.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
// soft round spot of a #rrggbb colour
export const blob = (g, x, y, rx, ry, color, a = 1, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(rx, ry); g.globalAlpha *= a; g.fillStyle = rad(g, 0, 0, 1, [[0, color], [.35, color + 'cc'], [.7, color + '44'], [1, color + '00']]); g.fillRect(-1, -1, 2, 2); g.restore(); };

// smooth value noise, 0..1
const cell = (x, y, s) => hash(x * 1.37 + y * 57.31, s);
export const noise = (x, y, s = 0) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (cell(i, j, s) * (1 - a) + cell(i + 1, j, s) * a) * (1 - b) + (cell(i, j + 1, s) * (1 - a) + cell(i + 1, j + 1, s) * a) * b; };

const parsed = {}, table = (n) => parsed[n] ||= FIELD[n].match(/../g).map((h) => parseInt(h, 16));
const cub = (a, b, c, d, t) => b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
const NX = 16, NY = 9, FW = 320, FH = 180, keep = {};
// paints the measured colour field `from`, melted into `to` by k; tint(r,g,b) may recolour it
export function field(g, from, to = from, k = 0, tint) {
  const a = table(from), b = table(to), c = keep.c ||= layer(FW, FH), im = c.createImageData(FW, FH), at = (i, j, z) => { const p = (clamp(j, 0, NY - 1) * NX + clamp(i, 0, NX - 1)) * 3 + z; return a[p] + (b[p] - a[p]) * k; };
  const rows = []; for (let j = -1; j <= NY + 1; j++) { const r = new Float32Array(FW * 3); for (let x = 0; x < FW; x++) { const u = (x + .5) / FW * NX - .5, i = Math.floor(u), t = u - i; for (let z = 0; z < 3; z++) r[x * 3 + z] = cub(at(i - 1, j, z), at(i, j, z), at(i + 1, j, z), at(i + 2, j, z), t); } rows.push(r); }
  for (let y = 0; y < FH; y++) { const v = (y + .5) / FH * NY - .5, j = Math.floor(v), t = v - j, R = (q) => rows[clamp(j + q + 1, 0, rows.length - 1)], r0 = R(-1), r1 = R(0), r2 = R(1), r3 = R(2);
    for (let x = 0; x < FW; x++) { const d = (hash(x + y * 331) - .5) * 1.2, p = (y * FW + x) * 4; let c3 = [0, 1, 2].map((z) => cub(r0[x * 3 + z], r1[x * 3 + z], r2[x * 3 + z], r3[x * 3 + z], t)); if (tint) c3 = tint(...c3); im.data[p] = c3[0] + d; im.data[p + 1] = c3[1] + d; im.data[p + 2] = c3[2] + d; im.data[p + 3] = 255; } }
  c.putImageData(im, 0, 0); g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c.c, 0, 0, 1280, 720); g.restore();
}

// 3x3 map that takes the rectangle 0,0,w,h to four corners (tl, tr, br, bl)
export function quad(w, h, [[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, D = dx1 * dy2 - dx2 * dy1, p = (dx3 * dy2 - dx2 * dy3) / D, q = (dx1 * dy3 - dx3 * dy1) / D;
  return [(x1 - x0 + p * x1) / w, (x3 - x0 + q * x3) / h, x0, (y1 - y0 + p * y1) / w, (y3 - y0 + q * y3) / h, y0, p / w, q / h, 1]; }
export const apply = (m, x, y) => { const w = m[6] * x + m[7] * y + m[8]; return [(m[0] * x + m[1] * y + m[2]) / w, (m[3] * x + m[4] * y + m[5]) / w]; };
export const invert = ([a, b, c, d, e, f, g, h, i]) => { const A = e * i - f * h, B = f * g - d * i, C = d * h - e * g; return [A, c * h - b * i, b * f - c * e, B, a * i - c * g, c * d - a * f, C, b * g - a * h, a * e - b * d]; };
// draws `src` (a layer whose pixel = (plane - origin) * scale) through the map m into the 1920x1080 layer `out`
export function warp(src, out, m, ox, oy, scale) {
  const W = 1920, H = 1080, sw = src.c.width, sh = src.c.height, S = new Uint32Array(src.getImageData(0, 0, sw, sh).data.buffer), im = out.createImageData(W, H), O = new Uint32Array(im.data.buffer), v = invert(m), s = 1 / 1.5;
  for (let y = 0; y < H; y++) { const px = .5 * s, py = (y + .5) * s; let X = v[0] * px + v[1] * py + v[2], Y = v[3] * px + v[4] * py + v[5], Z = v[6] * px + v[7] * py + v[8];
    for (let x = 0; x < W; x++, X += v[0] * s, Y += v[3] * s, Z += v[6] * s) { const u = (X / Z - ox) * scale - .5, w = (Y / Z - oy) * scale - .5; if (!(u >= 0 && w >= 0 && u < sw - 1 && w < sh - 1)) continue;
      const i = u | 0, j = w | 0, a = ((u - i) * 256) | 0, b = ((w - j) * 256) | 0, k = j * sw + i, p = S[k], q = S[k + 1], r = S[k + sw], t = S[k + sw + 1], c0 = (256 - a) * (256 - b), c1 = a * (256 - b), c2 = (256 - a) * b, c3 = a * b; let o = 0;
      for (let z = 0; z < 32; z += 8) o |= ((((p >>> z) & 255) * c0 + ((q >>> z) & 255) * c1 + ((r >>> z) & 255) * c2 + ((t >>> z) & 255) * c3) >>> 16) << z; O[y * W + x] = o; } }
  out.putImageData(im, 0, 0); }

// the six landscapes on img/nature.png: x, y of each cell, all 486 px square after trimming the edge
export const NATURE = { dusk: [192, 41], forest: [717, 41], fog: [1242, 41], hills: [192, 558], soil: [717, 558], dunes: [1242, 558] }, SIDE = 480;
export const nature = (g, img, name, x, y, w, h, zoom = 1, py = .5) => { const [sx, sy] = NATURE[name], k = Math.min(SIDE / w, SIDE / h) / zoom, cw = w * k, ch = h * k; g.drawImage(img, sx + (SIDE - cw) / 2, sy + (SIDE - ch) * py, cw, ch, x, y, w, h); };

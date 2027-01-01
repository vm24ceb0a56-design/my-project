import { PANEL, T, ANGLE, DEPTH, SHIFT, LIGHTS, SIDES } from './data-panel.js';
import { POINTS } from './data-shards.js';
import { curve } from './curve.js';
import { KIND, mix } from './soup.js';
const angleAt = curve(T, ANGLE), depthAt = curve(T, DEPTH), shiftAt = curve(T, SHIFT), sidesAt = curve(T, SIDES.map((s) => s.flat()));
export const lightsAt = curve(T, LIGHTS);
const { W, H, D } = PANEL;
// Cracks follow later shard borders. grow: [time, share of the length].
const CRACKS = [
  { path: ['T2', 'P2', 'C'], grow: [[1.23, 0], [1.333, .13], [1.6, .41], [1.833, .43], [2.1, .63], [2.267, .67], [2.433, .8], [2.5, .97], [2.6, 1]], width: 1.2, light: .45, alpha: .68 },
  { path: ['R1', 'P9', 'C'], grow: [[1.55, 0], [1.6, .05], [1.833, .16], [2.267, .3], [2.433, .6], [2.5, 1], [2.6, 1]], width: 1.9, light: .12, alpha: .85 },
  { path: ['B2', 'C'], grow: [[1.23, 0], [1.333, .11], [1.6, .42], [1.833, .54], [2.1, .55], [2.267, .6], [2.433, .85], [2.5, 1], [2.6, 1]], width: 1.3, light: .37, alpha: .8 },
].map((c) => ({ ...c, at: curve(c.grow.map((g) => g[0]), c.grow.map((g) => g[1])) }));

export function drawPanel(soup, t) {
  const a = (angleAt(t) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), z0 = depthAt(t), x0 = shiftAt(t), back = c < 0;
  const place = (x, y, z) => [x * c - (z + PANEL.pz) * s + x0, y + PANEL.cy, x * s + (z + PANEL.pz) * c + z0];
  const zf = back ? -D / 2 : D / 2, flip = back ? -1 : 1; // the face that looks at us, and its left-right direction on screen
  const face = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => ({ p: place((flip * u * W) / 2, (v * H) / 2, zf), uv: [(u + 1) * 212, (v + 1) * 256] }));
  for (const i of [0, 1, 2, 0, 2, 3]) soup.vertex(face[i].p, face[i].uv, [0, 0, 0, 0], [0, 0, 0, 0], KIND.panel, 1);
  for (const crack of CRACKS) drawCrack(soup, crack, t, (p) => place(flip * p[0], p[1], zf));
  const L = sidesAt(t), n = 11, y = H / 2, x = W / 2;
  const strips = [(u, z) => place(-x, -y + H * u, z), (u, z) => place(x, -y + H * u, z), (u, z) => place(-x + W * u, -y, z), (u, z) => place(-x + W * u, y, z)];
  strips.forEach((at, k) => { for (let i = 0; i < n; i++) soup.quad(at(i / n, -D / 2), at(i / n, D / 2), at((i + 1) / n, -D / 2), at((i + 1) / n, D / 2), L[k * 12 + i], L[k * 12 + i + 1], 1); });
  // a side seen almost edge-on still catches a hairline of light
  strips.forEach((at, k) => { for (let i = 0; i < n; i++) soup.line(at(i / n, zf), at((i + 1) / n, zf), 1.1, (L[k * 12 + i] + L[k * 12 + i + 1]) / 2, .8); });
}
function drawCrack(soup, crack, t, place) {
  const pts = crack.path.map((k) => POINTS[k]), len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let left = t < crack.grow[0][0] ? 0 : crack.at(t) * len.reduce((a, b) => a + b, 0);
  for (let i = 0; i < len.length && left > .5; i++) {
    const u = Math.min(1, left / len[i]); soup.line(place(pts[i]), place(mix(pts[i], pts[i + 1], u)), crack.width, crack.light, crack.alpha); left -= len[i];
  }
}

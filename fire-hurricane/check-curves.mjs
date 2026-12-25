// Measures how tightly every line bends in every frame. node fire-hurricane/check-curves.mjs
// Reports the tightest radius (in % of the frame height) and the sharpest turn between two neighbouring points. Tips are included.
import { draw, flow } from './ribbons.js';
import { DUR } from './timeline.js';
const CAM = [0, .034, 1.02], MIN_RADIUS = .008, MAX_TURN = 25, bad = new Map(); let lines = 0, tight = 9, turn = 0;
for (let f = 0; f < DUR * 60; f++) draw({ begin() {}, end() {}, strip(curve, w, c, cam, { seed = 1, seg: n = 56, erode = 0 } = {}) {
  const { pts, len } = flow(curve, cam, n), seg = pts.length - 1; if (len < .02 || erode <= -.97) return; lines++; const step = len / seg;
  for (let i = 1; i < seg; i++) { const [a, b, d] = [pts[i - 1], pts[i], pts[i + 1]], u = [b[0] - a[0], b[1] - a[1]], v = [d[0] - b[0], d[1] - b[1]], an = Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])), r = (Math.hypot(...u) + Math.hypot(...v)) / 2 / (an || 1e-9), deg = an * 57.3;
    turn = Math.max(turn, deg); tight = Math.min(tight, r); if (r < MIN_RADIUS || deg > MAX_TURN) { const o = bad.get(seed) || { n: 0, r: 9, deg: 0, from: f, to: f }; if (o.to !== f || !o.n) o.n++; o.r = Math.min(o.r, r); o.deg = Math.max(o.deg, deg); o.to = f; bad.set(seed, o); } } } }, f / 60, CAM);
console.log(`${lines} lines checked, tightest radius ${(tight * 100).toFixed(2)}%, sharpest turn ${turn.toFixed(1)} degrees`);
for (const [k, o] of [...bad].sort((a, b) => a[1].r - b[1].r)) console.log(`  line ${k}: radius ${(o.r * 100).toFixed(2)}%, turn ${o.deg.toFixed(0)}, ${o.n} frames (${o.from}-${o.to})`);
process.exitCode = bad.size ? 1 : 0;

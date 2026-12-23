// The Calvora mark: two equal C-shaped arcs facing each other around a round hole, the left one half a stroke lower. Unit box is -1..1.
import { g, at, cl, lerp, WM, txt, width } from './kit.js';
export const NAME = 'calvora';
const RO = .89, STROKE = .44, GAP = .08, DROP = STROKE / 4, CORNER = .05; // outer radius, stroke, half gap, half drop, corner rounding
const RI = RO - STROKE, ARC = 14;
// Left arc as points [x, y, isNode], from the top end over the outside to the bottom end and back along the hole. The right arc is its half turn.
const LEFT = (() => {
  const C = [-GAP, DROP], out = [], on = (r, a, n) => out.push([C[0] - r * Math.sin(a), C[1] - r * Math.cos(a), n]);
  const corner = (y, sy, dir) => { for (let q = 0; q <= 4; q++) { const t = q / 4, u = 1 - t, A = [-CORNER, 0], B = [0, sy * CORNER], [p, r] = dir > 0 ? [A, B] : [B, A]; out.push([C[0] + u * u * p[0] + t * t * r[0], y + u * u * p[1] + t * t * r[1], q === 0 || q === 4]); } };
  const arc = (r, a0, a1) => { for (let i = 1; i < ARC * 4; i++) on(r, a0 + (a1 - a0) * i / (ARC * 4), i % ARC === 0); };
  const eo = Math.asin(CORNER / RO), ei = Math.asin(CORNER / RI);
  corner(C[1] - RO, 1, -1); arc(RO, eo, Math.PI - eo); corner(C[1] + RO, -1, 1); corner(C[1] + RI, 1, -1); arc(RI, Math.PI - ei, ei); corner(C[1] - RI, -1, 1);
  return out;
})();
export function halfPath(k, p = new Path2D()) { LEFT.forEach(([x, y], i) => (i ? p.lineTo(k * x, k * y) : p.moveTo(k * x, k * y))); p.closePath(); return p; } // k = 1 left arc, -1 right arc
export const LOW = halfPath(1), UP = halfPath(-1), MARK = (() => { const p = new Path2D(); p.addPath(LOW); p.addPath(UP); return p; })();
export const mark = (x, y, r, c, r0 = 0) => at(x, y, r, () => { g.fillStyle = c; g.fill(MARK); }, r0); // r = half size
// outlines as points with their share of the length, for the drawing-in animation. Both run clockwise: the left arc from its outer side, the right one from its top end.
const from = (i) => { const CW = [...LEFT].reverse(), all = [...CW.slice(i), ...CW.slice(0, i), CW[i]]; let l = 0; const run = all.map((p, j) => (l += j ? Math.hypot(p[0] - all[j - 1][0], p[1] - all[j - 1][1]) : 0)); return all.map((p, j) => [...p, run[j] / l]); };
const SIDE = { 1: from(LEFT.length - 6 - ARC * 2), '-1': from(LEFT.length / 2) };
export const nodes = (k) => SIDE[k].filter((p) => p[2]);
export function pointAt(p, side = 1) { const P = SIDE[side]; let i = 1; while (i < P.length - 1 && P[i][3] < p) i++; const a = P[i - 1], b = P[i], k = cl((p - a[3]) / (b[3] - a[3] || 1)); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; }
export function trace(k, p, x, y, r, p0 = 0) { // stroke path from..p in screen space (constant line width)
  if (p <= p0) return; g.beginPath(); const P0 = pointAt(p0, k); g.moveTo(x + k * P0[0] * r, y + k * P0[1] * r);
  for (const q of SIDE[k]) if (q[3] > p0 && q[3] < p) g.lineTo(x + k * q[0] * r, y + k * q[1] * r);
  const P1 = pointAt(p, k); g.lineTo(x + k * P1[0] * r, y + k * P1[1] * r); g.stroke();
}
// lockup: x = left edge of the mark, y = baseline, s = font size. Returns the total width.
export function lockup(x, y, s, c, cm = c, wt = 700) { mark(x + s * .32, y - s * .245, s * .32, cm); txt(NAME, x + s * .785, y, WM(wt, s), c, 0); return lockW(s, wt); }
export const lockW = (s, wt = 700) => s * .785 + width(NAME, WM(wt, s));

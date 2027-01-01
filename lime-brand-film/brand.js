// The invented brand: Voldra. The mark is a stepped V with a notched crown, drawn as one closed outline (units of the reference frame).
import { g, txt, font, lerp } from './kit.js';
export const NAME = 'VOLDRA';
export const MARK = [[342, 326], [342, 194], [530, 194], [530, 350], [586, 350], [586, 194], [746, 194], [746, 350], [802, 350], [802, 194], [990, 194], [990, 326], [882, 326], [882, 426], [774, 426], [774, 526], [558, 526], [558, 426], [450, 426], [450, 326]];
export const MX = 666, MY = 360, MW = 648; // centre and width of the mark
// The six columns the fill runs through: up, down, up, down, up, down.
export const STROKES = [
  [[342, 194], [450, 194], [450, 326], [342, 326]], [[450, 194], [530, 194], [530, 350], [558, 350], [558, 426], [450, 426]], [[558, 350], [586, 350], [586, 194], [666, 194], [666, 526], [558, 526]],
  [[666, 194], [746, 194], [746, 350], [774, 350], [774, 526], [666, 526]], [[774, 350], [802, 350], [802, 194], [882, 194], [882, 426], [774, 426]], [[882, 194], [990, 194], [990, 326], [882, 326]]];
export function markPath() { g.beginPath(); MARK.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }
// mark centred on x, y with width w
export function mark(x, y, w, c, sy = 1) { g.save(); g.translate(x, y); g.scale(w / MW, w / MW * sy); g.translate(-MX, -MY); markPath(); g.restore(); g.fillStyle = c; g.fill(); }
const WORD = (px) => font(900, px, 'Archivo').replace('900', '900 condensed');
const RATIO = MW / 332, GAP = .3, TIGHTEST = 7.1; // mark width and gap in cap heights; the narrowest a whole lockup may be
// lockup: mark and name between x0 and x1, letters standing on `base` with cap height `cap`. The mark always keeps its proportions; where
// the space is narrow the whole lockup gets smaller, and only the last few per cent are taken up by the letters.
export function lockup(x0, x1, base, cap, c, { shear = 0 } = {}) {
  const size = Math.min(cap, (x1 - x0) / TIGHTEST), f = WORD(size / .686), mw = size * RATIO, gap = size * GAP; g.save(); g.font = f; g.letterSpacing = '0px';
  const k = (x1 - x0 - mw - gap) / g.measureText(NAME).width;
  g.translate(x0, base - (cap - size) / 2); g.transform(1, 0, -shear, 1, 0, 0);
  mark(mw / 2, -size / 2, mw, c); g.translate(mw + gap, 0); g.scale(k, 1); txt(NAME, 0, 0, f, c); g.restore();
}
export function icon(x, y, w, h, bg, fg, r = .235, mk = .608) { g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, w * r); g.fillStyle = bg; g.fill(); mark(x, y, w * mk, fg, h / w * 1.05); }
// evenly drawn part of a polyline up to `head` measured in vertices (3.4 = 40 % of the way from vertex 3 to vertex 4)
export function trail(P, head) { const n = Math.floor(head), k = head - n, out = P.slice(0, n + 1); if (k > 0 && n + 1 < P.length) out.push([lerp(P[n][0], P[n + 1][0], k), lerp(P[n][1], P[n + 1][1], k)]); return out; }
// the same trail ending `d` units earlier along the outline
export function shorten(pts, d) {
  const out = pts.slice();
  while (out.length > 1) { const a = out[out.length - 2], b = out[out.length - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > d) { out[out.length - 1] = [b[0] + (a[0] - b[0]) * d / l, b[1] + (a[1] - b[1]) * d / l]; break; } d -= l; out.pop(); }
  return out;
}
// two marks linked by a shared shoulder; units of frame 886, top left corner at 40, height 411
export const CHAIN = (() => {
  const kx = 1270 / 1108, ky = 411 / 332, P = 460, at = ([x, y], i) => [40 + (x - 342 + i * P) * kx, (y - 194) * ky];
  const crown = MARK.slice(2, 10), steps = MARK.slice(12, 20);
  return [at(MARK[0], 0), at(MARK[1], 0), ...crown.map((p) => at(p, 0)), ...crown.map((p) => at(p, 1)), at(MARK[10], 1), at(MARK[11], 1), ...steps.map((p) => at(p, 1)), ...steps.map((p) => at(p, 0))];
})();

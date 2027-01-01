// The invented brand: tylga. The mark is a clasp: a fork and a hammer-headed tongue that slide into each other along a 34 degree line.
// Every cut is that line or its mirror image. Mark units: 1 = one unit of the reference frame at the size of frame 78, centre at 0, 0.
import { g, txt, font } from './kit.js';
export const NAME = 'tylga';
const A = 34 * Math.PI / 180;
export const UX = Math.cos(A), UY = -Math.sin(A); // direction along the diagonal, up to the right
const VX = Math.sin(A), VY = Math.cos(A), LEAN = .404; // across it, down to the right; how far the end cuts lean
const L = 264, T = 120, ARM = 34, GAP = 11, BASE = 43, HEAD = 55, HOLE = 50, H = T / 2, I = H - ARM, J = I - GAP;
const at = ([u, v, r]) => { const w = u + LEAN * v; return [w * UX + v * VX, w * UY + v * VY, r]; };
// [along, across, corner radius]
export const FORK = [[-L / 2, -H, 6], [L / 2 - HEAD - GAP, -H, 6], [L / 2 - HEAD - GAP, -I, 5], [-L / 2 + BASE, -I, 9], [-L / 2 + BASE, I, 9], [L / 2 - HEAD - GAP, I, 5], [L / 2 - HEAD - GAP, H, 6], [-L / 2, H, 6]].map(at);
export const TONGUE = [[L / 2, -H, 6], [L / 2, H, 6], [L / 2 - HEAD, H, 6], [L / 2 - HEAD, J, 16], [-L / 2 + BASE + HOLE, J, 5], [-L / 2 + BASE + HOLE, -J, 5], [L / 2 - HEAD, -J, 16], [L / 2 - HEAD, -H, 6]].map(at);
const all = [...FORK, ...TONGUE], ext = (i) => [Math.min(...all.map((p) => p[i])), Math.max(...all.map((p) => p[i]))];
export const MW = ext(0)[1] - ext(0)[0], MH = ext(1)[1] - ext(1)[0];
function trace(P) {
  const n = P.length, mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; g.moveTo(...mid(P[n - 1], P[0]));
  P.forEach((p, i) => { const q = P[(i + 1) % n]; g.arcTo(p[0], p[1], ...mid(p, q), p[2]); g.lineTo(...mid(p, q)); }); g.closePath();
}
// Path of one half or both. `split` pulls the halves apart along the diagonal.
export function markPath(which = 'both', split = 0) {
  g.beginPath();
  if (which !== 'tongue') { g.save(); g.translate(-UX * split, -UY * split); trace(FORK); g.restore(); }
  if (which !== 'fork') { g.save(); g.translate(UX * split, UY * split); trace(TONGUE); g.restore(); }
}
// Mark centred on x, y and w wide.
export function mark(x, y, w, c, split = 0, which = 'both') { g.save(); g.translate(x, y); g.scale(w / MW, w / MW); markPath(which, split); g.fillStyle = c; g.fill(); g.restore(); }
const WORD = (px) => font(600, px, 'Outfit');
// Name standing on `base` between x0 and x1. `drop(i)` holds letter i below its place; everything under `cut` stays hidden.
export function wordmark(x0, x1, base, c, drop = null, cut = 0) {
  g.save(); g.font = WORD(100); g.letterSpacing = '0px'; g.textAlign = 'left';
  const m = g.measureText(NAME), px = 100 * (x1 - x0) / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight), off = m.actualBoundingBoxLeft * px / 100;
  if (drop) { g.beginPath(); g.rect(x0 - 60, base - 400, x1 - x0 + 120, cut - base + 400); g.clip(); }
  g.font = WORD(px);
  if (!drop) txt(NAME, x0 + off, base, WORD(px), c);
  else [...NAME].forEach((ch, i) => { const d = drop(i); if (d < 185) txt(ch, x0 + off + g.measureText(NAME.slice(0, i + 1)).width - g.measureText(ch).width, base + d, WORD(px), c); });
  g.restore();
}
// Mark and name side by side: x0 = left edge of the mark, w = width of the whole lockup, base = foot line of the letters.
const R = 571; // width of the lockup at the size of frame 100
export function lockup(x0, w, base, cMark, cName = cMark) {
  const k = w / R; mark(x0 + 92.5 * k, base - 42 * k, 185 * k, cMark); wordmark(x0 + 214 * k, x0 + R * k, base, cName);
}
export function icon(x, y, w, bg, fg, r = .24) { g.beginPath(); g.roundRect(x - w / 2, y - w / 2, w, w, w * r); g.fillStyle = bg; g.fill(); mark(x, y, w * .66, fg); }

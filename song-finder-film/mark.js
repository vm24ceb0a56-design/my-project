// The Hark mark: an ear made of two round strokes. The outer stroke is the ear's rim, the inner one its inner fold.
import { g, spline, cl } from './kit.js';
const arc = (cx, cy, r, a, b, n = 9) => Array.from({ length: n }, (_, i) => { const t = (a + (b - a) * i / (n - 1)) * Math.PI / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; });
// both are listed in the direction they are drawn (anticlockwise)
export const OUTER = spline([[-34, 84], [-8, 71], [14, 50], [36, 28], [55, 5], ...arc(4, -28, 62, 8, -180, 11)], 10);
export const INNER = spline([[-58, 40], [-34, 30], [-14, 12], [2, -6], [4, -26]], 10);
export const SW = 40;
export const path = (P) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
const part = (P, a, b) => { const n = P.length - 1; return P.slice(Math.floor(cl(a) * n), Math.max(Math.floor(cl(a) * n) + 1, Math.ceil(cl(b) * n) + 1)); };
export function mark(fill, a = [0, 1], b = [0, 1]) { // 176 x 190 units around 0,0; a, b = drawn range of the outer and inner stroke
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = SW; g.strokeStyle = fill;
  if (a[1] > a[0]) { path(part(OUTER, ...a)); g.stroke(); } if (b[1] > b[0]) { path(part(INNER, ...b)); g.stroke(); } g.restore();
}

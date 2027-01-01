// The outline of the shoe: everything the 3D model is lofted from. x runs from toe (-) to heel (+), y up, z towards the wearer's outer side.
import { cl, lerp, smooth } from './kit.js';
export const LEN = 4.27, HALF = LEN / 2;
// A smooth curve through [u, value] pairs (Catmull-Rom on uneven steps, slopes limited).
export function through(pts) {
  const n = pts.length, d = pts.map((p, i) => (i < n - 1 ? (pts[i + 1][1] - p[1]) / (pts[i + 1][0] - p[0]) : 0)), m = pts.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  return (u) => { let i = 0; while (i < n - 2 && u > pts[i + 1][0]) i++; const a = pts[i], b = pts[i + 1], w = b[0] - a[0], t = cl((u - a[0]) / w), t2 = t * t, t3 = t2 * t; return a[1] * (2 * t3 - 3 * t2 + 1) + b[1] * (3 * t2 - 2 * t3) + m[i] * w * (t3 - 2 * t2 + t) + m[i + 1] * w * (t3 - t2); };
}
const outer = through([[0, .62], [.08, .7], [.2, .84], [.32, .88], [.5, .77], [.66, .69], [.82, .68], [.92, .66], [1, .64]]);
const inner = through([[0, .7], [.08, .78], [.2, .88], [.32, .82], [.5, .62], [.66, .6], [.82, .65], [.92, .64], [1, .62]]);
// Round both ends of the footprint: 0 at the very tip.
const ends = (u, a, b) => Math.sqrt(1 - (1 - cl(u / a)) ** 2.3) * Math.sqrt(1 - (1 - cl((1 - u) / b)) ** 2.5);
export const half = (u, side) => .87 * (side > 0 ? outer(u) : inner(u)) * ends(u, .2, .11);
export const X = (u) => -HALF + u * LEN;

export const SHAPES = {
  court: {
    sole: through([[0, .5], [.2, .5], [.6, .5], [1, .52]]), lift: (u) => .1 * (1 - smooth(cl(u / .3))) + .05 * smooth(cl((u - .82) / .18)), bulge: 1.045,
    top: through([[0, .72], [.05, .84], [.14, .9], [.25, 1.0], [.33, 1.12], [.46, 1.42], [.58, 1.7], [.64, 1.72], [.72, 1.5], [.8, 1.43], [.9, 1.56], [1, 1.8]]),
    edge: through([[0, 0], [.3, 0], [.34, .1], [.45, .19], [.6, .24], [.72, .36], [.84, .41], [.93, .38], [1, .34]]), tongue: 2.07, loop: false,
  },
  runner: {
    sole: through([[0, .42], [.2, .42], [.45, .44], [.62, .56], [.8, .72], [1, .74]]), lift: (u) => .12 * (1 - smooth(cl(u / .24))) + .06 * smooth(cl((u - .88) / .12)), bulge: 1.05,
    top: through([[0, .5], [.05, .66], [.14, .78], [.26, .98], [.36, 1.22], [.5, 1.62], [.6, 1.9], [.65, 1.92], [.73, 1.62], [.82, 1.5], [.92, 1.78], [1, 1.98]]),
    edge: through([[0, 0], [.32, 0], [.36, .08], [.46, .16], [.6, .22], [.72, .34], [.84, .39], [.93, .35], [1, .3]]), tongue: 2.3, loop: true,
  },
  chunk: {
    sole: through([[0, .46], [.16, .47], [.34, .5], [.5, .44], [.66, .72], [.8, .78], [1, .8]]), lift: (u) => .11 * (1 - smooth(cl(u / .2))) + .05 * smooth(cl((u - .9) / .1)), bulge: 1.07,
    top: through([[0, .6], [.05, .78], [.14, .9], [.26, 1.06], [.36, 1.26], [.5, 1.6], [.6, 1.84], [.65, 1.85], [.73, 1.6], [.82, 1.52], [.92, 1.72], [1, 1.9]]),
    edge: through([[0, 0], [.32, 0], [.36, .1], [.46, .18], [.6, .24], [.72, .36], [.84, .41], [.93, .37], [1, .32]]), tongue: 2.18, loop: false,
  },
};
export const bez = (a, b, c, d, t) => { const m = 1 - t; return m * m * m * a + 3 * m * m * t * b + 3 * m * t * t * c + t * t * t * d; };
// A point on the upper: u along the shoe, k from the sole (0) to the top edge (1), side +1 or -1.
export function upper(S, u, k, side) {
  const w = half(u, side) * .955, b = S.sole(u) - .03, round = ends(u, .09, .045), T = b + (S.top(u) - b) * lerp(round, 1, smooth(cl(u - .5) * 2)), e = Math.min(S.edge(u) * ends(u, .01, .07), w * .98), open = smooth(cl((u - .3) / .12)), h = T - b;
  return [X(u), bez(b, b + h * .45, T - h * lerp(.02, .3, open), T, k), side * bez(w, w * 1.035, lerp(w * .66, e + (w - e) * .62, open), e, k)];
}

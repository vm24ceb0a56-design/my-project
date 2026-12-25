// Frames 428 to 602: "We run the full funnel", the square hops over its letters, then the list. It is the full stop of every word it brings.
import { g, DARK, WHITE, key, seg, fill, alpha, at } from './kit.js';
import { line, rise, morph, box } from './type.js';
import { T, square } from './copy.js';
const LIFT = [[472.3, 0], [472.7, .02], [473, .09], [473.5, .3], [474, .64], [474.5, .85], [475, .955], [476, 1]];
// big: baseline of the word at full size, small: its place in the list, enter / fold: when it comes and when it steps back
const ROWS = [{ big: 486, small: 420.5, enter: 479.85, fold: 507.13 }, { big: 563.5, small: 479.8, enter: 509.85, fold: 529.4 }, { big: 622.7, small: 539, enter: 532.35, fold: 552.3 },
  { big: 682, small: 598.2, enter: 554.8, fold: 573.85 }, { big: 741.3, enter: 576.5, fold: 1e9 }];
const goUp = (f, t) => 34 * Math.max(0, f - t) ** 2.2;
const leaving = (T_, y, f, t) => { const d = goUp(f, t); if (d > T_.size * 1.1) return; if (!d) return line(T_, y, WHITE); box(T_, y, () => line(T_, y - d, WHITE), .3); };
export function funnel(f) {
  fill(DARK);
  if (f < 480) {
    if (f < 472.2) { rise(T.runSmall, 532, WHITE, f, 431.8, 0, { rate: 1.1 }); rise(T.funnel, 667, WHITE, f, 438.05); } else {
      const k = key(f, LIFT), s = 1 + (48 / 119 - 1) * k, d = 40 * Math.max(0, f - 472.15) ** 2;
      if (d < 34) box(T.runSmall, 532, () => line(T.runSmall, 532 - d, WHITE));
      alpha(1 - seg(f, 473, 474.9), () => at(79 + 70 * k - 79 * s, 667 - 420 * k, s, () => line(T.funnel, 0, WHITE)));
    }
  }
  if (f > 473) {
    if (f < 599.4) { rise(T.runHead, 199.5, WHITE, f, 473.4, 0); rise(T.fullFunnel, 247, WHITE, f, 473.4, 0, { drop: 34 }); } else { leaving(T.runHead, 199.5, f, 599.5); leaving(T.fullFunnel, 247, f, 599.55); }
    ROWS.forEach((r, i) => {
      const L = T.list[i], n = L.big.L.length - 1; if (f < r.enter) return;
      const full = seg(f, r.fold - 1.5, r.fold - .3);
      if (f < r.fold - 1.6) rise(L.big, r.big, WHITE, f, r.enter, 0, { to: n, drop: 118 });
      else if (i === 4) { if (f < 599.4) line(L.big, r.big, WHITE, n); } else if (f < 599.4) morph(L.big, r.big, L.small, r.small, WHITE, f, r.fold, { alphaOf: (l) => (l.i === n ? full : 1) });
      if (f >= 599.4 && i < 4) leaving(L.small, r.small, f, 599.6 + i * .15);
    });
  }
  if (f < 599.4) square.ring(g, f, .1); square.draw(g, f);
}
// the last word goes up behind the first number
export function growOut(f) {
  ROWS.slice(0, 4).forEach((r, i) => leaving(T.list[i].small, r.small, f, 599.6 + i * .15)); leaving(T.runHead, 199.5, f, 599.5); leaving(T.fullFunnel, 247, f, 599.55);
  const d = 1.9 * goUp(f, 600.05), L = T.list[4].big; if (d < 130) box(L, 741.3, () => { g.save(); g.translate(0, -d); line(L, 741.3, WHITE, 4); g.restore(); });
}

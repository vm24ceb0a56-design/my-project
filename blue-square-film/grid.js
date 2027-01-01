// Frames 600 to 738: the square doubles again and again until the screen is full, ripples run through the field, and it opens on the wall.
import { g, DARK, WHITE, PAPER, W, H, seg, key, smooth, out, alpha, fill, rr } from './kit.js';
import { set, line, NUM } from './type.js';
import { multiply } from './square.js';
import { square } from './copy.js';
import { growOut } from './funnel.js';
import { SLOW } from './time.js';
import { wall, FLOOR } from './wall.js';
const STARTS = [608, 616, 623, 631, 638, 646, 653, 661, 669.05], SIDES = [51, 45.3, 40.2, 34.8, 29.3, 24.5, 20.6, 16.4, 14.6];
const STAGES = SIDES.map((side, i) => ({ t: STARTS[i], axis: i === 8 ? 'xy' : i % 2 ? 'y' : 'x', side })); STAGES.side0 = 53.5;
const COUNTS = ['2', '4', '8', '16', '32', '64', '128', '256', '512', '1,500+'];
// second ring, measured: how strong it is and how far it has run
const FORCE = [[707, 0], [708, .8], [709, 1.35], [710, 1.75], [712, 2.1], [714, 2.3], [716, 2.7], [718, 3], [720.92, 3.5]], FRONT = [[709.4, 0], [712, 125], [714, 235], [716, 330], [718, 440], [720, 525], [722, 595], [724, 660], [727, 750]];
// the cells jump to nearly the full pitch at 721; the slow cut lets the eye follow it
const FULL = SLOW ? [719.9, 721.4] : [720.96, 720.98];
const PAD = [0, 0, 60, 127, 127, 127, 127, 146, 146, 200]; // half width of the calm zone around the number
let N = [], CAP = [];
export function setGrid() {
  N = COUNTS.map((t, i) => { const a = set(t, { size: 100, weight: 500, fam: NUM, x0: 0, track: -.01 }), w = a.x1; return set(t, { size: 100, weight: 500, fam: NUM, x0: 360 - w / 2, ...(i === 9 ? { x0: 205, x1: 516 } : { track: -.01 }) }); });
  CAP = [set('stores', { size: 18.2, weight: 500, x0: 334, x1: 387 }), set('stores designed', { size: 18.2, weight: 500, x0: 290, x1: 430 })];
}
const bump = (r, at, w) => Math.exp(-(((r - at) / w) ** 2));
export function grid(f) {
  fill(DARK); if (f > 722.4) alpha(seg(f, 722.2, 726.6), () => wall(f, false));
  if (f < 603) growOut(f);
  let stage = 0; STAGES.forEach((s, i) => { if (f >= s.t) stage = i + 1; });
  const blue = square.at(f);
  if (f > 601.6 && f < 735) {
    const { cells, side, home } = multiply(f, STAGES, [[360, 320], [360, 960]], W, H), late = stage === 9;
    // the blue cell keeps its place in the field; from the last split on it leaves a hole behind
    let mine = null, best = 1e9; const bx = late ? 483.75 : blue.x, by = late ? 830 : blue.y; for (const c of cells) { const h = home(c), d = Math.hypot(h[0] - bx, h[1] - by); if (d < best) { best = d; mine = c; } }
    g.fillStyle = PAPER; const twin = f < 607 ? out(f - 601.6, 1.75) : 1;
    for (const c of cells) {
      if (c === mine) continue; let [x, y] = c, w = side, h = side;
      if (f < 607) { y = 320 + 230 * (1 - twin); w = h = side * twin; }
      if (late && f > 694) {
        const r = Math.hypot(x - 483, y - 832), a = seg(f, 695, 712), full = smooth(seg(f, ...FULL)), wave = 1.8 * a * bump(r, 48 * (f - 694.8), 85) + (key(f, FORCE) + 2 * full) * bump(r, key(f, FRONT), 115 + 15 * full) + 6 * seg(f, 721.2, 722) * (1 - seg(f, 722.9, 723.7)) * bump(r, 0, 58); // two rings, sent out by the square's landings, and the light patch around it
        const s = side + (19.7 - side) * full + wave;
        const rc = Math.hypot(x - 360, y - 660), t = 721.45 + rc / 205 + 1.3 * bump(r, 0, 85), k = f > t ? Math.exp(-.5 * (f - t)) * (1 - seg(f, 726.5, 729.5)) : 1; // then they shrink from the middle outwards
        w = h = s * k; w = Math.min(w, 22.6); h = Math.min(h, 20.1);
      }
      if (w > .3) g.fillRect(x - w / 2, y - h / 2, w, h);
    }
  }
  if (f > 600.7) number(f, stage);
  if (f < 731) square.draw(g, f);
}
export function number(f, stage) {
  const a = f < 610 ? seg(f, 600.7, 601.6) : 1 - seg(f, 734.6, 738); if (a <= 0) return;
  g.save(); if (f > 724.5) { g.beginPath(); g.rect(0, 0, W, FLOOR); g.clip(); }
  alpha(a, () => {
    const w = PAD[stage]; if (w) rr(360 - w, 573, w * 2, 174, 8, DARK);
    line(N[stage], 687, WHITE); line(CAP[stage === 9 ? 1 : 0], 726, WHITE);
  });
  g.restore();
}

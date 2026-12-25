// Frames 194 to 320: fourteen client marks. The square is the full stop (or the dot of an i) of each one and drafts guide lines around it.
import { g, BLUE, INK, WHITE, LIGHT, W, seg, out, fill, at, alpha, clip } from './kit.js';
import { line, set, NUM } from './type.js';
import { T, square } from './copy.js';
import { heading } from './intro.js';
import { MARKS } from './logos.js';
import { SLOW } from './time.js';
// [first frame, square x, y, side at rest]
export const REST = [[194, 428, 575, 27.1], [217, 552, 641, 24.2], [224, 459.4, 584.8, 10.2], [232, 600, 601.4, 14.5], [239, 203.4, 547.6, 13], [247, 587, 616.7, 23.4],
  [255, 586.7, 610, 10.2], [258.5, 598.4, 610, 16.8], [262, 480.5, 681.5, 22.5], [266, 601.6, 603.7, 10.5], [270, 565.8, 595.2, 14.7], [273.5, 599.2, 589.7, 14.5],
  [277, 599.4, 616.2, 15.9], [285, 599.2, 617.5, 17]];
const SECOND_I = [244.3, 464.7, 547.4, 13.2]; // the fifth mark has two i's: the square jumps from one dot to the other
let LABELS = [];
export function setClients() {
  LABELS = MARKS.map((m, i) => { const n = set(String(i + 1).padStart(2, '0'), { size: 32, weight: 500, fam: NUM, x0: 82, track: 0 }); return [n, set(m.label, { size: 18.6, weight: 500, x0: n.x1 + 13, track: -.012 })]; });
}
function guides(f, [t, x, y, s], since) {
  const a = (.13 + .17 * Math.exp(-(f - since) * .35)) * (1 - seg(f, 289, 292.2)), r = (17 + 2.6 * s) * (1 + .06 * Math.exp(-(f - since) * .5));
  if (a <= 0) return;
  alpha(a, () => {
    g.strokeStyle = BLUE; g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
    const q = g.createLinearGradient(0, 378, 0, 792); [[0, '00'], [.08, 'ff'], [.92, 'ff'], [1, '00']].forEach(([o, h]) => q.addColorStop(o, BLUE + h));
    g.strokeStyle = q; g.beginPath(); g.moveTo(x, 378); g.lineTo(x, 792); g.stroke();
    g.strokeStyle = BLUE; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
  });
}
export function clients(f) {
  fill(LIGHT); heading(f);
  let i = REST.length - 1; while (i > 0 && f < REST[i][0]) i--;
  const on = f >= 193.9;
  if (on && f < 292.4) {
    const R = i === 4 && f >= SECOND_I[0] ? SECOND_I : REST[i], dt = f - REST[i][0]; guides(f, R, R[0]);
    alpha(1 - seg(f, 291.6, 292.4), () => {
      // the slow cut keeps the long first rest alive
      const s = 1 + .045 * Math.exp(-.5 * dt) + (SLOW && i === 0 ? .0018 * dt : 0); at(360, 602, s, () => { g.translate(-360, -602); g.fillStyle = g.strokeStyle = '#030204'; MARKS[i].draw(f - (SECOND_I[0] - 1.1)); });
      clip(60, 900, 600, 44, () => { const y = 934 + 40 * (1 - out(dt + .1, 1.5)); line(LABELS[i][0], y, INK); line(LABELS[i][1], y - .4, INK); });
    });
  }
  const p = square.at(f);
  square.ring(g, f, .17 * (1 - seg(f, 288, 291))); square.draw(g, f);
  const a = seg(f, 289.4, 291.6) * (1 - seg(f, 306.7, 307.9)); // the square opens as a card with the name on it
  if (a > 0) at(p.x, p.y + 20.5 * p.s / 291, p.s / 291, () => alpha(a, () => line(T.boxName, 0, WHITE)));
}

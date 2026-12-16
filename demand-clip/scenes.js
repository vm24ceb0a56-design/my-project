// "That is why electronics skills are in such high demand." with the bar-chart element's motion, no numbers or labels,
// at the element reel's 1.7x clock so it drops straight into fx-elements.
import { g, V, seg, lerp, ioCub, heat } from './lib.js';
import * as E from './elements.js';

const PAPER = '#17131F', SPEED = 1.7, F = '800 74px Inter';
const flat = (c) => () => { g.fillStyle = c; g.fillRect(-200, -200, 2320, 1480); };
const vals = [.34, .5, .44, .62, .56, .72, .64, .8, .74, .88, .82, 1];

const SHOTS = [{ dur: 7.0, bg: flat('#F1EEFA'), draw: (u) => {
  // only the line and the graphic: no numbers, titles or axis labels
  heat('That is why', 200, 420, F, u, .9, { cps: 30, fin: PAPER, paper: true });
  heat('electronics skills', 200, 510, F, u, 1.3, { cps: 30, fin: PAPER, paper: true });
  heat('are in such', 200, 600, F, u, 1.9, { cps: 30, fin: PAPER, paper: true });
  E.riseType('high demand.', 200, 708, '800 92px Inter', u, 2.4, { col: V });
  E.barChart(900, 860, 880, 620, vals, u, .2, { ink: PAPER, bar: PAPER, acc: V, line: '#4F46E5', labels: false, trend: vals.map((v, i) => .2 + i * .055 + .05 * Math.sin(i * 1.7)) });
} }];

export const SC = SHOTS.map((s) => {
  const dur = s.dur / SPEED;
  return {
    dur, trans: null, vig: .25, ev: [],
    cam: (u) => ({ z: lerp(1, 1.03, ioCub(seg(u, 0, dur))) }),
    draw: (u) => { s.bg(u * SPEED); s.draw(u * SPEED); },
    texts: [],
  };
});

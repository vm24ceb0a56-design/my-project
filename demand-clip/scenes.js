// "That is why electronics skills are in such high demand." on the odometer / bar-chart element (+312%),
// at the element reel's 1.7x clock so it drops straight into fx-elements.
import { g, V, inkA, seg, lerp, ioCub, heat } from './lib.js';
import * as E from './elements.js';

const PAPER = '#17131F', SPEED = 1.7, F = '800 54px Inter';
const flat = (c) => () => { g.fillStyle = c; g.fillRect(-200, -200, 2320, 1480); };
const vals = [.34, .5, .44, .62, .56, .72, .64, .8, .74, .88, .82, 1];

const SHOTS = [{ dur: 8.0, bg: flat('#F1EEFA'), tag: 'odometer · barChart · riseType', draw: (u) => {
  heat('DEMAND — ELECTRONICS SKILLS', 205, 250, '700 18px Mono', u, .2, { cps: 40, fin: inkA(.6) });
  E.odometer(312, 200, 410, 150, u, .4, { col: PAPER, sufCol: V });
  heat('growth in demand', 205, 460, '500 18px Mono', u, 1.2, { cps: 40, fin: inkA(.5) });
  // the line lands where the donut sat: typed in, then "high demand." rises in the accent
  heat('That is why', 205, 620, F, u, 2.4, { cps: 30, fin: PAPER, paper: true });
  heat('electronics skills', 205, 686, F, u, 2.8, { cps: 30, fin: PAPER, paper: true });
  heat('are in such', 205, 752, F, u, 3.4, { cps: 30, fin: PAPER, paper: true });
  E.riseType('high demand.', 205, 830, '800 66px Inter', u, 3.9, { col: V });
  E.barChart(880, 860, 900, 500, vals, u, 1.0, { ink: PAPER, bar: PAPER, acc: V, line: '#4F46E5', title: 'DEMAND FOR ELECTRONICS SKILLS', trend: vals.map((v, i) => .2 + i * .055 + .05 * Math.sin(i * 1.7)) });
} }];

let acc = 0;
export const SC = SHOTS.map((s) => {
  const dur = s.dur / SPEED, tc0 = acc; acc += dur;
  return {
    dur, trans: null, vig: .25, ev: [],
    cam: (u) => ({ z: lerp(1, 1.03, ioCub(seg(u, 0, dur))) }),
    draw: (u) => { s.bg(u * SPEED); s.draw(u * SPEED); },
    hud: (u) => E.reelHud(u, { tag: `└ ${s.tag}`, tc0, col: inkA(.7), dot: '#4C1D95' }),
    texts: [],
  };
});

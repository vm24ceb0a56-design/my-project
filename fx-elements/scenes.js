// Element kit demo: one shot per in-scene animation, each tagged with the function that draws it.
// The elements live in ../ai-electronics/elements.js; every call below is a ready-to-copy example.
import { g, INK, V, V2, VD, wA, inkA, seg, lerp, ioCub, stage, heat } from './lib.js';
import * as E from './elements.js';

const PAPER = '#17131F';
const grad = (a, b) => () => { const gr = g.createLinearGradient(0, 0, 1920, 1080); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(-200, -200, 2320, 1480); };
const flat = (c) => () => { g.fillStyle = c; g.fillRect(-200, -200, 2320, 1480); };
const dark = () => stage({ grid: 0, light: .7 });

const SHOTS = [];
const shot = (dur, trans, bg, draw, tag, light = false) => SHOTS.push({ dur, trans, bg, draw, tag, light });

shot(4.8, { type: 'ink', h: .6, at: [1290, 585], col: '#0B0814' }, grad('#C4B5FD', '#7C3AED'), (u) => { // letters
  heat('MOTION KIT  ——  2026', 386, 360, '700 20px Mono', u, .2, { cps: 40, fin: inkA(.75) });
  const col = (i) => (i === 6 ? INK : PAPER);
  if (u < 2.0) E.riseType('SIGNAL.', 380, 600, '900 230px Inter', u, .3, { col });
  else E.weightWave('SIGNAL.', 380, 600, 230, u, 2.0, { dur: 1.9, col });
  E.wipeIn('ai in electronics', 1360, 700, 'italic 84px Serif', u, 1.0, { col: INK, align: 'right' });
}, 'riseType · weightWave · wipeIn', true);

shot(5.6, { type: 'slices', h: .3 }, dark, (u) => E.tileWave(u, 0), 'tileWave · orb');

shot(1.8, { type: 'glitch', h: .25 }, flat('#E9E3FF'), (u) => E.chromaSlam('EVERY', 960, 640, '280px Black', u, .15, { col: PAPER }), 'chromaSlam', true);

shot(2.0, { type: 'slices', h: .3 }, grad('#2E1065', '#4C1D95'), (u) => {
  E.echoWall('SINGLE', '170px Black', u, 0, { rows: 7, y0: 150, gap: 150 });
  E.flickerWord('SINGLE', 960, 620, '230px Black', u, .25, { col: '#FFFFFF' });
}, 'echoWall · flickerWord');

shot(2.4, { type: 'defocus', h: .5 }, grad('#4F46E5', '#7C3AED'), (u) => {
  E.viewfinder(470, 380, 980, 330, u, .1, { tl: '1920 × 1080', br: '60 FPS' });
  E.stripAssemble('FRAME', 960, 660, '240px Black', u, .3, { col: '#FFFFFF' });
}, 'viewfinder · stripAssemble');

shot(3.2, { type: 'flash', h: .14, cols: [V, '#F1EEFA'] }, dark, (u) => {
  E.blurIn('on purpose.', 960, 600, 'italic 190px Serif', u, .2, { align: 'center' });
  E.swash(600, 1320, 650, u, 1.1);
}, 'blurIn · swash');

shot(6.2, { type: 'blocks', h: .5 }, flat('#F1EEFA'), (u) => {
  heat('ENGAGEMENT — Q3', 205, 250, '700 18px Mono', u, .2, { cps: 40, fin: inkA(.6) });
  E.odometer(312, 200, 410, 150, u, .4, { col: PAPER, sufCol: V });
  heat('vs. last quarter', 205, 460, '500 18px Mono', u, 1.2, { cps: 40, fin: inkA(.5) });
  E.donut(330, 760, 120, 78, u, 1.7, { ink: PAPER, track: inkA(.08), label: 'RETENTION' });
  const vals = [.34, .5, .44, .62, .56, .72, .64, .8, .74, .88, .82, 1];
  E.barChart(820, 860, 960, 500, vals, u, 1.0, { ink: PAPER, bar: PAPER, acc: V, line: '#4F46E5', title: 'MONTHLY REACH', trend: vals.map((v, i) => .2 + i * .055 + .05 * Math.sin(i * 1.7)) });
}, 'odometer · donut · barChart', true);

shot(6.2, { type: 'radial', h: .5 }, dark, (u) => E.particleMorph(960, 540, u, 0, { callout: '640 NEEDLES · seed 0.42' }), 'particleMorph');

shot(5.0, { type: 'iris', h: .6 }, grad('#3B0764', '#6D28D9'), (u) => E.uiCard(u, .1), 'uiCard');

shot(6.0, { type: 'ink', h: .5, at: [960, 540], col: '#0B0814' }, grad('#A78BFA', '#6D28D9'), (u) => E.blobDots(960, 540, u, .1), 'blobDots (superformula)');

shot(3.6, { type: 'fade', h: .5 }, dark, (u) => E.lockup('AI × Electronics', 'motion kit', 'EVERY FRAME, ON PURPOSE.', 960, 560, u, .2), 'lockup');

shot(3.4, null, dark, (u) => E.dotDrop(960, 500, 'ai × electronics /// motion kit', u, .1), 'dotDrop');

const SPEED = 1.2; // every shot plays on a 1.2x clock (rendered, not retimed, so each frame stays smooth)
let acc = 0;
export const SC = SHOTS.map((s, i) => {
  const dur = s.dur / SPEED, tc0 = acc; acc += dur;
  const col = s.light ? inkA(.7) : wA(.75), scene = `ELEMENT ${String(i + 1).padStart(2, '0')} / ${SHOTS.length}`;
  return {
    dur, trans: s.trans && { ...s.trans, h: s.trans.h / SPEED }, vig: s.light ? .25 : .6, ev: [],
    cam: (u) => ({ z: lerp(1, 1.03, ioCub(seg(u, 0, dur))) }),
    draw: (u) => { s.bg(u * SPEED); s.draw(u * SPEED); },
    hud: (u) => E.reelHud(u, { scene, tag: `└ ${s.tag}`, tc0, col, dot: s.light ? VD : V2 }),
    texts: [['tag' + i, s.tag, 0, dur, [80, 1000, 900, 1030], true]],
  };
});

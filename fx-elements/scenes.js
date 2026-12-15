// Element kit demo: one shot per in-scene animation, each tagged with the function that draws it.
// The elements live in ../ai-electronics/elements.js; every call below is a ready-to-copy example.
import { g, INK, V, V2, VD, wA, inkA, seg, lerp, ioCub, stage, heat } from './lib.js';
import * as E from './elements.js';
import * as D from './editorial.js';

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

// editorial collage: three paper cards drifting at different speeds; each card's content is f(u, w, h)
const collage = (cards) => (u) => cards.forEach(([fn, fill], i) =>
  D.card(200 + i * 520, [130, 70, 170][i] - u * (6 + i * 4), 470, 800, (w, h) => fn(u, w, h), { fill: fill || D.PAPER }));
const ink = D.INKD, title = 'italic 900 118px Display';

shot(4.4, { type: 'blocks', h: .45 }, flat('#140F22'), collage([
  [(u, w) => { D.barcode(36, 34, 150, 44, u, .1); D.crossGrid(44, 300, 380, 240, u, .3); heat('Signal', 40, 250, title, u, .3, { cps: 12, fin: ink, paper: true });
    E.blurIn('Clean', 46, 292, '400 30px Display', u, .9, { col: D.INKD + '99' }); D.tagPop('AI-filtered', 128, 292, '700 24px Display', u, 1.3); D.bodyCopy(44, 600, 330, 4, u, 1.0); }],
  [(u, w, h) => D.dropBand(300, 110, h * .55, u, .1, { over: (col) => { E.blurIn('too many', 120, 150, 'italic 400 34px Display', u, .3, { col });
    E.riseType('PARTS', 36, 270, 'italic 900 104px Display', u, .7, { col }); D.ghostSnap('CHAOS', 36, 370, 'italic 900 104px Display', u, 1.2, { col }); } })],
  [(u, w, h) => { E.blurIn('your board finally  in one', w / 2, 420, '400 26px Display', u, .2, { col: ink, align: 'center', stagger: .02 });
    D.trackIn('FRAME', w / 2, 505, '700 84px Display', u, .8, { track: .1 }); D.wedge(w, h, u, 1.2); }],
]), 'card · tagPop · ghostSnap · trackIn · wedge · barcode');

shot(4.4, { type: 'blocks', h: .45 }, flat('#140F22'), collage([
  [(u, w, h) => { g.strokeStyle = 'rgba(245,243,255,.1)'; g.lineWidth = 1.5; g.beginPath(); g.arc(w * .2, h * .55, 420, 0, 7); g.stroke();
    E.blurIn('It never', w - 40, 120, '400 24px Inter', u, .2, { col: 'rgba(245,243,255,.8)', align: 'right' });
    D.trackIn('SLEEPS', w / 2, 400, '700 62px Display', u, .4, { col: INK, track: .2 }); D.trackIn('LEARNS', w / 2, 478, '700 62px Display', u, 1.1, { col: V2, track: .2 });
    D.bodyCopy(70, 640, 330, 4, u, 1.4, { col: 'rgba(245,243,255,.4)' }); }, D.NIGHT],
  [(u, w, h) => { D.dropBand(180, 110, h * .6, u, .1, { text: 'what if?' }); D.trackIn('ALL TESTS IN ONE', w / 2, 560, '700 26px Display', u, .8, { track: .06 });
    E.riseType('PLACE', 40, 680, title, u, 1.1, { col: ink }); }],
  [(u) => D.labelBurst(235, 420, [['DESIGN', -130, -180], ['TEST', 140, -110], ['REPAIR', -20, 210]], u, .2)],
]), 'trackIn · dropBand · labelBurst');

shot(4.4, { type: 'blocks', h: .45 }, flat('#140F22'), collage([
  [(u) => { D.crossGrid(40, 40, 400, 120, u, .1); D.elbowLabel('Some', 'DESIGN', 'it', 60, 250, 330, u, .2, { ty: 330 });
    D.puzzle(235, 420, 120, u, .5); D.elbowLabel('Some', 'DEBUG', 'it', 60, 600, 300, u, 1.2, { ty: 500 }); D.bodyCopy(44, 700, 380, 3, u, 1.6); }],
  [(u, w) => { D.sparkles([[380, 150, 22], [90, 560, 16]], u, .2); D.tickerBand('TRACK DEFECTS', 300, w, u, .3); D.crossGrid(40, 420, 400, 300, u, .6, { step: 46 }); }],
  [(u, w) => D.spreadType('SILICON', 'CHIP', w / 2, 420, '700 70px Display', '500 24px Display', u, .3)],
]), 'elbowLabel · puzzle · tickerBand · spreadType');

shot(4.4, { type: 'fade', h: .5 }, flat('#140F22'), collage([
  [(u, w) => { D.tagPop('Which one are you?', w / 2, 120, '700 26px Display', u, .2, { align: 'center' }); D.crossGrid(60, 190, 350, 380, u, .1);
    D.bigGlyph('?', w / 2, 400, '900 330px Display', u, .5); D.barcode(130, 640, 210, 70, u, 1.0, { seed: 3 }); }],
  [(u) => { D.sparkles([[120, 220, 46], [380, 160, 30], [340, 620, 60], [90, 670, 24]], u, .1);
    E.blurIn('meet', 150, 330, 'italic 400 46px Display', u, .4, { col: ink }); E.riseType('NEURACHIP', 34, 420, 'italic 900 62px Display', u, .8, { col: ink }); }],
  [(u, w) => { D.tagPop('Human or AI', w / 2, 150, '700 28px Display', u, .2, { align: 'center' }); D.puzzle(w / 2 + 60, 360, 110, u, .5, { a: V, b: ink });
    heat('Everyone gets the', w / 2, 560, '600 30px Inter', u, 1.1, { cps: 16, align: 'center', fin: ink, paper: true }); D.tagPop('SAME', w / 2, 618, '800 30px Inter', u, 2.3, { bg: ink, align: 'center' }); }],
]), 'tagPop · bigGlyph · sparkles · barcode');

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

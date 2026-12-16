// Element kit demo: one shot per in-scene animation, each tagged with the function that draws it.
// The elements live in ../ai-electronics/elements.js; every call below is a ready-to-copy example.
import { g, INK, V, V2, VD, wA, inkA, seg, lerp, ioCub, stage, heat } from './lib.js';
import * as E from './elements.js';
import * as D from './editorial.js';
import { laserWrite } from './laser.js';
import { liquidMetal } from './liquid.js';
import { keyhole, DUR as KEY_DUR, CUT as KEY_CUT } from './keyhole.js';
import { orbit, DUR as ORBIT_DUR } from './orbit.js';

const PAPER = '#17131F';
const grad = (a, b) => () => { const gr = g.createLinearGradient(0, 0, 1920, 1080); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(-200, -200, 2320, 1480); };
const flat = (c) => () => { g.fillStyle = c; g.fillRect(-200, -200, 2320, 1480); };
const dark = () => stage({ grid: 0, light: .7 });

const SHOTS = [];
const shot = (dur, trans, bg, draw, tag, light = false) => SHOTS.push({ dur, trans, bg, draw, tag, light });

// keyhole intro plays at real speed: its timing is physics (gravity throw, measured tap and burst), so undo the reel clock (keep in step with SPEED)
shot(KEY_DUR * 1.7, { type: 'fade', h: .4 }, () => {}, (v) => keyhole(g, v / 1.7), 'keyhole · impact frames · beam burst', (v) => v / 1.7 < KEY_CUT); // light HUD ink on cream, white after the cut to the dark beams
// Orbit logo reveal also plays at real speed (its timing is the dot's speed curve and the hits), black throughout so the HUD stays white
shot(ORBIT_DUR * 1.7, { type: 'fade', h: .4 }, () => {}, (v) => orbit(g, v / 1.7), 'orbit · dot trace · shockwave · impact frames · beam burst');

shot(4.8, { type: 'ink', h: .6, at: [1290, 585], col: '#0B0814' }, grad('#C4B5FD', '#7C3AED'), (u) => { // letters
  heat('MOTION KIT  ——  2026', 386, 360, '700 20px Mono', u, .2, { cps: 40, fin: inkA(.75) });
  const col = (i) => (i === 6 ? INK : PAPER);
  if (u < 2.0) E.riseType('SIGNAL.', 380, 600, '900 230px Inter', u, .3, { col });
  else E.weightWave('SIGNAL.', 380, 600, 230, u, 2.0, { dur: 1.9, col });
  E.wipeIn('ai in electronics', 1360, 700, 'italic 84px Serif', u, 1.0, { col: INK, align: 'right' });
}, 'riseType · weightWave · wipeIn', true);

shot(5.6, { type: 'slices', h: .3 }, () => stage({ grid: .4, light: .8 }), (u) => {
  laserWrite('Written by light', 960, 480, 160, u, .3, { font: 'italic', align: 'center', cps: 7 });
  laserWrite('AI × ELECTRONICS', 960, 690, 100, u, 2.8, { font: 'black', align: 'center', cps: 9 });
}, 'laserWrite');

shot(7.6, { type: 'fade', h: .4 }, () => stage({ grid: .25, light: .6 }), (u) => liquidMetal('Liquid Logic', u, .2), 'liquidMetal');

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

// editorial slides: the poster-template elements laid out across the full 16:9 frame
const ink = D.INKD, paper = flat(D.PAPER), night = flat(D.NIGHT), body = '500 17px Inter';
const scaled = (x, y, k, fn) => { g.save(); g.translate(x, y); g.scale(k, k); fn(); g.restore(); };

shot(3.2, { type: 'blocks', h: .45 }, paper, (u) => {
  D.barcode(160, 150, 230, 60, u, .1); D.crossGrid(1040, 200, 720, 640, u, .2, { step: 48 });
  heat('Signal', 150, 560, 'italic 900 270px Display', u, .3, { cps: 12, fin: ink, paper: true });
  E.blurIn('Clean', 166, 650, '400 48px Display', u, .9, { col: ink + '99' }); D.tagPop('AI-filtered', 300, 650, '700 40px Display', u, 1.3);
  D.bodyCopy(166, 790, 640, 4, u, 1.1, { font: body });
}, 'tagPop · barcode · crossGrid · bodyCopy', true);

shot(3.2, { type: 'smear', h: .4, dir: 1 }, paper, (u) => {
  D.dropBand(620, 190, 1080, u, .1, { over: (col) => {
    E.blurIn('too many', 330, 260, 'italic 400 64px Display', u, .3, { col });
    E.riseType('PARTS', 150, 520, 'italic 900 230px Display', u, .6, { col });
    D.ghostSnap('CHAOS', 150, 760, 'italic 900 230px Display', u, 1.1, { col }); } });
  D.sparkles([[1500, 300, 60], [1700, 720, 34], [1320, 820, 22]], u, .3); D.bodyCopy(1240, 480, 480, 5, u, 1.0, { font: body });
}, 'dropBand (knockout) · riseType · ghostSnap', true);

shot(3.0, { type: 'flash', h: .14, cols: [V, D.PAPER] }, paper, (u) => {
  E.blurIn('your board finally  in one', 960, 430, '400 46px Display', u, .2, { col: ink, align: 'center', stagger: .02 });
  D.trackIn('FRAME', 960, 600, '700 190px Display', u, .7, { track: .1 }); D.wedge(1920, 1080, u, 1.2);
}, 'trackIn · wedge', true);

shot(3.2, { type: 'slices', h: .3 }, night, (u) => {
  g.strokeStyle = 'rgba(245,243,255,.1)'; g.lineWidth = 1.5; g.beginPath(); g.arc(380, 700, 760, 0, 7); g.stroke();
  E.blurIn('It never', 1760, 200, '400 36px Inter', u, .2, { col: 'rgba(245,243,255,.8)', align: 'right' });
  D.trackIn('SLEEPS', 960, 520, '700 130px Display', u, .4, { col: INK, track: .2 }); D.trackIn('LEARNS', 960, 680, '700 130px Display', u, 1.1, { col: V2, track: .2 });
  D.bodyCopy(160, 900, 560, 3, u, 1.4, { font: body, col: 'rgba(245,243,255,.4)' });
}, 'trackIn');

shot(3.4, { type: 'blocks', h: .45 }, paper, (u) => {
  scaled(520, 560, 1.7, () => D.labelBurst(0, 0, [['DESIGN', -150, -170], ['TEST', 170, -110], ['REPAIR', -20, 190]], u, .2));
  D.dropBand(1180, 150, 470, u, .4, { text: 'what if?', font: 'italic 40px Display' });
  D.trackIn('ALL TESTS IN ONE', 1255, 640, '700 44px Display', u, 1.0, { track: .06 });
  E.riseType('PLACE', 1000, 840, 'italic 900 210px Display', u, 1.3, { col: ink });
}, 'labelBurst · dropBand · riseType', true);

shot(3.4, { type: 'ink', h: .5, at: [960, 470], col: D.PAPER }, paper, (u) => {
  D.crossGrid(120, 120, 1680, 160, u, .1, { step: 52 });
  D.elbowLabel('Some', 'DESIGN', 'it', 260, 380, 820, u, .2, { ty: 450, font: '500 34px Mono' });
  D.puzzle(960, 560, 210, u, .5);
  D.elbowLabel('Some', 'DEBUG', 'it', 260, 840, 1065, u, 1.1, { ty: 740, font: '500 34px Mono' });
  D.tickerBand('TRACK DEFECTS', 920, 1920, u, 1.3, { h: 96, font: 'italic 800 56px Display' });
}, 'elbowLabel · puzzle · tickerBand', true);

shot(3.4, { type: 'leak', h: .5 }, paper, (u) => {
  D.tagPop('Which one are you?', 480, 230, '700 40px Display', u, .2, { align: 'center' }); D.crossGrid(220, 290, 520, 520, u, .1);
  D.bigGlyph('?', 480, 560, '900 520px Display', u, .5); D.barcode(330, 880, 300, 80, u, 1.0, { seed: 3 });
  D.sparkles([[1180, 260, 54], [1760, 230, 34], [1680, 820, 70], [1120, 840, 26]], u, .1);
  E.blurIn('meet', 1200, 470, 'italic 400 80px Display', u, .4, { col: ink }); E.riseType('NEURACHIP', 1010, 640, 'italic 900 118px Display', u, .8, { col: ink });
}, 'tagPop · bigGlyph · barcode · sparkles', true);

shot(3.4, { type: 'fade', h: .5 }, paper, (u) => {
  D.tagPop('Human or AI', 960, 230, '700 44px Display', u, .2, { align: 'center' });
  D.spreadType('SILICON', 'CHIP', 960, 520, '700 170px Display', '500 46px Display', u, .4);
  heat('Everyone gets the', 960, 820, '600 46px Inter', u, 1.3, { cps: 18, align: 'center', fin: ink, paper: true }); D.tagPop('SAME', 960, 900, '800 46px Inter', u, 2.4, { bg: ink, align: 'center' });
}, 'tagPop · spreadType', true);

shot(3.6, { type: 'fade', h: .5 }, dark, (u) => E.lockup('AI × Electronics', 'motion kit', 'EVERY FRAME, ON PURPOSE.', 960, 560, u, .2), 'lockup');

shot(3.4, null, dark, (u) => E.dotDrop(960, 500, 'ai × electronics /// motion kit', u, .1), 'dotDrop');

const SPEED = 1.7; // every shot plays on a 1.7x clock (rendered, not retimed, so each frame stays smooth)
let acc = 0;
export const SC = SHOTS.map((s, i) => {
  const dur = s.dur / SPEED, tc0 = acc; acc += dur;
  const lit = (u) => (typeof s.light === 'function' ? s.light(u * SPEED) : s.light), scene = `ELEMENT ${String(i + 1).padStart(2, '0')} / ${SHOTS.length}`;
  return {
    dur, trans: s.trans && { ...s.trans, h: s.trans.h / SPEED }, vig: s.light ? .25 : .6, ev: [],
    cam: (u) => ({ z: lerp(1, 1.03, ioCub(seg(u, 0, dur))) }),
    draw: (u) => { s.bg(u * SPEED); s.draw(u * SPEED); },
    hud: (u) => E.reelHud(u, { scene, tag: `└ ${s.tag}`, tc0, col: lit(u) ? inkA(.7) : wA(.75), dot: lit(u) ? VD : V2 }),
    texts: [['tag' + i, s.tag, 0, dur, [80, 1000, 900, 1030], true]],
  };
});

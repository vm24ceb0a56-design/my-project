// Transition library demo: one plate per shot, each labelled with the transition that follows it.
// The transitions live in ../ai-electronics/main.js; copy a scene's `trans` line to reuse one.
import { g, INK, INK2, V, V2, VL, wA, vA, seg, lerp, ioCub, stage, txt, rr, spark, smearIn, heat } from './lib.js';

const NEXT = [
  ['slit', 'ember → laser line → light band → overexposure'], ['ink', 'a soft blob from the full stop swallows the shot'],
  ['smear', 'drain to grey, next shot slams in sideways'], ['slices', 'datamosh strips + cold flash'],
  ['hue', 'colour drifts while the next shot washes in diagonally'], ['flash', 'solid colour plates between shots'],
  ['leak', 'diagonal light leak burns to white'], ['blocks', 'mosaic tiles flip in a ragged sweep'],
  ['radial', 'rays explode, next shot opens in the eye'], ['iris', 'soft iris with a pink/blue fringe'],
];
const label = (i, light) => {
  if (i >= NEXT.length) return;
  const c = light ? 'rgba(23,19,31,.7)' : wA(.7);
  txt(`TRANSITION LIBRARY · ${String(i + 1).padStart(2, '0')}/${NEXT.length}`, 90, 90, '600 18px Mono', light ? V : V2);
  txt(`NEXT → ${NEXT[i][0]}`, 90, 990, '700 30px Mono', c); txt(NEXT[i][1], 90, 1026, '500 20px Mono', c);
};
const plate = (i, dur, trans, draw, light = false) => ({
  dur, trans, cam: (u) => ({ z: lerp(1, 1.04, ioCub(seg(u, 0, dur))) }), draw, hud: (u) => label(i, light),
  texts: i < NEXT.length ? [['n', `NEXT → ${NEXT[i][0]}`, 0, dur, [90, 960, 600, 1000], true]] : [], ev: [], vig: light ? .25 : .6,
});
const fill = (c) => { g.fillStyle = c; g.fillRect(-200, -200, 2320, 1480); };
const word = (s, col, size = 220, y = 620) => txt(s, 960, y, `${size}px Black`, col, 'center');

export const SC = [
  plate(0, 1.4, { type: 'slit', h: .7 }, (u) => { stage({ grid: .6 }); }),
  plate(1, 1.8, { type: 'ink', h: .6, at: [1262, 588] }, () => { fill('#F5F3FF'); txt('LIGHT', 1230, 620, '220px Black', '#17131F', 'right'); g.fillStyle = V; g.beginPath(); g.arc(1262, 588, 24, 0, 7); g.fill(); }, true),
  plate(2, 1.8, { type: 'smear', h: .4, dir: 1 }, () => { stage({ grid: .8 }); word('DARK', INK); }),
  plate(3, 1.8, { type: 'slices', h: .35 }, () => { fill(V); word('SMEAR', '#0B0814'); }),
  plate(4, 1.8, { type: 'hue', h: .6 }, () => {
    const gr = g.createLinearGradient(0, 0, 1920, 1080); gr.addColorStop(0, '#3B1D8F'); gr.addColorStop(1, '#1E3A8A'); g.fillStyle = gr; g.fillRect(-200, -200, 2320, 1480);
    word('FRAME', INK); g.strokeStyle = wA(.9); g.lineWidth = 5;
    for (const [x, y, dx, dy] of [[560, 360, 1, 1], [1360, 360, -1, 1], [560, 700, 1, -1], [1360, 700, -1, -1]]) { g.beginPath(); g.moveTo(x, y + dy * 50); g.lineTo(x, y); g.lineTo(x + dx * 50, y); g.stroke(); }
  }),
  plate(5, 1.8, { type: 'flash', h: .14, cols: ['#8B5CF6', '#F5F3FF'] }, () => { fill(VL); word('DRIFT', '#17131F'); }, true),
  plate(6, 1.8, { type: 'leak', h: .5 }, () => { fill('#F5F3FF'); word('FLASH', V); }, true),
  plate(7, 1.8, { type: 'blocks', h: .5 }, () => {
    stage({ grid: .5 }); txt('+312%', 420, 520, '800 150px Inter', INK);
    [.3, .45, .4, .6, .55, .7, .8, .75, .9, 1].forEach((h, i) => { g.fillStyle = i === 9 ? V : wA(.85); g.fillRect(1000 + i * 52, 760 - h * 380, 34, h * 380); });
  }),
  plate(8, 1.8, { type: 'radial', h: .5 }, (u) => {
    fill('#0B0814');
    for (let r = 0; r < 5; r++) for (let j = 0; j < 90; j++) { const a = j / 90 * Math.PI * 2 + u * .3 * (r % 2 ? 1 : -1), R = 150 + r * 38; g.fillStyle = r % 2 ? wA(.8) : vA(.9); g.fillRect(960 + Math.cos(a) * R - 2, 540 + Math.sin(a) * R - 2, 4, 4); }
  }),
  plate(9, 1.8, { type: 'iris', h: .6 }, () => {
    fill('#4C1D95'); g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 60; rr(700, 330, 520, 380, 22); g.fillStyle = '#F5F3FF'; g.fill(); g.restore();
    txt('Render queue', 750, 400, '700 34px Inter', '#17131F'); rr(750, 610, 420, 64, 12); g.fillStyle = V; g.fill(); txt('Done ✓', 960, 652, '700 26px Inter', INK, 'center');
  }),
  plate(10, 3.2, null, (u) => {
    fill('#0B0814'); stage({ grid: .3, light: .6 });
    smearIn('AI × Electronics', 760, 580, '800 96px Inter', u, .5);
    heat('EVERY FRAME, ON PURPOSE.', 760, 650, '600 22px Mono', u, 1.4, { cps: 30, fin: V2 });
  }),
];
SC[SC.length - 1].texts = [['logo', 'AI × Electronics', .5, 3.2, [760, 500, 1640, 600]], ['tag', 'EVERY FRAME, ON PURPOSE.', 1.4, 3.2, [760, 630, 1200, 660], true]];

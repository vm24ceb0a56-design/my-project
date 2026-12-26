// Frames 303-377: the laptop flies up spinning, opens on the eclipse site, "All eyes on you.", push into the white sun.
import { layer, track, clamp, lerp, seg, W, H } from '../kit.js';
import { studio } from './laptop-gl.js';
import { POSE, OPEN, DISC, ZOOM, REACH } from './laptop-data.js';

const SIZE = 70, BASE = 386, WORDS = [['All', 57, 324.7, -1], ['eyes', 151, 329.2, -1], ['on', 983, 332.7, 1], ['you.', 1079, 336.2, 1]], WIDTH = [78, 152, 78, 136];
const RISE = [[0, 46], [1.3, 42], [2.3, 31], [3.3, 24], [4.3, 16.5], [5.3, 10], [7.3, 3], [10, 0]], SHOW = [[0, 0], [.3, .08], [1.3, .36], [2.3, .68], [3.3, .88], [5, 1]], SOFT = [[0, 9], [1.3, 7], [2.3, 5], [3.3, 3.4], [4.3, 2.1], [5.3, 1.1], [7, 0]];
const LEAVE = [[340, 0], [360, -3], [364, -7], [366, -17], [367, -28], [368, -57], [369, -110], [370, -208], [371, -370]], LEAVE_R = [[340, 0], [360, 1], [364, 4], [366, 14], [367, 31], [368, 55], [369, 109], [370, 208], [371, 375]];
let gl, smear, words = [];

function load() {
  gl = studio(); smear = layer(900, 160); smear.globalCompositeOperation = 'lighter';
  words = WORDS.map(([s], i) => { const g = layer(360, 160); g.scale(1.8, 1.8); g.font = `640 ${SIZE}px "Inter Tight"`; g.letterSpacing = '0px'; const gap = (WIDTH[i] - g.measureText(s).width) / s.length; g.letterSpacing = `${gap}px`; g.fillStyle = 'rgb(253,244,241)'; g.fillText(s, 10, 62); return g.c; });
}
function drawWords(g, f) {
  if (f < 324.7 || f > 371) return; const fade = track([[365, 1], [367, .9], [368, .82], [369, .68], [370, .36], [371, 0]], f);
  WORDS.forEach(([, x, start, side], i) => {
    const age = f - start; if (age <= 0) return; const path = side < 0 ? LEAVE : LEAVE_R, a = track(path, f - .13), b = track(path, f + .13), n = clamp(Math.ceil(Math.abs(b - a) / 1.5), 1, 24), soft = track(SOFT, age);
    g.filter = soft > .15 ? `blur(${(soft * 1.5).toFixed(2)}px)` : 'none';
    const at = x - 10 + (a + b) / 2, top = BASE - 62 + track(RISE, age), shown = fade * track(SHOW, age);
    if (n === 1) { g.globalAlpha = shown; g.drawImage(words[i], at, top, 200, 160 / 1.8); return; }
    smear.clearRect(0, 0, 900, 160); smear.globalAlpha = 1 / n;
    for (let j = 0; j < n; j++) smear.drawImage(words[i], 250 + ((j + .5) / n - .5) * (b - a) * 1.8, 0);
    g.globalAlpha = shown; g.drawImage(smear.c, at - 250 / 1.8, top, 500, 160 / 1.8);
  }); g.filter = 'none'; g.globalAlpha = 1;
}
const poseAt = (t) => { const [x, y, z, px, py, pz] = track(POSE, t); return [x, y, z, px, py, pz * track(ZOOM, t)]; };
function draw(g, f) {
  const shutter = track([[318, .11], [324, .1], [325, .13], [326, .06], [328, .08], [330, .1], [345, .1], [366, .07], [372, .08]], f);
  const edge = (t) => gl.corners(poseAt(t), track(OPEN, t), track(ZOOM, t)), a = edge(f - shutter), b = edge(f + shutter); let shift = 0; a.forEach((p, i) => { shift = Math.max(shift, Math.hypot(p[0] - b[i][0], p[1] - b[i][1])); });
  const n = f < 309.3 ? 0 : f > 325 && f < 327.6 ? clamp(Math.ceil(shift / 1.6), 1, 30) : clamp(Math.ceil(shift / 2.6), 1, 18), shots = Array.from({ length: n }, (_, i) => { const t = n === 1 ? f : f + lerp(-shutter, shutter, (i + .5) / n); return { pose: poseAt(t), open: track(OPEN, t), zoom: track(ZOOM, t), disc: track(DISC, f) }; });
  gl.draw({ f, shots, lid: track([[309.4, [0, 0, 0]], [310, [36, 35, 38]], [311, [80, 76, 78]], [312, [94, 89, 90]], [316, [95, 90, 89]], [318, [90, 83, 83]], [320, [84, 76, 77]], [322, [77, 71, 70]], [323, [74, 68, 67]], [324, [61, 55, 52]], [325, [52, 39, 32]], [327, [50, 38, 30]]], f),
    top: track([[309.4, [0, 0, 0]], [310, [34, 32, 34]], [312, [88, 82, 80]], [316, [92, 85, 82]], [320, [78, 69, 63]], [323, [74, 66, 60]], [325, [72, 58, 47]], [329, [72, 54, 41]], [350, [66, 48, 34]], [366, [66, 48, 35]], [370, [66, 48, 35]], [371, [72, 56, 45]], [373, [92, 84, 80]]], f),
    sun: track([[360, 0], [362, .16], [364, .5], [366, .84], [368, 1]], f), stage: track([[330, 0], [340, 1], [350, 2], [360, 3], [362, 3.16], [364, 3.5], [366, 3.84], [368, 4], [370, 4], [371, 5], [372, 6], [373, 7], [374, 8], [375, 9]], f), mirror: track([[328, -.012], [330, -.022], [340, -.003], [350, -.012], [360, -.012], [366, .012], [368, .02], [370, .01]], f), reach: track(REACH, f), push: track([[366, 0], [369, 1]], f),
    discCol: track([[370, [2, 1, 1]], [371, [29, 27, 28]], [372, [110, 108, 111]], [373, [193, 191, 194]], [374, [241, 239, 240]], [375, [253, 252, 253]]], f), bleach: track([[370, 0], [371, .12], [372, .5], [373, .8], [374, .95], [375, 1]], f), white: track([[373, 0], [374, .3], [375, .77], [376, 1]], f),
    slit: track([[323.1, 0], [324, 1.2], [324.9, 0]], f), lit: clamp((f - 323.2) / 1.2), haze: track([[309.3, 0], [310, .2], [311, .5], [324, .5], [326, .74], [328, 1]], f), rim: track([[325, .014], [329, .012], [335, .005], [360, .005], [368, .0165], [376, .018]], f), logo: seg(f, 309.6, 311.2), word: track([[326.2, 0], [327, .3], [328, .74], [329, .93], [330, 1], [370, 1], [371, .3], [371.8, 0]], f), nav: track([[326, .95], [327, .95], [328, .95], [330, 1], [370, 1], [371, .22], [371.8, 0]], f) });
  g.drawImage(gl.canvas, 0, 0, W, H); drawWords(g, f);
}
export const scenes = [{ from: 303, to: 377, z: 0, load, draw }];

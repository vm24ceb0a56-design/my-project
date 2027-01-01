// Frames 104-191: cursor, typing, the prompt box in perspective, the orange ring, the button that opens as a portal.
import { layer, track, clamp, lerp, seg, smooth, W, H } from '../kit.js';
import { painter } from './prompt-gl.js';
import { pose, matrix, invert, project, RING, RING_ON, LIGHT, PORTAL, CURSOR, TEXT, STARTS, BEAM } from './prompt-data.js';

const A = { x: -500, y: -100, w: 545, h: 180 }, B = { x: 100, y: -8, w: 427, h: 114 }; // the two content areas, box units
const ga = layer(16, 16), gb = layer(16, 16), rgb = (c, a = 1) => `rgba(${c.map(Math.round)},${a})`;
const TINT = [[0, [140, 78, 26]], [.6, [178, 104, 40]], [1.1, [226, 146, 68]], [2, [242, 176, 108]], [3, [250, 205, 156]], [4, [252, 228, 205]], [5, [253, 240, 234]]];
const SIDE = [[157, 0], [158, 13], [159, 29], [160, 43], [161, 55], [162, 62], [164, 65], [166, 62], [169, 59], [173, 59], [175, 60], [177, 60.5], [179, 61.2], [180, 60], [181, 56], [182, 53], [183, 40]];
const ROUND = [[158, .22], [164, .26], [168, .3], [170, .34], [172, .41], [174, .465], [176.5, .5]];
const FACE = [[158, [225, 165, 60]], [160, [234, 157, 46]], [170, [230, 151, 40]], [174, [243, 167, 48]], [177, [247, 174, 55]]];
let gl, letters = [], size = 45;

function measure() {
  ga.font = `500 ${size}px "Inter Tight"`; ga.letterSpacing = '0px';
  const raw = ga.measureText(TEXT).width, gap = (498 - raw) / TEXT.length; ga.letterSpacing = `${gap}px`;
  letters = [...TEXT].map((c, i) => ({ c, x: ga.measureText(TEXT.slice(0, i + 1)).width - ga.measureText(c).width })); letters.gap = gap;
}
const stage = (g, area, k) => { const w = Math.ceil(area.w * k), h = Math.ceil(area.h * k); if (g.c.width !== w || g.c.height !== h) { g.c.width = w; g.c.height = h; } else { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); } g.setTransform(k, 0, 0, k, -area.x * k, -area.y * k); };

function drawText(f, k) {
  stage(ga, A, k); ga.font = `500 ${size}px "Inter Tight"`; ga.letterSpacing = '0px'; ga.lineCap = 'round';
  let head = STARTS.findIndex((s) => s > f); head = head < 0 ? 27 + .7 * clamp((f - 147.6) / 1.4) : head - 1 + (head ? (f - STARTS[head - 1]) / (STARTS[head] - STARTS[head - 1]) : 0);
  letters.forEach(({ c, x }, i) => {
    if (c === ' ' || f < STARTS[i]) return;
    const age = f - STARTS[i], up = 1 - smooth(clamp(age / 1.9)), d = Math.min(head - i + .42, age * 1.05 + .5);
    ga.globalAlpha = lerp(.93, 1, clamp(age / 1.2)); ga.filter = up > .25 ? `blur(${(up * .45 * k).toFixed(2)}px)` : 'none'; ga.fillStyle = rgb(track(TINT, d)); ga.fillText(c, -484 + x, -28.7 + up * 5);
  });
  ga.filter = 'none'; ga.globalAlpha = seg(f, 111, 116) * .9; ga.strokeStyle = 'rgb(232,226,228)'; ga.lineWidth = 2.1; ga.beginPath(); ga.moveTo(-479.5, 52.5); ga.lineTo(-457.5, 52.5); ga.moveTo(-468.5, 41.5); ga.lineTo(-468.5, 63.5); ga.stroke(); ga.globalAlpha = 1;
}
function drawPill(f, k) {
  stage(gb, B, k); gb.lineCap = gb.lineJoin = 'round'; const on = track([[134, 1], [166, 1], [169, .75], [172, .42], [175, .26], [178, .16], [183, .12], [190, .1]], f);
  gb.globalAlpha = on * .95 * (1 - seg(f, 171, 177)); gb.fillStyle = 'rgb(41,38,44)'; gb.beginPath(); gb.roundRect(117, 26.5, 252, 53, 13); gb.fill();
  gb.globalAlpha = on; gb.textBaseline = 'alphabetic'; const word = (s, x, w, weight, c) => { gb.font = `${weight} 27px "Inter Tight"`; gb.letterSpacing = '0px'; gb.letterSpacing = `${(w - gb.measureText(s).width) / s.length}px`; gb.fillStyle = c; gb.fillText(s, x, 62.4); };
  word('Website', 137, 94, 600, 'rgb(250,244,246)'); word('Custom', 244.5, 89, 400, 'rgb(152,143,148)');
  gb.strokeStyle = 'rgb(150,142,147)'; gb.lineWidth = 1.8; gb.beginPath(); gb.moveTo(345, 51.5); gb.lineTo(349, 55.5); gb.lineTo(353, 51.5); gb.stroke();
  const wave = 1 - seg(f, 156.2, 158); if (wave > 0) { gb.globalAlpha = wave; gb.strokeStyle = 'rgb(176,168,173)'; gb.lineWidth = 1.9; const n = lerp(.8, 1, wave); [4, 12, 8, 14, 18, 5].forEach((h, i) => { const x = 462.5 + (i - 2.5) * 5.6 * n; gb.beginPath(); gb.moveTo(x, 52.5 - h * n / 2); gb.lineTo(x, 52.5 + h * n / 2); gb.stroke(); }); }
  const s = track(SIDE, f); if (s < 1 || f < 157.3 || f >= 182.99) return; gb.globalAlpha = 1; gb.fillStyle = rgb(track(FACE, f)); gb.beginPath(); gb.roundRect(462.5 - s / 2, 52.5 - s / 2, s, s, s * track(ROUND, f)); gb.fill();
  const a = s * lerp(.17, .2, seg(f, 160, 176)); gb.globalAlpha = seg(f, 158, 159.5); gb.strokeStyle = 'rgb(255,250,238)'; gb.lineWidth = s * .057; gb.beginPath(); gb.moveTo(462.5, 52.5 + a); gb.lineTo(462.5, 52.5 - a); gb.moveTo(462.5 - a * .88, 52.5 - a * .12); gb.lineTo(462.5, 52.5 - a); gb.lineTo(462.5 + a * .88, 52.5 - a * .12); gb.stroke();
}
const cursorX = (f) => { const m = matrix(pose(f)), sx = track(CURSOR, f) - 638, Y = -45.5; return (sx * (m[7] * Y + m[8]) - m[1] * Y - m[2]) / (m[0] - sx * m[6]); };

function draw(g, f) {
  const m0 = matrix(pose(f)), a = matrix(pose(f - .17)), b = matrix(pose(f + .17)); let shift = 0;
  for (const [x, y] of [[-480, 0], [0, 0], [520, 0]]) { const p = project(a, x, y), q = project(b, x, y); if (p[0] > -200 && p[0] < 1476) shift = Math.max(shift, Math.hypot(p[0] - q[0], p[1] - q[1])); }
  const n = clamp(Math.ceil(shift / 1.3), 1, 14), k = Math.min(6.4, 1.62 / m0[8]); drawText(f, k); if (f > 133) drawPill(f, Math.min(5, k));
  const mats = Array.from({ length: n }, (_, i) => invert(matrix(pose(n === 1 ? f : f + lerp(-.17, .17, (i + .5) / n)))));
  const on = f < 146.6 ? 1 : f > 151.4 && f < 161.7 ? 1 : 0, smear = f < 105 ? 1 - seg(f, 104, 105) : 0;
  gl.draw({ f, rim: track([[180, 1], [182, .7], [183, .25], [190, .2]], f), button: project(m0, 462.5, 52.5), glow: track([[183, 1.03], [186, .8], [190, .6]], f), mats, inv: invert(m0), areas: [A, B], canvases: [ga.c, gb.c], ring: track(RING, f), ringOn: track(RING_ON, f), light: track(LIGHT, f), flash: f >= 182.99, portal: f >= 182.99 ? track(PORTAL, f) : [0, 1, 0, 0, 0],
    box: track([[108.5, 0], [111, .06], [113, .24], [115, .6], [117, .88], [120, 1]], f), beam: track(BEAM, f), beamOn: track([[112, 0], [117, .15], [120, .4], [121, .62], [122, .95], [124, 1.05], [126, .95], [130, .95], [144, .9], [148, .85], [154, .85], [156, .85], [157, 1], [161, .85], [168, .6], [173, .4], [177, .55], [180, .5], [183, .15], [186, 0]], f),
    halo: track([[118, .2], [122, 1], [126, .9], [134, .85], [148, .85], [156, .85], [157, 1], [162, .8], [170, .4], [174, .15], [190, 0]], f), cursor: [cursorX(f), on, smear, track([[104, 1], [105, 1], [112, 1], [118, .88], [124, .86], [140, .8], [146, .7], [152, .4], [157, .5]], f)] });
  g.drawImage(gl.canvas, 0, 0, W, H);
}
export const scenes = [{ from: 104, to: 191, z: 3, load() { measure(); gl = painter(); }, draw }];

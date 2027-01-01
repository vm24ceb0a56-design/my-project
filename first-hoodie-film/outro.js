// Frames 742-839: a thread runs in, traces the brand name, jumps over it while the letters fill, and signs the last line.
import { g, key, cl, seg, lerp, width } from './kit.js';
import { paper, ribbon, pathLen, curve, rgb } from './type.js';
import { word, write, put } from './script.js';
const NAME = [...'LOAFMOTH'], N = NAME.length, FULL = 978, CX = 620, BASE = 350, FACE = '1000px "Krona One"', STEP = 1.22 * 9 / (N - 1); // settled at frame 839
const RED = [238, 50, 14], LINE = 'rgb(206,70,44)';
const SPAN = [[749, 664], [751, 690], [756, 725], [761, 762], [766, 799], [772, 850], [777, 878], [782, 902], [790, 922], [800, 939], [810, 952], [825, 967], [839, 978]];
let L;
const letters = () => (L ||= (() => { const f = FACE, w = NAME.map((c) => width(c, f)), t = w.reduce((a, b) => a + b, 0) + 14 * (N - 1); let x = 0; return { total: t, box: NAME.map((ch, i) => { const o = { ch, x, w: w[i] }; x += w[i] + 14; return o; }) }; })());
// place of a letter around the moment it turns black: up while it is only an outline, a dip, then home
const HOP = [[-9, -26], [-4.4, -34], [-3, -26], [-1.6, 0], [-.3, 32], [.8, 34], [1.8, 16], [2.8, 2], [3.6, -2], [5, 0]];
const drawAt = (i) => 749 + i * STEP, redAt = (i) => 752.4 + i * STEP, inkAt = (i) => 756.2 + i * STEP;
function name(f) {
  const { total, box } = letters(), sx = FULL / total, sy = sx; // width and height of the settled word
  g.save(); g.scale(sx, sy); g.font = FACE; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'miter';
  box.forEach(({ ch, x, w }, i) => {
    const d = f - drawAt(i); if (d <= 0) return; const px = total / FULL, hop = i === 0 ? key(f - inkAt(0) - 1.2, HOP.map(([a, b]) => [a, a < -2 ? 0 : b])) : key(f - inkAt(i) - 1.2, HOP);
    g.save(); g.translate(x, hop / sy * .72); const r = (f - redAt(i)) / 2.5, k = (f - inkAt(i)) / 2.4;
    if (r < 1) { const a = 1 - seg(r, .75, 1), T = 7600, q = cl(d / 3.4); g.globalAlpha = a; g.strokeStyle = LINE; g.lineWidth = 4.6 * px; g.setLineDash([T * q, T]); g.strokeText(ch, 0, 0); g.setLineDash([]); g.globalAlpha = 1; }
    if (r > 0) { const e = lerp(-.05, 1.5, cl(r)), S = (o) => cl(o / 1.5), q = g.createLinearGradient(-w * .1, -900, w * 1.25, -260); q.addColorStop(0, rgb(RED)); q.addColorStop(S(e - .34), rgb(RED)); q.addColorStop(S(e - .2), 'rgb(244,120,22)'); q.addColorStop(S(e - .08), 'rgb(246,176,44)'); q.addColorStop(S(e), 'rgba(248,200,110,0)'); g.fillStyle = r >= 1 ? rgb(RED) : q; g.fillText(ch, 0, 0); }
    if (k > 0) { const e = lerp(-.05, 1.5, cl(k)), S = (o) => cl(o / 1.5), q = g.createLinearGradient(-w * .2, 60, w * 1.1, -940); q.addColorStop(0, '#151517'); q.addColorStop(S(e - .3), '#151517'); q.addColorStop(S(e - .16), 'rgb(70,0,24)'); q.addColorStop(S(e - .05), 'rgba(190,4,30,.9)'); q.addColorStop(S(e), 'rgba(238,50,14,0)'); g.fillStyle = k >= 1 ? '#151517' : q; g.fillText(ch, 0, 0); }
    g.restore();
  });
  g.restore();
}
const IN = [[-60, 600], [80, 575], [170, 508], [268, 400], [290, 346], [262, 318], [205, 350], [183, 410], [205, 455], [255, 468], [300, 440], [316, 385]];
const OVER = [[312, 196], [360, 174], [465, 138], [560, 120], [678, 113], [786, 124], [875, 146], [958, 183], [1040, 234], [1095, 252], [1130, 243], [1138, 215], [1100, 187], [1040, 195]];
const UNDER = [[1020, 385], [1030, 420], [1064, 474], [1141, 516], [1187, 490], [1200, 455], [1185, 418], [1143, 410], [1057, 444], [966, 488], [834, 503], [695, 468], [600, 432], [532, 428], [470, 455], [440, 490]];
// [frame, tail, head] in the length of the raw points
const RUN = [
  [IN, 839, [[742.4, 0, 0], [743, 0, 175], [744, 10, 355], [745, 40, 455], [746, 60, 585], [747, 125, 725], [748, 290, 815], [749, 480, 839], [750, 640, 839], [751, 800, 839], [752, 839, 839]], 12.5, -14],
  [OVER, 998, [[752.4, 0, 0], [753, 0, 55], [754, 0, 95], [755, 5, 165], [756, 55, 261], [757, 95, 379], [758, 100, 488], [759, 145, 580], [760, 270, 671], [761, 430, 768], [762, 640, 860], [763, 850, 938], [764, 945, 998], [765, 998, 998]], 10, 40],
  [UNDER, 1114, [[769.4, 0, 0], [770, 0, 22], [771, 0, 62], [772, 8, 112], [773, 14, 190], [774, 16, 270], [775, 17, 312], [776, 19, 325], [777, 28, 335], [778, 40, 345], [779, 75, 361], [780, 140, 395], [781, 215, 453], [782, 270, 554], [783, 318, 687], [784, 405, 830], [786, 610, 1000], [788, 815, 1060], [790, 970, 1110], [792, 1114, 1114]], 12, -22],
];
function threads(f) {
  for (const [pts, len, K, w, dy] of RUN) { if (f <= K[0][0] || f >= K[K.length - 1][0]) continue; const c = curve(pts.map(([x, y]) => [x, y + dy])), k = pathLen(c) / len; ribbon(c, key(f, K.map((q) => [q[0], q[1]])) * k, key(f, K.map((q) => [q[0], q[2]])) * k, w, { tail: .32, head: .1, c0: [232, 70, 26], c1: [236, 60, 24] }); }
  if (f > 751.6 && f < 757.6) for (let i = 0; i < 4; i++) { const a = -2.2 - i * .42, u = seg(f, 751.6, 757.6), r = 16 + 46 * (1 - (1 - u) ** 2) + i * 3, l = 9 * (1 - u) + 1.5; g.save(); g.translate(262 + Math.cos(a) * r, 240 + Math.sin(a) * r * .8); g.rotate(a); g.fillStyle = `rgba(228,${96 + i * 22},40,${1 - seg(u, .6, 1)})`; g.beginPath(); g.ellipse(0, 0, l, 2.2 * (1 - u) + .8, 0, 0, 7); g.fill(); g.restore(); }
}
const PEN = [[0, [246, 176, 80]], [60, [240, 140, 44]], [170, [232, 92, 36]], [320, [224, 54, 31]]];
let starts;
function line(f) { // written with a hot tip; the full stop is dropped in afterwards
  if (f < 791) return; const W = word('ten'); starts ||= W.pts.filter((p) => p.start).map((p) => p.s); const s = starts;
  const tip = key(f + .5, [[791, 20], [792, 210], [793, 420], [794, s[1] - 90], [795, s[1] + 60], [796, s[2] + 90], [797, s[2] + 230], [798, s[2] + 330], [799, s[2] + 500], [800, s[3] + 30], [801, s[4] + 150], [802, s[6] + 60], [803, s[6] + 330], [804, s[8] + 20], [805, s[9] + 120], [806, s[10] + 60], [808, s[11] + 40], [810, s[12] + 130], [812, s[13] + 40], [814, s[14] + 130], [816, s[15] - 2], [819, s[15] + 420]]);
  const size = 498 / 2158 * 400, x = 408 - 129 / 400 * size, y = 541; const cool = 1 - .985 * seg(f, 815.5, 818.2); put(write('ten', Math.min(tip, f < 818.8 ? s[15] - 2 : 1e5), PEN.map(([d, c]) => [d * cool, c]), 16), x, y, size); // the last letter cools down before the full stop lands
  const u = seg(f, 815.4, 818.9); if (u > 0 && u < 1) { const r = 5.6 * seg(f, 815.4, 817), v = seg(f, 817, 818.9); g.fillStyle = `rgba(214,48,32,${seg(f, 815.4, 816.8)})`; g.beginPath(); g.ellipse(832 + 16 * v, 500 + 36 * v * v, r * (1 - .1 * v), r * (1 + .25 * v), 0, 0, 7); g.fill(); }
  if (f > 819.6 && f < 826) for (const [a, c] of [[-1.75, '232,110,40'], [-.95, '236,150,60'], [-.12, '232,130,60']]) { const q = seg(f, 819.6, 825.6), d = 8 + 46 * (1 - (1 - q) ** 2), l = 8 * Math.sin(Math.PI * Math.min(1, q * 1.1)) + 1; g.save(); g.translate(852 + Math.cos(a) * d, 537 + Math.sin(a) * d); g.rotate(a); g.fillStyle = `rgba(${c},${1 - seg(q, .7, 1)})`; g.beginPath(); g.ellipse(0, 0, l, 2, 0, 0, 7); g.fill(); g.restore(); }
}
export function brand(f) {
  if (f >= 742.4) threads(f); if (f < 749) return;
  const k = key(f, SPAN) / FULL, cx = key(f, [[749, 625], [766, 623], [782, 620], [839, 620]]), cy = 297; g.save(); g.translate(cx, cy); g.scale(k, k); g.translate(-CX, -cy);
  g.save(); g.translate(CX - FULL / 2, BASE); name(f); g.restore();
  line(f); g.restore();
}
export function outro(f) { paper(); brand(f); }

// Frames 0-134: "Going all in on / 100 hoodies / when you could try / just one?"
import { g, key, key2, cl, seg, lerp, at, SANS } from './kit.js';
import { hoodieT } from './hoodie.js';
import { word, write, put, ramp } from './script.js';
import { letters, HOT, CRIMSON, INK, rgb, layout, ribbon, curve, pathLen, paper } from './type.js';
import { tru } from './grade.js';
import { BLACK, NAVY, CREAM } from './tracks.js';

const LINE = [[0, 180, 325, 438], [1, 178, 325, 438], [2, 177, 328, 438], [3, 175, 336, 437], [4, 158, 316, 432], [5, 141, 292, 426], [6, 132, 270, 424], [7, 130, 252, 421], [8, 131, 241, 419], [9, 134, 234, 417], [10, 136, 230, 416], [11, 131, 222, 414], [12, 118, 214, 410], [13, 103, 205, 406], [14, 90, 195, 404], [15, 81, 181, 403], [16, 78, 169, 402], [17, 79, 163, 401], [18, 80, 158, 400], [19, 81, 156, 399.5], [21, 79, 154, 399], [30, 79, 154, 399]]; // left, size, baseline
const WAIT = [-4, -3.2, -2.7, -2.2, -1.7, 0, 5, 6.1, 7.2, 0, 12.6, 13.4, 14.2, 15, 15.9];
const FIRST = [[2, [214, 60, 40]], [3, [226, 74, 32]], [3.9, [186, 34, 34]], [5, [96, 26, 26]], [6.4, INK]], LAST = [[1.5, [232, 72, 40]], [3.4, [234, 104, 38]], [4.7, [178, 96, 32]], [5.8, [84, 50, 30]], [7, INK]];
const RISE = [[0, 560], [1, 395], [2, 268], [3, 140], [4, 38], [5, -5], [6, -16], [7, -14], [8, -7], [10, 0]], TRAIL = [[1, 60], [3, 90], [4, 88], [5, 76], [6, 62], [7, 48], [8, 36], [9, 25], [10, 14], [11.5, 0]];
const HUND = [[25, 140, 623, 548], [41, 142, 623, 548], [43, 150, 610, 546], [44, 162, 594, 542], [45, 174, 572, 534], [46, 203, 545, 526], [47, 224, 517, 517], [48, 245, 487, 508], [49, 266, 457, 499], [50, 298, 422, 492], [52, 327, 392, 482], [54, 342, 372, 476], [56, 347, 361, 473], [58, 352, 357, 471], [70, 352, 357, 471]];
const FLY = [[0, 0, 0], [1, 8, -3], [2, 16, -8], [3, 55, -27], [4, 122, -65], [5, 210, -114], [6, 317, -157], [7, 461, -184], [8, 640, -200], [9, 850, -205]];
const DIGIT = [[242, 132, 28], [240, 118, 28], [236, 68, 22], tru(237, 54, 32), tru(231, 37, 39)];

function line(f) {
  if (f > 30.5) return;
  const [x0, size0, y] = key2(f, LINE), x = x0 + 48, size = size0 * 1.09, s = 'Going all in on', track = lerp(-.075, -.05, seg(f, 5, 16));
  letters(s, { size, x, y, track, f, at: (i) => WAIT[i], stops: (i) => (i < 2 ? FIRST : i < 5 ? LAST : HOT(INK)), echo: true, from: [.12, .48, .26],
    out: (i) => { const early = i < 5 && f < 4 ? key(f, [[0, 1], [1, .55], [2, .22], [3.2, 0]]) : 0;
      if (early) return { dy: early * [-4, 6, 16, 22, 26][i], dx: early * [0, 4, 6, 10, 26][i], r: early * [-.04, .02, -.07, -.09, .1][i] };
      const o = i > 9 ? { c: ramp(CRIMSON, f - WAIT[i]) } : {}, u = Math.max(0, f - 21.3 - i * .37); if (!u) return o;
      const top = cl((26 * u * u - 130) / 300), base = o.c || INK; return { dy: -26 * u * u, r: .05 * Math.min(1, u / 3), a: 1 - cl((26 * u * u - 330) / 160), c: ramp([[0, base], [.5, i > 9 ? [200, 20, 60] : [90, 30, 36]], [1, i > 12 ? [240, 90, 40] : [190, 70, 80]]], top) }; } });
}
function digit(ch, x, w, size, y, f, i) {
  const u = f - [24.9, 26.8, 28.7][i]; if (u < 0) return;
  const dy = key(u, RISE) * size / 623, tr = key(u, TRAIL) * size / 623;
  g.save(); g.translate(x + w / 2, y + dy); g.rotate((u < 7 ? .03 * (1 - u / 7) : 0) * (i ? 1 : .6));
  if (tr > .5) for (const [q, c] of [[1, [255, 226, 178]], [.78, [250, 184, 102]], [.56, [246, 142, 60]], [.36, [232, 70, 34]], [.2, [186, 14, 58]]]) { g.fillStyle = rgb(c); g.fillText(ch, tr * q * .16, tr * q); }
  // one diagonal sheet of colour lies behind the three digits and slides towards crimson
  const t = key(f, [[26, .05], [30, .02], [33, 0], [37, .02], [41, .05], [46, .22], [50, .37], [54, .64], [58, 1.02], [70, 1.1]]), X = x + w / 2 - key2(f, HUND)[0], total = size * 1.68;
  const q = g.createLinearGradient(-X, -size * .1, -X + total, -size * .62), stop = (p, c) => q.addColorStop(cl(p), rgb(c));
  [[.0, 0], [.30, 1], [.50, 2], [.62, 3], [.80, 4]].forEach(([p, k]) => stop(p - t * .8, DIGIT[k])); if (.8 - t * .8 < 1) stop(1, DIGIT[4]);
  g.fillStyle = q; g.fillText(ch, 0, 0);
  const early = cl((34.5 - f) / 4) * (i === 1 ? .25 : 1); if (early) { g.fillStyle = `rgba(228,48,24,${early * .8})`; g.fillText(ch, 0, 0); }
  if (f < 56) { const b = g.createRadialGradient(0, -size * .02, 0, 0, -size * .02, size * .42), o = cl((56 - f) / 12) * .8; b.addColorStop(0, `rgba(238,64,20,${o})`); b.addColorStop(1, 'rgba(238,64,20,0)'); if (i) { g.fillStyle = b; g.fillText(ch, 0, 0); } }
  g.restore();
}
function hundred(f) {
  if (f < 24 || f > 74) return;
  const [x, size, y] = key2(f, HUND), font = `700 ${size}px ${SANS}`, L = layout('100', font, size, -.06);
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  if (f < 59) { g.font = font; L.forEach((l, i) => digit(l.ch, x - .031 * size + l.x, l.w, size, y, f, i)); return; }
  L.slice(1).forEach((l, i) => { const u = f - (i ? 58.8 : 62.6), [dx, dy] = key2(u, FLY), a = 1 - seg(u, 6.4, 9.4); if (a <= 0) return;
    g.save(); g.globalAlpha *= a; g.font = font; g.translate(x - .031 * size + l.x + l.w / 2 + dx, y + dy); g.rotate(.02 * u);
    const c0 = ramp([[0, DIGIT[4]], [4.2, [196, 6, 56]], [6, [234, 70, 40]], [7, [244, 160, 100]]], u), c1 = ramp([[0, DIGIT[4]], [4.4, [206, 10, 50]], [6, [240, 90, 34]], [7.4, [250, 196, 150]]], u), q = g.createLinearGradient(-l.w / 2, 0, l.w / 2, -size * .5); q.addColorStop(0, rgb(c0)); q.addColorStop(1, rgb(c1)); g.fillStyle = q; g.fillText(l.ch, 0, 0); g.restore(); });
}
const ONE = [[59, 408, 346, 251, 0], [63, 410, 346, 251, 0], [64, 418, 345, 255, -1.5], [65, 432, 333, 268, -3.2], [66, 460, 317, 285, -5], [67, 507, 301, 296, -6.4], [68, 552, 304, 294, -7], [69, 587, 308, 284, -6.8], [70, 608, 315, 255, -5.6], [71, 613, 320, 205, -4.4], [72, 613, 309, 150, -4], [73, 608, 299, 107, -4], [74, 608, 296, 85, -4]];
function numberOne(f, pose) { // the 1 leaves the line, shrinks and becomes the print on the hoodie
  if (f < 59 || f > 103.3) return;
  let [x, y, h, r] = key2(f, ONE); const k = seg(f, 73, 75);
  if (k > 0) { const [cx, cy, a, d] = pose, q = d * Math.PI / 180, lx = .012 * a, ly = -.145 * a, tx = cx + lx * Math.cos(q) - ly * Math.sin(q), ty = cy + lx * Math.sin(q) + ly * Math.cos(q); x = lerp(x, tx, k); y = lerp(y, ty, k); h = lerp(h, .325 * a, k); r = lerp(r, d - 4, k); }
  const size = h / .703, c = ramp([[63, DIGIT[4]], [70, [214, 18, 48]], [73, [214, 44, 48]], [75, [228, 104, 86]], [77, [242, 156, 130]], [79, [252, 226, 208]], [81, [255, 252, 246]]], f);
  at(x, y, 1, () => { if (f > 102) { g.beginPath(); g.rect(-h, -h, 2 * h, h * lerp(1.5, .5, seg(f, 102, 103.3))); g.clip(); } g.font = `700 ${size}px ${SANS}`; g.textAlign = 'center'; g.fillStyle = f > 102.4 ? rgb([246, 150, 110]) : rgb(c); g.fillText('1', 0, h / 2); }, r * Math.PI / 180);
}
const pose = (T, f) => key2(f, T);
function before(f) {
  if (f < 71.5 || f > 119) return;
  const s = 'when you could try', size = 63.6, starts = [...s].map((_, i) => (i < 8 ? 71.4 + i * .72 : i < 14 ? 81.4 + (i - 9) * .95 : 86.6 + (i - 15) * 1.1));
  letters(s, { size, weight: 600, x: 359 + key(f, [[72, -6], [82, -5], [92, 0], [110, 2]]), y: 124, track: -.03, f, at: (i) => starts[i], from: [.1, .42, .22],
    stops: f < 80 ? [[0, [252, 222, 205]], [1, [214, 128, 64]], [2, [112, 48, 30]], [3.2, [28, 27, 30]]] : [[0, [252, 214, 205]], [1, [214, 92, 74]], [2, [130, 34, 36]], [3.4, [28, 27, 30]]],
    out: (i) => { const u = Math.max(0, f - 113.4 - i * .14); return u ? { dy: -12 * u * u, a: 1 - cl((12 * u * u - 90) / 120), r: .03 * Math.min(u, 2) } : null; } });
}
const GO = [[0, 0], [1, -5], [2, -20], [3, -55], [4, -98], [5, -180], [6, -322], [7, -540]];
function sold(f) {
  if (f < 94.5 || f > 120) return;
  letters('just', { size: 208, weight: 600, x: 112 + key(f, [[95, 20], [98, 12], [101, 0]]), y: 458, track: -.1, f, at: (i) => 94.9 + i * .85, from: [.1, .16, .12],
    stops: [[0, [248, 190, 192]], [1.1, [214, 40, 48]], [2.2, [170, 22, 34]], [3.3, [70, 18, 22]], [5, INK]], out: (i) => ({ dx: key(f - 112 + [1.1, .75, .4, 0][i], GO) }) });
}
const THREAD = curve([[628, 336], [648, 314], [680, 315], [720, 350], [760, 385], [800, 397], [845, 390], [882, 376]]), TL = pathLen(THREAD);
export const FIRE = (end) => [[0, [230, 66, 28]], [70, [240, 150, 60]], [190, [236, 96, 36]], [330, end]];
function sampleWord(f) {
  if (f > 102.3 && f < 108) ribbon(THREAD, key(f, [[102.4, 0], [104, 18], [105, 62], [106, 158], [107, 236], [108, TL]]), key(f, [[102.4, 6], [103, 60], [104, 128], [105, 206], [106, 272], [107, TL]]), 6.5, { line: false });
  if (f > 105.8 && f < 121) { const L = word('one').len, tip = key(f, [[105.8, 0], [107, .3 * L], [108, .55 * L], [110, .86 * L], [112.6, L + 40], [114, L + 400]]), x = key(f, [[106, -24], [109, -22], [111, -13], [112, 0], [113, 13], [114, 29], [115, 48], [116, 77], [117, 133], [118, 208], [119, 309], [120, 460]]);
    g.save(); g.translate(872 + x, 449); g.rotate(-.055); put(write('one', tip, FIRE([234, 58, 27])), 0, 0, 187); g.restore(); }
}
export function opening(f) {
  paper();
  line(f); hundred(f);
  if (f > 44 && f < 87) hoodieT('cream', pose(CREAM, f)); if (f > 49 && f < 87) hoodieT('navy', pose(NAVY, f));
  const b = pose(BLACK, f);
  if (f > 69.4) hoodieT('black', b, f < 71 ? { sh: .1 } : {});
  numberOne(f, b);
  if (f > 42.3 && f < 64) { // "hoodies" brushed over the 100, with a white key line
    const L = word('hood').len, tip = key(f, [[42.6, 0], [44, .1 * L], [45, .2 * L], [46, .33 * L], [48, .54 * L], [50, .74 * L], [52, .86 * L], [54, .95 * L], [55, L + 200]]);
    const [x, y, s] = key2(f, [[42, 262, 560, 200], [44, 290, 560, 194], [46, 334, 548, 184], [48, 384, 532, 175], [50, 412, 514, 168], [53, 442, 500, 164], [56, 460, 496, 162], [60, 473, 494, 160], [61, 484, 499, 160], [62, 510, 503, 160], [63, 560, 505, 160], [64, 640, 505, 160]]);
    g.save(); g.globalAlpha = 1 - seg(f, 60.6, 63.4); g.translate(x, y); g.rotate(-.1);
    outline(tip, s); put(write('hood', tip, [[0, [150, 74, 40]], [90, [96, 52, 34]], [260, [22, 21, 22]]]), 0, 0, s); g.restore();
  }
  before(f); sold(f); sampleWord(f);
}
function outline(tip, s) { const w = write('hood', tip, [[0, [255, 253, 250]], [1, [255, 253, 250]]]); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; put(w, Math.cos(a) * 3, Math.sin(a) * 3, s); } }

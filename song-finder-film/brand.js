// Frames 309-428: the record's label becomes a blue world, two strokes of light spiral in and become the mark, the world closes to a disc, and the name comes out of it.
import { g, W, H, cl, seg, lerp, key, keys, smooth, alpha, disc, lin, rad, mode, glow, spline, canvas, on, spring, width, at } from './kit.js';
import { mesh, fold, ring } from './bg.js';
import { record } from './record.js';
import { SWELL } from './match.js';
import { OUTER, INNER, SW, mark } from './mark.js';
const RAD = Math.PI / 180;
// Each stroke rides one long guide: a sweep round the record (measured points), then the final stroke of the mark (drawn at twice its size).
const guide = (P, stroke) => { const F = stroke.map(([x, y]) => [480 + x * 2, 270 + y * 2]); return { A: spline([...P, F[0]], 24), F, n: P.length }; };
const one = guide([[700, 455], [760, 370], [776, 260], [755, 150], [700, 60], [615, 0], [530, -8], [444, 28], [400, 75], [355, 130], [306, 190], [285, 255], [290, 318], [320, 354]], INNER);
const two = guide([[400, -60], [320, 0], [238, 87], [185, 180], [163, 270], [176, 350], [208, 418], [256, 462], [312, 476], [366, 460]], OUTER);
const RIDE = [[308, 415, 219, .56], [309, 425, 224, .627], [310, 445, 236, .725], [311, 455, 247, .823], [312, 462, 255, .91], [313, 466, 255, .98], [314, 470, 255, 1]]; // the sweep grows with the record
const pt = ({ A, F, n }, u) => { const P = u < n ? A : F, k = cl(u < n ? u / n : u - n) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(k)); return [lerp(P[i][0], P[i + 1][0], k - i), lerp(P[i][1], P[i + 1][1], k - i)]; };
// head and tail along the guides: up to n = still on the sweep, then +1 for the whole final stroke
const HEAD1 = [[308, 3.2], [309, 3.9], [310, 4.8], [311, 5.6], [312, 6.2], [313, 6.65], [314, 7], [316, 7.5], [317, 8.1], [318, 9], [319, 11], [320, 12.9], [321, 14.25], [322, 14.6], [323, 14.85], [325, 15]], TAIL1 = [[308, 1.6], [309, .8], [311, .3], [313, .4], [314, .6], [315, 1.3], [316, 2.3], [317, 3.4], [318, 4.4], [319, 5.4], [320, 6.4], [321, 8.2], [322, 10], [323, 12], [324, 13.4], [325.5, 14]];
const HEAD2 = [[308.4, 2.8], [309, 3.3], [310, 4.3], [311, 5.4], [312, 6.6], [313, 8.1], [314, 9.1], [315, 9.6], [316, 10], [318, 10.13], [320, 10.26], [321, 10.34], [323, 10.53], [325, 10.74], [327, 10.93], [328.6, 11]], TAIL2 = [[308.4, 2.7], [309, 2.5], [310, 1.8], [311, 1.4], [312, 1.1], [314, 1], [316, 1.3], [318, 2], [320, 3.6], [321, 5], [322, 6.8], [323, 8.4], [324, 9.4], [325.5, 10]];
const THICK = [[308, 7], [309, 18], [310, 29], [311, 35], [312, 40], [314, 46], [316, 57], [318, 70], [320, 80]];
function sweep(G, h, t, w, even, shade, ease) { // white at the head, cooling to pale blue at the tail
  const n = 140, P = []; for (let i = 0; i <= n; i++) { const k = i / n; P.push([...pt(G, lerp(t, h, k)), w * lerp(.04 + .96 * k ** .85, 1, even) / 2]); }
  const raw = P.map(([x, y]) => [x, y]); P.forEach((p, i) => { const r = Math.min(ease, i, n - i), a = Math.floor(r); if (r <= 0) return; let x = 0, y = 0, s = 0; for (let j = -a - 1; j <= a + 1; j++) { const q = cl(r + 1 - Math.abs(j)), v = raw[cl(i + j, 0, n)]; x += v[0] * q; y += v[1] * q; s += q; } p[0] = x / s; p[1] = y / s; }); // rounds off the corner where the sweep turns into the mark
  g.lineCap = 'round'; for (let i = 0; i < n; i++) { const k = lerp(smooth(cl((i / n - .3) / .55)), 1, shade); g.strokeStyle = `rgb(${lerp(214, 255, k)},${lerp(234, 255, k)},${lerp(248, 255, k)})`; g.lineWidth = P[i][2] + P[i + 1][2]; g.beginPath(); g.moveTo(P[i][0], P[i][1]); g.lineTo(P[i + 1][0], P[i + 1][1]); g.stroke(); }
  return P;
}
const LAYER = canvas(W * 2, H * 2), HOT = canvas(W * 2, H * 2);
function strokes(f, s, cx, cy) { // s = size against the drawing size
  if (f > 329) { at(cx, cy, () => mark('#fff'), 0, 2 * s); return; }
  const w = key(f, THICK), ease = 9 * (1 - seg(f, 323, 326.5)), done = seg(f, 325, 329), runs = [], [rx, ry, rs] = keys(f, RIDE), frame = () => { g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, W, H); g.translate(rx, ry); g.scale(rs, rs); g.translate(-470, -255); };
  on(LAYER.getContext('2d'), () => { frame(); if (f > 308) runs.push(sweep(one, key(f, HEAD1), key(f, TAIL1), w, smooth(seg(f, 317.5, 320.5)), done, ease)); if (f > 308.5) runs.push(sweep(two, key(f, HEAD2), key(f, TAIL2), w, smooth(seg(f, 321, 327)), done, ease)); });
  on(HOT.getContext('2d'), () => { frame(); g.lineCap = 'round'; g.strokeStyle = '#fff'; runs.forEach((P) => { for (let i = 88; i < 140; i++) { g.lineWidth = (P[i][2] + P[i + 1][2]) * smooth(cl((i - 84) / 22)); g.beginPath(); g.moveTo(P[i][0], P[i][1]); g.lineTo(P[i + 1][0], P[i + 1][1]); g.stroke(); } }); });
  g.save(); g.globalAlpha = seg(f, 310, 313) * (1 - seg(f, 325, 329)); g.shadowColor = '#3ce6ff'; for (const b of [30, 14]) { g.shadowBlur = b * 2; g.drawImage(HOT, 0, 0, W, H); } g.restore(); // the cyan halo round the leading third
  g.save(); g.shadowColor = 'rgba(60,220,255,.45)'; g.shadowBlur = 16; g.drawImage(LAYER, 0, 0, W, H); g.restore();
}
const FOLDA = [[319, 0, 104, 60, 70, 130, 26, 200, -30, 260, -70], [321, 0, 98, 60, 66, 150, 15, 220, -30, 280, -70], [325, 0, 105, 90, 74, 240, 15, 300, 6, 350, 30], [329, 0, 120, 100, 72, 225, 22, 300, 40, 345, 75], [334, 0, 195, 110, 128, 232, 75, 310, 104, 367, 165], [336, 10, 225, 130, 150, 285, 112, 380, 130, 450, 180], [342, 30, 300, 170, 220, 320, 170, 420, 180, 500, 230]], FOLDB = [[314, 720, 330, 820, 250, 900, 190, 1010, 150], [321, 690, 330, 750, 277, 850, 190, 970, 126], [329, 570, 540, 700, 330, 800, 140, 900, 4], [336, 560, 520, 700, 400, 800, 250, 880, 120]];
const pairs = (a) => a.reduce((o, v, i) => (i % 2 ? (o[o.length - 1].push(v), o) : [...o, [v]]), []);
function world(f) {
  mesh('s6', f); ring(480, 270, key(f, [[312, 160], [318, 240], [323, 330], [330, 460]]), { c: '60,140,255', a: .32 * seg(f, 312, 315) * (1 - seg(f, 322, 328)), lw: 8, soft: 26, tw: 46, trough: .35 });
  fold(pairs(keys(f, FOLDA)), { c: '60,215,255', a: seg(f, 315, 319) * (1 - seg(f, 338, 342)), w: 130, line: 1.2 }); fold(pairs(keys(f, FOLDB)), { c: '70,150,255', a: .9 * seg(f, 313, 317) * (1 - seg(f, 336, 340)), w: 100 });
}
const DISC = [[334.4, 480, 270, 620], [335, 480, 270, 560], [336, 480, 270, 470], [337, 480, 270, 419], [338, 480, 270, 366], [339, 480, 270, 320], [340, 480, 270, 282], [341, 480, 270, 253], [342, 480, 270, 224], [343, 480, 270, 202], [344, 480, 270, 186], [345, 479, 270, 172], [347, 476, 269, 163], [349, 468, 267, 156], [350, 458, 265, 153], [351, 448, 262, 148], [352, 432, 257, 141], [353, 412, 253, 135], [354, 396, 252, 128], [355, 378, 252, 120], [356, 364, 252, 114], [357, 350, 254, 108], [358, 336, 256, 103], [359, 326, 256, 99], [360, 318, 260, 97], [361, 310, 262, 95], [362, 302, 264, 94], [363, 298, 265, 93], [364, 294, 266, 92], [366, 288, 268, 91], [369, 282, 270, 89], [376, 279, 270, 86], [385, 279, 270, 85]];
const SIZE = [[329, 1], [334, .83], [336, .76], [339, .7], [342, .585], [345, .55], [349, .54], [352, .5]];
// ---- the name: last letter first, every letter shot out of the disc, bobbing as the next one pushes it on ----
const NAME = [['H', 368.4], ['a', 362], ['r', 356], ['k', 350]], FN = '700 100px Inter', CAP = 68, GAP = 27, TR = 1.5;
let METRIC = null;
function metric() { // every letter's own width, scaled so the capital is CAP units high
  if (METRIC) return METRIC; const c = canvas(8, 8).getContext('2d'); c.font = FN; const box = (s) => { const m = c.measureText(s); return [m.actualBoundingBoxLeft, m.actualBoundingBoxRight, m.actualBoundingBoxAscent]; }, H0 = box('H')[2];
  let x = 0; const L = NAME.map(([s]) => { const [l, r] = box(s), sx = CAP / H0, w = (r + l) * sx, o = { ch: s, sx, sy: sx, l, w, x }; x += w + 5 * TR; return o; }); return (METRIC = { L, total: x - 5 * TR });
}
export function brand(f) {
  const { L, total } = metric(), endX = 480 - (85 * 2 + GAP + total) / 2 + 85, k = (480 - endX) / 201, zoom = lerp(1, .955, smooth(seg(f, 372, 428)));
  if (f < 314) {
    mesh('light2', 306); const [x, y, rx, ry, t, lab] = keys(f, SWELL); if (f < 313) { record(x, y, rx, ry, { tilt: t * RAD, hi: .12, dk: .35, lab: Math.min(lab, .37), shadow: .5, sh: [10, 16] }); mode('screen', () => { g.beginPath(); g.ellipse(x, y, rx * .98, ry * .98, 0, 0, 7); g.lineWidth = 12; g.strokeStyle = 'rgba(80,190,255,.6)'; g.stroke(); }); }
    for (let i = 6; i >= 0; i--) { g.save(); g.beginPath(); g.ellipse(x + 8, y - 2, rx * lab + i * 5, ry * lab + i * 5, 0, 0, 7); g.clip(); g.globalAlpha = (i ? .22 : 1) * seg(f, 309, 310); world(f); g.restore(); } strokes(f, 1, 480, 270); return;
  }
  if (f < 334.6) { world(f); strokes(f, key(f, SIZE), 480, 270); return; }
  mesh('light3', f); g.save(); g.translate(480, 270); g.scale(zoom, zoom); g.translate(-480, -270);
  let [x, y, r] = keys(f, DISC); x = 480 - (480 - x) * k; const ha = 1 - seg(f, 352, 365);
  if (ha > 0) { // the white halo and its thin outer rings close in with the disc
    const h = key(f, [[335, 760], [339, 560], [342, 440], [345, 372], [349, 318], [352, 280], [355, 246], [358, 214], [365, 190]]); alpha(ha, () => { g.fillStyle = rad(x, y, h * 1.16, [0, 'rgba(196,236,255,.9)'], [cl(r / h * .86), 'rgba(188,230,255,.85)'], [cl(r / h * .86 + .16), 'rgba(246,254,255,.96)'], [.74, 'rgba(255,255,255,.95)'], [.88, 'rgba(206,248,255,.5)'], [1, 'rgba(230,250,255,0)']); g.fillRect(-300, -300, W + 600, H + 600);
      for (const [q, a, w] of [[1, .7, 12], [1.27, .6, 9]]) { for (const [m, b] of [[2.4, .2], [1.5, .35], [.6, .6]]) { disc(x, y, h * q); g.strokeStyle = `rgba(255,255,255,${a * b})`; g.lineWidth = w * m; g.stroke(); } disc(x, y, h * q - 8); g.strokeStyle = `rgba(150,226,255,${.35 * a})`; g.lineWidth = 7; g.stroke(); } });
  }
  NAME.forEach(([, t0], i) => { // drawn before the disc, so each letter comes out from behind it
    const t = f - t0; if (t <= 0) return; const { ch, sx, sy, l, w, x: lx } = L[i]; let shift = 0, bob = 0, turn = 0; const ring_ = (q, a) => (q > 0 ? a * Math.exp(-q / 9) * Math.sin(q * .52) : 0);
    NAME.forEach(([, u], j) => { if (j < i) { const q = f - u; shift += .5 * (L[j].w + 7) * (1 - spring(q, .46, .7)); bob += ring_(q - 1, 7); turn += ring_(q - 1, j % 2 ? .05 : -.05); } });
    const goal = x + r + GAP + lx - shift + w / 2, from = x + r * .7, p = spring(t, .52, .72), cx = lerp(from, goal, p); bob += ring_(t, -19); turn += ring_(t, i % 2 ? .13 : -.13);
    const q = seg(t, 1.5, 6), s = lerp(.8, 1, cl(p)); at(cx, 270 + bob + CAP / 2, () => { if (q < 1) g.filter = `blur(${3.2 * (1 - q)}px)`; g.scale(sx * s, sy * s); g.font = FN; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = `rgb(${Math.round(lerp(30, 3, q))},${Math.round(lerp(92, 4, q))},${Math.round(lerp(196, 8, q))})`; g.fillText(ch, l - w / sx / 2, 0); }, turn);
  });
  g.save(); g.shadowColor = 'rgba(20,110,230,.26)'; g.shadowBlur = 60 * (1 - seg(f, 352, 366)) + 12; disc(x, y, r, '#0a6cf4'); g.restore();
  g.save(); disc(x, y, r); g.clip(); if (f < 343) world(f); const d = seg(f, 336.5, 342); alpha(d, () => { g.fillStyle = lin(x - r * .15, y - r, x + r * .15, y + r, [0, '#03b4fb'], [.42, '#0a78f6'], [1, '#0a38ee']); g.fillRect(x - r, y - r, 2 * r, 2 * r); });
  const gl = Math.sin(Math.PI * seg(f, 379, 390)); if (gl > 0) { const q = lerp(-1.3, 1.3, seg(f, 379, 390)) * r; mode('screen', () => { g.fillStyle = lin(x + q - 34, y - 14, x + q + 34, y + 14, [0, 'rgba(120,220,255,0)'], [.5, `rgba(170,236,255,${.7 * gl})`], [1, 'rgba(120,220,255,0)']); g.fillRect(x - r, y - r, 2 * r, 2 * r); }); } g.restore();
  mode('screen', () => { disc(x, y, r - .8); g.strokeStyle = `rgba(120,236,255,${.35 + .5 * (1 - seg(f, 340, 356))})`; g.lineWidth = 2; g.stroke(); });
  at(x, y, () => mark('#fff'), 0, 2 * (f < 352 ? key(f, SIZE) : r * 1.36 / 380)); g.restore();
}

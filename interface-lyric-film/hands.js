// Two simple drawn hands: smooth outlines that change shape between poses, lit from the upper right, with folds and skin grain.
import { lerp, hash, line, rad } from './kit.js';
const mix = (A, B, t) => A.map((p, i) => [lerp(p[0], B[i][0], t), lerp(p[1], B[i][1], t)]);
function outline(g, p) { // closed smooth curve through every point
  const n = p.length, at = (i) => p[(i + n) % n]; g.beginPath(); g.moveTo(...p[0]);
  for (let i = 0; i < n; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }
  g.closePath();
}
// lights: [x, y, radius, strength]; folds: lists of points
export function hand(g, p, lights, folds = [], tone = 1, blur = 1.4) {
  const c = (r, q, b, a = 1) => `rgba(${[r, q, b].map((v) => Math.min(255, v * tone) | 0).join()},${a})`;
  g.save(); g.filter = `blur(${blur}px)`; outline(g, p); g.fillStyle = c(84, 56, 41); g.fill(); g.filter = 'none'; outline(g, p); g.clip();
  for (const [x, y, r, a] of lights) { g.fillStyle = rad(g, x, y, r, [0, c(188, 146, 108, a)], [.45, c(150, 109, 79, a * .7)], [1, c(98, 66, 48, 0)]); g.fillRect(x - r, y - r, r * 2, r * 2); }
  g.filter = 'blur(5px)'; outline(g, p); g.lineWidth = 11; g.strokeStyle = 'rgba(24,12,8,.5)'; g.stroke(); // the form turns away at its edge
  g.filter = 'blur(1.3px)'; for (const f of folds) line(g, f, 'rgba(40,20,13,.42)', 2); g.filter = 'none';
  const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), x0 = Math.max(-10, Math.min(...xs)), y0 = Math.min(...ys), w = Math.min(450, Math.max(...xs)) - x0, h = Math.min(450, Math.max(...ys)) - y0;
  for (let i = 0; i < 520; i++) { g.fillStyle = i % 2 ? 'rgba(210,170,130,.07)' : 'rgba(40,20,12,.05)'; g.fillRect(x0 + hash(i * 3.1) * w, y0 + hash(i * 5.7 + 2) * h, 1.2 + hash(i) * 2.4, 1.2 + hash(i + .5) * 1.6); }
  g.restore();
}
const move = (p, dx, dy) => p.map(([x, y]) => [x + dx, y + dy]);
// left hand under the folded tablet: first a thumb tucked in, then reaching across
const LA = [[124, 206], [142, 212], [148, 250], [152, 285], [158, 320], [172, 358], [195, 395], [225, 412], [255, 400], [280, 378], [296, 359], [313, 361], [317, 380], [302, 402], [262, 440], [250, 480], [60, 480], [70, 420], [80, 365], [90, 315], [100, 270], [114, 232]];
const LB = [[134, 196], [148, 204], [155, 236], [172, 284], [200, 326], [230, 360], [262, 386], [290, 378], [325, 348], [350, 326], [368, 320], [382, 328], [382, 344], [362, 370], [320, 420], [280, 480], [80, 480], [88, 420], [82, 370], [92, 320], [104, 265], [118, 222]];
export function leftUnder(g, t, off) {
  const p = move(mix(LA, LB, t), -off, off), L = (a, b) => [lerp(a[0], b[0], t) - off, lerp(a[1], b[1], t) + off, lerp(a[2], b[2], t), a[3]];
  hand(g, p, [L([128, 250, 40, .8], [138, 240, 44, .8]), L([122, 320, 60, .7], [140, 320, 74, .8]), L([130, 400, 80, .6], [180, 390, 90, .8]), L([292, 384, 40, 1], [360, 344, 44, 1]), L([250, 420, 60, .7], [300, 395, 70, .8])],
    [[L([130, 268, 0, 0], [130, 262, 0, 0]).slice(0, 2), L([146, 272, 0, 0], [152, 264, 0, 0]).slice(0, 2)], [L([112, 312, 0, 0], [122, 318, 0, 0]).slice(0, 2), L([148, 322, 0, 0], [172, 326, 0, 0]).slice(0, 2)], [L([276, 386, 0, 0], [334, 350, 0, 0]).slice(0, 2), L([288, 404, 0, 0], [350, 372, 0, 0]).slice(0, 2)], [L([170, 380, 0, 0], [196, 350, 0, 0]).slice(0, 2), L([184, 420, 0, 0], [220, 410, 0, 0]).slice(0, 2)]], .98, 1.4 + off * .1);
}
// right hand, measured from its fingertip: reaching in with the arm behind it (RB), then closed round the edge (RA)
const RB = [[-3, 2], [8, -7], [34, 3], [92, 30], [152, 58], [250, 104], [320, 330], [200, 330], [158, 222], [118, 158], [84, 112], [56, 76], [28, 50], [6, 30], [-7, 14]];
const RA = [[0, 0], [15, -9], [33, 8], [60, 38], [94, 52], [142, 68], [142, 308], [12, 308], [12, 258], [24, 210], [34, 164], [42, 122], [26, 92], [8, 56], [-1, 20]];
export function rightHand(g, [x, y], t, blur) {
  const s = t * t * (3 - 2 * t), p = mix(RB, RA, s).map(([a, b]) => [x + a, y + b]), L = (a, b) => [x + lerp(a[0], b[0], s), y + lerp(a[1], b[1], s), lerp(a[2], b[2], s), lerp(a[3], b[3], s)], F = (a, b) => [x + lerp(a[0], b[0], s), y + lerp(a[1], b[1], s)];
  hand(g, p, [L([22, 14, 34, .95], [20, 22, 34, .95]), L([82, 58, 58, .9], [60, 74, 52, .75]), L([160, 120, 86, .7], [66, 158, 62, .5]), L([190, 230, 80, .4], [47, 238, 60, .35])],
    [[F([24, 42], [14, 50]), F([40, 12], [34, 36])], [F([62, 74], [46, 96]), F([84, 32], [76, 74])], [F([100, 124], [42, 128]), F([130, 90], [82, 128])]], .95, blur);
}
// left thumb over the corner of the open tablet
const LW = [[36, 236], [54, 225], [72, 240], [79, 280], [84, 325], [96, 372], [122, 408], [160, 480], [-40, 480], [-40, 330], [2, 318], [22, 290], [32, 258]];
export const leftCorner = (g, d, tone) => hand(g, move(LW, d, d), [[60 + d, 252 + d, 34, .95], [56 + d, 310 + d, 52, .85], [60 + d, 390 + d, 74, .7]], [[[40 + d, 276 + d], [74 + d, 272 + d]], [[34 + d, 326 + d], [80 + d, 328 + d]], [[40 + d, 380 + d], [88 + d, 384 + d]]], tone);
// left hand with the thumb on the drawing, then folded away
const TA = [[168, 235], [184, 236], [190, 252], [180, 278], [160, 306], [142, 342], [134, 384], [130, 430], [112, 480], [-20, 480], [-20, 330], [10, 260], [30, 215], [50, 195], [68, 192], [77, 210], [72, 240], [64, 276], [80, 298], [110, 284], [138, 262], [154, 246]];
const TB = [[74, 176], [88, 182], [94, 212], [94, 250], [95, 290], [100, 330], [108, 372], [112, 430], [104, 480], [-20, 480], [-20, 330], [-8, 262], [0, 218], [14, 192], [30, 186], [40, 200], [44, 232], [47, 262], [52, 270], [56, 246], [58, 212], [63, 186]];
export function thumbDown(g, t, tone) {
  const m = (a, b) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), a[3]], q = (a, b) => m([...a, 0, 0], [...b, 0, 0]).slice(0, 2);
  hand(g, mix(TA, TB, t), [m([172, 256, 36, 1], [80, 206, 34, 1]), m([130, 304, 54, .95], [76, 270, 44, .9]), m([84, 370, 86, .85], [62, 360, 80, .8]), m([52, 216, 36, .6], [22, 210, 32, .6]), m([34, 290, 60, .55], [16, 290, 50, .5])],
    [[q([150, 262], [66, 226]), q([172, 282], [90, 226])], [q([112, 288], [60, 290]), q([140, 322], [92, 294])], [q([62, 296], [46, 280]), q([92, 330], [60, 330])], [q([30, 246], [2, 246]), q([64, 248], [40, 246])]], tone, 1.4 + 3 * Math.sin(Math.min(1, t) * Math.PI));
}

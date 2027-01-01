// The fighter: an outline drawn with a brush, nothing inside it, so colour, light and smoke always show through and over the body.
import { ink, hatch, mix } from './ink.js';
// head [x, y], neck, hip, then two arms and two legs of three joints; back limb first
const P = (head, neck, hip, a, b, c, d) => ({ head, neck, hip, a, b, c, d });
export const POSE = {
  stand: P([227, 196], [226, 226], [230, 336], [[196, 240], [178, 300], [168, 350]], [[258, 240], [272, 295], [276, 340]], [[216, 340], [196, 415], [176, 493]], [[246, 340], [262, 415], [282, 491]]),
  look: P([240, 200], [234, 229], [230, 338], [[202, 243], [190, 300], [184, 352]], [[260, 243], [268, 296], [272, 336]], [[216, 342], [200, 415], [172, 494]], [[244, 342], [266, 412], [284, 491]]),
  lean: P([272, 200], [255, 226], [226, 336], [[222, 238], [208, 296], [202, 350]], [[272, 246], [266, 300], [258, 348]], [[212, 340], [204, 412], [172, 494]], [[240, 340], [270, 408], [282, 490]]),
  reach: P([300, 219], [272, 240], [222, 338], [[238, 246], [200, 290], [196, 330]], [[276, 262], [270, 312], [306, 334]], [[208, 342], [206, 415], [178, 494]], [[238, 342], [268, 410], [284, 490]]),
  coil: P([286, 258], [255, 268], [206, 356], [[222, 268], [180, 278], [176, 306]], [[258, 288], [234, 322], [278, 318]], [[192, 360], [184, 420], [172, 492]], [[222, 360], [250, 424], [288, 491]]),
  sink: P([276, 276], [244, 284], [196, 370], [[212, 286], [158, 292], [150, 322]], [[250, 304], [232, 338], [270, 336]], [[180, 374], [142, 424], [112, 493]], [[212, 374], [264, 426], [294, 491]]),
  strike: P([143, 256], [142, 288], [156, 374], [[108, 300], [100, 350], [66, 343]], [[178, 300], [230, 310], [282, 303]], [[138, 378], [96, 418], [88, 492]], [[174, 378], [238, 432], [284, 490]]),
  draw: P([170, 270], [164, 300], [166, 384], [[128, 312], [90, 330], [44, 352]], [[196, 312], [226, 318], [258, 311]], [[150, 388], [112, 420], [72, 493]], [[184, 388], [246, 414], [272, 491]]),
  load: P([247, 272], [236, 302], [222, 388], [[200, 308], [166, 306], [132, 308]], [[262, 314], [290, 344], [272, 362]], [[208, 392], [156, 450], [88, 499]], [[238, 392], [284, 422], [266, 491]]),
  buried: P([602, 300], [572, 306], [514, 384], [[540, 304], [492, 286], [442, 296]], [[582, 324], [628, 296], [690, 264]], [[500, 390], [446, 442], [374, 503]], [[532, 392], [590, 420], [640, 492]]),
  bent: P([690, 352], [662, 346], [574, 358], [[650, 330], [656, 270], [662, 214]], [[660, 362], [690, 372], [712, 340]], [[556, 356], [520, 340], [498, 286]], [[602, 372], [610, 430], [608, 492]]),
  tip: P([674, 326], [644, 326], [580, 372], [[630, 306], [596, 272], [550, 256]], [[652, 346], [664, 384], [640, 398]], [[562, 374], [556, 400], [526, 334]], [[600, 384], [616, 440], [611, 496]]),
  rise: P([660, 246], [640, 272], [594, 380], [[612, 276], [574, 292], [538, 310]], [[650, 294], [660, 336], [650, 362]], [[578, 384], [552, 424], [528, 452]], [[606, 386], [626, 436], [618, 494]]),
  step: P([622, 226], [610, 254], [590, 366], [[582, 264], [570, 318], [566, 366]], [[634, 270], [642, 320], [638, 362]], [[576, 370], [556, 432], [518, 496]], [[604, 370], [622, 430], [624, 494]]),
  after: P([574, 226], [572, 256], [576, 366], [[544, 266], [534, 322], [534, 368]], [[600, 266], [606, 322], [602, 366]], [[562, 370], [550, 432], [524, 497]], [[592, 370], [606, 430], [612, 494]]),
};
const blend = (a, b, k) => Array.isArray(a) ? a.map((v, i) => blend(v, b[i], k)) : mix(a, b, k);
export const between = (p, q, k) => Object.fromEntries(Object.keys(p).map((n) => [n, blend(p[n], q[n], k)]));
/** Pose at frame f from a list of [frame, pose name]; every drawing is held for `hold` frames. */
export function poseAt(list, f, hold = 2) { const k = Math.floor(f / hold) * hold; let i = list.findIndex(([a]) => a > k); if (i < 0) return POSE[list.at(-1)[1]]; if (!i) return POSE[list[0][1]]; const [a, p] = list[i - 1], [b, q] = list[i], x = (k - a) / (b - a); return between(POSE[p], POSE[q], x * x * (3 - 2 * x)); }

const side = (pts, w, s) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * w[i] * s, p[1] + (b[0] - a[0]) / l * w[i] * s]; });
/** All lines of the drawing, each a list of points. Lines overlap and miss each other a little, as in a fast sketch. */
export function lines(p, sway = 0, head = true) {
  const out = [], limb = (q, w, foot) => { for (const s of [1, -1]) { const c = side(q, w, s), m = [mix(c[1][0], c[2][0], .12), mix(c[1][1], c[2][1], .12)]; out.push([c[0], [mix(c[0][0], c[1][0], .5), mix(c[0][1], c[1][1], .5)], m], [[mix(c[1][0], c[0][0], .08), mix(c[1][1], c[0][1], .08)], [mix(c[1][0], c[2][0], .5), mix(c[1][1], c[2][1], .5)], c[2]]); } const [e, h] = [q[1], q[2]], l = Math.hypot(h[0] - e[0], h[1] - e[1]) || 1, ux = (h[0] - e[0]) / l, uy = (h[1] - e[1]) / l;
    if (foot) out.push([[h[0] - 7, h[1]], [h[0] + 4, h[1] + 2], [h[0] + 13, h[1]]]); else out.push([[h[0] - uy * 7, h[1] + ux * 7], [h[0] + ux * 11 - uy * 4, h[1] + uy * 11 + ux * 4], [h[0] + ux * 11 + uy * 5, h[1] + uy * 11 - ux * 5], [h[0] + uy * 7, h[1] - ux * 7]]); };
  limb(p.a, [8, 8, 5]); limb(p.c, [15, 12, 7], 1); limb(p.d, [15, 12, 7], 1);
  const [n, h, A, B] = [p.neck, p.hip, p.a[0], p.b[0]], mid = (a, b, k, o) => [mix(a[0], b[0], k) + o, mix(a[1], b[1], k)];
  out.push([[A[0] - 6, A[1] + 12], mid(A, p.c[0], .5, 10), [p.c[0][0] - 8, p.c[0][1]]], [[B[0] + 4, B[1] + 12], mid(B, p.d[0], .5, -8), [p.d[0][0] + 10, p.d[0][1]]], [[n[0] - 9, n[1] - 4], mid(n, A, .6, 0), [A[0] - 7, A[1] - 2]], [[n[0] + 9, n[1] - 4], mid(n, B, .6, 0), [B[0] + 6, B[1] - 2]]);
  limb(p.b, [8, 8, 5]);
  // round head, open at the neck, and a short scarf that flies
  const a0 = Math.atan2(n[1] - p.head[1], n[0] - p.head[0]), ring = (a, b) => Array.from({ length: 6 }, (_, i) => { const a1 = a0 + mix(a, b, i / 5); return [p.head[0] + Math.cos(a1) * 23, p.head[1] + Math.sin(a1) * 27]; });
  if (!head) return out;
  out.push(ring(.5, 3.4), ring(3.1, 5.8)); const s = [n[0] - 12, n[1] - 2], w = (x, y) => [s[0] + x * sway, s[1] + y + (1 - Math.abs(sway)) * x * -.7 * Math.sign(sway || 1)];
  out.push([[n[0] + 13, n[1] - 5], [n[0], n[1] + 3], s], [s, w(24, -6), w(48, 5), w(70, -2)], [[s[0], s[1] + 9], w(22, 8), w(46, 18), w(70, -2)]);
  return out;
}
export function fighter(g, pose, r, { c = '#0a090b', w = 3.2, sway = -.5, a = 1, dx = 0, miss = 0, head = true } = {}) { g.save(); g.translate(dx, 0); g.globalAlpha *= a; g.fillStyle = c; for (const l of lines(pose, sway, head)) { if (r() < miss) continue; ink(g, l.map(([x, y]) => [x + r(-1.3, 1.3), y + r(-1.3, 1.3)]), w * r(.7, 1.45), r, { ends: [.3, .4] }); } g.restore(); }
/** The same lines as fast diagonal shading: fine strokes that crowd together, solid black in places. */
export function hatched(g, pose, r, { len = 22, w = 1.05, sway = -.6 } = {}) {
  for (const l of lines(pose, sway)) { const a = -.95 + r(-.12, .12); hatch(g, l, len, a, w, r, 1.9); if (r() < .4) hatch(g, l, len * .55, a, w * 3, r, 2.4); if (r() < .3) ink(g, l, w * 5, r, { rough: .5 }); }
}

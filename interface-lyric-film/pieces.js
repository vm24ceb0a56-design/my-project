// 179-210: the parts that fly out of the middle, each with a rotation ring; loose handles and motion paths around them.
import { key, keys, seg, cl, lerp, pic, at, alpha, disc, rr, seq, line, lin, hash, quad } from './kit.js';
import { PIECE, folder } from './board-art.js';
let P = {}, FOLD, SUN;
const RED = '#94323a', GRN = '#4dbb3c', BLU = '#3a66cc';
// key: [frame, x, y, width, turn]; every part starts at the middle of the board
const K = {
  lamp: [[182.2, 430, 300, 4, 0], [183, 393, 155, 44, 0], [185, 377, 143, 66, .05], [190, 353, 133, 78, .1], [193, 343, 130, 82, .1], [201, 327, 131, 90, .12], [207, 322, 129, 100, .14], [208.4, 318, 124, 116, .15], [209.4, 300, 70, 190, .2]],
  gadgets: [[181, 400, 330, 6, 0], [182, 240, 320, 60, 0], [183, 193, 318, 86, 0], [185, 174, 327, 100, 0], [190, 151, 346, 106, 0], [193, 145, 356, 110, 0], [204, 136, 376, 116, 0], [207, 132, 376, 124, 0], [208, 118, 384, 140, 0], [209, 40, 420, 220, 0]],
  camera: [[183.4, 400, 400, 5, -.4], [184, 262, 440, 44, -.4], [185, 239, 460, 82, -.38], [186, 230, 470, 96, -.38], [190, 207, 492, 122, -.36], [193, 199, 514, 132, -.36], [204, 188, 538, 144, -.36], [207, 188, 550, 156, -.36], [208.4, 120, 620, 220, -.36]],
  toggles: [[180, 420, 420, 6, 0], [181, 373, 487, 64, .02], [182, 372, 500, 100, -.02], [183, 370, 507, 126, -.05], [185, 371, 520, 142, -.06], [190, 372, 540, 160, -.08]],
  music: [[179.4, 560, 340, 8, -.2], [180, 696, 324, 60, -.1], [181, 717, 318, 110, -.06], [183, 741, 300, 138, -.13], [185, 748, 285, 156, -.17], [190, 757, 262, 170, -.27], [193, 759, 250, 174, -.29], [204, 759, 230, 184, -.33], [207, 768, 226, 192, -.34], [209, 798, 228, 208, -.36], [210, 948, 240, 264, -.3]],
  keypad: [[183.2, 520, 330, 5, .3], [184, 575, 282, 56, .3], [185, 587, 262, 84, .3], [186, 590, 254, 96, .3], [190, 594, 237, 111, .28], [193, 594, 231, 124, .28], [201, 591, 220, 132, .28], [204, 597, 212, 130, .28], [207, 608, 190, 144, .28], [208, 624, 172, 170, .28], [209, 670, 130, 206, .28], [210, 780, 40, 340, .3]],
  volume: [[183.6, 560, 400, 5, 0], [184.4, 700, 424, 74, 0], [185, 717, 423, 112, .02], [190, 737, 408, 140, .02], [193, 742, 405, 150, .02], [204, 753, 388, 164, .02], [207, 764, 386, 180, .02], [209, 790, 430, 230, .02], [210, 860, 500, 330, .02]],
  timer: [[183.8, 560, 470, 5, 0], [185, 660, 588, 58, 0], [190, 697, 598, 88, 0], [193, 710, 597, 94, 0], [204, 732, 594, 98, 0], [207, 738, 607, 108, 0], [209, 794, 668, 140, 0], [210, 900, 800, 240, 0]],
};
const SQ = { lamp: [.86, 1], toggles: [1, .74], gadgets: [1, 1], camera: [1, .84], keypad: [.95, 1.02], timer: [.96, 1.02] }; // slight tilt out of the page
// rotation rings: axis ends (green, red, blue) and the size at frame 190
const RING = { lamp: [[4, -108], [84, 20], [-38, -2]], gadgets: [[44, -64], [52, -4], [-104, -56]], camera: [[30, -74], [84, -6], [-60, -40]], toggles: [[-10, -70], [82, -8], [-6, 28]], music: [[-24, -84], [118, -36], [-28, 22]], keypad: [[35, -94], [84, 34], [-36, 38]], volume: [[-2, -80], [116, 18], [-40, 28]], timer: [[14, -84], [84, 18], [60, 56]] };
export function ring(g, x, y, axes, s, a = 1) {
  if (s < .06) return; const [G, R, B] = axes.map(([u, v]) => [x + u * s, y + v * s]), o = [x, y], k = .82, m = (p) => [lerp(o[0], p[0], k), lerp(o[1], p[1], k)];
  alpha(g, a, () => {
    const arc = (p, q, c, dot) => { const a0 = m(p), b0 = m(q), c1 = [a0[0] + (b0[0] - x) * .55, a0[1] + (b0[1] - y) * .55], c2 = [b0[0] + (a0[0] - x) * .55, b0[1] + (a0[1] - y) * .55]; g.beginPath(); g.moveTo(...a0); g.bezierCurveTo(...c1, ...c2, ...b0); g.lineWidth = 1.7; g.strokeStyle = c; g.stroke(); const M = [0, 1].map((i) => .125 * a0[i] + .375 * c1[i] + .375 * c2[i] + .125 * b0[i]); disc(g, M[0], M[1], 4.2 * Math.min(1, s + .2), dot); };
    arc(G, B, RED, '#d0727c'); arc(G, R, BLU, '#7f9fe0'); arc(B, R, GRN, '#8fd07c');
    for (const [p, c, h] of [[G, GRN, '#7fcf6a'], [R, RED, '#c56a72'], [B, BLU, '#86a4e6']]) { line(g, [o, p], c, 1.8); const t = Math.atan2(p[1] - y, p[0] - x); g.fillStyle = h; at(g, p[0], p[1], 1, t, () => { seq(g, [[5, 0], [-4, -4], [-4, 4]], 1); g.fill(); }); }
    handle(g, x, y);
  });
}
export const handle = (g, x, y) => { g.lineWidth = 2; g.strokeStyle = '#4b4da8'; g.fillStyle = 'rgba(210,212,240,.85)'; g.fillRect(x - 6, y - 6, 12, 12); g.strokeRect(x - 6, y - 6, 12, 12); disc(g, x, y, 3.2, '#6f74c8'); };
const cube = (g, x, y, red) => { g.fillStyle = red ? '#3c0f12' : '#3c3d80'; g.fillRect(x - 3, y - 3, 8, 8); g.fillStyle = red ? '#6e2024' : '#6f70bd'; g.fillRect(x - 4.5, y - 4.5, 8, 8); };
const LOOSE = [[179, 112], [159, 143], [179, 180], [308, 91], [481, 97], [522, 151], [317, 161], [391, 186], [266, 193], [332, 189], [437, 170], [524, 189], [707, 161], [646, 22], [902, 47], [49, 247], [17, 330], [283, 256], [408, 229], [399, 244], [458, 258], [297, 311], [319, 335], [179, 387], [354, 227], [869, 211], [601, 320], [570, 386], [852, 434], [10, 440], [804, 490], [615, 585], [460, 537], [361, 592], [707, 481], [545, 673], [303, 672], [283, 447], [390, 545], [820, 711], [707, 711], [317, 711], [17, 670], [530, 340], [516, 325], [429, 420], [534, 525], [562, 289], [397, 302], [958, 112], [958, 387], [500, 470], [638, 700], [426, 456], [500, 670]];
const REDS = [[17, 11], [302, 28], [502, 40], [501, 232], [134, 273], [205, 433], [369, 395], [480, 330]];

export function prepare(scene) {
  for (const n in PIECE) P[n] = pic(124, 150, 4, (q) => { q.translate(62, 75); PIECE[n](q, scene); });
  FOLD = pic(112, 90, 4, (q) => folder(q, 56, 42, 1));
  SUN = pic(100, 100, 3, (q) => { q.translate(50, 50); q.fillStyle = q.strokeStyle = '#d9a014'; q.lineWidth = 7; q.lineCap = 'round'; q.filter = 'blur(1.2px)'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2; line(q, [[Math.cos(a) * 35, Math.sin(a) * 35], [Math.cos(a) * 43, Math.sin(a) * 43]], 'rgba(222,176,60,.85)', 7); } q.filter = 'none'; disc(q, 0, 0, 23, '#d09a12'); });
}
const born = (n) => K[n][0][0];
export function part(g, n, f) {
  if (f < born(n)) return; const [x, y, w, r] = keys(f, K[n]), [sx, sy] = SQ[n] || [1, 1], gone = 1 - seg(f, 209.2, 210) * (n === 'music' ? 0 : 1);
  alpha(g, gone, () => { g.save(); g.translate(x, y); if (n === 'gadgets') g.transform(.76, .03, -.62, .98, 0, 0); g.rotate(r); if (n === 'toggles') g.transform(1, 0, -.18, 1, 0, 0); g.scale(w / 100 * sx, w / 100 * sy); g.shadowColor = 'rgba(0,0,0,.2)'; g.shadowBlur = 10; g.shadowOffsetY = 5; g.drawImage(P[n], -62, -75, 124, 150); g.restore(); });
}
export function partRing(g, n, f) { if (f < born(n)) return; const [x, y] = keys(f, K[n]), s = key(f, [[born(n), .1], [born(n) + 1.4, .72], [born(n) + 3, .95], [born(n) + 8, 1], [206, 1.02], [210, 1.06]]); const gx = f > 206 ? lerp(x, keys(206, K[n])[0], .9) : x, gy = f > 206 ? lerp(y, keys(206, K[n])[1], .9) : y; ring(g, gx, gy, RING[n], s); }
export const NAMES = Object.keys(K);
const FO = [[178.4, 420, 330, .2], [179, 411, 267, .58], [180, 382, 250, .78], [181, 364, 240, .85], [183, 345, 237, .96], [185, 334, 238, 1], [190, 314, 244, 1.03], [193, 304, 246, 1.04], [197, 312, 247, 1.04], [201, 322, 248, 1.04], [206, 322, 240, 1.08], [207, 316, 230, 1.15], [208, 300, 205, 1.3], [209, 272, 160, 1.55], [210, 236, 80, 2.05], [211, 200, -30, 2.7]];
export function blueFolder(g, f) { if (f < 178.3) return; const [x, y, s] = keys(f, FO); at(g, x, y, s, .06, () => { g.drawImage(FOLD, -56, -42, 112, 90); }); }

export function handles(g, f) { // loose keys and motion paths, spread from the middle
  const grow = key(f, [[178.4, .3], [179, .82], [180, .92], [182, .97], [185, 1], [206, 1.05], [210, 1.07]]), a = key(f, [[178.4, 0], [179, 1], [208, 1], [210.6, 0]]);
  const at0 = (x, y, i) => { const drift = (f - 185) * .55 * (hash(i + 3) - .2); return [480 + (x - 480) * grow + (x < 480 ? -drift : drift) * .7, 360 + (y - 360) * grow + drift * (hash(i) - .5) * 2]; };
  alpha(g, a, () => {
    LOOSE.forEach(([x, y], i) => { if (i % 5 && f < 179 + (i % 7) * .5) return; const p = i % 6 === 0 ? [x, y] : at0(x, y, i); cube(g, p[0], p[1]); }); REDS.forEach(([x, y], i) => cube(g, ...at0(x, y, i + 60), 1));
    const path = (p, c, dots, ends = 1) => { line(g, p, c, 3); const [a0, b0] = [p[0], p[p.length - 1]]; for (const d of dots) disc(g, lerp(a0[0], b0[0], d), lerp(a0[1], b0[1], d), 3.6, c); if (ends) { handle(g, ...a0); handle(g, ...b0); } };
    path([[283, 370], [351, 371]], '#4a4c93', [.22, .34, .44, .54, .66]); path([[30, 695], [30, 730]], '#4a4c93', [.4]);
    const e = seg(f, 179, 183), b = [lerp(520, 578, e), lerp(430, 464, e)]; path([b, [lerp(470, key(f, [[183, 528], [193, 562], [206, 582]]), e), lerp(532, 660, e)]], '#4a4c93', [.1, .16, .24, .42]);
    path([[key(f, [[179, 444], [180, 435], [182, 427], [185, 425]]), key(f, [[179, 356], [180, 359], [183, 368]])], [key(f, [[179, 392], [180, 375], [183, 358]]), key(f, [[179, 389], [180, 404], [183, 432], [206, 460]])]], '#5b5da8', [.55]);
    if (f > 184) line(g, [[key(f, [[185, 418], [206, 376]]), 352], [key(f, [[185, 418], [190, 420], [206, 424]]), 722]], '#2b5378', 3);
    const fx = key(f, [[179, 420], [181, 374], [185, 343], [190, 326], [206, 308]]); line(g, [[fx, 190], [fx + 3, 250]], '#5a1b20', 3.2); for (const y of [190, 202, 230, 240]) disc(g, fx + 1, y, 3.6, '#5a1b20'); disc(g, fx + 3, 250, 4.6, '#d99a9a');
    // the dark red block in the middle
    g.fillStyle = 'rgba(120,30,28,.88)'; g.fillRect(472, 356, 34, 32); g.fillStyle = 'rgba(70,14,16,.8)'; for (let i = 0; i < 5; i++) g.fillRect(476 + i * 6, 356, 2, 32); g.fillRect(480, 388, 20, 4);
    const turn = (A, B) => A.map((p, i) => p.map((v, j) => lerp(v, B[i][j], seg(f, 180, 184))));
    const z = key(f, [[178.3, .25], [179, .93], [180, .97], [182, 1]]); // the sets arrive at almost full size
    ring(g, 480, 362, [[0, -92], [86, -2], [0, 14]], .95 * z, .95); ring(g, key(f, [[179, 444], [180, 435], [182, 427], [185, 425], [206, 422]]), key(f, [[179, 356], [180, 359], [183, 367]]), turn([[38, -72], [104, 46], [-50, 32]], [[20, -78], [72, 18], [-4, 10]]), .95 * z); ring(g, ...b, turn([[26, -72], [88, 24], [-26, -28]], [[8, -82], [96, 7], [-26, -28]]), z); ring(g, key(f, [[179, 460], [180, 464], [183, 480], [206, 502]]), key(f, [[179, 440], [180, 460], [183, 489]]), turn([[28, -76], [78, 40], [2, 24]], [[22, -76], [80, 20], [2, 24]]), z);
    const c = [key(f, [[179, 460], [180, 464], [183, 480], [206, 502]]), key(f, [[179, 440], [180, 460], [183, 489]])]; g.fillStyle = '#5a5bb0'; g.fillRect(c[0] - 9, c[1] - 9, 18, 18); handle(g, ...c);
    disc(g, 480, 360, 6); g.lineWidth = 2.4; g.strokeStyle = '#d98a88'; g.stroke();
  });
}

// the light slider: rises in front of everything; its level falls and the page dims with it
const SL = [[184.4, 340, 500, 340, 505, 760, 1250], [185, 356, 482, 330, 500, 572, 1000], [186, 334, 498, 316, 516, 306, 714], [187, 326, 498, 308, 518, 256, 672], [188, 316, 494, 298, 516, 231, 645], [189, 310, 490, 290, 517, 213, 630], [190, 303, 487, 283, 517, 205, 622], [193, 284, 482, 266, 525, 183, 650], [197, 272, 480, 246, 534, 177, 706], [201, 264, 482, 240, 532, 174, 736], [204, 258, 480, 232, 545, 170, 752], [206, 246, 486, 206, 554, 159, 800], [207, 230, 512, 172, 590, 138, 880], [208, 160, 500, -10, 610, 93, 1100], [209, -1500, 57, -2500, 1641, -900, 2200], [210, -3200, 200, -5200, 2700, -2000, 4200]];
const LEVEL = [[186, .1], [187, .11], [190, .16], [193, .3], [197, .39], [201, .52], [204, .61], [205, .69], [206, .77], [207, .93], [207.6, 1]];
export function slider(g, f) {
  if (f < 184.4 || f > 209.9) return; const [tl, tr, bl, br, y0, y1] = keys(f, SL), w0 = tr - tl, w1 = br - bl, r0 = w0 / 2, h = y1 - y0;
  const shape = () => { const k = (y) => cl((y - y0) / h), xl = (y) => lerp(tl, bl, k(y)), xr = (y) => lerp(tr, br, k(y)), ra = Math.min(h * .45, w0 * .46), rb = Math.min(h * .45, w1 * .5), K1 = .56; g.beginPath(); g.moveTo(xl(y0 + ra), y0 + ra); g.bezierCurveTo(xl(y0 + ra) + 2, y0 + ra * (1 - K1) - 6, tl + r0 * .4, y0, (tl + tr) / 2, y0); g.bezierCurveTo(tr - r0 * .4, y0, xr(y0 + ra) - 2, y0 + ra * (1 - K1) - 6, xr(y0 + ra), y0 + ra); g.lineTo(xr(y1 - rb), y1 - rb); g.bezierCurveTo(xr(y1 - rb), y1 - rb * (1 - K1), br - w1 / 2 * .44, y1, (bl + br) / 2, y1); g.bezierCurveTo(bl + w1 / 2 * .44, y1, xl(y1 - rb), y1 - rb * (1 - K1), xl(y1 - rb), y1 - rb); g.closePath(); };
  const lv = key(f, LEVEL), yl = y0 + h * lv, tilt = key(f, [[186, 1], [190, 3], [193, 6], [197, 20], [201, 33], [204, 38]]);
  g.save(); g.globalAlpha = 1 - seg(f, 209.2, 209.9); g.save(); g.shadowColor = 'rgba(0,0,0,.28)'; g.shadowBlur = 26; g.shadowOffsetX = 7; g.shadowOffsetY = 9; shape(); g.fillStyle = '#f0f1ee'; g.fill(); g.restore(); shape(); g.clip();
  seq(g, [[Math.min(tl, bl) - 60, y0 - 5], [Math.max(tr, br) + 60, y0 - 5], [Math.max(tr, br) + 60, yl - tilt], [Math.min(tl, bl) - 60, yl + tilt]], 1); g.fillStyle = '#9da09b'; g.fill();
  const [sx, sy, sr] = keys(f, [[185, 418, 860, 34], [186, 415, 594, 42], [187, 412, 541, 45], [188, 409, 520, 48], [190, 405, 510, 51], [193, 400, 513, 56], [197, 399, 529, 58], [201, 394, 543, 59], [204, 393, 552, 59], [206, 392, 566, 62], [207, 384, 600, 84], [208, 340, 690, 130]]), wh = seg(f, 206, 207);
  alpha(g, 1 - wh, () => g.drawImage(SUN, sx - sr, sy - sr, sr * 2, sr * 2)); if (wh) alpha(g, wh * .85, () => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2; disc(g, sx + Math.cos(a) * sr * .8, sy + Math.sin(a) * sr * .8, sr * .1, '#c9cbc5'); } disc(g, sx, sy, sr * .46, '#d5d7d1'); });
  g.restore();
}

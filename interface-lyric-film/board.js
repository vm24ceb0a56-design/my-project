// 158-210: the pinboard. Two tilted windows slam in, everything breaks into parts, the light slider dims the room.
import { W, H, BG, key, keys, seg, cl, lerp, pic, quad, matrix, homog, soft, at, alpha, disc, rr, seq, line, lin, rad, fill, txt, sans, layer, put } from './kit.js';
import { ICON } from './icons.js';
import { night, pictureWindow, infoWindow, PW, PH, IW, IH } from './board-art.js';
import { prepare as partPics, part, partRing, NAMES, blueFolder, handles, slider } from './pieces.js';
let PICW, INFO, BAR, DOTS;
export function prepare() {
  const scene = pic(716, 680, 1.5, night); PICW = pic(PW, PH, 1.6, (g) => pictureWindow(g, scene)); INFO = pic(IW, IH, 2.4, infoWindow); partPics(scene);
  DOTS = pic(W, H, 1.5, (g) => { fill(g, BG); g.fillStyle = 'rgba(110,112,104,.42)'; for (let y = 10; y < H; y += 18) for (let x = 14; x < W; x += 18) { g.beginPath(); g.arc(x, y, .95, 0, 7); g.fill(); } });
  BAR = pic(540, 120, 2, toolbar);
}
// corners of the picture window: tl, tr, br, bl
const Q1 = [[158, -1250, 760, 456, 312, 1220, 1420, -1000, 2500], [158.4, -560, 520, 470, 262, 1010, 1000, -420, 1500], [159, -62, 346, 472, 232, 826, 726, 20, 1160], [160, -4, 320, 468, 220, 768, 612, 62, 1040], [161, 3, 318, 470, 218, 748, 590, 75, 993], [162, 20, 308, 470, 219, 724, 578, 92, 950], [163, 32, 316, 472, 222, 708, 574, 108, 925], [164, 48, 322, 468, 232, 692, 576, 128, 900], [165, 72, 339, 466, 249, 676, 579, 162, 859], [165.5, 112, 336, 462, 258, 622, 562, 206, 760], [166, 182, 328, 450, 274, 528, 534, 266, 620], [166.35, -40, 170, 440, 90, 640, 760, 60, 900], [166.7, -1100, -400, 380, -200, 600, 1280, -1000, 1500], [167, -2150, -1000, 305, -690, 690, 1900, -2000, 2300], [167.4, -900, -200, 390, -80, 450, 1200, -950, 1300], [168, -390, 104, 418, 115, 368, 980, -470, 920], [169, -330, 104, 422, 152, 326, 950, -430, 830], [170, -285, 104, 424, 168, 300, 940, -400, 790], [172, -230, 100, 426, 172, 292, 940, -350, 780], [175, -205, 98, 426, 172, 290, 936, -330, 776], [176, -205, 98, 428, 170, 294, 940, -330, 780], [177, -235, 84, 432, 158, 300, 960, -360, 790], [177.5, -330, 30, 480, 70, 340, 1080, -480, 860], [178, -760, -160, 610, -110, 420, 1420, -960, 1180], [178.3, 300, 226, 554, 306, 462, 548, 232, 446], [178.65, 384, 262, 542, 325, 466, 480, 322, 402], [179, 430, 282, 537, 333, 468, 447, 365, 382], [180, 406, 268, 532, 316, 466, 464, 340, 402], [181, 393, 258, 534, 312, 468, 474, 321, 411], [183, 374, 250, 540, 304, 480, 480, 314, 424], [185, 365, 243, 543, 300, 487, 482, 312, 428], [190, 360, 235, 548, 292, 492, 482, 303, 425], [204, 356, 228, 552, 284, 498, 482, 298, 424], [207, 352, 218, 556, 278, 500, 490, 292, 424], [209, 338, 192, 566, 274, 488, 508, 250, 426], [210, 300, 138, 606, 258, 494, 562, 172, 442], [211, 280, 100, 640, 240, 494, 610, 120, 456]];
const Q2 = [[168.1, 270, 1000, 960, 1100, 760, 3600, -40, 2100], [169, 284, 540, 916, 636, 690, 3300, -20, 1720], [169.5, 296, 474, 890, 506, 660, 3150, -10, 1630], [170, 305, 434, 860, 426, 640, 3000, 0, 1560], [171, 304, 400, 838, 350, 560, 3000, 0, 1450], [172, 312, 376, 824, 312, 490, 2900, 5, 1385], [173, 316, 366, 820, 294, 480, 2850, 15, 1345], [174, 318, 358, 820, 276, 472, 2800, 22, 1312], [175, 318, 348, 828, 266, 469, 2793, 27, 1299], [176, 318, 346, 838, 250, 480, 2850, 20, 1320], [177, 313, 330, 938, 212, 561, 3600, -5, 1400], [178.3, 484, 334, 690, 366, 590, 650, 412, 566], [178.65, 504, 340, 626, 370, 552, 568, 436, 514], [179, 513, 342, 597, 372, 534, 528, 447, 490], [180, 508, 338, 632, 360, 572, 580, 448, 530], [181, 510, 333, 654, 351, 603, 616, 453, 555], [183, 514, 330, 672, 344, 640, 648, 462, 578], [185, 517, 330, 682, 343, 664, 664, 470, 590], [190, 524, 334, 690, 313, 702, 675, 500, 596], [193, 526, 330, 694, 302, 714, 676, 508, 602], [204, 530, 316, 698, 290, 744, 674, 524, 610], [207, 540, 300, 706, 280, 760, 700, 530, 626], [209, 570, 280, 760, 240, 860, 760, 570, 690], [210, 700, 260, 1000, 180, 1200, 900, 700, 840]];
const corners = (f, K) => { const v = keys(f, K); return [[v[0], v[1]], [v[2], v[3]], [v[4], v[5]], [v[6], v[7]]]; };
// frame 178 flies so close that the window's right side is behind the camera: use the map itself, fitted to measured points
const NEAR = [486.9, -1105, 225.2, -805, 3400, 133.7, -1.788, 0.953];
const second = (f) => { if (f <= 177 || f >= 178.3) return corners(f, Q2); const a = matrix(corners(177, Q2)), b = matrix(corners(178.3, Q2)), k = f < 178 ? (f - 177) ** 1.6 : 1 - ((f - 178) / .3) ** .7; return NEAR.map((v, i) => lerp((f < 178 ? a : b)[i], v, k)); };
function windowAt(g, img, q, n) {
  if (q.length === 8) return quad(g, img, q, 64);
  const w = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), b = cl(w / 26, 4, 26);
  for (const [bl, o, a] of [[b, b * .7, w > 460 ? .13 : .3], [b * .25, b * .12, w > 460 ? .1 : .2]]) soft(g, bl, (s) => { seq(s, q.map(([x, y]) => [cl(x, -300, 1300) + o * .7, cl(y, -300, 1100) + o]), 1); s.fillStyle = '#20241c'; s.fill(); }, a);
  quad(g, img, q, n);
}

function toolbar(g) { // 540 x 120, bar starts at 10,10 and is 502 x 82
  g.save(); g.shadowColor = 'rgba(40,44,36,.3)'; g.shadowBlur = 12; g.shadowOffsetY = 3; rr(g, 10, 10, 502, 82, 41); g.fillStyle = 'rgba(243,243,241,.97)'; g.fill(); g.restore(); rr(g, 10, 10, 502, 82, 41); g.lineWidth = 1; g.strokeStyle = 'rgba(120,124,112,.35)'; g.stroke(); rr(g, 252, 14, 17, 2.6, 1.3); g.fillStyle = '#c2c3bf'; g.fill();
  for (const [x, i] of [[39, 'undo'], [71, 'redo']]) { disc(g, x, 51, 12.5, '#dcddda'); at(g, x, 51, .62, 0, () => ICON[i](g, '#222')); }
  g.save(); rr(g, 10, 10, 502, 82, 41); g.clip(); const body = (x, top, w = 15) => { rr(g, x - w / 2, top, w, 110, 3); g.fillStyle = lin(g, x - w / 2, 0, x + w / 2, 0, [0, '#d5d6d3'], [.35, '#ffffff'], [1, '#c4c5c1']); g.fill(); };
  const tip = (x, y0, y1, w0, w1, c) => { seq(g, [[x - w0 / 2, y0], [x + w0 / 2, y0], [x + w1 / 2, y1], [x - w1 / 2, y1]], 1); g.fillStyle = c; g.fill(); };
  body(125, 62); tip(125, 34, 62, 1.5, 15, lin(g, 117, 0, 133, 0, [0, '#777'], [.5, '#ddd'], [1, '#888'])); txt(g, 'A', 125, 80, sans(700, 13), '#444', { align: 'center' });
  body(169, 50, 19); tip(169, 22, 50, 3, 18, '#e9e9e6'); tip(169, 22, 34, 3, 8, '#0c0c0c'); g.fillStyle = '#111'; g.fillRect(159.5, 58, 19, 8);
  body(213, 58, 18); tip(213, 46, 58, 8, 17, '#e6e6e3'); g.fillStyle = '#999'; g.fillRect(211, 38, 4, 9); g.fillStyle = '#111'; g.fillRect(212.2, 34, 1.8, 6); g.fillStyle = '#c9cac6'; g.fillRect(204, 69, 18, 1.2); g.fillStyle = '#111'; g.fillRect(204, 79, 18, 2.4);
  body(258, 54, 18); tip(258, 46, 56, 11, 17, '#f0f0ee'); seq(g, [[253, 46], [253, 38], [263, 33], [263, 46]], 1); g.fillStyle = '#e0b646'; g.fill(); g.fillStyle = '#e6c25c'; g.fillRect(249, 71, 18, 8);
  body(302, 48, 17); rr(g, 293.5, 34, 17, 17, 4); g.fillStyle = '#c96c72'; g.fill(); alpha(g, .35, () => body(343, 40, 9)); g.restore();
  [['#0a0a0a', 0, 0], ['#2f74cf', 1, 0], ['#6aa43f', 2, 0], ['#d6b34c', 0, 1], ['#a3262a', 1, 1]].forEach(([c, i, j]) => disc(g, 376 + i * 32.5, 35 + j * 31.5, 12, c)); g.lineWidth = 1.8; g.strokeStyle = '#fff'; disc(g, 376, 35, 9.4); g.stroke();
  const cg = g.createConicGradient(0, 441, 66.5); ['#e05a7a', '#b46adf', '#5a8fe8', '#5ad0c0', '#8fd86a', '#eadf5a', '#e89a4a', '#e05a7a'].forEach((c, i) => cg.addColorStop(i / 7, c)); disc(g, 441, 66.5, 12); g.fillStyle = cg; g.fill(); disc(g, 441, 66.5, 12, rad(g, 441, 66.5, 12, [0, 'rgba(255,255,255,.75)'], [1, 'rgba(255,255,255,0)']));
  disc(g, 482, 51, 11.5, '#dcddda'); at(g, 482, 51, .55, 0, () => ICON.dots(g, '#222'));
}
function title(g) {
  g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 3; g.shadowOffsetX = 1; g.shadowOffsetY = 2; txt(g, 'Untitled', 37, 45, sans(850, 18.5), '#0d0e0c'); g.restore(); disc(g, 123, 39, 8.5, '#d5d6d1'); at(g, 123, 39, .75, 0, () => ICON.down(g, '#333'));
}
function chrome(g, f) { // the board's own buttons
  const by = key(f, [[158, 200], [158.4, 100], [159, 60], [160, 40], [161, 26], [162, 17], [163, 12], [164, 8], [165, 4], [167, 1], [170, 0]]); if (f > 158.3) g.drawImage(BAR, 21, 602 + by, 540, 120);
  const X = (d) => key(f, [[159 + d, 90], [160 + d, 36], [161 + d, 22], [162 + d, 14], [163 + d, 8], [164 + d, 4], [166 + d, 0]]), btn = (fn) => { g.save(); g.shadowColor = 'rgba(40,44,36,.32)'; g.shadowBlur = 7; g.shadowOffsetY = 2; fn(); g.restore(); };
  let x = 920 + X(0); btn(() => disc(g, x, 42, 20, '#f3f3f1')); at(g, x, 42, .74, 0, () => ICON.back(g, '#111')); x = 920 + X(.9); btn(() => disc(g, x, 89, 20.5, '#4f9fbc')); at(g, x, 89, 1.05, 0, () => ICON.check(g, '#fff')); x = 921 + X(1.9); btn(() => { rr(g, x - 20, 118, 40, 126, 20); g.fillStyle = '#f3f3f1'; g.fill(); });
  at(g, x, 139, .82, 0, () => ICON.undo(g, '#222')); at(g, x, 181, .72, 0, () => ICON.share(g, '#222')); at(g, x, 224, .7, 0, () => ICON.dots(g, '#222'));
}
function cursor(g, f) { const a = seg(f, 159.2, 160) * (1 - seg(f, 166.2, 166.4)); if (!a) return; const q = corners(f, Q1), s = key(f, [[159, 1.25], [160, 1.1], [161, 1.02], [164, .86], [165, .8], [166, .5]]); alpha(g, a, () => at(g, q[2][0] - 26 * s, q[2][1] - 4 * s, s * .86, 0, () => { g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 5; g.shadowOffsetY = 3; seq(g, [[0, 0], [47, 21], [29, 27], [38, 44], [30, 48], [21, 31], [9, 45]], 1); g.fillStyle = '#fbfbfb'; g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 3.2; g.lineJoin = 'miter'; g.strokeStyle = '#111'; g.stroke(); })); }

function frameDim(g, f) { // the photo's white frame sinks into the dark page
  const a = seg(f, 209, 209.9) * .92; if (!a) return; const h = homog(corners(f, Q1)), P = (x, y) => h(x / PW, y / PH).slice(0, 2);
  g.save(); g.beginPath(); for (const r of [[-14, -14, PW + 28, PH + 28], [42, 92, 716, 680]]) { [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([u, v], i) => g[i ? 'lineTo' : 'moveTo'](...P(r[0] + u * r[2], r[1] + v * r[3]))); g.closePath(); } g.fillStyle = `rgba(176,179,170,${a})`; g.fill('evenodd'); g.restore();
}
// how bright the page is, measured on its background
const LIGHT = [[185, 236], [186, 228], [187, 221], [188, 210], [189, 201], [190, 194], [191, 187], [192, 177], [193, 169], [194, 160], [195, 152], [197, 134], [200, 104], [202, 86], [204, 69], [206, 56], [207, 47], [208, 40], [209, 38], [210, 36], [210.7, 20], [211, 12]];
export function drawBoard(g, f) {
  g.drawImage(DOTS, 0, 0, W, H); title(g);
  if (f < 178.3) { windowAt(g, PICW, corners(f, Q1), 20); if (f > 168.1) windowAt(g, INFO, second(f), 28); cursor(g, f); }
  else {
    for (const n of ['toggles', 'gadgets', 'lamp']) part(g, n, f); blueFolder(g, f); if (f < 209.6) windowAt(g, INFO, corners(f, Q2), 12); windowAt(g, PICW, corners(f, Q1), 12); frameDim(g, f);
    slider(g, f); for (const n of ['camera', 'keypad', 'music', 'volume', 'timer']) part(g, n, f);
    if (f > 207.8 && f < 209.9) slider(g, f), ['keypad', 'music', 'volume', 'timer'].forEach((n) => part(g, n, f));
  }
  chrome(g, f);
  if (f >= 178.3) { handles(g, f); alpha(g, 1 - seg(f, 209, 210.6), () => NAMES.forEach((n) => partRing(g, n, f))); }
  const L = key(f, LIGHT); // the dimmer: cool while bright, warm when nearly dark
  if (L < 235.5) { const t = L / 236, dk = seg(L, 62, 42), cool = seg(L, 226, 185); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${[t * 255, t * lerp(lerp(255, 262, cool), 271, seg(L, 110, 72)), t * lerp(lerp(255, 259, cool), 232, dk)].map((v) => Math.round(Math.min(255, v))).join()})`; g.fillRect(0, 0, W, H); g.restore(); }
  const v = seg(f, 208.6, 210); if (v) { g.fillStyle = rad(g, 480, 20, 620, [0, `rgba(5,5,5,${v * .1})`], [.5, `rgba(5,5,5,${v * .5})`], [1, `rgba(5,5,5,${v})`]); g.fillRect(0, 0, W, H); const b = seg(f, 210, 210.9); if (b) { g.fillStyle = `rgba(5,5,5,${b})`; g.fillRect(0, 0, W, H); } }
}

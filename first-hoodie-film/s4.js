// Frames 222-368: the name is typed, stitched, recoloured and the sample is ordered; then the camera dives into the thread.
import { g, key, key2, cl, seg, lerp, lin, rad, rr, alpha, txt, line, width, fill } from './kit.js';
import { hoodie } from './hoodie.js';
import { fleece } from './cloth.js';
import { word, write, put, emb } from './script.js';
import { satin } from './satin.js';
import { paper, rgb, spring } from './type.js';
import { cursor, ring, check, plus, spool, pill, mix, soft } from './ui.js';
import { frame, FRAME, CUR, neck } from './s3.js';
import { DAY } from './tracks.js';
import { melt } from './melt.js';
const D = Math.PI / 180, REF = [703, 332];
const ZOOM = [[359, 519, 267, 107, 0], [360, 534, 278, 130, 0], [361, 551, 291, 161, 0], [362, 557, 302, 232, 0], [363, 544, 303, 372, 0], [364, 510, 283, 690, 0], [365, 480, 232, 1090, 0], [366, 337, 140, 1620, 0], [367, 460, 181, 2501, -.158]];
// where the text sits: start x, baseline y, size, angle
export function text(f) {
  if (f >= 359) { const [l, t, z, r] = key2(f, ZOOM); return { x: l - .1 * z, y: t + .725 * z, z, r }; }
  const [cx, cy, z, r] = f < 261 ? [627.5, 371.3, 244, 0] : key2(f, DAY), a = r * D, u = z / 400, dx = (REF[0] - 60) * u, dy = (REF[1] - 430) * u;
  return { x: cx - dx * Math.cos(a) + dy * Math.sin(a), y: cy - dx * Math.sin(a) - dy * Math.cos(a), z, r: a };
}
const NIGHT = [[363, 22, 23, 28], [364, 21, 22, 27], [365, 19, 20, 25], [366, 14, 16, 21], [367, 2, 3, 7]]; // the cloth goes dark as the camera dives in
function cloth(f) {
  let x, y, s, r;
  if (f < 231) [x, y, s, r] = neck(f); else { const T = text(f), d = 2.35 * T.z; s = T.z * .01427; r = T.r; const mx = T.x + ((REF[0] - 60) * Math.cos(r) + 98 * Math.sin(r)) * T.z / 400, my = T.y + ((REF[0] - 60) * Math.sin(r) - 98 * Math.cos(r)) * T.z / 400; x = mx + Math.sin(r) * d + .06 * T.z; y = my - Math.cos(r) * d; }
  if (s > 7) { fill(`rgb(${key2(f, NIGHT).map(Math.round)})`); return; }
  hoodie('black', x, y, s, r, { sh: .3, dy: 60, dx: 10, blur: 9, tint: '92,88,86', front: () => {
    if (s < 1.05) return; const p = g.createPattern(fleece(), 'repeat'); p.setTransform(new DOMMatrix([.3, 0, 0, .3, 0, 0])); g.globalCompositeOperation = 'overlay'; g.globalAlpha *= .75 * seg(s, 1.05, 1.8); g.fillStyle = p; g.fillRect(-600, -200, 1200, 1050);
  } });
  const lit = key(f, [[222, 0], [225, .8], [232, 1], [243, .55], [252, .2], [262, 0]]); if (lit > 0) { g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = rad(key(f, [[222, 300], [250, 420]]), 340, 760, [0, `rgba(38,38,40,${lit})`], [1, 'rgba(38,38,40,0)']); g.fillRect(0, 0, 1280, 720); g.restore(); }
  if (f > 360) alpha(seg(f, 360.8, 363) * .3, () => { g.fillStyle = '#04070e'; g.fillRect(0, 0, 1280, 720); });
}
// ---- typing
const L = () => word('dry'); let segs;
const starts = () => (segs ||= L().pts.filter((p) => p.start).map((p) => p.s));
const TINT = [[0, [228, 66, 26]], [70, [240, 104, 36]], [170, [246, 186, 84]], [290, [246, 176, 164]], [430, [255, 255, 255]]];
function typing(f) {
  const F = key2(Math.max(222, f), FRAME), out = 1 - seg(f, 257, 260.6);
  frame(f, out);
  const ph = seg(f, 222.4, 225.6) * .68; // placeholder, wiped by the cursor bar
  if (f < 233) { const k = F[2] / 1002; g.save(); g.translate(F[0], F[1]); g.rotate(F[4] * D); g.scale(k, k); g.beginPath(); g.rect(-520, -170, lerp(1040, 180, seg(f, 229.8, 231.6)), 340); g.clip(); g.globalAlpha *= ph * (1 - seg(f, 229.8, 232) * .8); g.font = '600 118px "DM Display"'; g.letterSpacing = '0px'; g.textAlign = 'center'; g.fillStyle = '#e8e6e3'; g.fillText('Your name', 0, 41); g.letterSpacing = '0px'; g.restore(); }
  if (f > 223.4 && out > 0) { // the "Embroidery" selector
    const [x, y, w, h, r] = key2(f, [[223.6, 495, 190, 20, 2, -4], [224, 501, 187, 48, 5, -4], [225, 523, 168, 130, 25, -4.6], [226, 557, 160, 210, 42, -3.8], [227, 592, 157, 265, 54, -2.4], [228, 621, 155, 299, 61, -1.2], [229, 635, 155, 309, 63, -.4], [231, 640, 155, 297, 60, 0], [234, 640, 159, 272, 55, 0], [236, 640, 158, 272, 55, 0], [240, 640, 158, 275, 56, 0]]), k = w / 275;
    g.save(); g.globalAlpha *= out; g.translate(x, y); g.rotate(r * D); pill(0, 0, w, h, '#fbfaf8'); if (w > 90) { g.scale(k, Math.min(k, h / 56)); g.globalAlpha *= seg(f, 225, 227); g.font = '600 24.8px "DM Display"'; g.textAlign = 'center'; g.fillStyle = '#17171a'; g.fillText('Embroidery', -6, 8.5); g.strokeStyle = '#17171a'; g.lineWidth = 2; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(90, -3); g.lineTo(98, 5); g.lineTo(106, -3); g.stroke(); g.beginPath(); g.moveTo(-107, 9); g.lineTo(-105, 1); g.lineTo(-94, -11); g.lineTo(-88, -6); g.lineTo(-99, 6); g.closePath(); g.lineWidth = 1.7; g.stroke(); } g.restore();
  }
  const bx = key(f, [[230, 262], [231, 277], [232, 318], [234, 395], [236, 492], [238, 560], [240, 610], [243, 648], [245, 690], [246.5, 790], [248, 859], [250, 940], [253, 1053], [255, 1078], [257, 1088]]);
  alpha(seg(f, 230, 232) * (1 - seg(f, 257, 258.4)), () => { const v = Math.abs(bx - key(f - .5, [[230, 262], [231, 277], [232, 318], [234, 395], [236, 492], [238, 560], [240, 610], [243, 648], [245, 690], [246.5, 790], [248, 859], [250, 940], [253, 1053], [255, 1078], [257, 1088]])); g.fillStyle = `rgba(228,70,36,${.95 - Math.min(.3, v * .012)})`; rr(bx - 3 - v * .12, 264, 6 + v * .24, 186, 3); g.fill(); });
}
function lettering(f) {
  if (f < 232.2) return; const T = text(f), S = starts(), E = L().len;
  const tip = key(f, [[232.2, 0], [234, S[1] - 520], [235.2, S[1] + 60], [236, S[2] + 60], [237, S[3] + 160], [238, S[4] + 40], [239.2, S[5] + 40], [240.2, S[6]], [241, S[6] + 60], [242.6, S[7]], [246, S[7] + 14], [248, S[7] + 340], [250, S[8]], [251, S[9]], [252, S[10] + 60], [253, S[12] + 40], [255, E - 60], [257, E + 280], [259.5, E + 460]]), settle = 1 - .9 * seg(f, 242, 245) * (1 - seg(f, 247, 249)); // D, r, y, a pause, R, u, n; the first word turns white while the pen rests
  const w = key(f, [[232, .7], [234, .72], [236, .775], [238, .83], [241, .88], [248, .945], [251, .97], [255, 1]]); // the line is set a little smaller while it is typed
  if (f > 367.1) return; if (f >= 362.2) { const bent = f > 366; g.save(); if (bent) { g.translate(T.x, T.y); g.rotate(T.r); } satin('dry', bent ? 0 : T.x, bent ? 0 : T.y, T.z, { all: bent, gap: false, pitch: T.z > 900 ? 3 : 4, half: key(T.z, [[230, 21], [1200, 19.5], [1700, 18], [2550, 15.8]]) }); g.restore(); return; }
  g.save(); g.translate(T.x, T.y - 40 * (1 - w)); g.rotate(T.r);
  if (f < 259.6) put(write('dry', tip, TINT.map(([d, c]) => [d * settle, c]), 16), 0, 0, T.z * w);
  else {
    const k = f < 303 ? 0 : seg(f, 302.6, 310.2); // the new thread colour runs from left to right
    const raised = f < 262 ? seg(f, 259.6, 262) : 1, sewn = (sh) => alpha(raised, () => emb('dry', 'white', 0, 0, T.z, { sh }));
    if (k < 1) sewn(.5);
    if (f < 262) { put(write('dry', 1e5, TINT, 16), 0, 0, T.z); sewn(0); } // the flat word stays opaque underneath until the raised one covers it
    if (k > 0) { g.save(); g.beginPath(); g.rect(-20, -T.z, 20 + T.z * 3.5 * k, T.z * 1.6); g.clip(); emb('dry', 'orange', 0, 0, T.z, { sh: .55 }); g.restore(); }
  }
  g.restore();
}
// ---- thread panel, laid out at its rest position (centre 956, 359; 516 x 514)
const PANEL = [[269, 1560, 500, .96, 6], [270, 1470, 478, .98, 5.5], [271, 1387, 456, 1, 5], [272, 1318, 438, 1.03, 5], [273, 1250, 421, 1.05, 4.9], [274, 1188, 402, 1.065, 4.2], [276, 1084, 372, 1.08, 2.4], [279, 1000, 361, 1.087, .8], [282, 965, 359, 1.045, .2], [285, 956, 359, 1, 0], [288, 955, 359, 1.006, 0], [292, 952, 358, 1.048, 0], [298, 935, 358, 1.142, 0], [303, 933, 358, 1.15, 0], [306, 935, 359, 1.134, 0], [309, 945, 358, 1.08, 0], [313, 954, 358, 1.03, 0], [318, 956, 358, 1.02, 0], [322, 968, 360, 1.015, -.1], [324, 998, 363, 1.012, -.5], [325, 1032, 367, 1.01, -.8], [326, 1080, 371, 1, -1.3], [328, 1196, 380, .99, -2.2], [331, 1366, 385, .94, -2], [333, 1540, 388, .92, -2]];
const SPOOLS = [['white', 786, 404], ['orange', 900, 402], ['blue', 1012, 402], ['green', 1124, 402]];
function panel(f) {
  if (f < 269 || f > 333) return; const [cx, cy, s, r] = key2(f, PANEL);
  g.save(); g.translate(cx, cy); g.rotate(r * D); g.scale(s, s); g.translate(-956, -359);
  soft(38, 18, .3, () => { rr(698, 102, 516, 514, 46); g.fillStyle = '#fdfdfc'; g.fill(); }); rr(698, 102, 516, 514, 46); g.fillStyle = lin(700, 100, 1200, 620, [0, '#ffffff'], [.6, '#fdfdfb'], [1, '#f6f5f1']); g.fill();
  const u = f - 269.2; g.font = '600 41px "DM Display"'; g.letterSpacing = '0px'; g.textAlign = 'left'; g.fillStyle = '#141417';
  [...'Thread color'].reduce((x, ch, i) => { const v = u - i * .45, k = v > 14 ? 0 : spring(v); alpha(seg(v, 0, 2), () => { g.save(); g.translate(x, 206 + k * 16); g.rotate(k * .2); g.fillText(ch, 0, 0); g.restore(); }); return x + g.measureText(ch).width; }, 766); g.letterSpacing = '0px';
  alpha(seg(f, 276, 279), () => { g.beginPath(); g.arc(1148, 192, 21, 0, 7); g.fillStyle = '#ecebe9'; g.fill(); plus(1148, 192, 9.5, '#1b1b1d', 2, Math.PI / 4 * seg(f, 278, 283)); });
  alpha(seg(f, 273, 278), () => line(766, 244, 1160, 244, '#efeeec', 1.6));
  // apply button
  const go = f - 321, b = seg(f, 274.3, 280);
  if (b > 0) {
    const w = go < 0 ? key(f, [[274.3, 40], [275, 105], [276, 180], [277, 262], [279, 373], [281, 425], [282, 428]]) : key(f, [[321, 428], [322, 362], [323, 280], [324, 214], [325, 182], [326, 172], [330, 172]]), h = go < 0 ? key(f, [[274.3, 6], [275, 12], [276, 28], [277, 46], [279, 78], [281, 90], [282, 92]]) : key(f, [[321, 92], [322, 80], [323.4, 80], [325, 86]]), c = go < 0 ? [14, 14, 19] : mix([14, 14, 19], [238, 68, 32], seg(f, 321.2, 324.4)), by = key(f, [[275, 566], [277, 552], [279, 535], [281, 532]]);
    soft(16, 9, .32, () => pill(956, by, w, h, rgb(c))); pill(956, by, w, h, lin(0, by - 46, 0, by + 46, [0, rgb(c.map((v) => v + 5))], [.7, rgb(c)], [1, rgb(c.map((v) => Math.max(0, v - 9)))]));
    alpha(seg(f, 277.4, 280) * (1 - seg(f, 321, 322.8)), () => txt('Apply', 956, by + 10, '600 36px "DM Display"', '#f6f5f3', 'center'));
    if (go > 2) check(956, by, 38 * (1 + .3 * spring(go - 2.4)), '#fff', .13, seg(f, 323, 325.4));
  }
  const hop = key(f, [[293, 0], [295, .35], [298, .8], [301, .95], [303, 1.1], [305, 1], [307, .62], [309, .22], [312, .2]]), lean = key(f, [[293, 0], [295, -5], [298, -8], [299, -11.5], [300, -15], [301, -15.5], [302, -14.5], [303, -12.4], [304, -9], [305, -7], [306, -3.4], [307, 0]]) * D;
  const dip = key(f, [[298, 0], [299, 2], [300, 7.5], [301, 6.5], [302, 5], [303, 0], [304, -3], [305, -1], [307, 0]]), aside = key(f, [[293, 0], [298, 14], [303, 14], [305, 12], [307, 4], [309, 2], [312, 0]]); // pressed down, then let go
  [3, 2, 0, 1].forEach((i) => { // spools fall in from the right, tilted, one after the other
    const [n, x, y] = SPOOLS[i], v = f - (269.4 + i * 1.65), k = v > 16 ? 0 : spring(v * .8), sway = key(v, [[0, -.3], [1.5, -.2], [3, .15], [4.3, .21], [7, .11], [10, 0]]), grow = i === 1 ? hop : 0; if (v < 0) return;
    spool(n, x + k * 26 + (i === 1 ? aside : 0), y + 6 - grow * 34 + k * 20 + (i === 1 ? dip : 0), (.93 + grow * .18 - (i === 0 ? .06 * seg(f, 301, 305) : 0)) * cl(v / 2) * (1 - .1 * k), sway + (i === 1 ? lean : 0));
  });
  const jump = f > 300.7, pop = f - (jump ? 300.9 : 270.6), bx = jump ? 900 : 786, bd = (q, z) => { g.beginPath(); g.arc(q, 446, 15.5 * z, 0, 7); g.fillStyle = '#121216'; g.fill(); check(q, 446.5, 16 * z, '#fff', .12); };
  if (pop > 0) bd(bx, Math.max(0, 1 - spring(pop * 1.2) * 1.1) * (jump ? 1 + .25 * (1 - seg(f, 304, 309)) : 1)); if (jump && f < 304.4) bd(786, 1 - seg(f, 300.3, 302.7) * .85);
  g.restore();
}
const ARROW = [...CUR.filter((k) => k[0] > 221), [225, 1000, 900, 1.2, .3]];
const ARROW2 = [[285, 1330, 540, .95, 0], [286, 1275, 500, .96, 0], [288, 1120, 415, 1, 0], [290, 990, 353, 1, .02], [292, 926, 334, 1.02, .03], [294, 900, 333, 1.05, 0], [298, 882, 336, 1.09, -.2], [299, 882, 336, .88, -.12], [300, 882, 336, .64, 0], [301, 882, 336, .64, .02], [302, 882, 336, .83, -.1], [303, 882, 336, 1.15, -.2], [304, 883, 336, 1.24, -.22], [305, 883, 337, 1.21, -.21], [306, 884, 344, 1.09, -.17], [307, 886, 355, .96, -.12], [308, 891, 373, .92, -.13], [309, 901, 401, .87, -.18], [310, 915, 431, .87, -.23], [311, 933, 463, .94, -.25], [314, 1006, 508, 1, -.08], [318, 1052, 540, 1.05, .04], [320, 1058, 543, .9, .14], [322, 1056, 544, .7, .3], [323, 1058, 545, .8, .2], [325, 1068, 548, 1.2, .1], [326, 1092, 560, 1.16, .14], [328, 1200, 620, 1.05, .22], [330, 1330, 700, 1, .26]];
const ARROW3 = [[338.6, 1110, 860, 1, .05], [340, 1050, 750, 1, .03], [341, 999, 676, 1.02, .02], [342, 958, 630, 1.04, .04], [344, 890, 586, 1.06, .06], [346, 853, 570, 1.08, .08], [349, 834, 564, 1.08, .06], [351, 831, 563, 1.08, .06], [352, 826, 556, .9, .16], [353, 823, 551, .68, .28], [354, 823, 551, .74, .26], [355, 823, 542, 1.12, .12], [356, 823, 534, 1.32, .08], [357, 831, 538, 1.32, .08], [358, 850, 557, 1.28, .12], [359, 895, 602, 1.12, .22], [360, 952, 676, 1.05, .26], [361, 1010, 770, 1, .3]];
function order(f) {
  if (f < 327.4 || f > 362.4) return;
  const [x, y, w, h, r] = key2(f, [[327.4, 640, 770, 230, 60, 1], [328, 641, 742, 256, 66, 1], [329, 640, 690, 330, 80, .8], [330, 639, 642, 408, 96, .6], [331, 639, 605, 474, 110, .5], [332, 639, 574, 510, 120, .3], [333, 639, 552, 526, 122, .4], [335, 639, 537, 530, 122, 0], [338, 640, 539, 504, 110, 0], [341, 640, 535, 504, 110, 0], [346, 640, 533, 506, 110, 0], [351, 640, 533, 506, 110, 0], [352, 639, 533, 486, 102, 0], [353, 637, 534, 453, 96, 0], [354, 637, 533, 434, 102, 0], [355, 637, 533, 360, 108, 0], [356, 637, 534, 270, 110, 0], [357, 637, 540, 226, 112, 0], [358, 637, 555, 225, 112, 0], [359, 637, 587, 224, 112, 0], [360, 638, 638, 224, 112, 0], [361, 637, 712, 224, 112, 0], [362, 637, 830, 224, 112, 0]]);
  const c = mix(mix([251, 251, 249], [250, 164, 140], seg(f, 353.2, 355)), [238, 72, 32], seg(f, 354.6, 356.8)), k = seg(f, 353.2, 354.7);
  g.save(); g.translate(x, y); g.rotate(r * D);
  soft(20, 14, .5, () => pill(0, 0, w, h, rgb(c))); pill(0, 0, w, h, rgb(mix(c, [120, 116, 112], .55 * (1 - seg(f, 354, 356))))); pill(0, -2, w, h - 5, lin(0, -h / 2, 0, h / 2, [0, rgb(mix(c, [255, 255, 255], .5 - .32 * seg(f, 354, 356)))], [.35, rgb(c)], [.8, rgb(c)], [1, rgb(mix(c, [205, 200, 194], .55 * (1 - k)))]));
  if (k < 1) { const z = w / 505; g.save(); g.scale(lerp(1, z, .8), lerp(1, z, .8)); g.globalAlpha *= 1 - k; g.font = '600 47px "DM Display"'; g.letterSpacing = '-.5px'; g.textAlign = 'left'; const W0 = width('Order a sample', '600 47px "DM Display"') - 7; [...'Order a sample'].reduce((q, ch, i) => { const v = f - (328 + i * .2), e = v > 12 ? 0 : spring(v); alpha(seg(v, 0, 1.6), () => { g.fillStyle = '#131316'; g.fillText(ch, q, 14 + e * 9); }); return q + g.measureText(ch).width; }, -W0 / 2); g.letterSpacing = '0px'; g.restore(); }
  check(0, 1, lerp(10, 46, seg(f, 354.8, 357)), '#fff', .12, seg(f, 354.6, 356)); g.restore();
}
export function stitch(f) {
  paper(); cloth(f); lettering(f); if (f < 261) typing(f);
  order(f); panel(f);
  if (f < 225) cursor(...key2(f, ARROW));
  if (f > 285 && f < 331) { ring(1056, 541, f, 321, [236, 96, 44], 44); cursor(...key2(f, ARROW2)); }
  if (f > 366.8) melt(f);
  if (f > 338.6 && f < 361.5) { ring(823, 547, f, 352.7, [226, 74, 48], 48); cursor(...key2(f, ARROW3)); }
}


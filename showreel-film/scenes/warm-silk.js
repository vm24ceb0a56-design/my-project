// 277-302: pink and orange silk, a frosted e-mail field, the coral button, the paper-plane pointer.
import { track, layer, seg, smooth } from '../kit.js';
import { loadUi, hex, css, mix, field, fit, grad } from './warm-ui.js';
import { glassTones } from './warm-tones.js';
import { drawPointer } from './warm-pointer.js';
const X0 = -720, Y0 = -130, BW = 2060, BH = 960; let silk, tones, tmp = null;
// Edges of the folds, in the picture of frame 290.
const SEAM = [[-690, 32], [-615, -49], [-490, -89], [-277, -96], [-74, -74], [110, -24], [249, 20], [349, 62], [430, 102], [560, 168], [660, 224], [800, 320], [928, 419], [1040, 510], [1141, 600], [1188, 640], [1270, 715], [1360, 800]];
const TOP = [[-165, -98], [300, -62], [600, -34], [853, 0], [1000, 16], [1150, 42], [1290, 74], [1400, 100]];
const FOLD = [[96, 442], [130, 408], [170, 352], [215, 288], [300, 212], [400, 146], [490, 90], [560, 47], [650, 9], [720, -15], [801, -49]]; // y, then x of the front fold's right edge
const ribbon = field([[350, 20, 'f2b88a'], [500, 20, 'f4bb8a'], [700, 20, 'f6c18f'], [820, 12, 'f5ca9c'], [1000, 60, 'f3c08d'], [1250, 110, 'f0bb8a'], [600, 100, 'f5b786'], [700, 190, 'f3b383'], [850, 150, 'f4b584'], [1000, 200, 'f2b282'], [1250, 200, 'f0b384'], [1000, 350, 'f3aa7f'], [1100, 450, 'f1a47d'], [1250, 350, 'f0a97f'], [1250, 550, 'ee9e7d']]);
const fold = field([[50, 20, 'ec9177'], [150, 20, 'ed9674'], [50, 100, 'ed8583'], [200, 100, 'ee8a83'], [300, 120, 'f18989'], [50, 190, 'ec739c'], [200, 180, 'ef7a93'], [15, 520, 'ed6cac'], [-565, -24, 'ee8f82'], [-378, -49, 'efa276'], [-190, -24, 'f0997a'], [-665, 101, 'ea7d89'], [-665, 201, 'ec7697'], [-440, 126, 'ed72a7'], [-190, 151, 'f16eb3'], [10, 151, 'f07b9e'], [-402, 276, 'ef6abb'], [-402, 526, 'ef61bd'], [-140, 526, 'f265b9'], [-315, 701, 'f06ca4'], [-90, 751, 'ef778f'], [-565, 751, 'ec6da2'], [-665, 526, 'eb64b4'], [-565, 401, 'ed60c0'], [-65, 651, 'f1729d'], [10, 39, 'f2907e'], [-315, 39, 'ed7b87'], [120, 380, 'ee6fa8']], 130);
const LILAC = hex('#f6b2fa'), SKY = hex('#ef93f3'), SEAMC = hex('#ee7a76'), GLOW = hex('#f5b0f6'), soft = (d, w) => smooth(seg(d, -w, w));
function paint() {
  const g = layer(BW, BH), im = g.createImageData(BW, BH), D = im.data, up = [], se = [];
  for (let i = 0; i < BW; i++) { se.push(track(SEAM, i + X0)); up.push(track(TOP, i + X0)); }
  for (let j = 0; j < BH; j++) { const y = j + Y0, fx = track(FOLD, y);
    for (let i = 0; i < BW; i++) { const x = i + X0, s = se[i], o = (j * BW + i) * 4, slope = 1 / Math.hypot(1, (se[Math.min(BW - 1, i + 4)] - se[Math.max(0, i - 4)]) / 8);
      const below = (y - s) * slope, fd = (fx - x) * .8, white = 252 - 8 * smooth(seg(Math.hypot(x - 640, (y - 420) * 1.2), 330, 760));
      let c = mix(LILAC, [white, white, white], smooth(seg(y, 215, 400))); c = mix(c, GLOW, .85 * smooth(seg(y, 380, 460)) * Math.exp(-Math.max(0, below - 4) / 13)); // pink light spilling past the edges
      c = mix(c, GLOW, .8 * smooth(seg(y, 380, 500)) * Math.exp(-Math.max(0, -fd - 4) / 14));
      if (below > -40 && fd > -30 && x < 460) c = mix(c, mix(fold(x, y), SEAMC, .75 * Math.exp(-(((below - 4) / 13) ** 2))), soft(fd, y < 230 ? 20 : 11));
      if (below < 30) c = mix(c, mix(SKY, mix(ribbon(x, y), SEAMC, .85 * Math.exp(-(((below + 5) / 11) ** 2))), x < -165 ? 0 : soft(y - up[i], 12)), 1 - soft(below, x < 460 ? 5 : 7));
      D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = 255; } }
  g.putImageData(im, 0, 0); silk = g.c; tones = glassTones();
}
export const loadSilk = async () => { await loadUi(); paint(); };
// Camera on the silk: scale, x, y. Then the field (left, top, right, bottom), the button and its words, the end of the address.
const CAM = [[277, [.8, 552, 79]], [278, [.8, 514, 77]], [279, [.82, 438, 66]], [280, [.885, 159, 33]], [281, [.925, 103, 18]], [282, [.95, 70, 9]], [283, [.963, 50, 5.5]], [284, [.976, 34, 3]], [285, [.983, 25, 2]], [286, [.989, 16, 1]], [287, [.994, 10, 0]], [288, [.997, 5, 0]], [289, [1, 0, 0]], [290, [1, 0, 0]], [292, [1, 2, -1]], [293, [.996, 33, -9]], [295, [1.004, 28, -13]], [298, [1.013, 22, -21]], [302, [1.024, 14, -32]], [303, [1.026, 12, -35]]];
const PILL = [[277, [270, 263, 1271, 461]], [278, [235, 263, 1247, 463]], [279, [160, 260, 1195, 467]], [280, [-245, 236, 1005, 484]], [281, [-275, 236, 980, 487]], [282, [-291, 235, 965, 488]], [283, [-304, 234, 952, 489]], [285, [-318, 232, 938, 490]], [288, [-330, 231, 927, 491]], [290, [-332, 230, 925, 491]], [292, [-330, 229, 927, 491]], [293, [-300, 227, 967, 492]], [295, [-298, 225, 972, 494]], [298, [-294, 220, 980, 500]], [300, [-290, 217, 987, 503]], [302, [-286, 214, 995, 506]], [303, [-284, 212, 998, 507]]];
const BTN = [[277, [910, 313, 1182, 419]], [278, [881, 312, 1155, 420]], [279, [822, 308, 1080, 422]], [280, [556, 298, 902, 432]], [281, [510, 296, 878, 434]], [282, [484, 295, 861, 435]], [283, [466, 294, 849, 435]], [285, [443, 294, 839, 436]], [287, [432, 293, 836, 436]], [289, [424, 292, 836, 436]], [292, [424, 292, 841, 435]], [293, [476, 299, 842, 426]], [294, [483, 300, 835, 425]], [295, [472, 297, 849, 428]], [296, [454, 290, 864, 434]], [297, [427, 283, 892, 442]], [298, [420, 281, 899, 446]], [300, [420, 281, 900, 447]], [303, [422, 281, 896, 446]]];
const WORD = [[277, [920, 1171]], [278, [893, 1143]], [279, [832, 1085]], [280, [575, 888]], [281, [535, 852]], [282, [516, 834]], [283, [498, 820]], [285, [481, 803]], [287, [471, 797]], [290, [476, 792]], [292, [479, 795]], [293, [519, 804]], [294, [523, 798]], [295, [515, 809]], [296, [497, 830]], [297, [480, 840]], [298, [475, 845]], [303, [477, 845]]];
const MAIL = [[277, 849], [278, 817], [279, 742], [280, 475], [281, 433], [282, 412], [283, 398], [285, 383], [287, 372], [290, 364], [292, 363], [295, 366], [298, 372], [300, 366], [302, 358], [303, 354]];
const caretOn = (f) => f < 278 || (f >= 285 && f < 290) || f >= 298;
// Rounded pill whose long sides dip by `waist` in the middle, like a thick lens.
function pill(g, [l, t, r, b], waist = 0, grow = 0) {
  l -= grow; t -= grow; r += grow; b += grow; const h = (b - t) / 2, m = (l + r) / 2, k = ((r - l) / 2 - h) * .5; g.beginPath(); g.moveTo(l + h, t); g.bezierCurveTo(l + h + k * .5, t, m - k, t + waist, m, t + waist); g.bezierCurveTo(m + k, t + waist, r - h - k * .5, t, r - h, t);
  g.arc(r - h, t + h, h, -Math.PI / 2, Math.PI / 2); g.bezierCurveTo(r - h - k * .5, b, m + k, b - waist, m, b - waist); g.bezierCurveTo(m - k, b - waist, l + h + k * .5, b, l + h, b); g.arc(l + h, t + h, h, Math.PI / 2, Math.PI * 1.5); g.closePath();
}
// One half (top or bottom) of a pill's edge, `wd` wide, coloured from left to right by `list`.
function rim(g, B, top, list, wd, grow, waist, alpha = 1) {
  const [l, t, r, b] = B, m = (t + b) / 2; g.save(); g.beginPath(); g.rect(l - 8, top ? t - 8 : m, r - l + 16, m - t + 8); g.clip(); g.globalAlpha *= alpha; pill(g, B, waist, grow); g.lineWidth = wd; g.strokeStyle = grad(g, l, 0, r, 0, list); g.stroke(); g.restore();
}
function drawField(g, f) {
  const P = track(PILL, f), B = track(BTN, f), w = P[2] - P[0], h = P[3] - P[1], full = smooth(seg(f, 278.6, 280.4)), s = w / 1255;
  // body: frosted glass; the silk behind it dissolves into measured tones, clear at the far left of the first frames
  g.save(); pill(g, P, 1.5); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(tones[0], P[0], P[1], w, h); if (full > 0) { g.globalAlpha *= full; g.drawImage(tones[1], P[0], P[1], w, h); } g.restore();
  // bright crescent between the flat outer edge and the bent inner one, with the pink line of the bent edge
  rim(g, P, true, [[0, 'rgba(255,255,255,0)'], [.3, 'rgba(255,235,250,.15)'], [.52, 'rgba(255,255,255,.95)'], [.93, '#fff'], [.972, `rgba(255,255,255,${f < 293 ? 1 : .5})`], [1, 'rgba(255,255,255,.1)']], 2.8 * s, 1.4, 1);
  rim(g, P, true, [[0, 'rgba(238,110,170,0)'], [.28, 'rgba(238,118,170,.95)'], [.6, 'rgba(238,120,178,.6)'], [.85, 'rgba(236,120,190,.8)'], [1, 'rgba(232,96,190,.95)']], 1.8 * s, -.8, 2.6);
  rim(g, P, false, [[0, 'rgba(238,110,170,0)'], [.25, 'rgba(238,118,170,.95)'], [.5, 'rgba(238,132,170,.9)'], [.85, '#e983a6'], [1, 'rgba(233,96,180,.95)']], 3 * s, 0, 1.6);
  rim(g, P, false, [[.1, 'rgba(238,140,190,0)'], [.3, 'rgba(238,140,190,.5)'], [.8, 'rgba(236,170,190,.7)'], [.9, 'rgba(236,170,190,0)']], .9, 3.4, -.6);
  drawButton(g, f, B);
}
function drawButton(g, f, B) {
  const press = seg(f, 292, 293), far = seg(f, 278, 287), bw = B[2] - B[0], bh = B[3] - B[1], all = (v) => { g.fillStyle = v; g.fillRect(B[0], B[1], bw, bh); };
  g.save(); pill(g, B, 3.4 * bh / 142); g.clip(); all(grad(g, 0, B[1], 0, B[3], [[0, '#f58b80'], [.45, '#f38890'], [1, '#f584a4']]));
  all(grad(g, B[0] + bw * .2, B[1], B[0] + bw * .86, B[3] + bh * .5, [[.45, 'rgba(246,160,215,0)'], [.8, `rgba(246,166,212,${.75 * far})`], [1, `rgba(246,166,226,${far})`]]));
  if (press > 0) { g.globalAlpha = press; all(grad(g, B[0], B[1], B[2], B[1] + bh * .5, [[0, '#f48a90'], [.2, '#f596a8'], [.46, '#f6aad0'], [.68, '#f5b0d8'], [.86, '#f6b9b9'], [1, '#f7c3ac']]));
    all(grad(g, 0, B[1], 0, B[3], [[.35, 'rgba(246,186,250,0)'], [1, 'rgba(246,190,250,.8)']])); all(grad(g, B[0], 0, B[0] + bw * .42, 0, [[0, 'rgba(244,136,150,.85)'], [1, 'rgba(244,146,170,0)']])); g.globalAlpha = 1; }
  g.restore(); const on = seg(f, 279, 280.5);
  rim(g, B, true, [[.2, 'rgba(255,255,255,0)'], [.38, '#fff'], [.8, '#fff'], [.92, 'rgba(255,255,255,0)']], 3.4, 1.2, 1.4, on);
  rim(g, B, true, [[.1, 'rgba(214,100,232,0)'], [.24, 'rgba(214,100,235,.95)'], [.45, 'rgba(224,120,232,.55)'], [.7, 'rgba(214,100,235,.9)'], [.92, `rgba(200,110,240,${f < 293 ? .95 : 0})`], [1, 'rgba(230,140,240,0)']], 2, 0, 3.4, on);
  rim(g, B, false, [[.25, 'rgba(255,255,255,0)'], [.36, 'rgba(255,255,255,.95)'], [.6, 'rgba(255,255,255,.95)'], [.75, 'rgba(255,255,255,0)']], 3, 1.4, 1, on);
  rim(g, B, false, [[.02, 'rgba(226,90,220,0)'], [.15, 'rgba(226,90,220,.95)'], [.4, 'rgba(232,110,205,.7)'], [.66, 'rgba(214,96,214,.95)'], [.95, 'rgba(240,150,230,0)']], 3, 0, 3.6, on);
}
function drawWords(g, f, alpha) {
  const W = track(WORD, f), w = W[1] - W[0], B = track(BTN, f), P = track(PILL, f), m = track(MAIL, f), k = (P[3] - P[1]) / 261, y = (P[1] + P[3]) / 2 + 21 * k;
  g.save(); g.globalAlpha = alpha; g.fillStyle = '#fffaf8'; fit(g, 'Join Waitlist', W[0], (B[1] + B[3]) / 2 + w * .056 + 2, w, `400 ${w * .176}px Inter`);
  g.fillStyle = 'rgba(255,250,255,.95)'; g.font = `650 ${66 * k}px Inter`; g.textAlign = 'right'; g.fillText('hello@luvia.example', m, y); if (caretOn(f)) g.fillRect(m + 13 * k, y - 50 * k, 5 * k, 61 * k); g.restore();
}
const RIP = [[292.4, 0], [293, .16], [294, .28], [295, .42], [296, .85], [297, .92], [298, .9], [299, .62], [300, .46], [301, .3], [302, .2], [303, .1]], RIPR = [[293, 54], [295, 62], [298, 71], [302, 77], [303, 78]];
const drawSilkOnly = (g, cam) => { g.save(); g.translate(cam[1], cam[2]); g.scale(cam[0], cam[0]); g.imageSmoothingQuality = 'high'; g.drawImage(silk, X0, Y0, BW, BH); g.restore(); };
export function drawSilk(g, f) {
  const cam = track(CAM, f), v = Math.abs(track(PILL, f + .35)[2] - track(PILL, f)[2]); drawSilkOnly(g, cam);
  if (v > 4 && f < 283) { // the rush in: several moments of one open shutter, averaged
    const n = Math.min(40, Math.ceil(v / 3) + 2), t = tmp ||= layer(1920, 1080); t.setTransform(1.5, 0, 0, 1.5, 0, 0);
    for (let i = 0; i < n; i++) { const a = Math.max(277, f + .35 * i / (n - 1)); drawSilkOnly(t, cam); drawField(t, a); drawWords(t, a, .85); g.save(); g.globalAlpha = 1 / (i + 1); g.drawImage(t.c, 0, 0, 1280, 720); g.restore(); }
  } else { drawField(g, f); drawWords(g, f, 1); }
  const a = track(RIP, f), r = track(RIPR, f); if (a > 0) for (const [q, k] of [[1, .66], [.78, .86]]) { g.fillStyle = `rgba(255,244,246,${a * k})`; g.beginPath(); g.arc(591, 361, r * q, 0, 7); g.fill(); }
  drawPointer(g, f);
}

// Frames 55-110: the paper tears, the record flips into the white button inside a burst of blue, the mark is drawn, ripples run, the button shrinks to blue.
import { g, W, H, cl, seg, lerp, key, keys, smooth, alpha, disc, rad, lin, at, poly, hash, noise, mode, glow } from './kit.js';
import { mesh, fold, ring, arcGlare, arcLight, surface } from './bg.js';
import { hookRecord } from './hook.js';
import { record } from './record.js';
import { mark } from './mark.js';
import { line } from './text.js';
import { wave, listenLine } from './listen.js';
const RAD = Math.PI / 180;
// The tear: a ragged line across the frame, moving along its normal (0.55, -0.835).
const SHAPE = [[-820, 40], [-455, 58], [-333, 52], [-217, 22], [-126, 0], [-50, -25], [24, -38], [90, -8], [148, 14], [210, 8], [265, -3], [370, -6], [440, 20], [545, 45], [820, 20]]; // measured outline
const TEAR = Array.from({ length: 300 }, (_, i) => { const u = -820 + i * 5.5; return [u, key(u, SHAPE) + 9 * (noise(i / 3, 4) - .5) + 4 * (hash(i) - .5)]; });
function tear(f) {
  const s = key(f, [[54.6, -560], [55, -500], [56, -312], [57, -100], [58, 140], [59, 330], [60, 620], [61, 900]]), edge = (off, j) => TEAR.map(([u, v], i) => { const d = v + s + off + j * (noise(i / 2.4, off + 60) - .5); return [400 + .835 * u + .55 * d, 250 + .55 * u - .835 * d]; });
  const under = (P) => poly([...P, [W + 900, H + 900], [-900, H + 900], [-900, -300]]);
  surface(Math.min(f, 57)); g.save(); under(edge(0, 0)); g.shadowColor = 'rgba(0,0,30,.6)'; g.shadowBlur = 30; g.fillStyle = '#1240c8'; g.fill(); g.restore();
  for (const [o, j, c] of [[-1, 5, '#0b2c9c'], [-5, 6, '#0d63c4'], [-13, 7, '#2a92f6'], [-20, 7, '#0f62cc'], [-23, 6, '#e4d9bd'], [-27, 7, '#f3ecd9']]) { under(edge(o, j)); g.fillStyle = c; g.fill(); }
  g.save(); const P = edge(-35, 13); under(P); g.clip(); mesh('light1', 59); // the light page, with the paper's shadow on it
  g.shadowColor = 'rgba(20,24,60,.55)'; g.shadowBlur = 60; g.shadowOffsetX = -10; g.shadowOffsetY = 26; poly([...P, [W + 900, -900], [-900, -900]]); g.fillStyle = '#334'; g.fill(); g.restore();
}
const FLECK = [[95, 260], [120, 278], [146, 284], [152, 306], [394, 236], [388, 251], [399, 264], [533, 117], [558, 133], [551, 156], [578, 140]];
const flecks = (f) => FLECK.forEach(([x, y], i) => { const t = f - 57; if (t < 0 || t > 4.5) return; at(x * 1.5 + (hash(i) - .5) * 14 * t, y * 1.5 - 8 + 4 * t, () => { g.globalAlpha = .8 * (1 - t / 4.5); g.fillStyle = ['#7d86b8', '#f0c878', '#7f5bb0', '#ee8a86', '#5a9af0'][i % 5]; g.fillRect(-6, -2, 11, 4); }, hash(i + 4) * 6 + t * .4); });
// the blue burst: a disc of the new scene with a white-cyan rim, and an egg-shaped light ring chasing it
const BURST = [[60, 356, 302, 40], [61, 362, 293, 92], [62, 372, 275, 124], [63, 387, 258, 172], [64, 400, 243, 240], [65, 414, 252, 330], [66, 440, 255, 430], [67, 452, 258, 540], [68, 460, 262, 680], [70, 470, 270, 1100]];
const EGG = [[62, 376, 270, 74, 72], [63, 382, 250, 112, 108], [64, 400, 248, 136, 124], [65, 412, 236, 166, 152], [66, 418, 236, 220, 204], [67, 424, 240, 282, 254], [68, 432, 250, 370, 330], [69, 440, 262, 460, 420], [70, 450, 268, 590, 540], [71, 460, 270, 760, 720]];
function burst(f) {
  const [x, y, r] = keys(f, BURST), full = f >= 69.4, [ex, ey, rx, ry] = keys(f, EGG);
  if (!full) { for (const [o, a] of [[46, .1], [34, .16], [24, .26], [15, .4], [7, .6]]) disc(x, y, r + o * Math.min(1, r / 150), `rgba(${o > 20 ? '150,244,255' : '206,252,255'},${a})`); g.save(); disc(x, y, r); g.clip(); }
  mesh('s2', f);
  if (f > 61.6 && f < 71) {
    const P = Array.from({ length: 72 }, (_, i) => { const a = i / 72 * 6.283, b = 1 + .13 * Math.max(0, Math.cos(a - 2.7)) ** 2 - .07 * Math.max(0, Math.cos(a - 3.9)) ** 2 + .03 * Math.sin(3 * a); return [ex + rx * b * Math.cos(a), ey + ry * b * Math.sin(a)]; });
    g.lineJoin = 'round'; mode('screen', () => { g.strokeStyle = lin(ex, ey - ry, ex, ey + ry, [0, 'rgb(22,236,255)'], [.55, 'rgb(30,160,255)'], [1, 'rgb(40,120,255)']); const w = 9 + rx * .05; for (const [k, a] of [[4, .05], [3.2, .06], [2.5, .1], [1.9, .14], [1.4, .2], [1, .34], [.55, .5]]) alpha(a * seg(71.5 - f, 0, 2) * seg(f, 61.6, 62.6), () => { poly(P); g.lineWidth = w * k; g.stroke(); }); });
  }
  if (full) return; // the rim inside: white, cyan, then blue
  const q = g.createRadialGradient(x, y, 0, x, y, r), k = Math.min(1, r / 170), s = (d) => cl(1 - d * k / r);
  for (const [d, c] of [[88, '0,190,255,0'], [44, '10,170,250,.5'], [22, '40,228,255,.95'], [9, '150,250,255,1'], [0, '232,254,255,1']]) q.addColorStop(s(d), `rgba(${c})`);
  g.fillStyle = q; g.fillRect(0, 0, W, H);
  if (f < 64) { g.globalAlpha = (1 - seg(f, 61.6, 63.6)) * .9; g.fillStyle = rad(x, y, r, [0, '#1d6cf2'], [.45, '#1f8cf6'], [.72, '#2fdcfb'], [.86, '#7df6ff'], [1, '#e2feff']); g.fillRect(0, 0, W, H); }
  g.restore();
}
const FLIP = [[58, 346, 333, 78, 80, -6], [59, 348, 324, 78, 86, -10], [60, 353, 309, 78, 93, -13], [61, 361, 293, 76, 102, -17], [62, 371, 278, 62, 112, -22], [63, 384, 259, 42, 122, -26], [64, 397, 248, 5, 130, -28], [65, 409, 245, 31, 134, -27], [66, 421, 248, 66, 137, -24], [67, 433, 254, 95, 140, -20], [68, 442, 262, 112, 141, -17], [69, 451, 270, 124, 140, -13], [70, 457, 276, 129, 138, -10], [71, 463, 282, 132, 137, -7.7], [72, 468, 287, 134, 136, -5.4], [73, 472, 290, 135.5, 136.5, -4], [75, 475, 294, 139, 139, -2], [77, 478, 297, 143, 144, -.8], [79, 479, 297, 141, 141, 0]];
// the button's bounce as measured: 144 at frame 77, down to 135.6 at 82, up to 141.4 at 89, then held
const BR = [[77, 144], [78, 143], [79, 141], [80, 139], [81, 137], [82, 135.6], [83, 136], [84, 137], [85, 138.4], [87, 140.8], [89, 141.4], [92, 141], [96, 142], [99, 142.5], [100, 139], [101, 132], [102, 122.5], [103, 114.5], [104, 109], [105, 106], [106, 101.5], [107, 96.5], [108, 89.5], [109, 82.5], [110, 77], [111, 72], [112, 69], [113, 66.5], [115, 64], [121, 62], [130, 61.5]];
const BY = [[70, 284], [77, 297], [80, 297], [88, 294], [99, 293], [103, 290], [104, 288], [107, 280], [109, 276], [112, 271], [115, 270]];
const markInk = (f) => { if (f < 73) return lin(-60, -90, 60, 90, [0, '#1fdcf2'], [1, '#129af0']); const a = key(f, [[70, 235], [80, 235], [88, 200], [99, 330], [104, 330]]) * RAD, c = Math.cos(a) * 95, s = Math.sin(a) * 95; return lin(c, s, -c, -s, [0, f < 86 ? '#1fd2f6' : '#1aa2f4'], [.35, '#0f86f6'], [.7, '#0a5cf6'], [1, f < 86 ? '#12a4f2' : '#0a40f6']); };
export function button(f) { // the disc: flip, pop, dip and rebound, then the shrink and the wipe to blue
  let x = 479.6, y, rx, ry, tl = 0; if (f < 77) [x, y, rx, ry, tl] = keys(f, FLIP); else { y = key(f, BY); rx = ry = key(f, BR); }
  const k = ry / 141; g.save(); g.shadowColor = 'rgba(0,34,150,.5)'; g.shadowBlur = 50; g.shadowOffsetY = 20;
  if (f < 70) at(x - 9 * (1 - seg(f, 65, 70)) * Math.cos(tl * RAD), y - 3, () => { g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fillStyle = '#9fb4dc'; g.fill(); }, tl * RAD); else { glow(x + 34 * k, y - 10, ry * 1.42, '30,176,255', .5); disc(x, y, ry * .98, '#fff'); } g.restore();
  at(x, y, () => {
    g.scale(rx / 141, ry / 141); disc(0, 0, 141, '#fcfdff'); disc(0, 0, 141, rad(0, -4, 146, [0, 'rgba(255,255,255,0)'], [.84, 'rgba(255,255,255,0)'], [.94, `rgba(170,186,226,${.14 + .4 * seg(f, 90, 104)})`], [.98, 'rgba(236,244,255,.5)'], [1, 'rgba(150,200,250,.55)']));
    const w = seg(f, 104.6, 110.4), M = 1.02 * key(f, [[66, .8], [72, .9], [80, 1]]), a = smooth(seg(f, 66, 77.5)), b = smooth(seg(f, 66, 76.5)), draw = (c) => { g.save(); g.scale(M, M); mark(c, [.36 - .36 * a, .46 + .54 * a], [.42 - .42 * b, .6 + .4 * b]); g.restore(); };
    if (f > 65) draw(markInk(f));
    if (w > 0) { const e = lerp(-190, 200, w), blue = lin(0, -141, 0, 141, [0, '#16b6f2'], [.45, '#0c7af0'], [1, '#0a48ea']); for (let i = 0; i < 9; i++) { g.save(); const d = e - i * 7 + 28; poly([[-200, -160], [d + 46, -160], [d - 46, 160], [-200, 160]]); g.clip(); g.globalAlpha = 1 / (9 - i); disc(0, 0, 141.4, blue); draw('#fff'); g.restore(); } }
  }, tl * RAD);
}
// the halo on the button: strength across it (it is out before the button's edge) and round the button, both as measured
const HALO = [[-15, 0], [-12, .06], [-9, .34], [-6, .61], [-3, .86], [0, 1], [3, .8], [6, .42], [9, .2], [13, .07], [18, 0]];
const CROWN = [[0, 0], [.24, 0], [.33, .12], [.4, .4], [.45, .72], [.5, .95], [.54, .95], [.59, .84], [.66, .52], [.75, .24], [.86, .06], [.94, 0], [1, 0]];
// ripples: [keys of radius], strength; they slow down as the scene settles
const RIP = [[[[69, 178], [71, 240], [73, 297], [76, 363], [78, 408], [82, 480], [90, 580]], .55], [[[73, 160], [76, 248], [78, 290], [80, 330], [82, 365], [88, 432], [99, 462], [108, 480]], .7], [[[78, 170], [80, 222], [82, 262], [84, 296], [88, 345], [99, 392], [108, 410]], .8], [[[81, 150], [84, 204], [86, 235], [88, 260], [99, 330], [108, 350]], .85], [[[85, 146], [88, 180], [92, 220], [99, 273], [108, 296]], .8], [[[91, 146], [95, 184], [99, 212], [108, 240]], .8]];
const EXIT = [[102.6, 116], [103, 127], [104, 142], [105, 176], [106, 221], [107, 264], [108, 303], [109, 335], [110, 360], [111, 376], [112, 386]];
export function silk(f) { // the two creases that cross the blue scenes
  const [a, b, c, d, e] = keys(f, [[72, 82, 28, 3, -8, 0], [76, 100, 60, 10, 6, 40], [80, 132, 92, 40, 24, 54], [88, 182, 118, 70, 62, 82], [99, 182, 128, 92, 86, 112], [104, 158, 112, 72, 64, 116], [109, 104, 66, 42, 34, 84], [114, 116, 62, 30, 24, 72], [121, 116, 72, 34, 23, 68], [133, 128, 88, 56, 43, 82], [143, 98, 66, 48, 44, 62], [152, 104, 74, 50, 46, 60]]);
  fold([[-60, a + 18], [60, a - (a - b) * .4], [170, b], [250, c], [310, d], [372, e], [420, e + 60]], { c: f < 103 ? '70,225,255' : '70,150,255', line: 1.7 + 1.1 * seg(f, 73, 78) * (1 - seg(f, 98, 104)), a: key(f, [[70, 0], [76, 1], [99, .75], [112, .9], [152, .5], [155, 0]]), w: 150 });
  const [p, q, s] = keys(f, [[72, 540, 505, 494], [80, 520, 480, 460], [88, 560, 456, 414], [99, 590, 446, 398], [104, 600, 484, 424], [109, 640, 500, 432], [121, 620, 500, 440], [133, 560, 508, 420], [143, 600, 520, 450]]);
  fold([[610, p], [720, lerp(p, q, .62)], [820, q], [910, lerp(q, s, .7)], [1010, s - 14]], { c: '60,220,255', line: 1.7 + 1.5 * seg(f, 78, 84) * (1 - seg(f, 100, 106)), a: key(f, [[70, .2], [80, .9], [104, .95], [143, .6], [153, 0]]), w: 90 });
}
export function listenRings(f, r = 1e4) { // dark, slow rings left in the deep blue; r holds them inside the leaving ring until they are free
  const u = f - 104, R = 380 + u * 4, free = smooth(seg(f, 108.5, 112)), q0 = lerp(Math.min(r, R), R, free);
  for (const [k, a] of [[.42, .22], [.68, .26], [.9, .22]]) { const q = q0 * k + u * 5; if (q > 10) ring(480, 274, q, { a: a * (1 - .45 * seg(f, 109, 113)) * (1 - seg(f, 116, 126)), c: '26,70,250', lw: 14, soft: 22, tw: 52, trough: 1, dark: '4,10,90' }); }
}
export const deepGlow = (f) => glow(480, 280, 360, '14,60,255', .3 * seg(f, 109, 112) + .3 * seg(f, 150, 154)); // the same in both scenes, so nothing steps at the cut
export function tap(f) {
  if (f < 60.8) tear(f); else mesh('light1', 59); flecks(f); if (f > 60) burst(f);
  if (f > 70) {
    silk(f); for (const [K, a] of RIP) if (f >= K[0][0]) ring(479, key(f, BY), key(f, K), { a: a * .62 * seg(f, K[0][0], K[0][0] + 2.5) * (1 - seg(f, 103, 109)), tw: 40, trough: .42 });
    const cy = key(f, BY); // the blue glare: one streak runs down the right side, two finer ones take over on the left, and a halo sits on top of the button
    arcGlare(480, cy, key(f, [[80, 250], [84, 281], [88, 290], [92, 294], [98, 300]]), key(f, [[80, -66], [84, 0], [88, 40], [92, 46], [98, 56]]), key(f, [[84, 60], [90, 50], [98, 44]]), key(f, [[79, 0], [82, .85], [84, 1], [88, .95], [92, .85], [95, .55], [98.5, 0]]), { thin: seg(f, 85, 90) });
    arcGlare(480, cy, key(f, [[88, 366], [92, 374], [95, 381], [98, 390], [103, 402]]), key(f, [[88, 128], [92, 146], [95, 158], [98, 174], [103, 200]]), 58, key(f, [[88.5, 0], [92, .5], [96, .6], [99, .5], [102, .28], [104, 0]]), { thin: 1, soft: true });
    arcGlare(480, cy, key(f, [[88, 380], [92, 408], [95, 440], [98, 458]]), key(f, [[88, 126], [92, 150], [95, 186], [98, 212]]), 56, key(f, [[89, 0], [92, .45], [95, .72], [97.5, .5], [101, 0]]), { thin: 1 });
    arcLight(480, cy, key(f, BR) + key(f, [[90, 11.5], [92, 16], [96, 14.5], [103, 14]]), HALO, Math.PI / 2, CROWN, key(f, [[77, 0], [79, .58], [82, .7], [86, .82], [90, .78], [92, 1], [95, .86], [98, .74], [103, .68], [105, 0]]));
  }
  if (f > 102.6) { // the leaving ring carries the deep blue with it: clear at 110, faint at 111, gone by 112
    const r = key(f, EXIT), y = key(f, BY), a = 1 - seg(f, 109.4, 111.9), open = seg(f, 109, 112); g.save(); disc(480, y, r * (1 + open)); g.clip(); alpha(seg(f, 103, 105) * (1 - open), () => { disc(480, y, r); g.clip(); mesh('s2', 109); }); listenRings(f, r); g.restore();
    ring(480, y, r, { c: f < 105 ? '110,232,255' : '96,170,255', a: .95 * a, lw: 4, soft: 9, trough: .35 }); glow(480, y, r * .9, '20,70,255', .35 * a); deepGlow(f);
  }
  if (f > 107.8) wave(f); if (f >= 64.4) button(f); else if (f < 58) hookRecord(f, .5); else { const [x, y, rx, ry, t] = keys(f, FLIP); record(x, y, Math.max(3, rx), ry, { tilt: t * RAD, hi: -.7, shadow: .5 * (1 - seg(f, 61, 63)), sh: [6, 14] }); }
  if (f > 106) listenLine(f);
  if (f > 70) line('Tap to Hark', 480, 112, 34, f, { t0: 68.9, step: .78, out: 98.4, outStep: .55 });
}

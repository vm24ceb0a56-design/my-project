// Frames 294-338: a concrete hall with a tall lit poster, then a head seen from behind behind the guide lines of the wordmark.
import { g, W, H, M, RED, MAIZE, key, keys, seg, cl, smooth, full, box, group, alpha, clip, lin, rad, rr, line, txt, font, plate, poly, fillPoly, grain, band, inBand } from './kit.js';
import { lockup } from './brand.js';
import { putBack, VISOR, RIM } from './art_back.js';
import { grid } from './s_tiles.js';
import { endCard } from './s_end.js';
import { EXTRAS } from './switch.js';
import { drift, runner, dense, soften, ember } from './heat.js';
import * as T from './times.js';
const stone = (x, y, w, h, dark = .5) => { group(() => { g.beginPath(); g.rect(x, y, w, h); g.clip(); g.globalAlpha = dark; for (let a = x; a < x + w; a += 400) for (let b = y; b < y + h; b += 400) { g.drawImage(plate('concrete', 400, 400, 2, () => { g.drawImage(grain(800, 800, 3, 17, .5, '#1a1c1e', 1.2), 0, 0, 400, 400); g.drawImage(grain(800, 800, 90, 23, .5, '#202326', 1.1), 0, 0, 400, 400); g.drawImage(grain(800, 800, 5, 31, .6, '#ffffff', 1.4), 0, 0, 400, 400); }), a, b, 400, 400); } }); };
const lamp = (x0, x1, y, h = 7) => { g.filter = 'blur(10px)'; box('rgb(255 214 214 / .3)', x0, y - 3, x1 - x0, h + 9); g.filter = 'none'; box('#8a8488', x0 - 2, y - 2, x1 - x0 + 4, 2); box(lin(0, y, 0, y + h, [0, '#f2f1ff'], [.5, '#e4e3f3'], [1, '#c9c6d8']), x0, y, x1 - x0, h); };
function bench(x0, x1, side) { // slab seat on block legs
  g.filter = 'blur(6px)'; box('rgb(20 20 24 / .6)', x0 - 4, 640, x1 - x0 + 8, 10); g.filter = 'none';
  const l = side > 0 ? [x0 + 2] : [x1 - 20]; l.forEach((x) => box(lin(x, 0, x + 18, 0, [0, '#3a3a3d'], [1, '#111113']), x, 586, 18, 60));
  rr(x0 - 2, 566, x1 - x0 + 4, 11, 3); g.fillStyle = lin(0, 566, 0, 577, [0, '#77787b'], [.3, '#4d4e52'], [1, '#2b2b2e']); g.fill(); stone(x0, 567, x1 - x0, 9, .5); box(lin(0, 577, 0, 588, [0, '#0a0a0b'], [.25, '#1d1d20'], [1, '#0c0c0e']), x0, 577, x1 - x0, 11);
}
function outer(x0, x1, seam, lit) {
  box(lin(0, 104, 0, 640, [0, '#26262a'], [.05, '#66686e'], [.16, lit[0]], [.45, lit[1]], [.67, lit[2]], [.675, '#8f9294'], [1, '#7e8284']), x0, 104, x1 - x0, 532); stone(x0, 116, x1 - x0, 520, .16);
  line(seam, 108, seam, 636, '#26272b', 2); line(seam + 1.8, 108, seam + 1.8, 636, 'rgb(255 255 255 / .28)', 1); line(x0, 464, x1, 464, '#1f2023', 2.4); line(x0, 466, x1, 466, 'rgb(255 255 255 / .3)', 1); line(x0, 636, x1, 636, '#39393c', 3);
}
function inner(x0, x1, flip) {
  box(lin(0, 0, 0, 640, [0, '#121213'], [.2, '#55595a'], [.34, '#84908d'], [.62, '#a8b2a8'], [.725, '#a3aca4'], [.727, '#8e9594'], [1, '#868c8c']), x0, 0, x1 - x0, 632); stone(x0, 60, x1 - x0, 572, .3); line(x0, 463, x1, 463, '#2b2c2f', 2.2); line(x0, 632, x1, 632, '#3a3a3d', 2.4);
  // the lit underside of the beam
  const a = flip ? x1 : x0, b = flip ? x0 : x1; fillPoly([[a, 0], [b, 0], [b, 112], [a, 112]], '#0f0f11'); fillPoly([[a, 12], [a, 0], [b - (flip ? -14 : 14), 0], [b, 88], [b, 112]], lin(a, 0, b, 110, [0, '#3c3e40'], [.55, '#8c9190'], [1, '#6b7070'])); line(a, 12, b, 112, '#151517', 1.6);
}
function column(x0, x1, warmRight) {
  box(lin(0, 0, 0, 760, [0, '#131112'], [.09, '#2c2a2b'], [.2, '#72777a'], [.34, '#959c9b'], [.6, '#a6afab'], [.84, '#a0aaa5'], [1, '#8f9694']), x0, -20, x1 - x0, 790); stone(x0, -20, x1 - x0, 790, .3);
  box(lin(x0, 0, x1, 0, warmRight ? [0, 'rgb(255 255 255 / .1)'] : [0, 'rgb(10 10 12 / .3)'], [.35, 'rgb(255 255 255 / 0)'], [.7, 'rgb(255 255 255 / 0)'], warmRight ? [1, 'rgb(10 10 12 / .22)'] : [1, 'rgb(255 255 255 / .12)']), x0, -20, x1 - x0, 790);
}
const neon = (x) => { g.filter = 'blur(9px)'; box(lin(0, 0, 0, 720, [0, 'rgb(255 0 10 / .55)'], [.3, 'rgb(255 60 80 / .35)'], [1, 'rgb(255 170 180 / .1)']), x - 8, 10, 37, 700); g.filter = 'none'; box(lin(0, 8, 0, 712, [0, '#ff0008'], [.13, '#ff0a12'], [.26, '#f6627a'], [.42, '#efa9b8'], [.7, '#e6c3cf'], [1, '#d8cbd4']), x, 8, 21, 706); line(x + .8, 8, x + .8, 712, 'rgb(120 60 70 / .22)', 1.4); line(x + 20.2, 8, x + 20.2, 712, 'rgb(255 255 255 / .35)', 1.4); };
function poster() { // 408 x 630 at 441, 0
  const slope = lin(610, 170, 545, 372, [0, '#ff0000'], [.2, '#ee0000'], [.36, '#a80004'], [.5, '#480005'], [.7, '#190406'], [1, '#0d0709']);
  box(slope, 441, 84, 408, 546); box(lin(441, 0, 849, 0, [0, 'rgb(20 0 0 / .28)'], [.12, 'rgb(20 0 0 / 0)'], [1, 'rgb(0 0 0 / 0)']), 441, 84, 408, 546);
  box(lin(0, 0, 0, 84, [0, '#d80004'], [1, '#ff0000']), 441, -20, 408, 104); g.filter = 'blur(2px)'; for (let i = 0; i < 9; i++) box('rgb(255 200 200 / .5)', 484 + i * 36 + (i % 3) * 7, -10, 12 + (i * 7) % 15, 15); g.filter = 'none';
  box('#1c0305', 441, 82, 408, 4); for (const x of [605, 686]) box('#200406', x - 1.5, 0, 3.4, 116); lamp(462, 824, 22, 9); lamp(509, 780, 115, 5);
  ['EVERY GOOD PLAN', 'STARTS AS ONE', 'SMALL SPARK'].forEach((s, i) => { txt(s, 480, 178 + i * 39, font(430, 33.5, 'Outfit'), '#fff', 'left', .4); if (i === 2) { g.letterSpacing = '.4px'; const w = g.measureText(s).width; txt('.', 480 + w, 178 + i * 39, font(560, 33.5, 'Outfit'), MAIZE); } });
  lockup(478, 138, 594, RED, '#fff'); txt('tylga.example', 814, 594, font(500, 13, 'Outfit'), '#f4eeee', 'right', .2);
  box('#050304', 437, 84, 4, 550); box('#050304', 849, 84, 4, 550); box('#050304', 437, 629, 416, 4);
}
export const hall = () => plate('hall', 1400, 800, 1.6, () => { // origin at -60, -40
  g.translate(60, 40); full('#0a090b'); box('#0a090b', -60, -40, 1400, 800);
  outer(18, 183, 150, ['#9698a8', '#a8aabb', '#a5a8b2']); outer(1098, 1255, 1127, ['#a4a9b0', '#ced6e4', '#c6cddb']); box(lin(-60, 0, 18, 0, [0, '#0c0a0c'], [1, '#1a1719']), -60, 104, 78, 532); box('#131214', 1255, 104, 90, 532);
  box(lin(0, -40, 0, 118, [0, '#050405'], [.7, '#0b0a0c'], [1, '#1d1c1f']), -60, -40, 243, 158); box(lin(0, -40, 0, 118, [0, '#050405'], [.7, '#0b0a0c'], [1, '#1d1c1f']), 1098, -40, 260, 158); lamp(-60, 101, 108); lamp(1181, 1340, 113);
  inner(373, 437, false); inner(849, 912, true); poster();
  // floor, brightest near the camera
  box(lin(0, 632, 0, 760, [0, '#6f6f73'], [.14, '#8d8d93'], [.4, '#c0c0cb'], [.75, '#d6d6e2'], [1, '#c8c8d4']), -60, 634, 1400, 140);
  group(() => { g.beginPath(); g.rect(437, 634, 416, 130); g.clip(); box(lin(0, 634, 0, 740, [0, '#6b6164'], [.3, '#928a8e'], [1, '#c2b8be']), 437, 634, 416, 130); g.filter = 'blur(2.6px)'; g.globalAlpha = .55; g.translate(0, 1272); g.scale(1, -1); lockup(478, 138, 606, '#e8404c', '#fff'); txt('tylga.example', 814, 606, font(500, 13, 'Outfit'), '#fff', 'right', .2); g.filter = 'none'; });
  bench(60, 200, 1); bench(1080, 1220, -1); bench(360, 400, -1); bench(888, 930, 1);
  column(181, 352, true); column(932, 1100, false); neon(352); neon(911);
});
// Every tube is lit from the first frame, as in the reference; one after another they swell with extra light. Haze drifts through it.
const TUBES = [[462, 22, 362, 9, 297.4], [509, 115, 271, 5, 298.4], [-60, 108, 161, 7, 299.2], [1181, 113, 159, 7, 299.8], [352, 8, 21, 704, 300.4], [911, 8, 21, 704, 301.2]];
function hallLive(f) { // units of the hall plate
  TUBES.forEach(([x, y, w, h, t0]) => { const u = seg(f, t0, t0 + 5), k = smooth(u) * (.5 + .5 * Math.exp(-Math.max(0, f - t0 - 5) * .25)); if (k < .01) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= k;
    if (h > 99) for (const s of [-1, 1]) { const e = s < 0 ? x : x + w; box(lin(e, 0, e + s * 64, 0, [0, 'rgb(255 40 50 / .2)'], [.25, 'rgb(255 40 50 / .11)'], [.55, 'rgb(255 40 50 / .035)'], [1, 'rgb(255 40 50 / 0)']), s < 0 ? e - 64 : e, -60, 64, 860); }
    else { g.translate(x + w / 2, y + h / 2); g.scale(w * .66, 62); const fall = [[0, .3], [.2, .2], [.45, .085], [.7, .025], [1, 0]].map(([o, a]) => [o, `rgb(255 200 186 / ${a})`]); box(rad(0, 0, 1, ...fall), -1, -1, 2, 2); } g.restore(); });
  g.save(); g.globalCompositeOperation = 'lighter'; const air = smooth(seg(f, 299, 306)); for (let i = 0; i < 7; i++) { const x = ((i * 223 + f * (2.2 + i % 3)) % 1500) - 110, y = 150 + 62 * (i % 4) + 12 * Math.sin(f * .07 + i), r = 190 + 40 * (i % 3); g.save(); g.translate(x, y); g.scale(1, .34); box(rad(0, 0, r, [0, `rgb(200 150 155 / ${.1 * air})`], [.5, `rgb(200 150 155 / ${.045 * air})`], [1, 'rgb(200 150 155 / 0)']), -r, -r, 2 * r, 2 * r); g.restore(); } g.restore();
  drift(f, 22, [120, 60, 1040, 640], .75 * air, { seed: 140, rise: 1.5, size: 1.4 });
}
export function hallScene(f) { const s = key(f, T.HALL_ZOOM) / 1.005; full('#0a090b'); g.drawImage(hall(), 640 - 700 * s, 360 - 400 * s, 1400 * s, 800 * s); if (EXTRAS) group(() => { g.translate(640, 360); g.scale(s, s); g.translate(-640, -360); hallLive(f); }); }
const guide = (x0, y0, x1, y1) => line(x0, y0, x1, y1, 'rgb(255 240 238 / .82)', 1.3);
// The guides stand at full strength; a point of light runs along each one and ticks grow behind it.
const GUIDES = [[469, -40, 469, 780, 313], [821, -40, 821, 780, 314], [-40, 315, 1330, 315, 315.5], [1330, 401, -40, 401, 316.5]];
function guidesLive(f) {
  GUIDES.forEach(([x0, y0, x1, y1, t0]) => { const u = 1 - (1 - seg(f, t0, t0 + 9)) ** 3; if (u <= 0) return; const vert = x0 === x1, L = Math.hypot(x1 - x0, y1 - y0);
    for (let d = 20; d < L * u; d += 20) { const s = d / L, a = smooth(cl((L * u - d) / 90)) * (1 - .55 * smooth(seg(f, 326, 332))), n = (d / 20) % 5 ? 4 : 8, x = x0 + (x1 - x0) * s, y = y0 + (y1 - y0) * s; vert ? line(x, y, x + (x0 < 640 ? -n : n) * a, y, `rgb(255 240 238 / ${.75 * a})`, 1) : line(x, y, x, y + (y0 < 360 ? -n : n) * a, `rgb(255 240 238 / ${.75 * a})`, 1); }
    if (u < 1) ember(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 3.4, .95, Math.min(1, (1 - u) * 8)); });
}
const EYES = dense([...VISOR].reverse()), LOWER = dense([...RIM, ...RIM.map(([x, y]) => [1280 - x, y]).reverse().slice(1)]), OTHER = EYES.map(([x, y]) => [1280 - x, y]).reverse(), ROUND = soften([...EYES, ...LOWER, ...OTHER]);
export function headScene(f) {
  const s = key(f, T.HEAD_ZOOM);
  box(lin(0, -20, 0, 740, [0, '#ff0000'], [.36, '#fb0000'], [.5, '#e00000'], [.6, '#bb0000'], [.7, '#8c0000'], [.78, '#5a0101'], [.86, '#2a0303'], [.95, '#0c0405'], [1, '#080405']), -20, -20, W + 40, H + 40); box(lin(-20, 0, 400, 0, [0, 'rgb(20 0 0 / .3)'], [1, 'rgb(20 0 0 / 0)']), -20, -20, 420, H + 40); box(lin(1120, 0, 1300, 0, [0, 'rgb(20 0 0 / 0)'], [1, 'rgb(20 0 0 / .14)']), 1120, -20, 180, H + 40);
  group(() => {
    g.translate(640, 360); g.scale(s, s); g.translate(-640, -360); putBack(); if (EXTRAS) runner(ROUND, 1.26 * seg(f, ...T.VISOR_RUN), .26, 3.4, 1, .86);
    guide(469, -40, 469, 780); guide(821, -40, 821, 780); guide(-40, 315, 1330, 315); guide(-40, 401, 1330, 401); if (EXTRAS) guidesLive(f);
    lockup(470, 350, 385, '#fffdfa');
    if (EXTRAS) drift(f, 24, [40, 40, 1200, 740], .85 * smooth(seg(f, 316, 322)), { seed: 210, rise: 1.8 });
  });
}
export function toHall(f) {
  const [a, b] = keys(f, T.TO_HALL); if (f < 298.6) grid(f); else full('#0a0405');
  inBand(b, 9000, () => hallScene(f)); band(a, b, RED);
}
export function toHead(f) {
  const [a, b] = keys(f, T.TO_HEAD); hallScene(f); inBand(-9000, a, () => headScene(f)); band(a, b, RED);
}
export function toEnd(f) { headScene(f); const c = key(f, T.TO_END); inBand(c, 9000, () => endCard(f)); }

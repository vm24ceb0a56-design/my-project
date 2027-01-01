// 363-812: how the mockups hand over to each other. Every move is keyed on measured edges or scales, one value per reference frame.
import { g, W, H, canvas, on, key, keys, alpha, rad, layer, wipeMask } from './kit.js';
import { hall } from './mock-hall.js';
import { white, corridor, stage } from './mock1.js';
import { phones, monitor, scooter, pocket } from './mock2.js';
import { cardPair, shirt, tape, social } from './mock3.js';
import { scroll, PUSH } from './scroll.js';
import { wall } from './wall.js';
export const SHUTTER = [[419.2, 424.4, .32, 26], [479, 484, .46, 24], [509, 514, .4, 24], [569, 574.4, .32, 26], [659.6, 664, .3, 18], [719, 725, .3, 6], [727, 742, .22, 4], [755, 770, [[755, 0], [757, .3], [761, .3], [764, .2], [767, .08], [770, 0]], 6], [799, 811.6, .35, 7]];
const shift = (x, y, fn) => { g.save(); g.translate(x, y); fn(); g.restore(); };
const full = (x, y, fn) => shift(x, y, () => { g.beginPath(); g.rect(0, 0, W, H); g.clip(); fn(); });
const zoomed = (s, fn) => { g.save(); g.translate(W / 2, H / 2); g.scale(s, s); g.translate(-W / 2, -H / 2); fn(); g.restore(); };
const off = canvas(W, H), pic = (fn) => { const x = off.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); on(x, () => { g.save(); fn(); g.restore(); }); return off; };
const SC = [[-.6, .9], [0, .917], [1, .952], [2, .985], [3, 1]];
// Dissolve with scale: the incoming page's lights arrive first (lighten), its darks follow (normal). K rows: [frame, lighten, normal, red share of the incoming whites]
const LIGHT = [[-1, 0, 0, .84], [0, .5, .2, .82], [1, .88, .5, .84], [2, .97, .93, .98], [3, 1, 1, 1]], NIGHT = [[-1, 0, 0, 1], [0, .34, .04, 1], [1, .72, .34, 1], [2, .95, .8, 1], [3, 1, 1, 1]];
function dissolve(a, b, f, f0, K, bg = 0) {
  a(f); const [li, no, red] = keys(f - f0, K); if (f <= f0 - 1) return; if (f >= f0 + 3) return b(f);
  const page = (tint) => pic(() => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); } zoomed(key(f - f0, SC), () => { g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(f); if (tint) { g.globalCompositeOperation = 'multiply'; g.fillStyle = tint; g.fillRect(0, 0, W, H); } }); });
  alpha(li, () => { const w = page(red < .99 && `rgb(${red * 255},${(.75 + red * .25) * 255},255)`); g.globalCompositeOperation = 'lighten'; g.drawImage(w, 0, 0); }); alpha(no, () => g.drawImage(page(0), 0, 0));
}
const WA = [[449, -200], [450, 240], [451, 964], [452, 1536], [453, 1830], [454, 2080], [455, 2500]], WB = [[629, -200], [630, 280], [631, 960], [632, 1368], [633, 1700], [634, 2500]];
const wipe = (a, b, f, K) => { a(f); const p = key(f, K); if (p > -150) layer(() => b(f), () => wipeMask(p, 420)); };
const PAN = [[418.4, 1920], [419, 1912], [420, 1780], [421, 1380], [422, 520], [423, 100], [424, 12], [425, 0]], UP = [[508.4, 1080], [509, 1068], [510, 900], [511, 472], [512, 155], [513, 40], [514, 6], [515, 0]], LIFT = [[508.4, 0], [509, 7], [510, 52], [511, 180], [512, 400], [513, 530], [514, 640]], IN = [[568.6, 0], [569, 14], [570, 180], [571, 680], [572, 1440], [573, 1720], [574, 1912], [575, 1920]];
const IRIS = [[598.6, 0], [599, 8], [600, 28], [601, 92], [602, 320], [603, 760], [604, 1200], [605, 1700]];
const DARK = () => { g.fillStyle = '#39383a'; g.fillRect(0, 0, W, H); };
// 478.6-485: page turn. The outgoing page's right edge swings toward the viewer, then the next page lands left edge first. Rows: [frame, left x, its top, its bottom, right x, its top, its bottom]
const T1 = [[478.6, 0, 0, 1080, 1920, 0, 1080], [479, 2, 4, 1077, 1914, -3, 1083], [480, 38, 42, 1040, 1834, -10, 1086], [481, 203, 120, 947, 1547, 20, 1043], [481.75, 420, 200, 868, 1290, 74, 1000]];
const T2 = [[481.5, 600, 50, 1035, 1560, 150, 910], [482, 415, 20, 1073, 1750, 92, 966], [483, 100, -10, 1090, 1892, 20, 1054], [484, 16, -4, 1084, 1914, 3, 1076], [485, 0, 0, 1080, 1920, 0, 1080]];
function turn(pg, [xl, tl, bl, xr, tr, br], N = 240) { const src = pic(pg), hl = bl - tl, hr = br - tr, s = (u) => u * hl / ((1 - u) * hr + u * hl); // perspective share of the width
  for (let i = 0; i < N; i++) { const a = s(i / N), b = s((i + 1) / N), m = (a + b) / 2, y = tl + (tr - tl) * m, w = (xr - xl) * (b - a); g.drawImage(src, i * W / N, 0, W / N, H, xl + (xr - xl) * a, y, w + (i < N - 1 ? .8 : 0), hl + (hr - hl) * m); } }
// 659.4-665: the shirt page tips back and up like the face of a block while the next page rolls in from below. Rows: [frame, old top, shared edge, new bottom, width at the top, at the edge, at the bottom] in frame heights / widths
const ROLL = [[659.4, 0, 1, 1.02, 1, 1, 1], [660, 0, .945, .945, 1, .985, .97], [661, -.067, .675, .9, .96, .84, .74], [662, -.3, .2, 1.01, .9, 1, .94], [663, -.4, .078, 1.015, .9, 1.005, .975], [664, -.5, .012, 1.004, .9, 1.002, .996], [665, -.5, 0, 1, 1, 1, 1]];
function slab(src, y0, y1, w0, w1, N = 180) { for (let i = 0; i < N; i++) { const k = i / N, y = (y0 + (y1 - y0) * k) * H, w = (w0 + (w1 - w0) * k) * W; g.drawImage(src, 0, k * H, W, H / N, W / 2 - w / 2, y, w, (y1 - y0) * H / N + 1); } }
function roll(f) { const [t, e, b, wt, we, wb] = keys(f, ROLL); DARK(); if (e > .02 && f < 661.8) slab(pic(() => shirt(659)), t, e, wt, we); if (b > e + .01) { g.save(); g.beginPath(); g.rect(0, e * H - 1, W, H); g.clip(); slab(pic(() => tape(665)), e, b, we, wb); g.restore(); } }
export function mockups(f) {
  if (f < 393) return dissolve(hall, white, f, 390, LIGHT);
  if (f < 425) { const e = key(f, PAN); if (e > 1919) return white(f); full(e - W, 0, () => white(f)); if (e < 1920) full(e, 0, () => corridor(Math.max(f, 425))); return; }
  if (f < 455) return f < 449 ? corridor(f) : wipe(corridor, (q) => stage(Math.max(q, 455)), f, WA);
  if (f < 485) { if (f < 478.6) return stage(f); DARK(); return f < 481.74 ? turn(() => stage(478), keys(f, T1)) : turn(() => phones(485), keys(f, T2)); }
  if (f < 515) { const e = key(f, UP); if (e >= 1080) return phones(f); g.fillStyle = '#02050e'; g.fillRect(0, 0, W, H); full(0, -key(f, LIFT), () => phones(f)); full(0, e, () => monitor(Math.max(f, 515))); return; }
  if (f < 543) return dissolve(monitor, (q) => scooter(Math.max(q, 543)), f, 540, NIGHT, '#02050d');
  if (f < 575) { const e = key(f, IN); if (e <= 0) return scooter(f); full(e, 0, () => scooter(f)); full(e - W, 0, () => pocket(Math.max(f, 575))); return; }
  if (f < 605) { pocket(Math.min(f, 599)); const r = key(f, IRIS); if (r > 0) layer(() => cardPair(Math.max(f, 605)), () => { g.fillStyle = rad(952, 544, r * 1.15, [0, '#000'], [.7, '#000'], [.87, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']); g.fillRect(0, 0, W, H); }); return; }
  if (f < 634) return f < 629 ? cardPair(f) : wipe(cardPair, (q) => shirt(Math.max(q, 634)), f, WB);
  if (f < 665) return f < 659.4 ? shirt(f) : roll(f);
  if (f < 718.6) return f < 693 ? dissolve(tape, (q) => social(Math.max(q, 693)), f, 690, LIGHT) : social(f);
  if (f < 754) { if (f < 724.2) shift(0, key(f, PUSH), () => social(Math.min(f, 719))); return scroll(f); }
  // the wall first shows through the dark parts only (lighten), then covers the page
  const q = (K) => key(f, K), over = q([[754.6, 0], [755, 0], [756, .02], [757, .06], [758, .18], [759, .52], [760, .9], [761, 1]]), glow = q([[754, 0], [755, .17], [756, .5], [757, .8], [758, .9]]);
  if (over < 1) { scroll(f); const w = pic(() => wall(Math.max(f, 755))); g.save(); g.globalCompositeOperation = 'lighten'; g.globalAlpha = glow; g.drawImage(w, 0, 0); g.restore(); alpha(over, () => g.drawImage(w, 0, 0)); } else wall(f);
}

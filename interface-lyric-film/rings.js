// 84-114: a thin line draws a circle and a rounded square, words run in rings round it, the page closes into a disc.
import { W, H, BG, key, seg, cl, alpha, at, disc, fill, sans, tw, txt } from './kit.js';
import { RING } from './story.js';
const D = Math.PI / 180, INK = '#0a0b0a';
const R = [[83.9, 128], [84, 136], [85, 207], [86, 233], [87, 246], [88, 252.5], [89, 255.5], [90, 256], [91, 254], [92, 249], [93, 237.5], [94, 208], [95, 191], [96, 183.5], [97, 180], [98, 178], [100, 175], [102, 173], [104, 171], [106, 168.5], [107, 167], [108, 165], [109, 161], [110, 152], [111, 121], [112, 105.5], [113, 100], [114, 97], [115, 95]];
const A0 = [[84, 53], [85, -40], [86, -216], [87, -297], [88, -347], [89, -381], [90, -405], [91, -424], [92, -440], [93, -457], [94, -487], [95, -520]];
const A1 = [[84, 98], [85, 131], [86, 10], [87, -36], [88, -58.5], [89, -71], [90, -80], [91, -87], [92, -94], [93, -105], [94, -130], [95, -160]];
export const PANEL = [[104, 480, 360, 600, 360], [105, 478, 359, 595, 360], [106, 476, 357, 592, 360], [107, 472, 353.5, 586, 360], [108, 464, 348.5, 575, 360], [109, 453, 341, 560, 360], [110, 430, 322, 532, 361], [111, 343, 258, 418, 363], [112, 299, 224.5, 347, 364], [113, 214, 213, 214.5, 367], [114, 111, 111, 111, 369], [115, 89, 89, 89, 375]];
const SHOWN = [[94.2, 0], [95, 9], [96, 13.3], [97, 16.4], [98, 19.2], [99, 20.6], [100, 21.8], [102, 23.6], [104, 25.25], [106, 26.25], [107, 26.6], [108, 27]];
// start angle of each ring of words, its size, weight, baseline, degrees per phrase
const RINGS = [
  { px: 98, w: 230, r: 180, span: 91, n: 1, a: [[94, 262], [95, 232], [96, 211], [97, 199], [98, 190], [100, 178], [102, 170], [104, 164], [106, 159], [108, 154], [110, 147], [111, 141], [112, 134], [113, 121], [114, 104]] },
  { px: 121, w: 400, r: 262, span: 83, n: 3, a: [[94, 222], [95, 234], [96, 239], [98, 244], [100, 247], [103, 249], [106, 249.5], [108, 248], [110, 243], [111, 240], [112, 233], [113, 216], [114, 190]] },
  { px: 182, w: 500, r: 372, span: 103.5, n: 3, a: [[94, 100], [95, 65], [96, 49], [97, 41], [98, 35], [100, 27], [102, 21.5], [104, 17.5], [106, 14.5], [108, 11], [110, 4], [111, 1], [112, -4], [113, -16], [114, -34]] }];

function words(g, f, z) {
  const chars = [...RING], shown = key(f, SHOWN), n = 9;
  for (const o of RINGS) {
    const font = sans(o.w, o.px), adv = chars.map((c) => (c === ' ' ? o.px * .13 : tw(c, font, 0))), tot = adv.reduce((a, b) => a + b), a0 = key(f, o.a); let idx = 0;
    for (let k = 0; k < o.n; k++) { let p = 0; chars.forEach((c, i) => {
      const mid = a0 + (k + (p + adv[i] / 2) / tot) * o.span; p += adv[i]; if (c === ' ') return;
      const a = cl((o.n === 1 ? shown / 3 : shown) - idx++); if (a > 0) alpha(g, a, () => { g.save(); g.rotate(mid * D + Math.PI / 2); txt(g, c, -tw(c, font, 0) / 2, -o.r, font, INK); g.restore(); });
    }); }
  }
}
// rounded square drawn from just under its top right corner, clockwise; u0..u1 of the way round
function square(g, f) {
  const h = key(f, [[84.3, 26], [85, 68], [86, 76], [87, 80], [88, 83], [90, 85], [92, 85], [93, 80], [94, 67], [95, 60], [96, 57], [98, 55], [104, 53]]), rot = key(f, [[87, 0], [88, -.6], [89, -1.5], [90, -3], [91, -5.6], [92, -10], [93, -18], [94, -44], [95, -62], [96, -70], [97, -74], [98, -77], [100, -80], [104, -82]]), r = key(f, [[85, 48], [87, 44], [88, 40], [90, 33], [92, 26], [94, 21], [96, 16], [104, 14]]);
  const u0 = key(f, [[84.3, .2], [85, .07], [86, .055], [87, .05], [88, .045], [90, .05], [92, .042], [94, .032], [95, .045], [96, .14], [97, .33], [98, .47], [99, .6], [100, .71], [101, .81], [102, .9], [103, .955], [104, .988], [105, 1]]), u1 = key(f, [[84.3, .22], [85, .465], [86, .61], [87, .72], [88, .79], [89, .885], [90, .93], [91, .955], [92, .975], [93, .985], [94, 1]]);
  if (u1 - u0 < .002 || f < 84.4) return; const s = h - r, q = r * Math.PI / 2, side = 2 * s, per = 4 * (side + q);
  g.save(); g.rotate(rot * D); g.beginPath(); // right side, corner, bottom, corner, left, corner, top, corner
  g.moveTo(h, -s); g.lineTo(h, s); g.arc(s, s, r, 0, Math.PI / 2); g.lineTo(-s, h); g.arc(-s, s, r, Math.PI / 2, Math.PI); g.lineTo(-h, -s); g.arc(-s, -s, r, Math.PI, Math.PI * 1.5); g.lineTo(s, -h); g.arc(s, -s, r, -Math.PI / 2, 0);
  g.setLineDash([Math.max(.5, (u1 - u0) * per), per * 2]); g.lineDashOffset = -u0 * per; g.stroke(); g.restore();
}
export function drawRings(g, f) {
  const [hw, hh, R2, cy] = PANEL[0].slice(1).map((_, i) => key(f, PANEL.map((k) => [k[0], k[i + 1]]))), r = key(f, R), z = r / 171;
  if (f > 104) fill(g, '#0c0c0b');
  g.save(); if (f > 104) { g.beginPath(); g.rect(480 - hw, cy - hh, hw * 2, hh * 2); g.clip(); g.beginPath(); g.arc(480, cy, R2, 0, 7); g.clip(); }
  fill(g, BG); const wh = key(f, [[102, 0], [106, .3], [111, .5], [114, .8]]); if (wh) { g.fillStyle = `rgba(242,242,242,${wh})`; g.fillRect(0, 0, W, H); }
  g.translate(480, cy);
  if (f < 105) { g.lineCap = 'butt'; g.lineWidth = key(f, [[84, 2], [86, 3.4], [89, 4], [94, 3.6], [96, 3]]); g.strokeStyle = INK; square(g, f); }
  const a0 = key(f, A0), a1 = key(f, A1), lw = key(f, [[84, 1.8], [85, 2.6], [88, 3.6], [93, 3.4], [95, 2.8], [104, 2.6], [111, 1.9], [114, 1.6]]);
  g.beginPath(); g.arc(0, 0, r, a0 * D, (f >= 95 ? a0 + 360 : a1) * D); g.lineWidth = lw; g.strokeStyle = INK; alpha(g, f > 114 ? 1 - seg(f, 114, 114.8) : 1, () => g.stroke());
  if (f > 94.2) { g.scale(z, z); words(g, f); }
  g.restore();
}

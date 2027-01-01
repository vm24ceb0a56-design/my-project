// Last glitch over the front view (638-650) and the colour wipe that ends it (685-686).
import { lerp, clamp, seg, smooth, hash, rect, line, ramp, rgb } from './kit.js';
import { snap, piece, marks } from './glitch.js';
import { boom } from './boom.js';
const bars = (g, x0, y0, x1, y1, cols, a = 1) => { const w = (x1 - x0) / cols.length; g.globalAlpha = a; cols.forEach((c, i) => rect(g, x0 + i * w, y0, x0 + (i + 1) * w + .4, y1, c)); g.globalAlpha = 1; };
const PASTEL_L = ['#b8bab2', '#8c94ac', '#46441e', '#d6dccc', '#dce8e2', '#ecdfe2', '#f0dadd', '#e6e2e4', '#eceae8', '#e4e6e2', '#eed0d4', '#e2ece6'], PASTEL_R = ['#b4b6a4', '#bcbeaa', '#c8c8b2', '#d2daa8', '#e8ead6', '#ccd8d0', '#d6e0da', '#e8e4e8', '#e0d2e4', '#e8e4ee', '#d888c8', '#d884c6'];
const LOW = ['#b8c4a0', '#b2e09a', '#c4e8a0', '#a8d890', '#d8a0c4', '#dc98c4'];
function blocks(g) {
  bars(g, 400, 251, 519, 298, PASTEL_L); bars(g, 720, 251, 840, 298, PASTEL_R); rect(g, 717, 298, 850, 371, '#3d4149'); bars(g, 770, 298, 850, 371, ['#474a50', '#6a6c70', '#4c4f56', '#3d4149', '#3a3e46', '#34373f', '#2c2f38']); bars(g, 850, 298, 880, 371, ['#101248', '#20508e', '#2a5c98']);
  bars(g, 717, 371, 760, 443, LOW); bars(g, 760, 371, 802, 411, ['#565a62', '#c08cc0', '#5e626a', '#6a6e76']); rect(g, 802, 371, 840, 411, '#ecebee'); rect(g, 640, 371, 690, 411, 'rgba(236,236,240,.75)');
}
function lensMarks(g, a, seed) {
  g.globalAlpha = 1; marks(g, 553, 335, 816, 432, 11.6, seed, (x, y, h) => (h < .42 ? [`rgba(255,255,255,.95)`, a * (y < 356 ? 1 : .75)] : null), 8); marks(g, 560, 346, 700, 350, 12, seed + 1, () => ['#fff', a], 14); marks(g, 676, 330, 812, 334, 13, seed + 2, (x, y, h) => (h < .8 ? ['#fff', a] : null), 13);
  g.globalAlpha = a * .4; for (const x of [576, 713]) line(g, x, 335, x, 430, '#fff', .7); line(g, 553, 394, 816, 394, '#fff', .7); g.globalAlpha = 1;
}
/** `redraw` puts the plain front view back on the stage. */
export async function front(g, f, redraw) {
  const n = Math.floor(f); if (n >= 685) return wipe(g, n); if (n > 650) return;
  if (n === 638 || n === 639) { if (n === 639) { const s = snap(g); piece(g, s, 270, 318, 920, 388, -50); } blocks(g); return; }
  if (n === 640) return boom(g, false); if (n === 642 || n === 643) return boom(g, true);
  if (n === 641) { // one dark, inverted picture; a single flash
    await boom(g, false); const s = snap(g, 'boom'); await redraw(); blocks(g); lensMarks(g, 1, 30);
    g.save(); g.beginPath(); g.rect(363, 97, 787, 274); g.clip(); g.globalCompositeOperation = 'darken'; g.drawImage(s.c, 0, 0); g.globalCompositeOperation = 'difference'; rect(g, 363, 97, 1150, 371, '#fff'); g.restore(); return;
  }
  if (n >= 644 && n <= 646) {
    await boom(g, true); const s = snap(g, 'boom'); await redraw(); const front = snap(g); piece(g, s, 0, 235, 1280, 252); piece(g, s, 0, 289, 1280, 337); piece(g, s, 350, 433, 405, 488);
    g.save(); g.beginPath(); g.rect(365, 289, 555, 48); g.clip(); g.globalCompositeOperation = 'darken'; g.drawImage(front.c, 0, 0); g.restore(); if (n < 646) blocks(g); lensMarks(g, .95, 31); redBars(g, 1); return;
  }
  if (n < 649) { lensMarks(g, .9, 31); redBars(g, 1); } else redBars(g, .4);
}
function redBars(g, a) { for (const [y, h, c] of [[327, 7, '#d23a50'], [341, 5, '#e88a98'], [355, 5, '#eeb0ba']]) rect(g, 315, y, 363, y + h, rgb([1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), a)); rect(g, 553, 349, 650, 352, `rgba(224,110,30,${.7 * a})`); rect(g, 790, 327, 838, 329.5, `rgba(236,210,60,${.7 * a})`); }
const EARLY = ramp([[360, [40, 40, 190]], [470, [72, 64, 172]], [600, [70, 110, 150]], [690, [76, 140, 134]], [790, [116, 140, 120]], [920, [150, 120, 110]]]), LATE = ramp([[360, [70, 70, 235]], [440, [96, 110, 214]], [520, [92, 196, 214]], [600, [112, 206, 200]], [690, [160, 206, 186]], [760, [212, 208, 160]], [820, [222, 176, 190]], [920, [230, 170, 214]]]);
function wipe(g, n) { // the glasses take on the logo's colours and thin out
  const x0 = 330, y0 = 260, w = 620, h = 210, img = g.getImageData(x0 * 1.5, y0 * 1.5, w * 1.5, h * 1.5), d = img.data, late = n >= 686;
  const [br, bg, bb] = d;
  for (let i = 0; i < d.length; i += 4) {
    const p = i / 4, x = x0 + (p % img.width) / 1.5, dark = clamp((br + bg + bb - d[i] - d[i + 1] - d[i + 2]) / 3 / 170), c = (late ? LATE : EARLY)(x), k = smooth(seg(dark, .04, .7)) * (late ? .86 : .72), lift = late ? .45 : .1;
    d[i] = lerp(lerp(d[i], br, lift * dark), c[0], k); d[i + 1] = lerp(lerp(d[i + 1], bg, lift * dark), c[1], k); d[i + 2] = lerp(lerp(d[i + 2], bb, lift * dark), c[2], k);
  }
  g.putImageData(img, x0 * 1.5, y0 * 1.5); for (let i = 0; i < 14; i++) { const y = 288 + 150 * hash(i, 81), x = 370 + 420 * hash(i, 82); rect(g, x, y, x + 160, y + 1, 'rgba(255,255,255,.12)'); }
}

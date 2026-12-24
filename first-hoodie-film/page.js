// Frames 572-638: the page wipes in over the prints, the product page builds itself, and the button is pressed.
import { g, key, key2, cl, seg, lerp, lin, rr, alpha, txt, line } from './kit.js';
import { print, table } from './photos.js';
import { A, B2 } from './s6.js';
import { paper, letters, rgb, spring, spanOf, INK } from './type.js';
import { cursor, ring, check, storefront, mix, soft } from './ui.js';
import { orderCard } from './order.js';
const D = Math.PI / 180, F = '"DM Display"', DARK = [14, 14, 19], GREEN = [27, 86, 57], LIME = '#a6e24c', GREY = [84, 84, 88];
const C = [[571, 632, 348, 416, 0], [573, 629, 349, 417, -.3], [574, 616, 352, 418, -.9], [575, 607, 358, 420, -1.4], [576, 589, 359, 416, -1.9], [577, 560, 360, 414, -2.3], [578, 524, 365, 420, -3], [579, 486, 371, 424, -3.7], [580, 450, 377, 430, -4.1], [582, 386, 382, 439, -4.5], [584, 340, 384, 448, -4.6], [586, 316, 378, 452, -4], [588, 303, 370, 455, -2.9], [592, 297, 362, 459, -1.8], [599, 277, 359, 468, -1.6], [607, 227, 345, 493, -1.5], [608.5, 200, 341, 500, -1.4], [610, 126, 330, 522, -1.4], [612, 14, 307, 566, -1.4], [615, -190, 250, 640, -1.4], [618, -470, 210, 690, -1.4]];
// camera over the text column: scale, x, y; the layout is the one of frame 607
const CAM = [[577, .87, 420, 62], [578, .88, 406, 60], [579, .885, 349, 57], [580, .89, 286, 55], [582, .895, 191, 53], [584, .9, 138, 51], [586, .908, 97, 47], [588, .915, 80, 43], [592, .925, 74, 39.5], [599, .951, 52, 26.7], [604, .98, 24, 12], [607, 1, 0, 0], [608.5, 1.02, -25, -13], [610, 1.055, -75, -38], [612, 1.149, -184, -91], [615, 1.274, -354, -170], [618, 1.364, -484, -238], [621, 1.404, -552, -269], [623, 1.43, -582, -284], [630, 1.437, -597.6, -293.6], [632, 1.437, -597, -296], [633, 1.42, -587, -309], [634, 1.41, -575, -350], [635, 1.39, -561, -419], [636, 1.367, -540, -523], [637, 1.35, -530, -650], [638, 1.34, -525, -760], [638.6, 1.33, -520, -850]];
const TILT = [[578, 6], [580, 5.6], [582, 4.6], [584, 3], [586, 1.4], [588, .6], [592, 0]];
function wipe(f) { // edge of the page: x at the top, x at the bottom
  const [a, b] = key2(f, [[572, 1420, 1500], [573, 1254, 1390], [574, 1065, 1179], [575, 899, 1000], [576, 705, 790], [577, 480, 560], [578, 330, 385], [579, 134, 146], [580, -40, -60], [581, -200, -230]]);
  g.save(); g.shadowColor = 'rgba(255,254,250,.9)'; g.shadowBlur = 26; g.beginPath(); g.moveTo(a, -20); g.lineTo(1400, -20); g.lineTo(1400, 740); g.lineTo(b, 740); g.closePath(); g.fillStyle = '#fdfcf9'; g.fill(); g.shadowColor = 'transparent'; g.clip(); paper(); g.restore();
}
const text = (s, x, y, size, w, c, f, t0, d = .3, extra = {}) => letters(s, { size, weight: w, x, y, track: extra.track ?? -.02, family: F, f, at: (i) => t0 + i * d, stops: [[0, c], [1, c]], from: [.1, .3, .16], ...extra });
const chip = (x, y, w, h, c, sh) => { soft(13, 5, sh + .08, () => { rr(x - w / 2, y - h / 2, w, h, 10); g.fillStyle = c; g.fill(); }); };
function sizes(f) {
  for (const [s, x, w, t0] of [['S', 839, 78, 593.4], ['M', 928, 80, 595.4], ['L', 1018, 78, 597.2], ['XL', 1108, 84, 599.2]]) {
    const u = f - t0; if (u <= 0) continue; const k = u > 16 ? 1 : 1 - spring(u * .8), on = s === 'M' ? seg(f, 601, 605.4) : 0, z = Math.max(.05, lerp(.25, 1, k)), y = 397 + 34 * (1 - k), pop = s === 'M' ? 1 + .05 * Math.sin(Math.PI * seg(f, 603, 610)) : 1;
    alpha(seg(u, 0, 2), () => { g.save(); g.translate(x, y); g.scale(z * pop, z * pop); chip(0, 0, w, 74, on ? rgb(mix([238, 237, 234], DARK, on)) : '#fbfaf8', on ? .12 : .1); txt(s, 0, 12 - 26 * Math.sin(Math.PI * cl((u - 1.6) / 7)) * (u < 9), `600 33.5px ${F}`, rgb(mix([24, 24, 27], [255, 255, 255], s === 'M' ? seg(f, 602.2, 603.1) : 0)), 'center'); g.restore(); });
  }
  const r = seg(f, 601.4, 608.4); if (r > 0 && r < 1) { g.save(); g.strokeStyle = `rgba(232,88,48,${1 - seg(f, 606, 608.4)})`; g.lineWidth = 2.6; g.setLineDash([250, 330]); g.lineDashOffset = -290 * r; rr(882, 354, 92, 86, 14); g.stroke(); g.restore(); }
}
function publish(f) {
  if (f < 595) return;
  const [kw, kh, dy] = key2(f, [[595, .5, .02, 70], [596, .72, .2, 56], [597, .83, .5, 38], [598, .9, .75, 21], [599, .965, .9, 10], [600, .99, .985, 2], [602, 1.01, 1.05, -5], [604, 1, 1.02, -1], [607, 1, 1, 0], [621.8, 1, 1, 0], [623, .945, .955, 0], [624, .885, .93, 0], [625, .93, .95, 0], [626, .975, .97, 0], [627, 1, 1, 0], [628, 1.008, 1.01, 0], [631, 1, 1, 0]]), w = 597 * kw, h = 121 * kh, y = 540.5 + dy;
  const c = f < 610 ? mix([104, 104, 108], DARK, seg(f, 596, 597.8)) : mix(DARK, GREEN, seg(f, 623.8, 626.6)), box = () => rr(861 - w / 2, y - h / 2, w, h, Math.min(28, h / 2));
  soft(34, 13, .42, () => { box(); g.fillStyle = rgb(c); g.fill(); }); box(); g.fillStyle = lin(0, y - h / 2, 0, y + h / 2, [0, rgb(c.map((v) => v + 7))], [.75, rgb(c)], [.955, rgb(c.map((v) => v * .92))], [.975, rgb(c.map((v) => v * .35))], [1, rgb(c.map((v) => v * .3))]); g.fill();
  const k = Math.min(1, kw + .02), out = 1 - seg(f, 624.2, 626.4), s = 'Publish to store', font = `600 50px ${F}`, tw = spanOf(s, font, 50, -.02), x0 = 861 - (tw + 84) / 2;
  g.save(); g.translate(861, y); g.scale(k, k); g.translate(-861, -540.5);
  alpha(out, () => { const u = f - 597.6, z = u > 14 ? 1 : 1 - spring(u); if (u > 0) { storefront(x0 + 28, 541, 58 * Math.max(.05, z), '#ffb04a', { awning: '#ff7a3c', hole: rgb(c) }); } text(s, x0 + 84, 553, 50, 600, [250, 250, 248], f, 598.4, .28, { from: [.06, .1, .05] }); });
  if (f > 625.6) { const pw = spanOf('Published', `600 58px ${F}`, 58, -.02); check(861 - pw / 2 - 28, 539, 54, LIME, .15, seg(f, 627.2, 629.6)); text('Published', 861 - pw / 2 + 36, 554, 58, 600, [250, 252, 248], f, 626.5, .3, { from: [.1, .16, .1] }); }
  g.restore();
}
function column(f) {
  const [s, tx, ty] = key2(f, CAM); g.save(); g.translate(tx, ty); g.scale(s, s); const r = key(f, TILT) * D; g.translate(578, 230); g.rotate(r); g.translate(-578, -230);
  const up = key(f, [[577, 23], [584, 23], [592, 18], [599, 11], [607, 0], [608.4, -4], [610, -26], [612, -56], [614, -120], [616, -260]]);
  if (f < 616) letters('Dry Run', { size: 140, weight: 700, x: 567, y: 194 + up / s, track: -.05, family: F, f, at: (i) => [577.8, 578.9, 579.8, 0, 581, 581.7, 582.4][i], stops: [[0, [150, 150, 152]], [1.6, INK]], from: [.04, .2, .12] });
  text('Thick fleece hoodie', 578, 298, 43, 500, GREY, f, 580.9, .28, { track: -.03 });
  const hl = key(f, [[583, 0], [584, 60], [586, 300], [588, 480], [590, 574]]); if (hl > 0) line(578, 340, 578 + hl, 340, 'rgba(60,58,54,.2)', 1.4);
  const u = f - 586.6; if (u > 0) { const k = u > 14 ? 1 : 1 - spring(u), q = seg(f, 607.5, 611), R = 25 * Math.max(.1, k), rad = lerp(1, .5, q); rr(603 - R, 405 - R, 2 * R, 2 * R, R * rad); g.fillStyle = '#fdfcfa'; g.fill(); g.strokeStyle = rgb(mix([226, 78, 40], [32, 32, 36], seg(f, 590, 596))); g.lineWidth = lerp(2.6, 1.5, seg(f, 590, 596)); g.stroke(); const i = 18.5 * Math.max(.1, k); rr(603 - i, 405 - i, 2 * i, 2 * i, i * lerp(1, .38, q)); g.fillStyle = '#141418'; g.fill(); }
  text('Black', 643, 418, 37.5, 600, [22, 22, 25], f, 587.6, .55);
  sizes(f); publish(f); g.restore();
}
const TIP = [[607.6, 1330, 800, 1], [609, 1215, 676, 1.05], [610, 1159, 613, 1.1], [612, 1062, 571, 1.2], [615, 973, 546, 1.22], [618, 975, 533, 1.22], [621, 998, 533, 1.25], [622, 1002, 532, 1.05], [623, 1005, 532, .88], [624, 992, 531, .74], [625, 998, 527, .85], [626, 1004, 518, 1.12], [627, 1007, 511, 1.36], [628, 1023, 503, 1.36], [630, 1068, 531, 1.18], [631, 1110, 575, 1.1], [632, 1178, 632, 1], [633, 1260, 730, .9], [634, 1330, 830, .8]];
export function page(f) {
  if (f < 581) { table(); if (f < 578) { print('a', ...key2(f, A)); print('b', ...key2(f, B2)); } wipe(f); } else paper();
  if (f > 577) column(f);
  if (f < 618) print('c', ...key2(f, C));
  if (f > 634.4) alpha(seg(f, 634.4, 636.2), () => orderCard(f));
  if (f > 607.6 && f < 634) { const [x, y, s] = key2(f, TIP); ring(998, 527, f, 623.6, [236, 108, 60], 50); cursor(x, y, s, key(f, [[628, 0], [630, .42], [632, .7]])); }
}

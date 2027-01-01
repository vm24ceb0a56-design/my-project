// Frames 232-309: the match card. The title rises letter by letter from behind a line, play is pressed, and everything flies off to the right.
import { g, W, H, cl, seg, lerp, key, keys, smooth, alpha, disc, lin, spring, width, noise, mode, at } from './kit.js';
import { mesh } from './bg.js';
import { record } from './record.js';
import { place, burstLight, slideRecord } from './carousel.js';
import { cover, quad, sheen } from './covers.js';
const TITLE = 'Night Bus', WHO = 'Paper Tigers', LEFT = 505;
const FT = '700 91px Inter', FA = '500 35px Inter', TRACK = -.028 * 91;
// left edge of the block: it slides in with the record, then shoots off (title, artist, button each on their own track)
const TX = [[234, 736], [235, 720], [236, 704], [237, 688], [238, 668], [239, 650], [240, 632], [241, 608], [242, 583], [243, 562], [244, 542], [245, 528], [246, 518], [247, 512], [248, 507], [250, 504], [262, 505], [276, 505], [291, 510], [294, 518], [295, 524], [296, 543], [297, 560], [298, 602], [299, 682], [300, 764], [301, 878], [302, 1010], [304, 1300]];
const TY = [[293, 0], [294, -3], [296, -15], [298, -25], [299, -33], [301, -46]], AX = [[262, 505], [291, 508], [294, 512], [296, 528], [298, 574], [299, 615], [300, 690], [301, 762], [302, 870], [303, 990], [305, 1300]], BX = [[262, 547], [291, 552], [294, 556], [296, 570], [298, 612], [299, 650], [300, 704], [301, 785], [302, 867], [303, 937], [305, 1150]];
const mixC = (a, b, k) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join()})`;
function rise(s, font, x0, base, mask, f, { t0, step, h, w, z, track = 0, ink, spread = 0, slant = 0, dy = 0 }) {
  g.save(); if (f < t0 + step * s.length + 16) { g.beginPath(); g.rect(-50, -50, W * 2, mask + 50); g.clip(); } g.font = font; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  let x = x0; for (let i = 0; i < s.length; i++) {
    const cw = width(s[i], font), cx = x + cw / 2 + spread * (x - x0), t = f - t0 - i * step; x += cw + track; if (s[i] === ' ' || t <= 0) continue;
    const p = spring(t, w, z), k = seg(t, 1.8, 6); at(cx, base + h * (1 - p) + dy + slant * i, () => { g.fillStyle = mixC([30, 84, 214], ink, k); if (k < 1 && h > 60) { g.save(); g.filter = `blur(${2.4 * (1 - k)}px)`; g.fillText(s[i], 0, 0); g.restore(); } else g.fillText(s[i], 0, 0); }, .07 * Math.exp(-t / 6) * Math.sin(t * .5) * (i % 2 ? -1 : 1));
  }
  g.restore();
}
const HEAD = [[271, 600], [276, 690], [283, 762], [291, 838], [295, 880], [300, 890]];
function wave(f, x0) { // the song's own little waveform: grows from the button, then fills with blue as it plays
  const tip = key(f, [[258.5, 596], [260, 652], [262, 707], [265, 754], [268, 785], [272, 884], [276, 900]]) - 600, head = f < 271 ? -20 : key(f, HEAD) - 600, bump = seg(f, 270, 272.5) * (1 - seg(f, 294, 297));
  for (let i = 0; i < 39; i++) {
    const x = i * 7.4, o = cl((tip - x) / 26); if (o <= 0) continue; const h = (9 + 32 * noise(i / 3.1 + 2, 3) * (.6 + .6 * noise(i / 1.2, 9)) + 25 * bump * Math.exp(-(((x - head) / 21) ** 2))) * smooth(o) * (1 - .3 * seg(x, 240, 290)), near = Math.exp(-Math.max(0, head - x) / 50), y = 369;
    g.beginPath(); g.roundRect(x0 + x, y - h, 4.5, 2 * h, 2.2);
    if (x < head) { g.fillStyle = lin(0, y - h, 0, y + h, [0, mixC([14, 104, 240], [60, 224, 250], near)], [1, mixC([8, 74, 246], [20, 168, 255], near)]); g.fill(); } else { g.fillStyle = 'rgba(150,170,226,.42)'; g.fill(); g.strokeStyle = 'rgba(112,134,206,.75)'; g.lineWidth = .8; g.stroke(); }
  }
}
function play(f, x) { // pops in, is pressed (dip to 32) and springs back as pause
  const y = 369, r = f < 268 ? key(f, [[255.6, 0], [257, 7], [258, 14], [260, 30], [262, 42], [264, 42.5], [266, 40], [268, 38.5]]) : key(f, [[268, 38.5], [269, 36], [270, 32.5], [271, 31.5], [272, 32], [274, 36.5], [276, 39], [279, 38], [283, 37]]); if (r < .5) return;
  const u = seg(f, 272, 286); if (u > 0 && u < 1) for (const [k, a] of [[1, .5], [.86, .3]]) { g.strokeStyle = `rgba(70,170,245,${a * (1 - u)})`; g.lineWidth = 2.4; disc(x, y, key(f, [[272, 40], [276, 78], [280, 98], [283, 110], [286, 118]]) * k); g.stroke(); }
  g.save(); g.shadowColor = 'rgba(10,60,220,.35)'; g.shadowBlur = 26; g.shadowOffsetY = 12; disc(x, y, r, lin(x - r * .4, y - r, x + r * .4, y + r, [0, '#04a2fa'], [.5, '#0b6cf4'], [1, '#0a3cec'])); g.restore();
  const k = r / 40, m = seg(f, 269.8, 272.2); at(x, y, () => { g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.lineWidth = 3;
    alpha(1 - m, () => { g.beginPath(); g.moveTo(-6.5, -10); g.lineTo(11, 0); g.lineTo(-6.5, 10); g.closePath(); g.fill(); g.stroke(); }); alpha(m, () => { for (const q of [-8.6, 2.6]) { g.beginPath(); g.roundRect(q, -10, 6, 20, 1.6); g.fill(); } }); }, 0, k);
}
// the record as it swells towards the camera: centre, radii, tilt, label size against the record
export const SWELL = [[302, 347, 258, 129, 129, 0, .355], [303, 352, 252, 131, 131, -3, .355], [304, 360, 244, 134, 134, -6, .355], [305, 371, 234, 139, 139, -10, .355], [306, 382, 228, 146, 147, -12, .355], [307, 394, 221, 157, 160, -13, .357], [308, 412, 216, 175, 190, -12, .36], [309, 424, 221, 206, 222, -8, .37], [310, 438, 236, 258, 252, -5, .55], [311, 450, 247, 320, 300, -2, .77], [312, 462, 258, 390, 390, 0, .95], [313, 475, 265, 460, 460, 0, 1], [314, 480, 270, 580, 580, 0, 1]];
export function match(f) {
  mesh('light2', f); if (f < 234.5) burstLight(f); // the white burst fades out over the first frames of this scene
  const Q = place(7, f), out = f > 293.5;
  if (f < 302) slideRecord(f); else if (f < 309.5) { const [x, y, rx, ry, t, lab] = keys(f, SWELL); record(x, y, rx, ry, { tilt: t * Math.PI / 180, hi: -.04 + .16 * seg(f, 302, 309), dk: .55 - .2 * seg(f, 303, 308), lab, shadow: .5, sh: [10, 16] }); mode('screen', () => { g.strokeStyle = `rgba(120,236,255,${.55 * seg(f, 304, 308)})`; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, rx * .975, ry * .975, t * Math.PI / 180, 0, 7); g.stroke(); }); }
  if (Q[2] > -20 || Q[4] > -20) { quad(cover(7), Q, { sh: .55, rim: .5 }); sheen(Q, key(f, [[246, -.1], [252, .3], [258, .8], [262, 1.1]]), .5 * seg(f, 246, 250) * (1 - seg(f, 258, 262)), .12); }
  const x = key(f, TX), sp = .3 * seg(f, 293, 298.5);
  if (x < W + 40) rise(TITLE, FT, x, 250, 274, f, { t0: 233.1, step: 1.12, h: 112, w: .5, z: .47, track: TRACK, ink: [4, 5, 11], spread: sp, dy: key(f, TY), slant: -1.2 * seg(f, 294, 299) });
  const ax = f < 262 ? LEFT : key(f, AX); if (ax < W + 40) alpha(f < 296 ? 1 : 1 - .45 * seg(f, 298, 302), () => rise(WHO, FA, ax, 309, 319, f, { t0: 246.8, step: .82, h: 32, w: .5, z: .56, track: -.6, ink: [26, 34, 66], spread: .06 * seg(f, 296, 301) }));
  const bx = key(f, BX); if (f > 255 && bx < W + 60) { const dy = -10 * seg(f, 296, 301) * (out ? 1 : 0); g.save(); g.translate(0, dy); wave(f, bx + 53); play(f, bx); g.restore(); }
}

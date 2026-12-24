// The scene seen through the viewfinder: keyboard, cutting mat, dark desk, a folding tablet with handwriting, two simple hands.
import { key, keys, seg, cl, lerp, pic, canvas, at, disc, rr, seq, line, lin, rad, txt, sans, mono, grain, curve, quad, hash } from './kit.js';
import { leftUnder, rightHand, leftCorner, thumbDown } from './hands.js';
export const VW = 440; // the picture is VW x VW
let DESK, SLIM, WIDE, WL, WR;
const poly = (g, p, c) => { seq(g, p, 1); g.fillStyle = c; g.fill(); };

function desk(g) {
  g.fillStyle = lin(g, 0, 0, VW, VW, [0, '#1b2019'], [.5, '#171812'], [1, '#141109']); g.fillRect(0, 0, VW, VW);
  g.fillStyle = rad(g, 270, 60, 190, [0, 'rgba(44,64,46,.85)'], [1, 'rgba(30,36,24,0)']); g.fillRect(183, 60, 260, 380);
  g.fillStyle = '#12130e'; g.fillRect(0, 60, 184, 400); g.save(); g.beginPath(); g.rect(0, 60, 182, 400); g.clip(); g.translate(2, 0);
  const c = 'rgba(178,182,160,'; for (let i = 0; i < 13; i++) { const y = 92 + i * 23; line(g, [[-4, y - 2], [184, y]], c + (i % 2 ? '.75)' : '.3)'), i % 2 ? 1.5 : .8); }
  for (let i = 0; i < 9; i++) { const x = 18 + i * 21; if (i % 2 === 0) line(g, [[x + 6, 70], [x - 10, 440]], c + '.8)', 1.5); else { g.setLineDash([4, 3]); line(g, [[x + 6, 70], [x - 10, 440]], c + '.4)', .8); g.setLineDash([]); } }
  for (let y = 0; y < 13; y++) for (let x = 0; x < 15; x++) disc(g, 14 + x * 12 - y * .4, 98 + y * 23, .8, c + '.6)');
  g.setLineDash([5, 3]); for (const p of [[[60, 60], [184, 170]], [[30, 76], [184, 300]], [[62, 190], [184, 250]], [[60, 400], [184, 90]]]) line(g, p, c + '.55)', 1); g.setLineDash([]);
  g.lineWidth = 1.2; g.strokeStyle = c + '.65)'; for (const r of [46, 76, 104, 128]) { g.beginPath(); g.arc(44, 372, r, -1.45, .1); g.stroke(); }
  for (let i = 0; i < 6; i++) txt(g, String(6 - i), 53 - i * 1.6, 90 + i * 46, sans(500, 8), c + '.9)'); ['15', '30', '45', '60'].forEach((s, i) => txt(g, s, 66 + i * 19, 268 + i * 26, sans(500, 8), c + '.85)'));
  disc(g, 17, 72, 8, c + '.8)'); disc(g, 1, 250, 8, c + '.8)'); g.restore();
  line(g, [[186, 40], [180, 440]], '#7d8272', 2.4); // edge of the desk mat
  g.save(); g.translate(0, 9); g.rotate(-.075); // keyboard
  g.save(); g.filter = 'blur(5px)'; g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(-40, 80, 520, 26); g.restore();
  g.fillStyle = lin(g, 0, -80, 0, 96, [0, '#8f9780'], [1, '#c3c9b2']); g.fillRect(-60, -90, 560, 184); g.fillStyle = '#dfe3cd'; g.fillRect(-60, 92, 560, 3);
  const rows = [['QWERTYUIOPLK', 26, -44], ['ASDFGHJKLMN;', 34, -9], ['ZXCVBNM,./', 48, 26]];
  const kc = (x, y, w, s) => { rr(g, x, y + 1.6, w, 29, 5); g.fillStyle = '#7b8169'; g.fill(); rr(g, x, y, w, 28.5, 5); g.fillStyle = lin(g, 0, y, 0, y + 29, [0, '#e2e6cd'], [1, '#d3d8bf']); g.fill(); if (s) txt(g, s, x + w / 2 - 3, y + 18, sans(500, 9), '#5c614d'); };
  g.save(); g.translate(0, 89); g.scale(.86, .78); g.translate(0, -89); rows.unshift(['1234567890-=', 12, -79]);
  for (const [s, x0, y] of rows) { kc(x0 - 74, y, 68); [...s, ' ', ' '].forEach((c, i) => kc(x0 + i * 35, y, 31.5, c)); }
  kc(-30, 60, 42, 'fn'); kc(16, 60, 33, ''); kc(53, 60, 42, ''); kc(99, 60, 176, ''); kc(279, 60, 42, ''); kc(325, 60, 33, ''); kc(361, 60, 30, ''); kc(394, 60, 34, ''); kc(432, 60, 60, ''); g.restore(); g.fillStyle = 'rgba(20,24,8,.17)'; g.fillRect(-60, -90, 560, 185);
  g.restore();
  grain(g, VW, VW, .13, 4, 1);
}
// handwriting: "near + far", each letter a stroke
const HAND = [[[0, 26], [8, 50], [12, 74], [13, 50], [22, 30], [33, 30], [38, 48], [44, 66]], [[52, 48], [68, 40], [70, 24], [58, 20], [50, 36], [54, 54], [68, 56], [78, 46]], [[104, 24], [92, 20], [83, 34], [88, 50], [100, 44], [106, 24], [106, 42], [114, 52]], [[122, 20], [126, 50], [127, 34], [136, 20], [146, 20]],
  [[70, 90], [94, 86]], [[80, 76], [84, 101]], [[136, 70], [122, 66], [116, 82], [117, 112]], [[106, 90], [130, 84]], [[158, 84], [146, 80], [137, 94], [142, 108], [154, 102], [160, 84], [160, 102], [168, 110]], [[177, 80], [181, 110], [182, 94], [192, 80], [204, 80], [214, 74]]];
export function script(g, c, w) { g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; HAND.forEach((p, i) => { curve(g, p); g.lineWidth = w * (i === 4 || i === 5 ? .72 : 1); g.stroke(); }); }
function screen(g, w, h, slim) {
  g.fillStyle = '#030303'; rr(g, 0, 0, w, h, 24); g.fill(); rr(g, 7, 7, w - 14, h - 14, 17); g.fillStyle = lin(g, 0, 0, w, h, [0, '#08090c'], [1, '#050507']); g.fill(); g.lineWidth = 1; g.strokeStyle = 'rgba(90,100,110,.14)'; g.stroke();
  for (let y = 26; y < h - 12; y += 8) for (let x = 16; x < w - 10; x += 8) { g.fillStyle = 'rgba(110,115,160,.34)'; g.fillRect(x, y, .8, .8); }
  txt(g, 'Untitled', 17, 24, sans(800, 8.5), '#f4f4f4'); disc(g, 56, 21, 3, '#777');
  if (slim) at(g, 30, 66, .68, 0, () => { g.save(); script(g, '#f8f8f8', 10.5); g.restore(); }); else at(g, 72, 84, .74, -.02, () => script(g, '#f8f8f8', 10));
  const bx = slim ? 30 : 92, bw = slim ? 118 : 190, by = h - (slim ? 48 : 58); rr(g, bx, by, bw, 32, 16); g.fillStyle = '#3a3a3f'; g.fill(); disc(g, bx + 12, by + 16, 5, '#77777c'); disc(g, bx + 25, by + 16, 5, '#77777c');
  [['#e8e8e8', 1], ['#fff', 1.2], ['#ddd', .95], ['#e8c84a', 1.15], ['#eab6b4', 1]].forEach(([c, k], i) => { const x = bx + 45 + i * 16; poly(g, [[x - 4, by + 32], [x - 4, by + 18], [x, by + 18 - 11 * k], [x + 4, by + 18], [x + 4, by + 32]], '#b9babb'); poly(g, [[x - 2, by + 12], [x, by + 18 - 11 * k], [x + 2, by + 12]], c); });
  if (!slim) ['#f2f2f2', '#5a86c8', '#a6c86a', '#d9c25e', '#c8503e', '#e6d3e8'].forEach((c, i) => disc(g, bx + 138 + (i % 3) * 12, by + 10 + (i / 3 | 0) * 12, 4.7, c)); disc(g, bx + bw - 11, by + 16, 5, '#77777c');
  const x = w - 20; g.lineWidth = 2; g.strokeStyle = '#eee'; disc(g, x, 27, 6.5); g.stroke(); disc(g, x, 27, 2, '#eee'); disc(g, x, 46, 7, '#3c3c42'); disc(g, x, 64, 7.5, '#cfe2f2'); rr(g, x - 7, 77, 14, 42, 7); g.fillStyle = '#2c2c32'; g.fill(); for (const y of [86, 98, 110]) disc(g, x, y, 2.4, '#ddd');
  g.fillStyle = 'rgba(240,240,240,.8)'; g.fillRect(bx + bw * .36, h - 15, bw * .42, 1.8);
}
export function prepare() { DESK = pic(VW, VW, 2, desk); SLIM = pic(178, 262, 3, (g) => screen(g, 178, 262, true)); WIDE = pic(350, 262, 3, (g) => screen(g, 350, 262, false)); [WL, WR] = [0, -175].map((x) => pic(175, 262, 3, (g) => g.drawImage(WIDE, x, 0, 350, 262))); }

// a finger or a palm: a soft tapered shape lit from the upper right
function limb(g, pts, widths, light = 1, blur = 1.6) {
  const L = [], Rr = [], n = 26, P = (t) => { const k = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(k)), u = k - i, a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)]; return [0, 1].map((j) => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u ** 3)); };
  const wd = (t) => { const k = t * (widths.length - 1), i = Math.min(widths.length - 2, Math.floor(k)); return lerp(widths[i], widths[i + 1], k - i); };
  for (let i = 0; i <= n; i++) { const t = i / n, a = P(Math.max(0, t - .02)), b = P(Math.min(1, t + .02)), p = P(t), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = wd(t) * Math.min(1, Math.sqrt(1 - (1 - Math.min(1, t * 5)) ** 2) + .02), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; L.push([p[0] + nx * w, p[1] + ny * w]); Rr.unshift([p[0] - nx * w, p[1] - ny * w]); }
  const tip = pts[0], end = pts[pts.length - 1], c = (r, q, b) => `rgb(${[r, q, b].map((v) => Math.min(255, v * light) | 0).join()})`;
  g.save(); g.filter = `blur(${blur}px)`; seq(g, [...L, ...Rr], 1); g.fillStyle = lin(g, tip[0], tip[1], end[0], end[1], [0, c(92, 60, 44)], [.5, c(64, 38, 28)], [1, c(30, 17, 13)]); g.fill(); seq(g, [...L, ...Rr], 1); g.clip();
  // rounded volume: a lit core that runs nearer to the light, fading down the arm
  for (const [k, off, r, q, b, a] of [[.95, .22, 118, 82, 58, .5], [.62, .34, 150, 110, 78, .5], [.3, .42, 184, 146, 108, .42]]) { g.filter = `blur(${3 + 9 * k}px)`; g.fillStyle = c(r, q, b); for (let i = 1; i <= n; i++) { const t = i / n, w = wd(t), p = P(t), o = Rr[n - i], l = Math.hypot(o[0] - p[0], o[1] - p[1]) || 1; g.globalAlpha = a * (1 - t * .85) * .55; g.beginPath(); g.ellipse(p[0] + (o[0] - p[0]) / l * w * off, p[1] + (o[1] - p[1]) / l * w * off, w * k * .8, w * k * .8, 0, 0, 7); g.fill(); } }
  g.filter = 'blur(2px)'; g.lineWidth = 1.5; g.strokeStyle = c(44, 25, 18); // knuckle creases
  for (const t of [.3, .35, .6]) { const i = Math.round(t * n), a = L[i], b = Rr[n - i]; g.globalAlpha = .4; g.beginPath(); g.moveTo(lerp(a[0], b[0], .25), lerp(a[1], b[1], .25)); g.quadraticCurveTo((a[0] + b[0]) / 2 + 3, (a[1] + b[1]) / 2 + 4, lerp(a[0], b[0], .75), lerp(a[1], b[1], .75)); g.stroke(); }
  g.restore();
}
// exposure: the two presses over-expose the picture, then it settles
export const exposure = (f) => (f < 145.5 ? key(f, [[136.4, 0], [136.8, 1], [137, 1], [138, .72], [139, .36], [140, .14], [142, 0]]) : key(f, [[145.5, 0], [145.9, 1], [146, 1], [147, .85], [148, .55], [149, .32], [150, .12], [151, 0]]));
// f: reference frame. Draws the VW x VW picture.
export function drawDesk(g, f) {
  const sh = key(f, [[114, 0], [126, 0], [136, 3], [137, -8], [145, -14], [146, -22], [151, -24], [158, -24]]), z = key(f, [[126, 1], [136, 1.01], [137, 1.03], [146, 1.05], [157, 1.06]]);
  at(g, VW / 2 + sh * .5, VW / 2, z, 0, () => g.drawImage(DESK, -VW / 2 - 6, -VW / 2 - 6, VW + 12, VW + 12));
  if (f < 136.5) slim(g, f); else wide(g, f);
}
const SHARP = canvas(VW * 2, VW * 2), SUM = canvas(VW * 2, VW * 2);
// one directional blur: `hold` keeps bright marks solid (a screen), otherwise the copies are averaged (a hand)
function smear(g, v, hold, fn) {
  if (v < .4) return fn(g); const clean = (c) => { const q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.filter = 'none'; q.clearRect(0, 0, c.width, c.height); q.setTransform(2, 0, 0, 2, 0, 0); return q; };
  fn(clean(SHARP)); let a = SHARP, b = SUM;
  if (hold) { const m = clean(b), n = 25; m.globalCompositeOperation = 'lighten'; for (let i = 0; i < n; i++) { const u = i / (n - 1) - .5; m.drawImage(a, u * v * .85, -u * v * 1.15, VW, VW); } a = b; }
  else for (let k = .5; k > .03; k /= 2) { const m = clean(b), s = k / 2; m.globalAlpha = .5; m.drawImage(a, s * v * 1.1, -s * v * 1.5, VW, VW); m.globalCompositeOperation = 'lighter'; m.drawImage(a, -s * v * 1.1, s * v * 1.5, VW, VW); [a, b] = [b, a]; } // halving steps keep the tones clean
  g.save(); g.filter = `blur(${v * (hold ? .09 : .12)}px)`; g.drawImage(a, 0, 0, VW, VW); g.restore();
}
// a lit screen is never pure black: raise it to the measured grey, less towards the bottom
function lift(g, q, v) { const P = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], y0 = Math.min(q[0][1], q[1][1]), c = (k) => `rgb(${[v * .98, v, v * 1.02].map((n) => Math.round(n * k)).join()})`; g.save(); g.globalCompositeOperation = 'lighten'; const n = q.length; seq(g, q.flatMap((p, i) => (n > 4 && i % 3 === 1 ? [p] : [P(p, q[(i + n - 1) % n], .05), P(p, q[(i + 1) % n], .05)])), 1); g.fillStyle = lin(g, 0, y0, 0, Math.max(...q.map((p) => p[1])), [0, c(1.05)], [1, c(.72)]); g.fill(); g.restore(); }
const quadK = (f, K) => { const v = keys(f, K); return [[v[0], v[1]], [v[2], v[3]], [v[4], v[5]], [v[6], v[7]]]; };
function slim(g, f) {
  if (f < 120.4) return;
  const Q = [[120.4, -190, 460, -20, 380, 110, 560, -60, 660], [121, -200, 470, 0, 395, 120, 620, -60, 720], [122, -160, 390, 45, 298, 170, 540, -10, 640], [123, -75, 255, 140, 185, 232, 440, 20, 510], [124, -40, 215, 185, 145, 285, 410, 60, 490], [125, 46, 138, 250, 104, 303, 365, 123, 410], [126, 75, 121, 267, 80, 317, 332, 136, 368], [127, 100, 118, 298, 72, 350, 325, 166, 366], [129, 120, 113, 315, 60, 367, 317, 182, 370], [133, 124, 111, 318, 54, 369, 313, 188, 372], [136, 118, 109, 316, 50, 369, 311, 182, 372]];
  const q = quadK(f, Q), v = key(f, [[121, 26], [122, 27], [123, 26], [124, 21], [125, 11], [126, 5], [127, 1.8], [128, 0]]), grip = seg(f, 125, 128), late = key(f, [[129, 0], [133, 1], [136, 1.04]]);
  const tip = keys(f, [[120.4, 60, 470], [121, 72, 398], [122, 108, 356], [123, 184, 258], [124, 217, 229], [125, 277, 182], [126, 291, 176], [127, 316, 169], [128, 328, 167], [129, 340, 169], [136, 340, 167]]), o = (1 - grip) * 40;
  // hand and device share one blur, along the way they travel
  smear(g, v, 0, (h) => rightHand(h, tip, seg(f, 124, 126.6), 1.4)); smear(g, v, 1, (h) => { quad(h, SLIM, q, 10); lift(h, q, 21); });
  if (f > 124.6) smear(g, v * .7, 0, (h) => leftUnder(h, late, o));
}
function wide(g, f) {
  const Q = [[136.5, 54, 74, 432, 64, 436, 342, 80, 366], [137, 52, 74, 432, 66, 436, 342, 78, 364], [138, 50, 76, 432, 70, 438, 344, 72, 363], [139, 48, 92, 434, 78, 440, 346, 80, 360], [142, 56, 92, 448, 80, 454, 342, 74, 356], [145.4, 64, 88, 456, 76, 460, 340, 76, 354], [146, 74, 74, 474, 66, 478, 340, 84, 344], [151, 76, 78, 482, 74, 486, 336, 86, 346], [157, 78, 78, 490, 74, 490, 336, 88, 344]];
  const q = quadK(f, Q), wake = 1 - seg(f, 138, 139); const mid = (a, b, d) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + d], dip = key(f, [[136.5, 13], [137, 11], [138, 5], [139, 1], [140, 0]]), ht = mid(q[0], q[1], dip), hb = mid(q[3], q[2], -dip * .3);
  if (dip > .05) { quad(g, WL, [q[0], ht, hb, q[3]], 8); quad(g, WR, [ht, q[1], q[2], hb], 8); } else quad(g, WIDE, q, 12);
  const up = key(f, [[136.4, 30], [137, 32], [138, 28], [139, 28.5], [140, 24.5], [142, 22.5], [145.4, 22.5], [146, 38], [147, 32], [148, 28], [149, 25], [151, 22]]); const lit = () => lift(g, [q[0], ht, q[1], q[2], hb, q[3]], up);
  if (wake > 0) { // the unfolded screen wakes from the right: the left half is dark, then lit from the hinge
    const xw = lerp(q[0][0] - 60, 260, wake); g.save(); rr(g, q[0][0] + 1, q[0][1] - 4, q[1][0] - q[0][0], q[3][1] - q[0][1], 24); g.clip(); g.fillStyle = lin(g, xw - 50, 0, xw + 40, 0, [0, `rgba(9,12,14,${Math.min(1, wake * 1.6)})`], [1, 'rgba(9,12,14,0)']); g.fillRect(0, 0, VW, VW); g.restore();
  }
  lit();
  const band = key(f, [[136.4, 1], [137, 1], [138, .22], [138.8, 0]]); if (band) { // light catches the left half beside the hinge
    const [x, y] = ht, w = 112; g.save(); seq(g, [q[0], ht, hb, q[3]], 1); g.clip(); const c = g.createLinearGradient(x - w, 0, x, 0); c.addColorStop(0, 'rgba(48,60,58,0)'); c.addColorStop(.45, 'rgba(36,45,42,.6)'); c.addColorStop(1, 'rgba(36,43,43,1)'); const t = canvas(w, 300), k = t.getContext('2d'); k.translate(-x + w, -y); k.fillStyle = c; k.fillRect(x - w, y, w, 300); k.globalCompositeOperation = 'destination-in'; k.fillStyle = lin(k, 0, y, 0, y + 260, [0, '#000'], [.45, 'rgba(0,0,0,.8)'], [1, 'rgba(0,0,0,0)']); k.fillRect(x - w, y, w, 300); g.globalCompositeOperation = 'lighten'; g.globalAlpha = band; g.drawImage(t, x - w, y); g.restore();
  }
  if (wake > 0) { g.save(); g.filter = 'blur(13px)'; g.globalAlpha = wake * .55; curve(g, [[112, 222], [122, 184], [150, 164], [176, 162], [192, 182]]); g.lineWidth = 22; g.strokeStyle = '#d9d6dc'; g.stroke(); g.restore();
  }
  const p2 = f >= 145.6, wob = key(f, [[137, 0], [145, 6], [146, 0], [157, 5]]);
  limb(g, [[330, 366], [352, 372], [400, 396], [470, 440]], [10, 13, 26, 40], .6, 2);
  if (!p2) { leftCorner(g, wob, .95); limb(g, [[442, 190], [452, 230], [468, 290]], [10, 16, 22], .9, 2); }
  else { const t = key(f, [[145.6, 0], [149, 0], [151, 1], [153, .75], [157, .8]]); thumbDown(g, t, 1.02); limb(g, [[372, 230], [404, 252], [436, 270], [480, 330]], [14, 18, 24, 34], .92, 1.6); }
}

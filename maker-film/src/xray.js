// Frames 156-159: the switch from above as an x-ray. Lit pieces with black gaps, laid out in screen pixels as measured at frame 156.
import { canvas, hash } from './kit.js';
import { cloud } from './filters.js';
const RAMP = [[0, 2, 6, 20], [.18, 8, 44, 120], [.42, 26, 104, 226], [.68, 78, 164, 252], [.86, 158, 210, 255], [1, 236, 247, 255]];
const tone = (v) => { let i = 0; while (i < 4 && v > RAMP[i + 1][0]) i++; const a = RAMP[i], b = RAMP[i + 1], k = Math.max(0, Math.min(1, (v - a[0]) / (b[0] - a[0]))); return `rgb(${[1, 2, 3].map((q) => Math.round(a[q] + (b[q] - a[q]) * k)).join(',')})`; };
const X = 400, Y = 84, S = 2, Wd = 460, Ht = 540;
// [brightness at the top, at the foot, corner radius, points...]
const PIECES = [
  [.62, .50, 9, 426, 113, 440, 111, 571, 124, 568, 140, 520, 136, 463, 138, 452, 150, 448, 167, 426, 166], [.40, .22, 3, 450, 142, 500, 139, 492, 150, 462, 163, 450, 164], [.55, .60, 2, 622, 124, 667, 129, 664, 141, 621, 137],
  [.58, .50, 9, 712, 129, 800, 137, 822, 141, 829, 152, 829, 192, 811, 186, 809, 163, 798, 157, 711, 148], [.30, .20, 3, 745, 158, 800, 164, 806, 178, 770, 172, 746, 168],
  [.86, .74, 3, 478, 162, 503, 160, 505, 186, 511, 212, 512, 238, 487, 233, 484, 208, 471, 205, 470, 186, 479, 184], [.34, .24, 2, 456, 185, 466, 183, 468, 208, 458, 210], [.38, .3, 2, 508, 161, 539, 162, 538, 171, 509, 172], [.3, .2, 2, 511, 178, 524, 178, 524, 186, 512, 187],
  [.90, .80, 3, 771, 179, 792, 182, 793, 208, 798, 210, 797, 226, 791, 228, 789, 247, 772, 246], [.34, .3, 2, 757, 171, 768, 172, 766, 188, 757, 186], [.4, .28, 2, 746, 206, 767, 208, 766, 236, 750, 233, 745, 222], [.26, .16, 1, 768, 236, 775, 250, 770, 262],
  [.44, .30, 5, 512, 203, 545, 199, 552, 208, 600, 200, 700, 200, 738, 208, 740, 224, 700, 229, 620, 224, 552, 226, 512, 222], [.22, .14, 2, 540, 189, 640, 184, 730, 190, 728, 196, 640, 191, 541, 196],
  [.42, .36, 4, 545, 231, 612, 230, 620, 234, 612, 241, 548, 240], [.42, .36, 4, 696, 232, 748, 234, 748, 243, 704, 242],
  [.48, .54, 7, 550, 246, 750, 248, 749, 418, 551, 419], [.62, .44, 3, 533, 301, 548, 300, 549, 360, 535, 363], [.62, .44, 3, 753, 301, 766, 303, 765, 361, 754, 360], [.36, .3, 1, 501, 301, 505, 301, 505, 342, 502, 342], [.36, .3, 1, 786, 310, 789, 310, 789, 350, 786, 350],
  [.50, .40, 3, 516, 398, 530, 395, 531, 420, 524, 443, 515, 440], [.52, .4, 3, 768, 393, 778, 392, 777, 414, 784, 428, 772, 434, 767, 420], [.36, .28, 3, 552, 424, 612, 428, 640, 436, 700, 428, 747, 424, 748, 437, 690, 443, 620, 446, 556, 443],
  [.62, .52, 3, 537, 452, 612, 446, 612, 466, 535, 468], [.62, .50, 3, 700, 446, 758, 450, 760, 465, 702, 466], [1, .97, 2, 535, 472, 760, 470, 759, 495, 533, 499], [.44, .36, 3, 530, 502, 758, 498, 757, 526, 529, 531],
  [.95, .80, 3, 488, 428, 514, 425, 515, 466, 508, 498, 484, 495, 486, 474], [.42, .3, 3, 464, 443, 483, 440, 482, 468, 466, 474, 461, 458], [.88, .80, 3, 779, 424, 797, 425, 797, 452, 803, 455, 800, 470, 794, 488, 777, 486],
  [.36, .24, 4, 455, 520, 484, 503, 524, 508, 526, 534, 610, 532, 754, 527, 764, 505, 806, 497, 800, 516, 700, 534, 560, 543, 480, 545],
  [.99, .52, 26, 488, 552, 560, 548, 778, 532, 768, 578, 752, 588, 690, 590, 640, 601, 526, 605, 508, 596],
  [.72, .92, 10, 425, 500, 447, 508, 450, 528, 468, 541, 640, 533, 780, 520, 803, 506, 812, 487, 829, 484, 828, 516, 812, 535, 780, 541, 600, 551, 470, 563, 440, 556, 427, 540],
];
function shape(q, p, r) { // polygon with rounded corners
  const n = p.length / 2, at = (i) => [p[(i % n) * 2] - X, p[(i % n) * 2 + 1] - Y]; q.beginPath(); const [a, b] = [at(n - 1), at(0)]; q.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  for (let i = 0; i < n; i++) q.arcTo(...at(i), ...at(i + 1), Math.min(r, Math.hypot(at(i + 1)[0] - at(i)[0], at(i + 1)[1] - at(i)[1]) / 2)); q.closePath();
}
export function xrayPicture() {
  const c = canvas(Wd * S, Ht * S), q = c.getContext('2d'); q.scale(S, S);
  PIECES.forEach(([a, b, r, ...p], n) => {
    const ys = p.filter((_, i) => i % 2), xs = p.filter((_, i) => !(i % 2)), y0 = Math.min(...ys) - Y, y1 = Math.max(...ys) - Y, x0 = Math.min(...xs) - X, x1 = Math.max(...xs) - X;
    shape(q, p, r); q.lineJoin = 'round'; q.strokeStyle = '#010309'; q.lineWidth = 5; q.stroke(); // black gap round every piece
    const g = q.createLinearGradient(x0, y0, x0 + (x1 - x0) * .15, y1); for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, tone(a + (b - a) * i / 6 + (hash(n, i) - .5) * .10)); q.fillStyle = g; q.fill();
    q.save(); q.clip(); q.filter = 'blur(2.2px)';
    for (let i = 0; i < 5; i++) { q.fillStyle = tone((a + b) / 2 + (hash(n, i + 20) - .5) * .5); q.globalAlpha = .28; const w = (x1 - x0) * (.15 + .3 * hash(n, i + 30)); q.fillRect(x0 + (x1 - x0) * hash(n, i + 40) - w / 2, y0, w, y1 - y0); } // uneven thickness
    q.globalAlpha = .75; shape(q, p, r); q.strokeStyle = tone(Math.min(1, Math.max(a, b) + .16)); q.lineWidth = 2.6; q.stroke(); q.filter = 'none'; q.globalAlpha = .5; q.strokeStyle = tone(Math.min(1, a + .25)); q.lineWidth = .9; q.stroke(); q.restore();
  });
  plate(q); arches(q); bites(q); return film(c);
}
// exposed film instead of clean shapes: ragged edges, cloudy density, and breaks where the plastic is thin
function film(c) {
  const q = c.getContext('2d'), src = q.getImageData(0, 0, c.width, c.height), out = q.createImageData(c.width, c.height), a = src.data, b = out.data, w = c.width, h = c.height;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X0 = x / S + X, Y0 = y / S + Y, on = X0 > 550 && X0 < 750 && Y0 > 245 && Y0 < 420, r = on ? .8 : 3.2, n1 = cloud(X0 * .16, Y0 * .16), n2 = cloud(X0 * .16 + 40, Y0 * .16 + 7);
    const u = Math.max(0, Math.min(w - 1, Math.round(x + (n1 - .5) * r * S))), v = Math.max(0, Math.min(h - 1, Math.round(y + (n2 - .5) * r * S))), i = (v * w + u) * 4, o = (y * w + x) * 4; if (!a[i + 3]) continue;
    const body = Y0 > 545 || on, d = cloud(X0 * .035, Y0 * .06), thin = cloud(X0 * .05 + 3, Y0 * .20 + 20), bright = a[i + 1] / 255;
    let k = on ? .88 + .32 * d : .72 + .60 * d; if (!body) k *= Math.max(0, Math.min(1, (thin - .26 + bright * .14) * 11)); else if (Y0 > 545) k *= 1.12 - .5 * Math.max(0, (Y0 - 572) / 30);
    b[o] = a[i] * k * (k > 1 ? 1.1 : k); b[o + 1] = a[i + 1] * k; b[o + 2] = a[i + 2] * Math.min(1.1, k ** .8); b[o + 3] = a[i + 3];
  }
  const t = canvas(w, h); t.getContext('2d').putImageData(out, 0, 0); q.clearRect(0, 0, w, h); q.setTransform(1, 0, 0, 1, 0, 0); q.filter = 'blur(1px)'; q.drawImage(t, 0, 0); q.globalCompositeOperation = 'lighter'; q.globalAlpha = .22; q.filter = 'blur(9px)'; q.drawImage(t, 0, 0); return c;
}
function plate(q) {
  const g = q.createRadialGradient(655 - X, 388 - Y, 4, 655 - X, 378 - Y, 78); g.addColorStop(0, 'rgba(240,249,255,.98)'); g.addColorStop(.35, 'rgba(170,216,255,.75)'); g.addColorStop(1, 'rgba(80,165,255,0)'); q.fillStyle = g; q.fillRect(552 - X, 270 - Y, 196, 146);
  q.strokeStyle = 'rgba(10,60,150,.6)'; q.lineWidth = 1.2; q.strokeRect(561 - X, 257 - Y, 178, 152); q.strokeStyle = 'rgba(170,215,255,.55)'; q.strokeRect(562.5 - X, 258.5 - Y, 176, 150);
  const arm = (x, y, w, h, a, b) => { const v = q.createLinearGradient(0, y - Y, 0, y - Y + h); v.addColorStop(0, tone(a)); v.addColorStop(1, tone(b)); q.fillStyle = v; q.beginPath(); q.roundRect(x - X, y - Y, w, h, 4); q.fill(); q.strokeStyle = 'rgba(2,14,44,.55)'; q.lineWidth = 1.3; q.stroke(); };
  arm(643, 268, 30, 46, .44, .36); arm(641, 330, 32, 53, .16, .05); arm(604, 308, 107, 31, .36, .15); for (let i = 0; i < 420; i++) { const low = hash(i, 1) < .6; q.fillStyle = hash(i, 5) < .6 ? 'rgba(1,5,18,.7)' : 'rgba(90,150,230,.45)'; q.fillRect((low ? 643 + 28 * hash(i, 2) : 607 + 100 * hash(i, 2)) - X, (low ? 336 + 45 * hash(i, 3) : 318 + 20 * hash(i, 3)) - Y, 1.4, 1.1); }
  q.fillStyle = 'rgba(2,20,60,.8)'; for (let i = 0; i < 60; i++) q.fillRect(715 + 22 * hash(i, 7) - X, 300 + 100 * hash(i, 8) - Y, 1 + 3 * hash(i, 9), 1.2); // scuffs
}
function arches(q) {
  const half = (cx, cy, rx, ry, a, up) => { q.beginPath(); q.ellipse(cx - X, cy - Y, rx, ry, 0, up ? Math.PI : 0, up ? 2 * Math.PI : Math.PI); q.closePath(); q.fillStyle = tone(a); q.fill(); q.strokeStyle = '#010309'; q.lineWidth = 2.4; q.stroke(); };
  half(657, 247, 45, 16, .5, true); half(657, 248, 36, 9, .85, true); half(657, 419, 40, 9, .62, false); half(655, 468, 50, 30, .30, true); half(655, 470, 44, 23, .84, true);
}
function bites(q) { // broken film: small black bites along the frame, never on the plate
  q.fillStyle = '#010309'; for (let i = 0; i < 150; i++) { const top = hash(i, 11) < .5, x = 455 + 340 * hash(i, 12), y = top ? 140 + 100 * hash(i, 13) : 426 + 115 * hash(i, 13); if (y > 468 && y < 500 && hash(i, 16) < .8) continue; const w = 2 + 16 * hash(i, 14) ** 2; q.fillRect(x - X, y - Y, w, 1 + 3.4 * hash(i, 15)); }
}
// 0 at frame 156, 1 at 159: the picture turns away. Ends shrink towards 465-767, the middle a little more.
export function drawXray(g, img, f, key) {
  const l = key(f, [[156, 425], [157, 427], [158, 440], [159, 464]]), r = key(f, [[156, 829], [157, 812], [158, 790], [159, 767]]), k = key(f, [[156, 0], [157, .1], [158, .45], [159, 1]]), cut = key(f, [[156, 105], [157, 104], [158, 100], [159, 97]]);
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  g.save(); g.beginPath(); g.rect(0, cut, 1280, 620 - cut); g.clip();
  for (let y = 0; y < Ht; y += 1.5) { const v = (y + Y - 111) / 490, m = smooth(.10, .34, v) * (1 - smooth(.70, .93, v)), w = (r - l) * (1 - .18 * k * m) / 404, x0 = l + 68 * k * m - (425 - X) * w + 26 * k * m * (v - .46); const dy = -13 * k * (1 - 2 * v); g.drawImage(img, 0, y * S, Wd * S, 1.5 * S, x0, y + Y + dy, Wd * w, 1.5 * (1 + 26 * k / 490) + .6); }
  g.restore();
}

// The folder of papers in "From [folder] an idea" (frames 110-116), drawn once on sheets.
import { hash, layer, rr } from '../kit.js';
const K = 3;
// a straight-sided shape with a torn, slightly ragged edge
function torn(g, pts, rough = 2.2, seed = 1) {
  g.beginPath(); let n = 0;
  pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(len / 7)); for (let j = 0; j < m; j++) { const k = j / m, r = (hash(n++, seed) - .5) * 2 * rough, x = a[0] + (b[0] - a[0]) * k - (b[1] - a[1]) / len * r, y = a[1] + (b[1] - a[1]) * k + (b[0] - a[0]) / len * r; n === 1 ? g.moveTo(x, y) : g.lineTo(x, y); } });
  g.closePath();
}
const shade = (g, blur, a, dy = 2) => { g.shadowColor = `rgb(60 58 54 / ${a})`; g.shadowBlur = blur * K; g.shadowOffsetY = dy * K; };
const flat = (g) => { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0; };
function speck(g, x, y, w, h, n, a, seed) { for (let i = 0; i < n; i++) { g.fillStyle = `rgb(${hash(i, seed) > .5 ? '90 88 84' : '255 255 255'} / ${a * hash(i, seed + 1)})`; g.fillRect(x + w * hash(i, seed + 2), y + h * hash(i, seed + 3), .9, .9); } }
// lines of typing: short dashes in words, so it reads as print but says nothing
function print(g, x, y, w, rows, step, seed, ink = '70 68 64') { for (let r = 0; r < rows; r++) { let u = x + (hash(r, seed) > .6 ? 9 : 0); const end = x + w * (.4 + .6 * hash(r, seed + 4)); g.fillStyle = `rgb(${ink} / ${.45 + .3 * hash(r, seed + 9)})`; while (u < end) { const n = 2 + 7 * hash(u, r + seed); g.fillRect(u, y + r * step, n, 1.15); u += n + 1.6; } } }
function pin(g, x0, y0, x1, y1) { g.strokeStyle = '#4a4a4a'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); for (const [x, y] of [[x0, y0], [x1, y1]]) { g.fillStyle = '#8c8c8c'; g.beginPath(); g.arc(x, y, 2.7, 0, 7); g.fill(); g.fillStyle = '#efefee'; g.beginPath(); g.arc(x, y, 1.2, 0, 7); g.fill(); } }
export function folderSheet() { // covers 480..800 x 180..540
  const g = layer(320 * K, 360 * K); g.scale(K, K); g.translate(-480, -180);
  g.fillStyle = '#dcdbd9'; torn(g, [[509, 271], [548, 248], [597, 219], [640, 199], [769, 197], [771, 519], [640, 522], [509, 523]], 2.4, 3); g.fill(); g.save(); g.clip(); speck(g, 505, 190, 270, 340, 5000, .16, 5);
  g.strokeStyle = 'rgb(255 255 255 / .55)'; g.lineWidth = 2; g.strokeRect(531, 212, 226, 299); g.strokeStyle = 'rgb(120 118 112 / .4)'; g.lineWidth = .8; g.beginPath(); g.moveTo(509, 511); g.lineTo(762, 511); g.moveTo(530, 268); g.lineTo(530, 520); g.stroke();
  const fold = g.createLinearGradient(612, 200, 634, 228); fold.addColorStop(0, '#8f8e8c'); fold.addColorStop(.5, '#cfcecc'); fold.addColorStop(1, '#e9e8e6'); g.fillStyle = fold; g.beginPath(); g.moveTo(606, 222); g.lineTo(640, 198); g.quadraticCurveTo(700, 196, 716, 262); g.lineTo(700, 300); g.closePath(); g.fill(); g.restore();
  g.fillStyle = '#87868a'; g.fillRect(545, 217, 117, 160); speck(g, 545, 217, 117, 40, 700, .3, 9); g.fillStyle = '#d2d1cf'; g.font = '800 17px Outfit'; g.letterSpacing = '1px'; g.fillText('NO.2', 603, 237); g.letterSpacing = '0px';
  g.fillStyle = '#fdfdfd'; shade(g, 3, .25); g.fillRect(549, 231, 112, 262); g.fillRect(655, 268, 84, 162); flat(g);
  g.strokeStyle = 'rgb(150 150 150 / .7)'; g.lineWidth = .7; for (let i = 0; i < 7; i++) g.strokeRect(690 + (i % 2) * 16, 272 + i * 17, 34, 13);
  const photo = g.createLinearGradient(659, 429, 742, 500); photo.addColorStop(0, '#b9b8b6'); photo.addColorStop(.5, '#dddcda'); photo.addColorStop(1, '#a3a2a0'); g.fillStyle = photo; g.fillRect(659, 430, 84, 70); speck(g, 659, 430, 84, 70, 900, .3, 12); g.strokeStyle = '#55524f'; g.lineWidth = 2; g.beginPath(); g.moveTo(700, 450); g.lineTo(734, 450); g.moveTo(706, 451); g.lineTo(700, 484); g.moveTo(729, 451); g.lineTo(735, 480); g.stroke();
  g.strokeStyle = 'rgb(110 108 104 / .7)'; g.lineWidth = 1; for (const x of [588, 612, 620]) g.strokeRect(x, 458, 7, 14);
  // the cream page on top, its corner curling over a yellow note
  g.save(); shade(g, 4, .3); g.fillStyle = '#f5df9a'; g.beginPath(); g.moveTo(643, 246); g.lineTo(684, 236); g.lineTo(694, 290); g.lineTo(668, 262); g.closePath(); g.fill();
  g.fillStyle = '#f0ede6'; torn(g, [[548, 243], [600, 237], [646, 246], [676, 270], [727, 340], [714, 400], [692, 485], [610, 466], [533, 448], [545, 380], [562, 330]], 1.4, 21); g.fill(); flat(g); g.save(); g.clip(); speck(g, 530, 235, 200, 255, 1600, .1, 31);
  const curl = g.createLinearGradient(690, 312, 708, 298); curl.addColorStop(0, 'rgb(90 86 80 / 0)'); curl.addColorStop(.55, 'rgb(96 92 88 / .5)'); curl.addColorStop(1, 'rgb(250 248 244 / .8)'); g.fillStyle = curl; g.beginPath(); g.moveTo(664, 252); g.lineTo(727, 340); g.lineTo(702, 330); g.closePath(); g.fill(); g.restore();
  g.save(); g.translate(604, 264); g.rotate(.13); print(g, 0, 0, 30, 14, 6.6, 41); print(g, 44, 0, 32, 10, 7.6, 47); print(g, -6, 104, 38, 15, 6.4, 53); print(g, 50, 100, 16, 6, 7, 57); print(g, 88, 104, 16, 5, 7, 59); print(g, 50, 146, 24, 9, 5, 61); print(g, -4, 88, 102, 2, 5, 67); g.restore(); g.restore();
  g.fillStyle = '#6a6966'; g.beginPath(); g.arc(560, 257, 3, 0, 7); g.fill(); pin(g, 513, 356, 545, 357); pin(g, 513, 462, 547, 462); return g.c;
}
export function coverSheet() { // the big grey sheet that lands on it at frame 113; covers 440..840 x 200..520
  const g = layer(400 * K, 320 * K); g.scale(K, K); g.translate(-440, -200);
  shade(g, 5, .22, 1); g.fillStyle = '#d9d8d6'; torn(g, [[571, 220], [660, 238], [740, 254], [818, 269], [803, 340], [776, 440], [757, 506], [640, 484], [540, 466], [463, 454], [486, 370], [505, 300]], 2, 71); g.fill(); flat(g); g.save(); g.clip(); speck(g, 460, 215, 360, 300, 5200, .15, 75);
  const curl = g.createLinearGradient(530, 260, 552, 278); curl.addColorStop(0, '#77767a'); curl.addColorStop(.5, '#c4c3c1'); curl.addColorStop(1, 'rgb(220 219 217 / 0)'); g.fillStyle = curl; g.beginPath(); g.moveTo(571, 218); g.lineTo(505, 300); g.lineTo(560, 300); g.closePath(); g.fill();
  g.strokeStyle = 'rgb(255 255 255 / .6)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(570, 238); g.lineTo(806, 285); g.moveTo(790, 280); g.lineTo(748, 496); g.stroke();
  g.save(); g.translate(560, 300); g.rotate(1.77); print(g, 0, 0, 100, 5, 5, 81); g.restore(); g.fillStyle = 'rgb(80 78 76 / .7)'; g.fillRect(541, 288, 14, 2); g.fillRect(547, 293, 9, 3); g.restore(); pin(g, 667, 241, 661, 275); pin(g, 759, 259, 753, 293); return g.c;
}
export function card(g, x, y, w, h, kind) { // one of the four cards; kind picks the picture
  g.save(); g.translate(x, y); g.fillStyle = kind === 3 ? '#e4d5d6' : '#ddd3d1'; g.fillRect(0, 0, w, h); g.beginPath(); g.rect(0, 0, w, h); g.clip();
  const ball = (cx, cy, r, c, blur = .5) => { g.filter = `blur(${blur}px)`; g.fillStyle = c; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.filter = 'none'; }, ramp = (x0, y0, x1, y1, ...c) => { const q = g.createLinearGradient(x0, y0, x1, y1); c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); return q; }, s = w / 106;
  if (kind === 0) { ball(53 * s, 53 * s, 48 * s, ramp(0, 12, 6, 96, '#f0ff10', '#eaff20', '#e6f838', '#e2ea80', 'rgb(221 211 209 / 0)')); ball(82 * s, 124 * s, 20 * s, '#eeff10', 2); }
  if (kind === 1) { ball(w * .5, h * .56, w * .345, ramp(w * .3, h * .4, w * .6, h * .8, '#e07a72', '#b9a79c', '#a5c9c0', 'rgb(200 208 204 / .3)')); ball(w * .5, h * .4, w * .345, ramp(w * .16, h * .52, w * .62, h * .3, '#f04aa8', '#f23c5c', '#f23318', '#ee3212')); ball(w * .54, h * .6, w * .25, 'rgb(180 184 172 / .55)', 7); }
  if (kind === 2) { ball(w * .5, h * .62, w * .345, ramp(w * .3, h * .5, w * .5, h * .95, '#f2c8b4', '#e2d8d8', '#d0dce4', 'rgb(221 211 209 / 0)')); ball(w * .5, h * .4, w * .345, ramp(w * .16, h * .5, w * .7, h * .3, '#f07ab0', '#f69a6c', '#f8ac1c', '#f8a81a')); ball(w * .52, h * .63, w * .28, 'rgb(232 218 214 / .8)', 7); }
  if (kind === 3) { ball(w * .64, h * .5, w * .285, ramp(w * .4, 0, w * .92, h * .6, '#3a0a08', '#5a160c', '#6a2010', '#a05430')); ball(w * .365, h * .5, w * .285, ramp(w * .42, h * .24, w * .3, h * .78, '#4a3420', '#4c3020', '#5c4a6c', '#8a7ae0', '#a894f0')); }
  const small = kind === 3 ? 15.5 : 12.5 * Math.max(.92, s); g.fillStyle = '#6d6764'; g.font = `400 ${small}px "Inter Tight"`; const tx = w * .07; g.fillText('Quiet', tx, h * (kind === 3 ? .82 : .765)); g.fillText('evening 01', tx, h * (kind === 3 ? .935 : .86));
  const px = w * (kind === 3 ? .825 : .775), py = h * (kind === 3 ? .88 : .815), r = kind === 3 ? 12.6 : 13.4; g.fillStyle = '#3f4326'; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); g.fillStyle = kind ? '#e8f0b4' : '#eeff10'; g.beginPath(); g.moveTo(px - 3.4, py - 5); g.lineTo(px + 5.2, py); g.lineTo(px - 3.4, py + 5); g.closePath(); g.fill(); g.restore();
}

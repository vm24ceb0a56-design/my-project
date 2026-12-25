// Frames 145-177: the switch between two running lines, seen as photo, x-ray, icon and characters, then torn apart around a blue window.
import { canvas, g, W, H, RED, PAPER, key, keys, seg, cl, lerp, hash, fill, rect, sq, save, clip, letter, label } from './kit.js';
import { A } from './assets.js';
import { TOPX, LOWX } from './data.js';
import { place } from './specimen.js';
import { tear } from './filters.js';
import { drawXray } from './xray.js';
import { drawTurn } from './turn.js';
let frame = null; // the switch alone, transparent, as big as the film
const posed = (f) => drawTurn(A.poses, Math.min(171, f), (frame ||= canvas(W * 1.5, H * 1.5)));
export function dots(c) { for (let j = 0; j < 8; j++) for (let i = 0; i < 14; i++) { g.fillStyle = c; g.beginPath(); g.arc(48 + i * 93.33, 36.5 + j * 93.33, 1.15, 0, 7); g.fill(); } }
const CAP = 184, FALL = [[0, 0], [1, 20], [2, 80], [3, 180]];
function lines(f, back) { // back: the upper line runs behind the switch; both do, only the A comes in front
  const n = Math.floor(f + 1e-4), late = f >= 170, x = key(f, TOPX), y = 72, u = key(f, LOWX), gone = (a) => key(f - a, FALL);
  letter('C', x, y, CAP, '#fff'); if (n < 176) letter('O', x + 232, y, CAP, '#fff');
  const d = late ? 572 - 0 : 473; letter('G', x + d, y, CAP, '#fff'); if (n < 176) letter('I', x + d + 249, y, CAP, '#fff'); letter('T', x + d + 328.5, y, CAP, '#fff'); letter('O', x + d + 545, y, CAP, '#fff');
  letter('O', u - 332, 492.5, CAP, '#fff');
  if (f < 173.6) letter('S', u, 492.5 + gone(170), CAP, '#fff'); if (f < 175.6) letter('U', u + 230, 492.5 + gone(172), CAP, '#fff'); letter('M', u + 463, 492.5 + gone(174), CAP, '#fff');
  if (n >= 174) letter('F', 57, 278, 188, '#fff');
}
const PIC = [[145, 462, 166, 356], [147, 448, 169, 398], [150, 437, 165, 405], [155, 420, 160, 414], [169, 419, 157, 414], [177, 419, 153, 412]];
export function duel(f) {
  const n = Math.floor(f + 1e-4); fill('#000'); dots('rgba(255,255,255,.5)'); lines(f);
  if (n < 147) place(A.cap, ...keys(f, [[145, 484, 163, 337], [147, 478, 160, 347]]));
  else if (n === 167 || n === 168) icon(n);
  else if (n < 172) g.drawImage(posed(f), 0, 0, W, H);
  else torn(f, n);
}
function torn(f, n) {
  const [x, y, w] = keys(f, PIC), step = Math.floor(f + 1e-4), sw = posed(171);
  tear(g, x, y - 6, w, w * 1.0, step, 46, (dx) => g.drawImage(sw, dx, 0, W, H), .5);
  for (let i = 0; i < 7; i++) rect(x - 30 + hash(i, n) * 60, y + hash(i, n + 3) * 380, 200 + 230 * hash(i, n + 4), 1, `rgba(190,190,190,${.2 + .35 * hash(i, n + 6)})`);
  clip(519, 245, 240, 240, () => { rect(519, 245, 240, 240, '#041d63'); const s = lerp(1, 1.02, seg(f, 172, 178)), b = A.blueClear, k = 330 * s / (b.box[2] - b.box[0]); g.drawImage(b.img, 638 - (b.box[0] + b.box[2]) / 2 * k, 240 - b.box[1] * k, b.img.width * k, b.img.height * k); });
  if (n >= 176) letter('A', 439, 484, 188, '#fff');
}
// ---- red icons
const BIG = ['4 6', '4 5 6', '3 5 7', '3 4 6 7', '3 5 7', '3 4 5 6 7', '0 3 4 6 7 10', '0 1 2 3 7 8 9 10', '0 1 3 4 5 6 7 9 10', '1 2 4 6 8 9', '3 5 7', '4 5 6'];
const I167 = ['4', '4 5', '3 4 5 6', '4 6', '0 1 4 8', '1 2 3 4 6 7', '1 2 3 4 5 6', '4 5 6'];
const I168 = ['6', '6 7', '5 6 7 8', '5 6 7 8 9', '5 6 7 8 9', '5 6 7 9 12', '0 1 5 6 7 10 11', '1 2 3 4 10 11', '1 2 3 4 5 6 7 9 10', '2 3 4 5 6 7 8 9 10', '5 6 7 8 9', '6 7 8'];
const bits = (rows, x, y, s) => { g.fillStyle = RED; rows.forEach((r, j) => r.split(' ').forEach((i) => g.fillRect(x + i * s, y + j * s, s + .3, s + .3))); };
const icon = (n) => (n === 167 ? bits(I167, 411, 148, 48) : bits(I168, 410.6, 148, 33.35));
export function paperIcon() { fill(PAPER); dots('rgba(60,60,70,.55)'); bits(BIG, 413, 94.6, 41.35); }
// ---- the switch in characters
const LIGHT = 'iI1lTL7i1ITF7L+*=', EDGE = '@@@@W@#@X%', SETS = [[392, 110, 515], [386, 98, 532], [384, 88, 540]], CW = 10.05, CH = 12.8, table = [];
const rimAt = (x) => (x < 700 ? 350 + (x - 420) * .30 : 434 - (x - 700) * .62); // lower side of the rim in the frame-169 picture: under it everything is base
function written(set) { // [character, x, y]: heavy signs on edges and broken plastic, light ones on lit faces, blanks in the black shell
  const [x0, y0, w] = SETS[set], s = w / 410, cols = 54, rows = 40, c = canvas(cols, rows), q = c.getContext('2d'), out = []; q.imageSmoothingQuality = 'high';
  const mid = canvas(cols * 6, rows * 6), m = mid.getContext('2d'); m.imageSmoothingQuality = 'high'; m.drawImage(posed(169), 420 * 1.5, 164 * 1.5, cols * CW / s * 1.5, rows * CH / s / 1.05 * 1.5, 0, 0, cols * 6, rows * 6); q.drawImage(mid, 0, 0, cols, rows);
  const d = q.getImageData(0, 0, cols, rows).data, at = (i, j, k) => (i < 0 || j < 0 || i >= cols || j >= rows ? 0 : d[(j * cols + i) * 4 + k]), lum = (i, j) => (at(i, j, 0) * .5 + at(i, j, 1) * .4 + at(i, j, 2) * .1) * at(i, j, 3) / 255;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    if (at(i, j, 3) < 118) continue; const r = at(i, j, 0), G = at(i, j, 1), l = lum(i, j), n = hash(i + set * 50, j), X = 420 + (i + .5) * CW / s, Y = 164 + (j + .5) * CH / s / 1.05, slope = Math.abs(lum(i + 1, j) - lum(i - 1, j)) + Math.abs(lum(i, j + 1) - lum(i, j - 1));
    const red = r > G * 1.9 && r > 90, base = Y > rimAt(X), rim = at(i - 1, j, 3) < 118 || at(i + 1, j, 3) < 118; if (X > 792 && (Y > 408 || Y < 356)) continue; if (Y > rimAt(X) && ((X > 708 && X < 728 && Y < 480) || n > .97)) continue; let t;
    if (red) t = slope > 74 || rim || G < 58 ? EDGE : LIGHT; else if (base) t = rim && n < .3 ? EDGE : LIGHT; else { if (l < 30) continue; t = slope > 26 || l > 80 ? EDGE : 'XF7WT%'; }
    out.push([t[Math.floor(hash(j + 9, i + set * 31) * t.length)], x0 + (i + .5) * CW, y0 + (j + .5) * CH]);
  }
  return out;
}
export function characters(f) {
  const n = Math.floor(f + 1e-4), set = n < 164 ? 0 : n < 165 ? 1 : 2; fill(RED); g.font = '700 9.4px Mono'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#570808';
  for (const [c, x, y] of (table[set] ||= written(set))) g.fillText(c, x, y);
}
// ---- x-ray
const RINGS = [[156, 640, 253], [157, 641, 255], [158, 644, 258], [159, 646, 261], [160, 648, 264]];
const INFO = ['KEY SWITCH / LINEAR', 'STEM: CROSS, CRIMSON', 'HOUSING: CLEAR TOP, BLACK BASE', 'SPRING: STEEL COIL', 'CONTACT: GOLD LEAF', 'STATE: OPEN'];
export function xray(f) {
  fill('#020308'); g.fillStyle = 'rgba(120,140,190,.085)'; for (let i = 0; i < 49; i++) g.fillRect(i * 26.67, 0, 1, H); for (let i = 0; i < 28; i++) g.fillRect(0, 5 + i * 26.67, W, 1);
  const c = '#dfe3ea'; g.letterSpacing = '.5px'; label('SWITCH', 64, 65, 12, c, 700); label('SPECIMEN_02', 1216, 65, 12, c, 700, 'right'); label('KEY STUDY', 64, 668, 12, c, 700); label('TOP VIEW', 1216, 668, 12, c, 700, 'right');
  const [cx, r] = keys(f, RINGS), cy = 360; drawXray(g, A.xray, f, key);
  g.lineWidth = 1.1; g.strokeStyle = 'rgba(230,236,248,.72)'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
  g.strokeStyle = 'rgba(210,222,245,.34)'; [[184, 205, .35 + (f - 156) * .06, -20], [152, 228, -.62 - (f - 156) * .05, 22]].forEach(([a, d, rot, o]) => { g.beginPath(); g.ellipse(cx + o * .6, cy + o * .3, a, d, rot, 0, 7); g.stroke(); });
  for (let i = 0; i < 4; i++) { const a = -2.5 + i * 1.55 + (f - 156) * .05; sq(cx + Math.cos(a) * 128, cy + Math.sin(a) * 128, 3.4, '#eaf2ff'); }
  if (f >= 157) { label('CROSS TRACE', 64, 207, 19.4, '#eef1f6', 600); let n = Math.floor((f - 156.3) * 46); INFO.forEach((q, i) => { if (n > 0) label(q.slice(0, n), 64, 270 + i * 15.4, 9.6, c, 700); n -= q.length; }); }
  if (f >= 158) { label('One press closes', 980, 361, 12.6, c, 600); label('the contact.', 980, 379, 12.6, c, 600); }
  g.letterSpacing = '0px';
}

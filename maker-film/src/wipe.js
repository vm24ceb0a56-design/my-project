// Frames 51-63: a mosaic eats the photograph (dots, then red dashes), turns red on black and closes over the frame.
import { g, W, H, RED, key, keys, seg, fill, rect } from './kit.js';
import { A } from './assets.js';
import { MOSAIC } from './data.js';
import { surface } from './macro.js';
const S1 = [[53, 208, 227], [55, 209, 229], [56, 209.5, 228], [59, 212, 226], [61, 210, 221], [63, 208, 214]], S2 = [[53, 559, 146], [56, 558.5, 146], [58, 557, 142], [60, 554.5, 134], [63, 556, 126]];
const S3 = [[53, 616, 483], [55, 612, 482], [56, 612, 486], [57, 612, 482], [58, 613, 477], [60, 615.5, 468], [63, 618, 462]], S4 = [[53, 906, 288], [55, 909, 288], [56, 910, 289.5], [58, 912, 279], [60, 911, 271.5], [63, 907.5, 265]];
export function wipe(f) {
  const n = Math.min(63, Math.floor(f + 1e-4)), early = n < 56; fill('#000');
  if (early) photo(A.table, f);
  const M = MOSAIC[n], on = (i, j) => (M[j] && M[j][i] && M[j][i] !== '.' ? 1 : 0), by = [[S1, 175, 257], [S2, 263, 154], [S3, 154, 162], [S4, 248, 132]].map(([K, w, h]) => [...keys(f, K), w, h]);
  // cells half hidden by a blue crop could not be measured: they follow their neighbours
  const near = (i, j) => n >= 53 && by.some(([x, y, w, h]) => i * 40 < x + w + 12 && i * 40 + 40 > x - 12 && j * 40 < y + h + 12 && j * 40 + 40 > y - 32) && on(i - 1, j) + on(i + 1, j) + on(i, j - 1) + on(i, j + 1) > 1;
  M.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') tile(c, i * 40, j * 40, early); else if (!early && near(i, j)) tile('o', i * 40, j * 40, early); }));
  if (n < 53) return;
  const put = (name, K, w, h, src) => { const [x, y] = keys(f, K); surface(name, x, y, w, h, () => crop(src, x, y, w, h)); };
  put('Surface_01', S1, 175, 257.5, A.crops[0]); put('Surface_02', S2, 263, 154, A.crops[1]); put('Surface_03', S3, 154, 162, A.crops[2]); put('Surface_04', S4, 248.5, 132.5, A.crops[3]);
}
const photo = (img, f) => { const s = 1 + (f - 51) * .0012; g.save(); g.translate(640, 360); g.scale(s, s); g.drawImage(img, ...A.tableView, -640, -360, 1280, 720); g.restore(); };
const crop = (img, x, y, w, h) => { const s = Math.max(w / img.width, h / img.height); g.drawImage(img, x + w / 2 - img.width * s / 2, y + h / 2 - img.height * s / 2, img.width * s, img.height * s); };
function tile(c, x, y, early) {
  if (!early) { rect(x, y, 40.3, 40.3, RED); return; }
  rect(x, y, 40.2, 40.2, '#fdfdfd');
  if (c === 'o') { g.fillStyle = '#26262a'; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x + 6.7 + i * 13.33, y + 6.7 + j * 13.33, 1.35, 0, 7); g.fill(); } }
  else for (let j = 0; j < 3; j++) rect(x + 2, y + 5.8 + j * 13.33, 36, 1.9, '#d8354a');
}

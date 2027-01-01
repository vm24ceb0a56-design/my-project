// Frames 178-200: FACI lands letter by letter, a picture square stands in for the last O, then the camera falls into it.
import { g, W, H, RED, key, keys, seg, cl, lerp, fill, rect, sq, clip, letter } from './kit.js';
import { A } from './assets.js';
import { dots } from './switch.js';
// after the letters line up everything hangs on the I: its left edge, top and cap height
const EYE = [[183, 775, 272, 188], [189, 775, 272, 188], [190, 751, 272, 189], [191, 719, 271, 191], [192, 678, 270, 193], [193, 627, 268, 197], [194, 574, 265, 203], [195, 470, 247, 242], [196, 365, 229, 282.5], [197, 224, 197.5, 349], [198, 81, 159, 430], [199, -75, 103, 550], [200, -300, 20, 700]];
const BOX = [[183, 866, 205, 1176, 515], [184, 865, 204, 1177, 517], [186, 861, 201, 1181, 521], [188, 857, 196.5, 1184, 523], [189, 855.5, 195, 1186, 525.5], [190, 830, 192, 1166, 527.5], [191, 797.5, 190, 1137.5, 530], [192, 754, 184, 1106, 537], [193, 700, 176.5, 1067.5, 544], [194, 643, 165, 1034, 555.5], [195, 546, 118, 1024, 602], [196, 454, 78, 1010, 643], [197, 335.5, 9, 1021.5, 711], [198, 222, -100, 1058, 812], [199, 106, -200, 1175, 910], [200, -14, -300, 1294, 1010]];
export function facio(f) {
  const n = Math.min(200, Math.floor(f + 1e-4)); fill('#000');
  if (n < 183) {
    dots('rgba(255,255,255,.5)'); if (n >= 179) letter('C', 743, 32, 188, '#fff'); letter('F', 57, 278, 188, '#fff'); letter('A', 439, 484, 188, '#fff'); if (n >= 180) letter('I', 1095, 278, 188, '#fff');
    window_([514, 240.5, 764, 490.5], A.windows.stem, f, 5); return;
  }
  const [x, y, cap] = keys(f, EYE), k = cap / 188;
  if (n === 183) { letter('A', 439, 484, 188, '#fff'); letter('C', 743, 32, 188, '#fff'); } else { letter('A', x - 459 * k, y, cap, '#fff'); letter('C', x - 240 * k, y, cap, '#fff'); }
  letter('F', x - 649 * k, y, cap, '#fff'); letter('I', x, y, cap, '#fff');
  const w = A.windows; window_(keys(f, BOX), n < 185 ? w.top : n < 187 ? w.clear : n < 189 ? w.spring : n < 191 ? w.table : n < 193 ? w.leaf : n < 198 ? w.blue : w.drawing, f, n < 193 ? 7 : 7 + (f - 193) * .8);
}
function window_([x0, y0, x1, y1], p, f, inset) { // picture cropped to a square, red handles outside its corners
  const s = x1 - x0, z = (f >= 193 ? 13.6 * Math.max(1, s / 430) : 11), x = x0 + inset, y = y0 + inset, w = s - inset * 2, h = y1 - y0 - inset * 2;
  clip(x, y, w, h, () => { if (p.bg) rect(x, y, w, h, p.bg); if (p.wide) { const k = w / p.w, cy = key(f, [[198, 362], [200, 360]]); g.drawImage(p.img, x + w / 2 - p.cx * k, cy - p.cy * k, p.img.width * k, p.img.height * k); } else { const k = w / p.w; g.drawImage(p.img, x + w / 2 - p.cx * k, y + h / 2 - p.cy * k, p.img.width * k, p.img.height * k); } });
  if (p.wide) { rect(x - .8, Math.max(0, y), 1, H, 'rgba(200,60,60,.5)'); rect(x + w, 0, 1, H, 'rgba(200,60,60,.5)'); return; }
  [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].forEach(([a, b]) => sq(a, b, z, RED));
}

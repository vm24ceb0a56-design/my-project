// Frames 722 to 836: a tilted wall of boards. The middle column climbs, the outer ones sink, always in short pushes, never at a stop.
import { g, DARK, WHITE, W, key, seg, cl, fill, clip, alpha } from './kit.js';
import { line, rise } from './type.js';
import { T, square } from './copy.js';
import { BOARD } from './stores.js';
import { WALL } from './data.js';
import { number } from './grid.js';
export const FLOOR = 735;
const TURN = -12 * Math.PI / 180, A = [Math.cos(TURN), Math.sin(TURN)], B = [-Math.sin(TURN), Math.cos(TURN)], TW = 334, TH = 250, COL = 354, ROW = 273, REF = 65;
// board numbers from top to bottom; `at` is the row that sits at the measured place at frame 731
const COLUMNS = [{ side: -1, at: 8, list: [12, 14, 15, 3, 1, 17, 16, 8, 4, 11, 9, 5] }, { side: 0, at: 1, list: [13, 2, 7, 12, 14, 6, 10, 15, 4] }, { side: 1, at: 6, list: [12, 14, 6, 10, 15, 3, 1, 17, 16, 5, 9] }];
const OFF = { 10: 832.45, 6: 832.1, 14: 833, 15: 833.2 }; // when each board starts to close
function tiles(f) {
  const d = (key(f, WALL) - REF) * .96;
  for (const c of COLUMNS) {
    const s = c.side, x0 = 97.5 + s * COL * A[0] + (s ? 22 * B[0] : 0), y0 = 195.4 + s * COL * A[1] + (s ? 22 * B[1] : 0);
    c.list.forEach((n, i) => {
      const v = (i - c.at) * ROW + (s ? d : -d), x = x0 + v * B[0], y = y0 + v * B[1]; if (y > FLOOR + 90 || y + TH + 20 < 0) return;
      const start = (OFF[n] ?? 832.2), t = cl((f - start) / 1.42), k = 1 - t ** 1.7; if (k <= .01) return;
      g.save(); g.transform(A[0], A[1], B[0], B[1], x, y); g.translate(TW / 2, TH / 2); g.scale(k, k); g.beginPath(); g.roundRect(-TW / 2, -TH / 2, TW, TH, 8); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(BOARD[n - 1][1], -TW / 2, -TH / 2, TW, TH); g.restore();
    });
  }
}
export function wall(f, all = true) {
  fill(DARK); clip(0, 0, W, FLOOR, () => tiles(f)); if (!all) return;
  if (f < 739) number(f, 9);
  const up = 13.1 * Math.max(0, f - 831.17) ** 2, a = 1 - seg(f, 832.2, 833.7), n = T.wall1.L.length - 1;
  alpha(a, () => {
    if (up) { line(T.wall1, 834 - up, WHITE); line(T.wall2, 904 - up, WHITE); return; }
    rise(T.wall1, 834, WHITE, f, 733.4, .33, { to: n }); alpha(seg(f, 753.8, 756.6), () => { g.font = T.wall1.f; g.fillStyle = WHITE; g.fillText('.', T.wall1.L[n].x, 834); });
    rise(T.wall2, 904, WHITE, f, 759.95, .35);
  });
  square.ring(g, f, .1); square.draw(g, f);
}

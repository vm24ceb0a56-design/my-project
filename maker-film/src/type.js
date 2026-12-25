// Frames 118-144: ERGO SUM in red. Letters blink in out of line on black, line up on cream, then SUM fills the frame and runs left.
import { g, RED, CREAM, key, fill, letter } from './kit.js';
import { RUN } from './data.js';
export function run(f) {
  const n = Math.floor(f + 1e-4); fill(n < 130 ? '#000' : CREAM);
  const x0 = RUN.x0 + RUN.step * (f - 118); // even drift to the left
  for (const ch of 'ERGOSUM') if (RUN.on[ch](n)) letter(ch, x0 + RUN.dx[ch], key(n >= 130 ? Math.max(130, f) : Math.min(129.5, f), RUN[ch]), 131.4, RED);
}
export function sum(f) {
  fill(CREAM); const x = 64 - 28.72 * (f - 133), cap = 306.4, y = 217;
  for (const o of [0, 1387]) { letter('S', x + o, y, cap, RED, 440); letter('U', x + o + 381, y, cap, RED, 470); letter('M', x + o + 768.5, y, cap, RED, 470); }
}

// Frames 835 to 918: the square types the name, letter by letter, adds the last lines and swallows the screen.
import { g, DARK, WHITE, fill, alpha, clip, out, W } from './kit.js';
import { line, rise } from './type.js';
import { T, square } from './copy.js';
const TYPED = [840.9, 848.5, 855.9, 863.5, 870.9, 878.6, 885.9];
const bullets = (dy, c) => { g.fillStyle = c; for (const x of [183, 385]) g.fillRect(x, 738 + dy, 6, 6); };
export function outro(f) {
  fill(DARK);
  const k = Math.max(0, f - 908.5), sink = 4.2 * k * k, a = 1 - (k / 4.25) ** 2;
  if (a > 0) alpha(a, () => {
    g.translate(0, sink);
    clip(0, 540, W, 176, () => { g.font = T.end.f; g.fillStyle = WHITE; g.textAlign = 'left'; for (const l of T.end.L) { const d = f - TYPED[l.i]; if (d > 0) g.fillText(l.ch, l.x, 667 + 150 * (1 - out(d, 3.4))); } });
    if (f > 895) clip(0, 722, W, 36, () => { const d = 34 * (1 - out(f - 895.95, 1.5)); T.tag.forEach((t) => line(t, 749 + d, WHITE)); bullets(d - .5, WHITE); });
    if (f > 898) rise(T.url, 799, WHITE, f, 898.3, 0, { rate: 1.5 });
  });
  if (f > 834.6 && f < 908) square.ring(g, f, .08); square.draw(g, f);
}

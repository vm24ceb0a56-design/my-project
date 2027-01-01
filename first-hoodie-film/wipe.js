// Frames 742-750: clean paper pushes in from the left; its edge glows like overexposed film.
import { g, key2, lin } from './kit.js';
import { paper } from './type.js';
const EDGE = [[741.4, -420, -120], [742, -230, 4], [743, -20, 211], [744, 131, 405], [745, 383, 657], [746, 645, 919], [747, 880, 1165], [748, 1092, 1385], [749, 1246, 1540], [750, 1420, 1720]];
export function wipeEdge(f) {
  if (f < 741.4) return; const [a, b] = key2(f, EDGE), d = Math.hypot(b - a, 720), nx = 720 / d, ny = -(b - a) / d;
  g.save(); g.beginPath(); g.moveTo(-10, -10); g.lineTo(a + 60, -10); g.lineTo(b + 60, 730); g.lineTo(-10, 730); g.clip(); const m = [(a + b) / 2, 360], at = (k) => [m[0] + nx * k, m[1] + ny * k], [x0, y0] = at(-34), [x1, y1] = at(34);
  g.save(); g.beginPath(); g.moveTo(-10, -10); g.lineTo(a - 22, -10); g.lineTo(b - 22, 730); g.lineTo(-10, 730); g.clip(); paper(); g.restore();
  g.fillStyle = lin(x0, y0, x1, y1, [0, 'rgba(255,254,252,1)'], [.2, 'rgba(255,252,244,1)'], [.3, 'rgba(250,222,160,1)'], [.42, 'rgba(222,150,52,1)'], [.58, 'rgba(172,92,10,.97)'], [.74, 'rgba(120,48,6,.75)'], [.88, 'rgba(80,16,6,.32)'], [1, 'rgba(60,8,4,0)']);
  g.beginPath(); g.moveTo(a - 38, -10); g.lineTo(a + 60, -10); g.lineTo(b + 60, 730); g.lineTo(b - 38, 730); g.fill(); g.restore();
}

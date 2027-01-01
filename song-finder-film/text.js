// Text that moves letter by letter. Every letter springs on its own clock; the constants were fitted to the reference.
import { g, seg, cl, spring, width, alpha, lerp } from './kit.js';
// UI line ("Tap to Hark", "Listening..."): letters rise 40 px, pass the line by about 5 px and settle in 12 frames; they leave upwards, first letter first, while the dots sink
export function line(s, cx, y, size, f, { t0, step, out = 1e9, outStep = .7, drift = 0, late = null }) {
  const font = `600 ${size}px Inter`, w = width(s, font); g.font = font; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  for (let i = 0; i < s.length; i++) {
    if (s[i] === ' ') continue; const t = f - t0 - ((late && late(i)) ?? i * step); if (t <= 0) continue;
    const dot = s[i] === '.', o = dot ? 0 : Math.max(0, f - out - i * outStep), dq = dot ? Math.max(0, f - out - 1.5) : 0, p = spring(t, .52, .56), x = cx - w / 2 + width(s.slice(0, i), font) + width(s[i], font) / 2, k = lerp(.72, 1, cl(p, 0, 1.06));
    alpha(Math.min(seg(t, 0, 3.4), 1 - seg(o, 2.6, 6.6) - seg(dq, 4, 8)), () => { g.translate(x - o * .5, y + 40 * (1 - p) + drift - 5 * o ** 1.42 + 2.2 * dq); g.rotate(-.1 * (1 - p) * (i % 2 ? 1 : -1) - .02 * o); g.scale(k, k); g.fillStyle = '#fff'; g.fillText(s[i], 0, 0); });
  }
}

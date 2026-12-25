// Kinetic type: every letter has an age (frames since it arrived) that drives its place, tilt and colour.
import { g, cl, lerp, width, SANS, canvas } from './kit.js';
import { ramp } from './script.js';
export const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
export const spring = (u) => (u <= 0 ? 1 : Math.exp(-.42 * u) * Math.cos(.42 * u));
export const INK = [20, 20, 23], PINK = [250, 214, 208];
// colour by age for a word that settles to `end`
export const HOT = (end) => [[0, PINK], [1, [232, 62, 42]], [2, [236, 80, 36]], [3, [236, 98, 38]], [4, [152, 46, 28]], [5, [84, 26, 22]], [6.4, end]];
export const CRIMSON = [[0, PINK], [1, [226, 52, 48]], [2, [222, 24, 40]], [3.5, [213, 6, 44]]];
export const layout = (s, font, size, track) => { let x = 0; return [...s].map((ch, i) => { const w = width(s.slice(0, i + 1), font) - width(s.slice(0, i), font), o = { ch, x, w }; x += w + track * size; return o; }); };
/**
 * letters(text, {size, weight, x, y, track, at: i => arrival frame, f, stops, out: (i, f) => {dx, dy, a, r, c}, from: [dx, dy, tilt]})
 */
export function letters(s, { size, weight = 600, x, y, track = -.045, at = () => -99, f, stops = [[0, INK]], out, from = [.12, .48, .26], echo = false, family = SANS }) {
  const font = `${weight} ${size}px ${family}`, L = layout(s, font, size, track), arr = L.map((_, i) => f - at(i));
  g.font = font; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  L.forEach(({ ch, x: lx, w }, i) => {
    const u = arr[i]; if (u <= -.4 || ch === ' ') return;
    const k = u > 14 ? 0 : spring(u), o = out?.(i, f) || {}, a = cl((u + .4) / 1.2) * (o.a ?? 1); if (a <= .004) return;
    const px = x + lx + w / 2 + k * from[0] * size + (o.dx || 0), py = y + k * from[1] * size + (o.dy || 0);
    g.save(); g.translate(px, py - size * .25); g.rotate(k * from[2] + (o.r || 0)); g.translate(0, size * .25); g.globalAlpha *= a;
    if (echo && k > .07 && u > .8) for (const [q, c] of [[.12, [255, 226, 180]], [.075, [248, 170, 84]], [.035, [206, 40, 40]]]) { g.fillStyle = rgb(c); g.fillText(ch, k * size * q * .3, k * size * q); }
    const u0 = lerp(u, arr[i - 1] ?? u + .5, .5), u1 = lerp(u, arr[i + 1] ?? u - .5, .5), st = typeof stops === 'function' ? stops(i) : stops, c0 = o.c || ramp(st, u0), c1 = o.c || ramp(st, u1);
    if (c0.every((v, j) => Math.abs(v - c1[j]) < 2)) g.fillStyle = rgb(c0); else { const q = g.createLinearGradient(-w / 2, -size * .5, w / 2, 0); q.addColorStop(0, rgb(c0)); q.addColorStop(1, rgb(c1)); g.fillStyle = q; }
    g.fillText(ch, 0, 0); g.restore();
  });
  return L;
}
export const spanOf = (s, font, size, track) => { const L = layout(s, font, size, track), e = L[L.length - 1]; return e.x + e.w; };

// A ribbon of thread along points: thick in the middle, thin at both ends, with a thin orange companion line.
const lenOf = (p) => { const l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return l; };
export const curve = (pts, n = 14) => { const o = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], d = pts[i + 2] || c; for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1].map((q) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3))); } } o.push(pts[pts.length - 1]); return o; };
export function ribbon(path, s0, s1, w = 8, { tail = .55, head = .12, c0 = [240, 120, 30], c1 = [224, 46, 22], line = true } = {}) {
  const l = lenOf(path), T = l[l.length - 1]; s0 = cl(s0, 0, T); s1 = cl(s1, 0, T); if (s1 - s0 < 1) return;
  const P = []; const N = Math.max(8, Math.ceil((s1 - s0) / 5)); let j = 0;
  for (let i = 0; i <= N; i++) { const s = lerp(s0, s1, i / N); while (j < l.length - 2 && l[j + 1] < s) j++; const k = (s - l[j]) / (l[j + 1] - l[j] || 1); P.push([lerp(path[j][0], path[j + 1][0], k), lerp(path[j][1], path[j + 1][1], k), i / N]); }
  const nrm = P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; });
  const wd = (k) => w / 2 * Math.min(1, (k / tail) ** .8, ((1 - k) / head) ** .7) + .15;
  if (line) { g.beginPath(); P.forEach(([x, y, k], i) => { const o = wd(k) * 1.25 * Math.sin(k * 3.1 + .5) + 1; g.lineTo(x + nrm[i][0] * o, y + nrm[i][1] * o); }); g.strokeStyle = 'rgba(244,170,60,.95)'; g.lineWidth = w * .17; g.stroke(); }
  g.beginPath(); P.forEach(([x, y, k], i) => g.lineTo(x + nrm[i][0] * wd(k), y + nrm[i][1] * wd(k))); for (let i = N; i >= 0; i--) g.lineTo(P[i][0] - nrm[i][0] * wd(P[i][2]), P[i][1] - nrm[i][1] * wd(P[i][2])); g.closePath();
  const q = g.createLinearGradient(P[0][0], P[0][1], P[N][0], P[N][1]); q.addColorStop(0, rgb(c1)); q.addColorStop(.75, rgb(c1)); q.addColorStop(1, rgb(c0)); g.fillStyle = q; g.fill();
}
export const pathLen = (p) => { const l = lenOf(p); return l[l.length - 1]; };

// warm white paper: the reference measures 254,254,252 at the top left down to 250,249,245 at the lower right
let paperCv;
export function paper(x = 0, y = 0, w = 1280, h = 720) {
  paperCv ||= (() => { const c = canvas(640, 360), q = c.getContext('2d'), a = q.createLinearGradient(120, 0, 520, 360); a.addColorStop(0, '#fffefc'); a.addColorStop(.55, '#fdfcf9'); a.addColorStop(1, '#f8f7f2'); q.fillStyle = a; q.fillRect(0, 0, 640, 360); return c; })();
  g.drawImage(paperCv, x, y, w, h);
}

// Leaves, ferns, grass, stones and the leaning branch of the garden, each drawn once from many small strokes.
import { hash, lerp, clamp } from '../kit.js';
import { hex, css, mix } from './warm-ui.js';
export const leaf = (g, x, y, len, wide, a, c) => { const ca = Math.cos(a), sa = Math.sin(a), X = x + ca * len, Y = y + sa * len, nx = -sa * wide, ny = ca * wide; g.fillStyle = c; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + ca * len * .45 + nx, y + sa * len * .45 + ny, X, Y); g.quadraticCurveTo(x + ca * len * .45 - nx, y + sa * len * .45 - ny, x, y); g.fill(); };
const shade = (list, k) => { const v = clamp(k, 0, .999) * (list.length - 1), i = Math.floor(v); return css(mix(list[i], list[i + 1], v - i)); };
export function bush(g, cx, cy, rx, ry, n, size, tones, seed, foot) {
  const T = tones.map(hex); g.lineCap = 'round';
  if (foot) for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + (hash(i, seed) - .5) * 2.7, q = .35 + hash(i, seed + 1) * .5, x = cx + Math.cos(a) * rx * q, y = cy + Math.sin(a) * ry * q * .8 + ry * .1; g.strokeStyle = i % 3 ? '#231d17' : '#4d443a'; g.lineWidth = 1.2 + 5 * (1 - q) * hash(i, seed + 2); g.beginPath(); g.moveTo(foot[0] + (hash(i, 9) - .5) * 7, foot[1]); g.bezierCurveTo(foot[0] + (hash(i, 8) - .5) * 10, foot[1] - 70, lerp(foot[0], x, .3), lerp(foot[1], y, .5), x, y); g.stroke(); }
  for (let i = 0; i < n; i++) { const layerK = i / n, a = hash(i, seed + 3) * 6.283, bump = 1 + .1 * Math.sin(a * 5 + seed) + .07 * Math.sin(a * 11), q = Math.sqrt(hash(i, seed + 4)) * bump, x = cx + Math.cos(a) * rx * q, y = cy + Math.sin(a) * ry * q;
    const up = clamp(.5 - (y - cy) / ry * .55 + (hash(Math.floor(x / 26), Math.floor(y / 22)) - .5) * .75), lit = clamp(up * (.25 + .75 * layerK) * (.55 + .7 * hash(i, seed + 5)));
    if (q > .82 && hash(i, seed + 6) > .4) continue; if (hash(Math.floor(x / 17) + seed, Math.floor(y / 15)) < .3 * q + .08 && layerK > .35) continue; leaf(g, x, y, size * (.7 + .6 * hash(i, seed + 7)), size * (.42 + .25 * hash(i, seed + 8)), hash(i, seed + 9) * 6.283 * .7 - 2.6, shade(T, lit)); }
}
export function fern(g, x, y, len, count, spread, tones, seed, lean = 0) {
  const T = tones.map(hex);
  for (let f = 0; f < count; f++) { const k = count > 1 ? f / (count - 1) : .5, a = -Math.PI / 2 + lean + (k - .5) * spread + (hash(f, seed) - .5) * .2, L = len * (.7 + .4 * hash(f, seed + 1)), side = Math.cos(a) >= 0 ? 1 : -1, lit = .3 + .7 * hash(f, seed + 2), m = 40;
    let px = x + (hash(f, seed + 5) - .5) * 18, py = y; for (let i = 0; i < m; i++) { const u = i / m, b = a + side * u * u * .95; px += Math.cos(b) * L / m; py += Math.sin(b) * L / m; const w = L * .2 * Math.sin(Math.PI * Math.min(1, u * .9 + .13)) * (1 - u * .35); for (const s of [-1, 1]) leaf(g, px, py, w, L / m * .62, b + s * (1.05 - .25 * u), shade(T, lit * (.45 + .55 * u) * (s === -side ? 1 : .72))); } }
}
export function shrub(g, x, y, h, stems, size, tones, seed) {
  const T = tones.map(hex); for (let s = 0; s < stems; s++) { const a = -Math.PI / 2 + (s / (stems - 1) - .5) * 1.15 + (hash(s, seed) - .5) * .2, L = h * (.62 + .42 * hash(s, seed + 1)); g.strokeStyle = '#1d1a10'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke();
    for (let i = 0; i < 17; i++) { if (hash(i, s + 40) < .3) continue; const u = .22 + .78 * i / 16, px = x + Math.cos(a) * L * u, py = y + Math.sin(a) * L * u; for (const q of [-1, 1]) leaf(g, px, py, size * (1.15 - .4 * u), size * (.42 + .3 * hash(i, s + 9)), a + q * (.6 + 1.1 * hash(i + q, s)), shade(T, clamp((.15 + .75 * u) * (.4 + .8 * hash(i * 3 + q, s + seed))))); } }
}
export function grass(g, x0, x1, y, h, n, tones, seed) { const T = tones.map(hex); for (let i = 0; i < n; i++) { const x = lerp(x0, x1, hash(i, seed)), L = h * (.35 + .75 * hash(i, seed + 1) ** 2), b = (hash(i, seed + 2) - .5) * L * .9, base = y - hash(i, seed + 4) * h * .28; g.strokeStyle = shade(T, hash(i, seed + 3)); g.lineWidth = .7 + hash(i, seed + 5) * 1.1; g.beginPath(); g.moveTo(x, base); g.quadraticCurveTo(x + b * .2, base - L * .6, x + b, base - L); g.stroke(); } }
// A stone cut out of the garden picture: outline in picture pixels, placed into the box [x, y, w, h].
export function stone(g, img, outline, [x, y, w, h], dark) {
  const xs = outline.map((p) => p[0]), ys = outline.map((p) => p[1]), a = Math.min(...xs), b = Math.min(...ys), sx = w / (Math.max(...xs) - a), sy = h / (Math.max(...ys) - b);
  g.save(); g.beginPath(); outline.forEach(([u, v], i) => { const n = outline[(i + 1) % outline.length]; for (let k = 0; k < 4; k++) { const j = k ? 5 : 0, X = x + (lerp(u, n[0], k / 4) - a) * sx + (hash(i * 4 + k, x) - .5) * j, Y = y + (lerp(v, n[1], k / 4) - b) * sy + (hash(i * 4 + k, y) - .5) * j; g[i || k ? 'lineTo' : 'moveTo'](X, Y); } }); g.closePath();
  g.clip(); g.filter = 'saturate(.5)'; g.drawImage(img, x - a * sx, y - b * sy, img.width * sx, img.height * sy); g.filter = 'none'; const c = g.createLinearGradient(x, y, x + w * .25, y + h); c.addColorStop(0, `rgba(10,12,8,${dark * .55})`); c.addColorStop(1, `rgba(8,9,6,${Math.min(.94, dark * 1.35)})`); g.fillStyle = c; g.fillRect(x, y, w, h); g.restore();
}
export function branch(g, P) { // P: [x, y, half width]
  const at = (k) => { const v = k * (P.length - 1), i = Math.min(P.length - 2, Math.floor(v)), u = v - i, q = (j) => P[clamp(j, 0, P.length - 1)], cr = (c) => { const [a, b, d, e] = [q(i - 1)[c], q(i)[c], q(i + 1)[c], q(i + 2)[c]]; return .5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u ** 3); }; return [cr(0), cr(1), cr(2)]; };
  const w0 = P[1][2], N = 160, S = Array.from({ length: N + 1 }, (_, i) => { const a = at(i / N), b = at(Math.min(1, i / N + .01)), c = at(Math.max(0, i / N - .01)), t = Math.atan2(b[1] - c[1], b[0] - c[0]); return [a[0], a[1], a[2] * (1 + .08 * Math.sin(i * .9) * Math.sin(i * .23)), -Math.sin(t), Math.cos(t)]; });
  for (let j = 0; j < 90; j++) { const o = j < 30 ? j / 29 * 2 - 1 : hash(j, 3) * 1.9 - .95, k = clamp(.48 - o * .36 + (hash(j, 5) - .5) * .42); g.strokeStyle = css(mix(hex('#1b1714'), hex('#7d7066'), k * k)); g.lineWidth = w0 * (.10 + .1 * hash(j, 6)); g.beginPath(); S.forEach(([x, y, w, nx, ny], i) => { const q = -o * w + (Math.sin(i * .13 + j * 2.1) * .06 + Math.sin(i * .41 + j) * .03) * w; g[i ? 'lineTo' : 'moveTo'](x + nx * q, y + ny * q); }); g.globalAlpha = .95; g.stroke(); }
  g.globalAlpha = 1;
}

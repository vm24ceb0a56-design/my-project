// Sovna, an invented sleeper-train company: five colours, one type family, the mark, the pointer.
import { at, pill, rgba, picture, hash } from '../scripts/index.js';
export const W = 1920, H = 1080;
export const C = { ink: '#0b1526', night: '#14243f', dusk: '#2f4f7c', mist: '#a9bccf', moon: '#e8edf1', white: '#f8fafb', lamp: '#ffb648', ember: '#f4532f' };
export const wide = (px, w = 800) => `${w} expanded ${px}px Archivo`;
export const text = (px, w = 500) => `${w} ${px}px Archivo`;
export function type(g, s, x, y, font, color, align = 'left', track = 0) { g.save(); g.font = font; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic'; g.letterSpacing = `${track}px`; g.fillText(s, x, y); g.restore(); }
export const measure = (g, s, font, track = 0) => { g.save(); g.font = font; g.letterSpacing = `${track}px`; const w = g.measureText(s).width; g.restore(); return w; };

// crescent of radius r round 0,0; the opening looks up and to the right
export function crescent(g, r) { g.beginPath(); g.arc(0, 0, r, .105, 4.608, false); g.arc(r * .4, -r * .4, r * .78, 4.009, .703, true); g.closePath(); }
// the mark: a carriage window with the moon lying low in it
export function mark(g, x, y, s, a, b) { at(g, x, y, s / 100, 0, () => { g.fillStyle = a; pill(g, -36, -50, 72, 100, 30); g.fill(); g.save(); g.clip(); g.fillStyle = b; g.translate(-2, 10); crescent(g, 25); g.fill(); g.restore(); }); }
export function pointer(g, x, y, s = 1, press = 0) {
  at(g, x, y, s * 2.3 * (1 - .12 * press), 0, () => { g.shadowColor = 'rgba(4,10,24,.45)'; g.shadowBlur = 14; g.shadowOffsetY = 7; g.beginPath(); [[0, 0], [0, 21.5], [5.4, 16.9], [9, 25.2], [12.8, 23.5], [9.3, 15.6], [16.2, 15.2]].forEach((p) => g.lineTo(...p)); g.closePath(); g.lineJoin = 'round'; g.fillStyle = C.ink; g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = C.white; g.lineWidth = 1.7; g.stroke(); });
}
// soft light and fine grain, painted once
export function ground(top, bottom, light, lx, ly, lr, seed = 1) {
  return picture(W, H, (g) => {
    const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, top); v.addColorStop(1, bottom); g.fillStyle = v; g.fillRect(0, 0, W, H);
    const r = g.createRadialGradient(lx, ly, 0, lx, ly, lr); for (let i = 0; i <= 8; i++) r.addColorStop(i / 8, rgba(light[0], light[1] * (1 - i / 8) ** 2)); g.fillStyle = r; g.fillRect(0, 0, W, H); grain(g, W, H, 7, seed);
  });
}
export function grain(g, w, h, power = 8, seed = 1) {
  const d = g.getImageData(0, 0, w, h), p = d.data; let s = seed * 7919 | 1;
  for (let i = 0; i < p.length; i += 4) { s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x6d2b79f5 | 0; const n = ((s >>> 16 & 255) / 255 - .5) * power; p[i] += n; p[i + 1] += n; p[i + 2] += n; }
  g.putImageData(d, 0, 0);
}
export const stars = (g, w, h, n, seed = 1) => { for (let i = 0; i < n; i++) { const k = hash(i * 3 + seed); g.fillStyle = `rgba(232,237,241,${.15 + .7 * k * k})`; g.beginPath(); g.arc(hash(i + seed) * w, hash(i * 1.7 + seed) ** 1.5 * h, .5 + 1.4 * k ** 4, 0, 7); g.fill(); } };

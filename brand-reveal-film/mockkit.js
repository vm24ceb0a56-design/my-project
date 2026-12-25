// Every mockup is painted once, larger than the frame, in the coordinates of one reference frame K; then a measured linear camera moves it.
import { g, W, H, canvas, on, rad, lerp, poly, F, txt } from './kit.js';
import { lockup } from './logo.js';
const MX = 170, MY = 96, SS = 1.06; // paint margin and resolution
export function mock(K, [f0, f1, S, tx, ty], paint) { // camera: from scale 1 at f0 to scale S and shift t (1280 px) at f1
  let c = null; const cam = (f) => { const k = (f - f0) / (f1 - f0); return [lerp(1, S, k), tx * 1.5 * k, ty * 1.5 * k]; };
  const pic = () => { if (!c) { c = canvas((W + 2 * MX) * SS, (H + 2 * MY) * SS); on(c.getContext('2d'), () => { g.scale(SS, SS); g.translate(MX, MY); paint(); }); } return c; };
  return (f) => { const p = pic(), [sK, xK, yK] = cam(K), [s, x, y] = cam(f), z = s / sK; g.save(); g.translate(x - xK * z, y - yK * z); g.scale(z, z); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(p, -MX, -MY, W + 2 * MX, H + 2 * MY); g.restore(); };
}
export const base = (c) => { g.fillStyle = c; g.fillRect(-MX, -MY, W + 2 * MX, H + 2 * MY); };
export const soft = (b, fn) => { g.save(); g.filter = `blur(${b}px)`; fn(); g.restore(); };
const run = (p) => { g.beginPath(); g.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) { const q = i === p.length - 2 ? p[i + 1] : [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2]; g.quadraticCurveTo(...p[i], ...q); } if (p.length === 2) g.lineTo(...p[1]); };
export const rope = (p, w, c) => { run(p); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
// a rounded limb or tube: body colour, shadow on one side, light on the other
export function limb(p, w, body, hi, sh, dx = -.16, dy = -.2) { rope(p, w, sh); const m = (o) => p.map(([x, y]) => [x + dx * w * o, y + dy * w * o]); soft(w * .06, () => rope(m(.35), w * .74, body)); soft(w * .1, () => rope(m(.95), w * .3, hi)); }
export const inside = (pts, fn) => { g.save(); if (pts) { poly(pts); } g.clip(); fn(); g.restore(); };
// quad basis: draw fn in a unit-free local frame where (0,0)-(w,0)-(0,h) lands on a, b, d
export function onQuad([ax, ay], [bx, by], [dx, dy], w, h, fn) { g.save(); g.transform((bx - ax) / w, (by - ay) / w, (dx - ax) / h, (dy - ay) / h, ax, ay); fn(); g.restore(); }
export const logo = (x, y, s, c, r = 0, cm = c, wt = 700) => { g.save(); g.translate(x, y); g.rotate(r); lockup(0, 0, s, c, cm, wt); g.restore(); };
export const small = (lines, x, y, lh, s, c, w = 500) => lines.forEach((t, i) => txt(t, x, y + i * lh, F(w, s), c));
// plain standing or walking figure: x = centre, y = feet, h = height. Flat silhouettes only.
export function man(x, y, h, c, walk = 0, wide = 1, legs = c) {
  const u = h / 100, q = 9.6 * wide; g.save(); g.translate(x, y); g.scale(u, u); g.fillStyle = c; g.strokeStyle = c; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.ellipse(0, -93.5, 4.5, 6, 0, 0, 7); g.fill(); g.fillRect(-2.3, -89, 4.6, 6);
  g.strokeStyle = legs; g.lineWidth = 7.2 * wide; g.beginPath(); g.moveTo(-3.6, -48); g.lineTo(-3.8 - walk * 5, -25); g.moveTo(3.6, -48); g.lineTo(4 + walk * 7, -25); g.stroke(); g.lineWidth = 5.2 * wide; g.beginPath(); g.moveTo(-3.8 - walk * 5, -27); g.lineTo(-4.2 - walk * 15, -3); g.moveTo(4 + walk * 7, -27); g.lineTo(4.2 + walk * 9, -3); g.stroke(); g.lineWidth = 3.2; g.beginPath(); g.moveTo(-4 - walk * 15, -1.6); g.lineTo(-6.8 - walk * 15, -1.4); g.moveTo(4 + walk * 9, -1.6); g.lineTo(7.4 + walk * 9, -1.4); g.stroke();
  g.beginPath(); g.moveTo(-2.6, -86); g.bezierCurveTo(-q * .7, -84, -q, -82, -q, -75); g.lineTo(-q * .72, -58); g.lineTo(-q * .8, -43); g.lineTo(q * .8, -43); g.lineTo(q * .72, -58); g.lineTo(q, -75); g.bezierCurveTo(q, -82, q * .7, -84, 2.6, -86); g.closePath(); g.fill();
  g.strokeStyle = c; g.lineWidth = 3.8 * wide; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * (q - 1.6), -77); g.lineTo(d * (q + 1.6) + walk * 3 * d, -61); g.lineTo(d * (q + .4) + walk * 9 * d, -47); g.stroke(); } g.restore();
}
export const fire = (x, y, w, h, cx = .5, over = 0) => { g.save(); g.beginPath(); g.rect(x - over, y - over, w + 2 * over, h + 2 * over); g.clip(); g.fillStyle = '#070a16'; g.fillRect(x, y, w, h); g.translate(x + w * cx, y + h * 1.12); g.scale(1, .78 * h / w * 1.25); g.fillStyle = rad(0, 0, w * .98, [0, '#ff9a1c'], [.3, '#ff7a10'], [.5, '#ee4a0c'], [.68, '#a32012'], [.84, '#3c0d18'], [1, 'rgba(7,10,22,0)']); g.fillRect(-2 * w, -2 * w, 4 * w, 4 * w); g.restore(); };
// a finger: soft shade underneath, flat skin, a broad faint light and a crease by the nail
export function digit(p, w, body, sh) { soft(w * .12, () => rope(p.map(([x, y]) => [x + w * .1, y + w * .14]), w * .96, sh)); soft(1.5, () => rope(p, w * .92, body)); soft(w * .16, () => { rope(p.map(([x, y]) => [x + w * .26, y + w * .3]), w * .2, sh + '88'); rope(p.map(([x, y]) => [x - w * .1, y - w * .16]), w * .34, 'rgba(255,250,244,.42)'); }); }

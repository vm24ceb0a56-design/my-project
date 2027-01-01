// Shared drawn shapes: folded cloth made of strands, plain backlit figures, and the wide flat horizon glow.
import { g, W, H, canvas, img, key, lerp, cl, blob } from './kit.js';
const rgb = (u, ramp) => `rgb(${[1, 2, 3].map((n) => Math.round(key(u, ramp.map((r) => [r[0], r[n]])))).join()})`;
// smooth curve through control points, as n + 1 samples
const curve = (P, n) => [...Array(n + 1)].map((_, i) => { const t = i / n * (P.length - 1); return [key(t, P.map((p, j) => [j, p[0]])), key(t, P.map((p, j) => [j, p[1]]))]; });
// a folded cloth between two edge curves A and B; ramp rows: [share across the cloth, r, g, b]
export function silk(A, B, ramp, N = 90, n = 40) {
  const a = curve(A, n), b = curve(B, n), wide = Math.max(...a.map((p, i) => Math.hypot(p[0] - b[i][0], p[1] - b[i][1]))); g.lineCap = 'butt'; g.lineJoin = 'round'; g.lineWidth = wide / N + 1.6;
  for (let i = 0; i <= N; i++) { const u = i / N; g.strokeStyle = rgb(u, ramp); g.beginPath(); a.forEach((p, j) => { const x = lerp(p[0], b[j][0], u), y = lerp(p[1], b[j][1], u); j ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }
}
// a plain backlit figure: x = centre, y = feet, h = height; coat = hem height in % (0 = none), step = stride, face = lean direction
export function person(x, y, h, c, { w = 1, coat = 0, step = 0, face = 1 } = {}) {
  const hem = coat || 45, q = w; g.save(); g.translate(x, y); g.scale(h / 100 * face, h / 100); g.fillStyle = c;
  g.beginPath(); g.ellipse(.6, -93.6, 4.1, 5.9, .08, 0, 7); g.fill(); g.fillRect(-2.1, -90, 4.4, 7);
  blob([[-1.6, -87.5], [-5, -84.6], [-9.6 * q, -81.6], [-11.4 * q, -74], [-12.2 * q, -62], [-11.6 * q, -48], [-9.8 * q, -hem - 1], [-8.6 * q, -hem + 1], [0, -hem + 1.6], [8 * q, -hem + 1], [9.4 * q, -hem - 1], [11.8 * q, -50], [12.6 * q, -64], [11 * q, -76], [8.8 * q, -82], [4.6, -84.8], [1.8, -87.5]]);  g.fill();
  const leg = (hx, kx, ax, lift) => { blob([[hx - 4.4, -hem - 4], [hx + 4.4, -hem - 4], [(hx + kx) / 2 + 3.9, -38], [kx + 3, -26], [ax + 2.2, -7 - lift], [ax + 6.4, -2 - lift], [ax + 6, -lift], [ax - 2.2, -lift], [ax - 2, -7 - lift], [kx - 2.9, -26], [(hx + kx) / 2 - 3.9, -38]]); g.fill(); };
  leg(-3.7, -3.6 - step * 4, -4 - step * 17, step * 2); leg(3.7, 4 + step * 6, 3.4 + step * 12, 0); g.restore();
}
// wide flat glow. at0: rows [y, r, g, b] measured in the column x0; it bends down by c * 1e-4 * distance^2 around cx
const GW = 192, GH = 108, pic = canvas(GW, GH);
export function horizon(rows, x0, cx, c, x = 0, y = 0, w = W, h = H) {
  const o = pic.getContext('2d'), d = o.createImageData(GW, GH), N = 256, y1 = rows[rows.length - 1][0], LUT = [...Array(N)].map((_, i) => [1, 2, 3].map((n) => key(y1 * i / (N - 1), rows.map((r) => [r[0], r[n]]))));
  for (let v = 0; v < GH; v++) for (let u = 0; u < GW; u++) {
    const X = x + (u + .5) / GW * w, Y = y + (v + .5) / GH * h - c * 1e-4 * ((X - cx) ** 2 - (x0 - cx) ** 2), q = cl(Y / y1) * (N - 1), i = Math.min(N - 2, q | 0), k = (v * GW + u) * 4;
    for (let n = 0; n < 3; n++) d.data[k + n] = lerp(LUT[i][n], LUT[i + 1][n], q - i); d.data[k + 3] = 255;
  }
  o.putImageData(d, 0, 0); img(pic, x, y, w, h);
}

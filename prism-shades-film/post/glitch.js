// Block glitches: hard-edged cells filled with colour columns that are read from the picture underneath.
import { layer, clamp, hash, rect } from './kit.js';
export const ROW = 72, COL = 12.8;
const shots = new Map();
/** A 1280 x 720 copy of the stage as it is now; `name` keeps several copies apart. */
export function snap(g, name = 'main') { let l = shots.get(name); if (!l) shots.set(name, (l = layer(1280, 720))); l.globalCompositeOperation = 'copy'; l.drawImage(g.canvas, 0, 0, 1280, 720); l.globalCompositeOperation = 'source-over'; return l; }
/** Fill x0..x1, y0..y1 with columns; each takes the colour the picture has at that x on the row `from`. */
export function columns(g, src, x0, y0, x1, y1, { w = COL, from = (y0 + y1) / 2, dx = 0, alpha = 1 } = {}) {
  g.save(); g.globalAlpha = alpha; g.imageSmoothingEnabled = false; const sy = clamp(Math.round(from), 0, 719);
  for (let x = x0; x < x1 - .01; x += w) { const e = Math.min(x + w, x1); g.drawImage(src.c, clamp(Math.round(x + w / 2 + dx), 0, 1279), sy, 1, 1, x, y0, e - x + .35, y1 - y0 + .35); }
  g.restore();
}
/** A piece of the picture moved by dx, dy. */
export const piece = (g, src, x0, y0, x1, y1, dx = 0, dy = 0, alpha = 1) => { g.save(); g.globalAlpha = alpha; g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); g.drawImage(src.c, dx, dy); g.restore(); };
export function groundAt(src, x = 1268, y = 60) { const d = src.getImageData(clamp(x, 0, 1276), clamp(y, 0, 716), 3, 3).data; return [d[0], d[1], d[2]]; }
const veil = layer(1280, 720);
/** Paint something behind the product: only where the picture still shows its plain background. */
export function behind(g, src, paint, tolerance = 14) {
  const [r, gr, b] = groundAt(src), d = src.getImageData(0, 0, 1280, 720).data; veil.globalCompositeOperation = 'source-over'; veil.clearRect(0, 0, 1280, 720); paint(veil);
  const img = veil.getImageData(0, 0, 1280, 720), v = img.data; for (let i = 0; i < v.length; i += 4) if (v[i + 3]) { const far = Math.max(Math.abs(d[i] - r), Math.abs(d[i + 1] - gr), Math.abs(d[i + 2] - b)); v[i + 3] *= clamp((tolerance - far) / 5); }
  veil.putImageData(img, 0, 0); g.drawImage(veil.c, 0, 0);
}
/** Small # + = - . marks on a grid. on(x, y, h) gives [colour, opacity] or nothing. */
export function marks(g, x0, y0, x1, y1, step, seed, on, size = 13) {
  g.font = `600 ${size}px "JetBrains Mono"`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let j = 0, y = y0; y <= y1; y += step, j++) for (let i = 0, x = x0; x <= x1; x += step, i++) { const c = on(x, y, hash(i * 7 + j * 131, seed)); if (!c) continue; g.globalAlpha = c[1]; g.fillStyle = c[0]; g.fillText('-=+#.'[Math.min(4, Math.floor(hash(i + j * 53, seed + 2) * 5))], x, y); }
  g.globalAlpha = 1; g.textAlign = 'left';
}
export const box = (g, x0, y0, x1, y1, col, w = 1) => { g.strokeStyle = col; g.lineWidth = w; g.strokeRect(x0, y0, x1 - x0, y1 - y0); };
export const cells = (g, list, fill) => { for (const [x0, y0, x1, y1] of list) rect(g, x0, y0, x1, y1, fill); };

// Woven surfaces: smooth colour from a sampled grid, plus a fine weave.
import { g, canvas, hash } from './kit.js';
export function meshCanvas(m, w = 320, h = 180) { // grid of colours -> smooth picture
  const gh = m.length, gw = m[0].length, c = canvas(gw, gh), q = c.getContext('2d'), I = q.createImageData(gw, gh);
  m.flat().forEach((p, i) => { I.data.set([...p, 255], i * 4); }); q.putImageData(I, 0, 0);
  let a = c; for (const k of [4, 4]) { const b = canvas(a.width * k, a.height * k), t = b.getContext('2d'); t.imageSmoothingQuality = 'high'; t.drawImage(a, 0, 0, b.width, b.height); a = b; }
  const o = canvas(w, h), t = o.getContext('2d'), sx = a.width / gw, sy = a.height / gh; t.imageSmoothingQuality = 'high'; t.filter = 'blur(3px)'; t.drawImage(a, sx / 2, sy / 2, a.width - sx, a.height - sy, -6, -6, w + 12, h + 12); return o;
}
// tileable weave overlays (light and dark threads around mid grey, used with 'overlay')
function tile(n, fn) { const c = canvas(n, n), q = c.getContext('2d'), I = q.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = 128 + fn(x, y); I.data.set([v, v, v, 255], (y * n + x) * 4); } q.putImageData(I, 0, 0); return c; }
const T = {};
export const twill = () => (T.twill ||= tile(240, (x, y) => { const p = ((x * 1 + y * .625 * 1) % 10 + 10) % 10; return Math.sin(p / 10 * 6.283) * 26 + (hash(x * 3 + y * 17) - .5) * 26 + (y % 4 < 2 ? 5 : -5); }));
export const fleece = () => (T.fleece ||= tile(256, (x, y) => { const a = (x >> 1) % 4, b = ((y >> 1) + (x >> 3) % 2 * 2) % 4; return (a === 0 ? -10 : 5) + (b === 0 ? -9 : 4) + (hash(x * 7 + y * 131) - .5) * 26; }));
export const paperGrain = () => (T.grain ||= tile(256, (x, y) => (hash(x * 13 + y * 57) - .5) * 14 + (hash((x >> 3) + (y >> 3) * 31) - .5) * 5));
export function weave(cv, a, x, y, w, h, s = 1) { const p = g.createPattern(cv, 'repeat'); p.setTransform(new DOMMatrix([s, 0, 0, s, x, y])); g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha *= a; g.fillStyle = p; g.fillRect(x, y, w, h); g.restore(); }

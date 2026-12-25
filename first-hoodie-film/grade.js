// The colours in the first tables were read from stills decoded with the BT.601 matrix, the reference is BT.709.
// GRADE undoes that for the whole picture; tru() gives the paint that ends up as the wanted colour after the grade.
const Y = [.299, .587, .114], CB = [0, 0, 1].map((v, i) => (v - Y[i]) / 1.772), CR = [1, 0, 0].map((v, i) => (v - Y[i]) / 1.402);
const M = [Y.map((v, i) => v + 1.5748 * CR[i]), Y.map((v, i) => v - .1873 * CB[i] - .4681 * CR[i]), Y.map((v, i) => v + 1.8556 * CB[i])];
export const GRADE = M.map((r) => [...r.map((v) => v.toFixed(5)), 0, 0].join(' ')).join(' ') + ' 0 0 0 1 0';
const Y7 = [.2126, .7152, .0722];
export function tru(r, g, b) {
  const y = Y7[0] * r + Y7[1] * g + Y7[2] * b, cb = (b - y) / 1.8556, cr = (r - y) / 1.5748;
  return [y + 1.402 * cr, y - .344136 * cb - .714136 * cr, y + 1.772 * cb].map((v) => Math.max(0, Math.min(255, v)));
}
export const css = (r, g, b, a = 1) => { const c = tru(r, g, b).map((v) => v.toFixed(1)); return `rgba(${c},${a})`; };

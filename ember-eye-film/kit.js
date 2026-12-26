// Shared by every scene. Positions are in the reference units, 1276x718 at 30 fps; the canvas is 1920x1080.
export const FPS = 30, W = 1276, H = 718, S = 1920 / 1276;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, seg = (f, a, b) => clamp((f - a) / (b - a));
export const smooth = (k) => k * k * (3 - 2 * k), out3 = (k) => 1 - (1 - k) ** 3, out5 = (k) => 1 - (1 - k) ** 5, in3 = (k) => k ** 3, inOut = (k) => (k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);
export const hash = (n, s = 0) => { const v = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
// measured path: track([[frame, value], ...], f), smooth between keys (monotone, never overshoots); values may be arrays
export function track(keys, f) {
  if (f <= keys[0][0]) return keys[0][1]; const n = keys.length - 1; if (f >= keys[n][0]) return keys[n][1];
  const i = keys.findIndex((k) => k[0] > f) - 1, one = (get) => {
    const d = (j) => (get(keys[j + 1][1]) - get(keys[j][1])) / (keys[j + 1][0] - keys[j][0]), m = (j) => { if (j === 0) return d(0); if (j === n) return d(n - 1); const a = d(j - 1), b = d(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
    const h = keys[i + 1][0] - keys[i][0], x = (f - keys[i][0]) / h, a = get(keys[i][1]), b = get(keys[i + 1][1]);
    return a * (1 + 2 * x) * (1 - x) ** 2 + m(i) * h * x * (1 - x) ** 2 + b * x * x * (3 - 2 * x) + m(i + 1) * h * x * x * (x - 1); };
  return Array.isArray(keys[0][1]) ? keys[0][1].map((_, c) => one((v) => v[c])) : one((v) => v);
}
export const layer = (w = 1920, h = 1080) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.c = c; return g; };
export const picture = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
export const font = async (family, src, weight = '100 900') => { const f = new FontFace(family, `url(${src})`, { weight }); document.fonts.add(await f.load()); };
export const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

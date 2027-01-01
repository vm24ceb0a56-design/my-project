// Shared helpers. Times are seconds; measured tables are written in frames of the 30 fps reference and read with `frames`.
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (k) => { k = clamp(k); return k * k * k * (k * (k * 6 - 15) + 10); };
export const outCubic = (k) => 1 - (1 - clamp(k)) ** 3;
export const outExpo = (k) => (1 - 2 ** (-10 * clamp(k))) / (1 - 2 ** -10);
export const inOut = (k) => { k = clamp(k); return k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2; };
export const cruise = (k, soft = .16) => { // steady speed with a soft start and a soft stop
  k = clamp(k); const v = 1 / (1 - soft);
  return k < soft ? v * k * k / (2 * soft) : k > 1 - soft ? 1 - v * (1 - k) ** 2 / (2 * soft) : v * (k - soft / 2);
};
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const noise = (x, seed = 0) => { const i = Math.floor(x), f = x - i; return lerp(hash(i + seed * 57), hash(i + 1 + seed * 57), f * f * (3 - 2 * f)); };

// Smooth curve through [[position, value], ...]; it never overshoots the keys.
export function key(x, K) {
  const n = K.length; if (x <= K[0][0]) return K[0][1]; if (x >= K[n - 1][0]) return K[n - 1][1];
  let i = 0; while (x > K[i + 1][0]) i++;
  const slope = (j) => (K[j + 1][1] - K[j][1]) / (K[j + 1][0] - K[j][0]);
  const tan = (j) => { if (j === 0) return slope(0); if (j === n - 1) return slope(n - 2); const p = slope(j - 1), q = slope(j); return p * q <= 0 ? 0 : 2 * p * q / (p + q); };
  const h = K[i + 1][0] - K[i][0], t = (x - K[i][0]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * K[i][1] + (t3 - 2 * t2 + t) * h * tan(i) + (3 * t2 - 2 * t3) * K[i + 1][1] + (t3 - t2) * h * tan(i + 1);
}
export const frames = (t, table) => key(t * 30, table);

export const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) });
const pool = {};
// A cleared, reusable canvas per name. Use the result before asking for the same name again.
export function layer(name, w, h, paint) {
  w = Math.ceil(w); h = Math.ceil(h);
  let c = pool[name]; if (!c || c.width !== w || c.height !== h) c = pool[name] = canvas(w, h);
  const x = c.getContext('2d'); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); paint(x); x.restore(); return c;
}
export const picture = (w, h, paint) => { const c = canvas(w, h); paint(c.getContext('2d'), w, h); return c; };
export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const mix = (a, b, k) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(lerp(v, q[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
export const rgba = (hex, a) => `rgba(${rgb(hex).join(',')},${clamp(a)})`;
export const at = (g, x, y, s, r, paint) => { g.save(); g.translate(x, y); if (r) g.rotate(r); if (Array.isArray(s)) g.scale(s[0], s[1]); else g.scale(s, s); paint(g); g.restore(); };
export const fade = (g, a, paint) => { if (a <= .003) return; g.save(); g.globalAlpha *= clamp(a); paint(g); g.restore(); };
export const pill = (g, x, y, w, h, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); };
// true pixel size of a canvas, image or video
export const sizeOf = (p) => [p.videoWidth || p.naturalWidth || p.width, p.videoHeight || p.naturalHeight || p.height];

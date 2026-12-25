// Real smoke from the smoke-and-slash-fx skill ("smolder"), rendered once to pictures and used two ways:
// smolder(): lit pure white and added as light, for impact frames. tones(): cut into flat ink tones, for the dust.
import { W, H, U, clamp } from './ink.js';
const NAMES = [...Array(6).keys()].flatMap((i) => [`burst${i}`, `full${i}`]).concat([...Array(5).keys()].map((i) => `jet${i}`), [...Array(17).keys()].map((i) => `low${String(i).padStart(2, '0')}`));
const PIC = {}; export const loaded = Promise.all(NAMES.map(async (n) => { const p = new Image(); p.src = `smoke/${n}.jpg`; await p.decode(); PIC[n] = p; }));
const c = new OffscreenCanvas(1280, 720), x = c.getContext('2d', { willReadFrequently: true });
const small = new OffscreenCanvas(320, 180).getContext('2d'), cache = new Map();
const edge = (i, f) => { const px = i % 1280, py = (i / 1280) | 0, k = clamp(Math.min(px, 1279 - px, (py < 360 ? py : 719 - py) * 1.3) / f); return k * k * (3 - 2 * k); };
function table(name, key, map, { soft = 0, fade = 0 } = {}) { // the picture with every grey turned into [colour, alpha]
  const id = name + key; if (cache.has(id)) return cache.get(id); x.globalCompositeOperation = 'copy'; if (soft) { small.drawImage(PIC[name], 0, 0, soft, soft * .5625); x.imageSmoothingQuality = 'high'; x.drawImage(small.canvas, 0, 0, soft, soft * .5625, 0, 0, 1280, 720); } else x.drawImage(PIC[name], 0, 0, 1280, 720); const im = x.getImageData(0, 0, 1280, 720), d = im.data, lut = Array.from({ length: 256 }, (_, v) => map(v / 255));
  for (let i = 0; i < d.length; i += 4) { const [r, g, b, a] = lut[d[i]]; d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = fade ? a * edge(i / 4, fade) : a; } const o = new OffscreenCanvas(1280, 720); o.getContext('2d').putImageData(im, 0, 0); if (cache.size > 14) cache.delete(cache.keys().next().value); cache.set(id, o); return o;
}
const place = (g, pic, { x, y, w, h, turn = 0, a = 1 }) => { g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(turn); g.imageSmoothingQuality = 'high'; g.drawImage(pic, -w / 2, -h / 2, w, h); g.restore(); };
/** White burning smoke. negative: black smoke. color: [r, g, b]. solid: hard ink edge, for silhouettes. */
export function smolder(g, name, o) { const c = o.color || (o.negative ? [6, 6, 7] : [252, 252, 250]), solid = o.solid || 0; place(g, table(name, c.join() + solid, (v) => { const k = clamp(solid ? (v - .4) / .08 : (v - .13) / .5); return [...c, 255 * k ** 1.15]; }, { fade: solid ? 0 : 120 }), o); }
const STEP = [[.2, 0, 0], [.36, 138, 150], [.52, 156, 190], [.68, 176, 215], [2, 196, 235]];
/** Flat tones with crisp edges. soft: how much shape is kept (picture width in dots), low = big calm shapes. dark: ink instead of light. */
/** sweep: x beyond which the smoke has already been blown away. */
export function tones(g, name, o) {
  const d = o.dark ? -92 : 0, pic = table(name, 't' + d, (v) => { const i = STEP.findIndex((s) => v < s[0]), [, c, a] = STEP[i]; const p = STEP[Math.max(0, i - 1)], e = i ? clamp((v - p[0]) / .012) : 1; return [c + d, c + d + 2, c + d + (o.dark ? 5 : 0), p[2] + (a - p[2]) * e]; }, { soft: o.soft || 44 });
  if (o.sweep == null) return place(g, pic, o); g.save(); g.beginPath(); const s = o.sweep; g.moveTo(-400, -60); g.lineTo(s + 70, -60); for (let i = 0; i <= 24; i++) { const y = -60 + i * 29; g.lineTo(s + 50 * Math.sin(i * .9 + s * .01) - (i % 2 ? 60 : 0), y); } g.lineTo(-400, 640); g.closePath(); g.clip(); place(g, pic, o); g.restore();
}

// Real smoke from the smoke-and-slash-fx skill ("smolder"), rendered once to pictures and used for impact frames:
// smolder(): lit pure white and added as light, for impact frames.
import { W, H, U, clamp } from './ink.js';
const NAMES = ['burst2', 'burst4', 'jet0', 'jet1', 'jet2', 'jet3', 'jet4'];
const PIC = {}; export const loaded = Promise.all(NAMES.map(async (n) => { const p = new Image(); p.src = `smoke/${n}.jpg`; await p.decode(); PIC[n] = p; }));
const c = new OffscreenCanvas(1280, 720), x = c.getContext('2d', { willReadFrequently: true });
const small = new OffscreenCanvas(320, 180).getContext('2d'), cache = new Map();
const edge = (i, f) => { const px = i % 1280, py = (i / 1280) | 0, k = clamp(Math.min(px, 1279 - px, (py < 360 ? py : 719 - py) * 1.3) / f); return k * k * (3 - 2 * k); };
const oval = (i) => { const k = clamp((1 - Math.hypot((i % 1280) / 640 - 1, ((i / 1280) | 0) / 360 - 1)) / .55); return k * k * (3 - 2 * k); };
function table(name, key, map, { soft = 0, fade = 0, round = false } = {}) { // the picture with every grey turned into [colour, alpha]
  const id = name + key; if (cache.has(id)) return cache.get(id); x.globalCompositeOperation = 'copy'; if (soft) { small.drawImage(PIC[name], 0, 0, soft, soft * .5625); x.imageSmoothingQuality = 'high'; x.drawImage(small.canvas, 0, 0, soft, soft * .5625, 0, 0, 1280, 720); } else x.drawImage(PIC[name], 0, 0, 1280, 720); const im = x.getImageData(0, 0, 1280, 720), d = im.data, lut = Array.from({ length: 256 }, (_, v) => map(v / 255));
  for (let i = 0; i < d.length; i += 4) { const [r, g, b, a] = lut[d[i]]; d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = round ? a * oval(i / 4) : fade ? a * edge(i / 4, fade) : a; } const o = new OffscreenCanvas(1280, 720); o.getContext('2d').putImageData(im, 0, 0); if (cache.size > 14) cache.delete(cache.keys().next().value); cache.set(id, o); return o;
}
const place = (g, pic, { x, y, w, h, turn = 0, a = 1 }) => { g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(turn); g.imageSmoothingQuality = 'high'; g.drawImage(pic, -w / 2, -h / 2, w, h); g.restore(); };
/** White burning smoke. round: melts into an oval, for small pictures whose sides would show. negative: black smoke. color: [r, g, b]. solid: hard ink edge, for silhouettes. */
export function smolder(g, name, o) { const c = o.color || (o.negative ? [6, 6, 7] : [252, 252, 250]), solid = o.solid || 0; place(g, table(name, c.join() + solid + (o.round ? 'o' : ''), (v) => { const k = clamp(solid ? (v - .4) / .08 : (v - .13) / .5); return [...c, 255 * k ** 1.15]; }, { fade: solid ? 0 : 120, round: o.round }), o); }

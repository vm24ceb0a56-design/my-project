// The film: the same four pieces, fed by a script instead of a hand. render(t) gives the same picture for the same t.
import { runner, hash } from './kit.js';
import * as wallet from './wallet.js';
import * as player from './player.js';
import * as ink from './ink.js';
import * as shop from './shop.js';

export const W = 1920, H = 1080, FIRST = 72, LAST = 268, FPS = 30;
// [module, first frame, scale, the reference point held in the middle of the picture]
const SHOTS = [
  { p: wallet, a: 72, b: 120, s: 1.5, x: 363.5, y: 640 },
  { p: player, a: 120, b: 144, s: 2, x: 376.3, y: 672 },
  { p: player, a: 144, b: 173, s: 2, x: 376.3, y: 672, zoom: 1.152 },
  { p: ink, a: 173, b: 213, s: 2, x: 360, y: 639 },
  { p: shop, a: 213, b: 268, s: 1.5, x: 359.5, y: 640 },
];
// One level of still noise, so wide soft shadows do not break into bands.
let noise = null;
function dither(g) {
  if (!noise) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), d = x.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const v = hash(i * .731) > .5 ? 255 : 0; d.data.set([v, v, v, Math.floor(hash(i * 1.37 + 9) * 5)], i * 4); } x.putImageData(d, 0, 0); noise = g.createPattern(c, 'repeat'); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = noise; g.fillRect(0, 0, W, H);
}
const runs = new Map();
const run = (p, a) => { const id = p.filmStart ? a : p.T0; const k = `${SHOTS.findIndex((s) => s.p === p)}:${id}`; if (!runs.has(k)) runs.set(k, runner(() => p.filmMake(a), p.filmStep, p.filmStart ? p.filmStart(a) : p.T0)); return runs.get(k); };
export const DUR = (LAST - FIRST) / FPS;
export function renderFilm(canvas, t) {
  player.MAX.samples = 40; const g = canvas.getContext('2d'), f = Math.min(FIRST + t * FPS, LAST - .01), q = SHOTS.find((s) => f < s.b - 1e-6), s = q.s * (q.zoom || 1);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.setTransform(s, 0, 0, s, W / 2 - q.x * s, H / 2 - q.y * s);
  const x0 = q.x - W / 2 / s, y0 = q.y - H / 2 / s;
  q.p.ground(g, x0, y0, x0 + W / s, y0 + H / s, f); q.p.draw(g, run(q.p, q.a)(f), f); player.MAX.samples = 8; dither(g);
}

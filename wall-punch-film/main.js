import { W, H, seg, smooth, rng } from './kit.js';
import { windup, glint, white, strike, dash, disc, dent, sparks, blast, settle } from './scenes.js';
const DUR = 6.7, g = document.getElementById('c').getContext('2d'), shot = new OffscreenCanvas(W, H), s = shot.getContext('2d');
const SHOTS = [[39, windup], [44, glint], [57, white], [83, strike], [91, dash], [109, disc], [133, dent], [147, sparks], [149, blast], [999, settle]];
const SHAKES = [[57, 26, 9], [85, 40, 6], [93, 22, 8], [125, 30, 6], [149, 46, 20]]; // from frame, pixels, frames it takes to calm down
function render(t) {
  const f = t * 30 + 1e-4; s.reset(); SHOTS.find(([end]) => f < end)[1](s, f);
  let dx = 0, dy = 0; for (const [at, size, calm] of SHAKES) if (f >= at) { const k = Math.exp(-(f - at) / calm * 3), r = rng(at * 9 + Math.floor(f)); dx += r(-1, 1) * size * k; dy += r(-1, 1) * size * k; }
  const z = Math.max(1, 1 + 2 * Math.max(Math.abs(dx) / W, Math.abs(dy) / H) + .002 * Math.sign(Math.round(Math.hypot(dx, dy)))) + .012 * smooth(seg(f, 0, 39)) * (f < 39 ? 1 : 0); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(shot, W / 2 - W * z / 2 + dx, H / 2 - H * z / 2 + dy, W * z, H * z);
}
Object.assign(window, { DUR, render, READY: true });

// 0 to 183 are the frames of the reference (30 a second). Each drawing is held for one frame of the 30, as in the original.
import { W, H, U, units, fill, rng, glow, WHITE } from './ink.js';
import { windup, burst, impact, strike, dash } from './scenes-a.js';
import { rings, hit, sparks, blast, settle } from './scenes-b.js';
import { loaded, smolder } from './smolder.js';
const DUR = 184 / 30, g = document.getElementById('c').getContext('2d');
const SHOTS = [[39, windup], [44, burst], [57, impact], [83, strike], [93, dash], [109, rings], [133, hit], [144, sparks], [149, blast], [999, settle]];
// smolder on top of the drawn light and ink
function extra(g, k) {
  if (k === 88) smolder(g, 'jet0', { x: 300, y: 384, w: 1050, h: 300 }); if (k === 91) smolder(g, 'jet1', { x: 200, y: 275, w: 1150, h: 330, a: .8 }); if (k === 92) smolder(g, 'jet2', { x: 210, y: 275, w: 1200, h: 340, a: .62 });
}
const SHAKES = [[57, 9, 7], [93, 6, 5], [125, 9, 5], [149, 16, 16]]; // from frame, size, frames until calm
function render(t) {
  const k = Math.min(183, Math.floor(t * 30 + 1e-3)); g.reset(); units(g); let dx = 0, dy = 0;
  for (const [at, size, calm] of SHAKES) if (k >= at) { const e = Math.exp(-(k - at) / calm * 2.6), r = rng(at * 9 + k); dx += r(-1, 1) * size * e; dy += r(-1, 1) * size * e; }
  g.translate(dx, dy); SHOTS.find(([end]) => k < end)[1](g, k); g.filter = 'none'; g.globalAlpha = 1; extra(g, k);
}
Object.assign(window, { DUR, render }); loaded.then(() => { window.READY = true; });

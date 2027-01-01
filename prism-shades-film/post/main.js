// Joins the film: opening, product pictures with their overlays, logo end. window.render(t) draws any moment, in any order.
import { FPS, S, font, layer, reset } from './kit.js';
import { drawPlate, shotAt, report } from './plates.js';
import * as open from './open.js';
import * as logo from './logo.js';
import { overlay } from './overlays.js';
await Promise.all([font('Inter Tight', '../fonts/inter-tight-latin-wght-normal.woff2'), font('Outfit', '../fonts/outfit-latin-wght-normal.woff2'), font('JetBrains Mono', '../fonts/jetbrains-mono-latin-wght-normal.woff2')]);
const FRAMES = 776, g = document.getElementById('c').getContext('2d', { willReadFrequently: true });
async function frame(f) {
  reset(g); g.fillStyle = '#ebebed'; g.fillRect(0, 0, 1920, 1080); g.scale(S, S);
  if (f < open.TO) return open.draw(g, f);
  if (f >= logo.FROM) return logo.draw(g, f);
  const [shot] = shotAt(f); await overlay(g, shot, f);
}
let queue = Promise.resolve();
window.DUR = FRAMES / FPS;
window.render = (t) => (queue = queue.catch(() => {}).then(() => frame(Math.min(FRAMES - .001, Math.max(0, t * FPS + 1e-6)))));
window.takeReport = () => { const r = [...report]; report.clear(); return r; };
window.READY = true;

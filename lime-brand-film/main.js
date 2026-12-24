// Picks the scene for a moment and averages several moments inside the shutter, so motion blur grows and fades with the speed.
import { use, canvas, S, W, H } from './kit.js';
import { SCENES, shutter, samples } from './cut.js';
import { FRAMES, FPS, HARD_CUTS } from './times.js';
const out = document.getElementById('c').getContext('2d');
const layer = canvas(W * S, H * S).getContext('2d'), sum = canvas(W * S, H * S).getContext('2d', { colorType: 'float16' });
function scene(f, ctx) {
  use(ctx); ctx.setTransform(S, 0, 0, S, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  const s = SCENES.find(([, end]) => f < end) || SCENES[SCENES.length - 1]; s[2](f);
}
const inside = (x, f) => HARD_CUTS.reduce((v, c) => (f >= c ? Math.max(v, c) : Math.min(v, c - .001)), x);
window.DUR = FRAMES / FPS;
window.render = (t) => {
  const f = Math.min(t * FPS, FRAMES - .5), n = samples(f), open = shutter(f);
  if (n === 1) { scene(f, out); return; }
  sum.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < n; i++) {
    scene(Math.max(0, inside(f + ((i + .5) / n - .5) * open, f)), layer);
    sum.globalAlpha = 1 / (i + 1); sum.drawImage(layer.canvas, 0, 0);
  }
  out.setTransform(1, 0, 0, 1, 0, 0); out.globalAlpha = 1; out.drawImage(sum.canvas, 0, 0);
};
await Promise.all(['100 20px Inter', '900 20px Inter', 'italic 700 20px Inter', '900 condensed 20px Archivo'].map((f) => document.fonts.load(f)));
window.READY = true;
if (location.hash === '#play') { const t0 = performance.now(); const go = () => { window.render(((performance.now() - t0) / 1000) % window.DUR); requestAnimationFrame(go); }; go(); }

// The film. Each scene draws on its own clear layer; layers are stacked by z, so one scene can open a hole onto the next.
import { FPS, S, layer, font } from './kit.js';
const FILES = ['light', 'prompt', 'wall', 'laptop'], only = new URLSearchParams(location.search).get('only'), scenes = [];
await font('Inter Tight', 'fonts/inter-tight-latin-wght-normal.woff2');
for (const name of FILES) if (!only || only.split(',').includes(name)) { try { scenes.push(...(await import(`./scenes/${name}.js`)).scenes); } catch (e) { throw new Error(`${name}: ${e.message}`); } }
scenes.sort((a, b) => (a.z || 0) - (b.z || 0)); for (const s of scenes) await s.load?.();
const g = document.getElementById('c').getContext('2d'), L = layer(), on = (s, f) => f >= s.from - 1e-6 && f < s.to - 1e-6;
const reset = (c) => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.globalCompositeOperation = 'source-over'; c.shadowBlur = 0; };
window.DUR = 447 / FPS;
window.renderRef = async (f) => { reset(g); g.fillStyle = '#000'; g.fillRect(0, 0, 1920, 1080);
  for (const s of scenes) if (on(s, f)) { reset(L); L.clearRect(0, 0, 1920, 1080); L.save(); L.scale(S, S); await s.draw(L, f); L.restore(); reset(L); g.drawImage(L.c, 0, 0); } };
window.covers = (t) => scenes.some((s) => on(s, t * FPS)); window.render = (t) => window.renderRef(t * FPS); window.READY = true;

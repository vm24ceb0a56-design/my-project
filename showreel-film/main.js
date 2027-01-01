// The film: scenes in reference frames, with holds where the film stays longer than the reference did.
import { FPS, S } from './kit.js';
const FILES = ['title', 'claude', 'warm', 'cards'], only = new URLSearchParams(location.search).get('only'), scenes = [];
for (const name of FILES) if (!only || only === name) { try { scenes.push(...(await import(`./scenes/${name}.js`)).scenes); } catch (e) { throw new Error(`${name}: ${e.message}`); } }
scenes.sort((a, b) => a.from - b.from); await document.fonts.load('500 20px Inter'); for (const s of scenes) await s.load?.();
const c = document.getElementById('c'), g = c.getContext('2d'), HOLD = [[305, 317, 44]]; // [from, to, frames it lasts here]
const toRef = (n) => { let add = 0; for (const [a, b, len] of HOLD) { if (n < a + add) break; if (n < a + add + len) return a + (n - a - add) * (b + 1 - a) / len; add += len - (b + 1 - a); } return n - add; };
window.DUR = (733 + HOLD.reduce((v, [a, b, l]) => v + l - (b + 1 - a), 0)) / FPS;
window.renderRef = async (f) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, 1920, 1080);
  const s = scenes.find((v) => f >= v.from - 1e-6 && f < v.to - 1e-6); if (!s) return; g.save(); g.scale(S, S); await s.draw(g, f); g.restore(); };
window.covers = (t) => scenes.some((v) => toRef(t * FPS) >= v.from - 1e-6 && toRef(t * FPS) < v.to - 1e-6); window.render = (t) => window.renderRef(toRef(t * FPS)); window.READY = true;

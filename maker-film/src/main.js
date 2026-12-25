// Scene list and clock. window.render(t) draws the same picture for the same t.
import { use, g, save } from './kit.js';
import { init as pictures } from './assets.js';
import { specimen } from './specimen.js';
import { macro } from './macro.js';
import { wipe } from './wipe.js';
import { cards } from './cards.js';
import { run, sum } from './type.js';
import { duel, xray, paperIcon, characters } from './switch.js';
import { facio } from './facio.js';
const SCENES = [[0, specimen], [27, macro], [51, wipe], [64, cards], [118, run], [133, sum], [145, duel], [156, xray], [160, paperIcon], [162, characters], [167, duel], [178, facio]];
export async function init() {
  await pictures(); const ctx = document.getElementById('c').getContext('2d'); use(ctx); window.DUR = 6.7;
  window.render = (t) => { const f = Math.max(0, Math.min(200.6, t * 30)); let draw = specimen; for (const [a, s] of SCENES) if (f >= a - 1e-4) draw = s; ctx.setTransform(1.5, 0, 0, 1.5, 0, 0); ctx.globalAlpha = 1; ctx.setLineDash([]); ctx.imageSmoothingQuality = 'high'; save(() => draw(f)); };
}
void g;

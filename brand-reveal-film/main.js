// Timeline. Scene functions take the reference frame number f (30 fps); fast moments are averaged over sub-frames (motion blur).
import { W, H, use, lin, g, canvas, layer, seg } from './kit.js';
import { opening, endcard, lights, lockTo } from './open.js';
import { gradient } from './camera.js';
import { iconBg, icon, iconToDock, dockScene } from './icon.js';
import { alpha, key, wipeMask } from './kit.js';
import { slogan } from './slogan.js';
import { cards } from './cards.js';
import { typeface } from './typeface.js';
import { pattern } from './pattern.js';
import { mockups, SHUTTER } from './handover.js';
import { hall } from './mock-hall.js';
const DUR = 852 / 30, stage = document.getElementById('c').getContext('2d'), buf = canvas(W, H), bx = buf.getContext('2d');
// soft diagonal wipe: draw a, then b through the moving mask
const wipeTint = (p, w, c) => { const x = .84, y = -.54; g.fillStyle = lin(x * (p - w), H + y * (p - w), x * (p + w * .4), H + y * (p + w * .4), [0, c + '0)'], [.5, c + '.8)'], [1, c + '0)']); g.fillRect(0, 0, W, H); };
const wipe = (a, b, p, soft, tint) => { a(); if (p > 0) { if (tint) wipeTint(p + soft * .32, soft, tint); layer(b, () => wipeMask(p, soft)); } };
const WIPE1 = [[142.2, -150], [143, 480], [144, 1340], [145, 1960], [146, 2500]], WIPE2 = [[327.2, -250], [328, 230], [329, 1010], [330, 1880], [331, 2600]];
function scene(f) {
  if (f < 96.5) return opening(f);
  if (f < 102) { gradient(Math.min(f, 98)); alpha(seg(f, 96.8, 100.8) ** .8, () => iconBg(f)); lights(f); if (f > 98.4) { alpha(1 - seg(f, 99.8, 100.9), () => lockTo(f)); icon(f); if (f < 100) alpha(1 - seg(f, 98.8, 100), () => lockTo(f)); } else lockTo(f); return; }
  if (f < 112.8) return iconToDock(f);
  if (f < 146) return wipe(() => dockScene(f), () => slogan(f), key(f, WIPE1), 460);
  if (f < 191) return slogan(f);
  if (f < 266) return cards(f);
  if (f < 331) return wipe(() => typeface(f), () => pattern(f), key(f, WIPE2), 440, 'rgba(205,212,168,');
  if (f < 363.4) return pattern(f, () => hall(Math.max(f, 362)));
  if (f < 812) return mockups(f);
  return endcard(f);
}
// [from, to, shutter in frames (a number, or keys where it fades), samples]
const BLUR = [[0, 1.4, .6, 4], [6.6, 9, .5, 3], [63, 72.5, .7, 8], [96, 104, .3, 4], [111, 117, .35, 5], [121, 141, [[121, 0], [123, .06], [128, .08], [133, .24], [135, .24], [138, .12], [141, 0]], 6], [145.6, 150, .4, 4], [161.6, 168.5, .4, 4], [180.3, 183.4, .4, 6], [187.5, 193.6, .3, 4], [207.5, 214, .22, 6], [219.7, 226.4, .22, 6], [231.4, 237, .2, 6], [242.4, 244.8, .4, 4], [246, 254.5, .25, 6], [259.6, 266, .2, 5], [266.4, 269.5, .4, 5], [286.6, 293.5, .4, 5], [305.6, 314, .4, 4], [356.6, 363.4, .25, 5], ...SHUTTER];
function frame(f) { const c = buf.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; use(c); c.save(); scene(f); c.restore(); }
window.DUR = DUR;
window.render = (t) => {
  const f = Math.min(t * 30, 851.99), b = BLUR.find((q) => f >= q[0] && f <= q[1]), n = b ? b[3] : 1, open = b ? (Array.isArray(b[2]) ? key(f, b[2]) : b[2]) : 0; stage.globalAlpha = 1;
  for (let i = 0; i < n; i++) { frame(Math.max(0, f + ((i + .5) / n - .5) * open)); stage.globalAlpha = 1 / (i + 1); stage.drawImage(buf, 0, 0); }
};

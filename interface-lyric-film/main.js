// Timeline. `f` is the reference frame (20 a second); every scene draws itself for any f.
import { W, H, S, BG, cl, txt, tw, mono, fill } from './kit.js';
import { CAPTIONS } from './story.js';
import { drawType } from './type.js';
import { drawFind } from './find.js';
import { drawPhotos } from './photos.js';
import { drawRings } from './rings.js';
import { drawCamera } from './camera.js';
import { drawBoard } from './board.js';
import { drawBig } from './big.js';
import { drawLine } from './line.js';
import { drawChat } from './chat.js';
import { drawTear } from './tear.js';
const cv = document.getElementById('c'), g = cv.getContext('2d', { willReadFrequently: true });
window.DUR = 18.7;
const lightPage = (f) => (f < 21.5) || (f >= 84 && f < 110.6) || (f >= 158 && f < 204) || (f >= 222 && f < 323);
function caption(f) {
  let s = ''; for (const [t, c] of CAPTIONS) if (f >= t) s = c; if (!s) return;
  const F = mono(9.6, 700), x = 480, y = 654;
  if (f >= 72 && f < 84 || lightPage(f) || (f >= 119 && f < 157)) { g.font = F; g.lineJoin = 'round'; g.lineWidth = 1.5; g.strokeStyle = '#30302d'; g.strokeText(s, x - tw(s, F) / 2, y); }
  txt(g, s, x, y, F, '#fbfbf8', { align: 'center' });
}
export function draw(f) {
  g.setTransform(S, 0, 0, S, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.globalCompositeOperation = 'source-over'; fill(g, BG);
  if (f < 33.8) drawType(g, f);
  if (f >= 30.4 && f < 72) drawFind(g, f);
  if (f >= 72 && f < 84) drawPhotos(g, f);
  if (f >= 84 && f < 114.9) drawRings(g, f);
  if (f >= 111.2 && f < 158) drawCamera(g, f);
  if (f >= 158 && f < 211) drawBoard(g, f);
  if (f >= 211 && f < 222) drawBig(g, f);
  if (f >= 222 && f < 268) drawLine(g, f);
  if (f >= 268 && f < 321) drawChat(g, f);
  if (f >= 321) drawTear(g, f, (q, u) => drawChat(q, u));
  caption(f);
}
window.render = (t) => draw(t * 20 + 1e-6);
await Promise.all(['600 20px Tight', '400 20px Tight', '900 20px Tight', '700 20px Mono', 'italic 500 20px Play'].map((s) => document.fonts.load(s)));
for (const m of [import('./photos.js'), import('./camera.js'), import('./board.js')]) (await m).prepare?.();
window.READY = true;
if (!navigator.webdriver) { const t0 = performance.now(), hold = new URLSearchParams(location.search).get('t'); (function tick() { window.render(hold !== null ? +hold : ((performance.now() - t0) / 1000) % window.DUR); requestAnimationFrame(tick); })(); }

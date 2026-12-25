// Cut list in reference frames (30 fps) and the compositor. window.render(t) draws time t in seconds.
import { use, W, H, canvas, lerp } from './kit.js';
import { intro, bigMark } from './intro.js';
import { gridLine, names, identity, wall } from './type.js';
import { platform, tower } from './glass.js';
import { laptop } from './three3d.js';
import { laptopScreen } from './screens.js';
import { mesh, bento, fonts, banner, circle, border } from './cards.js';
import { mosaic, finale } from './outro.js';
import { g } from './kit.js';
export const FPS = 30, END = 1516;
const CUTS = [[0, intro], [130, bigMark], [176, (f) => g.drawImage(laptop(f, laptopScreen(f)), 0, 0)], [381, gridLine], [429, platform], [527, names], [656, mesh], [797, identity], [856, bento], [962, fonts], [979, banner], [1107, circle], [1156, (f) => { tower(f); border(f); }], [1220, wall], [1321, mosaic], [1379, finale]];
// true motion blur: the mean of sub-frames over the shutter
const BLUR = [[995, 997, 6, .8], [1137, 1147, 14, .9], [1183, 1190, 6, .3]]; // first, last, sub-frames, shutter: only where the reference smears
const C = document.getElementById('c'), M = C.getContext('2d'), S = canvas(W, H), K = S.getContext('2d');
C.width = W; C.height = H;
function paint(f, c) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.globalCompositeOperation = 'source-over'; c.shadowColor = 'transparent'; let i = CUTS.length - 1; while (f < CUTS[i][0]) i--; use(c); c.save(); CUTS[i][1](f); c.restore(); }
window.DUR = END / FPS;
window.render = (t) => {
  const f = Math.min(END - .01, t * FPS + 1e-6), b = BLUR.find(([a, z]) => f >= a && f < z); paint(f, M); if (!b) return;
  const lo = Math.max(...CUTS.map((c) => c[0]).filter((c) => c <= f)); // never blur across a cut
  for (let j = 1; j < b[2]; j++) { paint(Math.max(lo, f - b[3] * j / b[2]), K); M.save(); M.setTransform(1, 0, 0, 1, 0, 0); M.globalAlpha = 1 / (j + 1); M.drawImage(S, 0, 0); M.restore(); }
};

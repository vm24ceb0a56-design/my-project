// Scene 1 (frames 0-49): blue-lit closed visor in a hood, slogan and lockup. The mark flies out of the lockup and fills the frame.
import { g, W, H, at, key, rect, poly, blob, lin, rad, glow, txt, F, sprite, blur, img, line, rr, canvas } from './kit.js';
import { buildHead } from './head.js';
import { mark, word, MW } from './brand.js';
import { T } from './timing.js';
const HR = 1.5; let back, face;
export function buildHero() {
  const head = buildHead(1512, 1512);
  // face with the hood's edge cut over it
  face = sprite(760, H + 40, HR, () => {
    g.translate(-540, 20); img(head, 560, 0, 720, 720);
    g.save(); g.globalCompositeOperation = 'source-atop';
    rect(540, -20, 800, 780, lin(560, 0, 1280, 0, [0, 'rgba(0,0,6,.0)'], [1, 'rgba(0,0,8,.10)']));
    rect(540, 560, 800, 200, lin(0, 560, 0, 740, [0, 'rgba(0,4,14,0)'], [1, 'rgba(0,4,14,.62)']));
    rect(540, -20, 800, 240, lin(760, 40, 790, 180, [0, 'rgba(0,0,6,.75)'], [1, 'rgba(0,0,6,0)']));
    g.restore();
    const hood = () => { g.beginPath(); g.moveTo(546, -40); g.lineTo(560, 60); g.lineTo(600, 46); g.quadraticCurveTo(640, 46, 760, 62); g.quadraticCurveTo(1030, 92, 1320, 172); g.lineTo(1320, -40); g.closePath(); };
    blur(9, () => { hood(); g.fillStyle = 'rgba(0,0,3,.9)'; g.fill(); }); blur(1.6, () => { hood(); g.fillStyle = '#000001'; g.fill(); });
  });
  back = sprite(W, H, HR, () => {
    rect(0, 0, W, H, lin(0, 0, 640, 720, [0, '#010114'], [.5, '#01021a'], [1, '#02041e']));
    g.globalAlpha = .55; glow(560, 640, 420, '#001e30', 1); g.globalAlpha = 1;
    // the hood's far side: nearly black, with one faint blue seam
    const cloth = () => { g.beginPath(); g.moveTo(540, -30); g.bezierCurveTo(528, 180, 566, 380, 612, 470); g.bezierCurveTo(660, 560, 690, 650, 694, 740); g.lineTo(900, 740); g.lineTo(900, -20); g.closePath(); };
    blur(14, () => { cloth(); g.fillStyle = 'rgba(0,0,2,.95)'; g.fill(); });
    g.save(); cloth(); g.clip(); rect(500, -20, 420, 780, '#000001'); g.restore();
    const seam = () => { g.beginPath(); g.moveTo(596, 440); g.bezierCurveTo(632, 508, 676, 590, 692, 740); }; g.lineCap = 'round';
    blur(5, () => { seam(); g.strokeStyle = 'rgba(10,55,102,.5)'; g.lineWidth = 9; g.stroke(); }); blur(1, () => { seam(); g.strokeStyle = 'rgba(24,84,143,.30)'; g.lineWidth = 1.4; g.stroke(); });
  });
}
export function hero(f) {
  img(back);
  const pan = 5 - .5 * f, HT = 97; word(154 + pan, 425, HT, '#fafcfd');
  const z = 1 - (f - 20) * .00068; at(960, 350, z, () => img(face, 540 - 960, -20 - 350, 760, H + 40));
  const fs = F(600, 42.5); txt('Smaller steps.', 68, 104, fs, '#f4f7fb', -.9); txt('Bigger plans.', 68, 149, fs, '#f4f7fb', -.9);
  // the zoom is aimed so that the disc ends up over the whole frame
  const w = key(f, T.markW), h = w / MW, x = key(f, T.markX), y = key(f, T.markY), k = Math.max(0, Math.min(1, (w - 250) / 900));
  mark(x + k * .435 * h - k * 140, y, h, '#fbfdfd');
}

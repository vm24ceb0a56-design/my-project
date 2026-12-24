// 211-221: one huge word lying in perspective; its letters grow heavier from left to right, then it snaps small and flat.
import { W, H, key, keys, seg, lerp, sans, tw, txt, canvas, homog, quad, cl } from './kit.js';
import { BIG } from './story.js';
// corners of the x-height band: top left, top right, bottom right, bottom left
const Q = [[211, 276, 292, 704, 304, 698, 424, 274, 410], [211.4, 230, 262, 750, 314, 730, 450, 210, 386], [212, 94, 156, 874, 347, 835, 560, 48, 352], [213, 44, 102, 1010, 352, 950, 655, -4, 333], [214, 20, 74, 1060, 350, 1000, 690, -30, 318], [215, 12, 62, 1085, 345, 1015, 705, -44, 300], [216, 8, 60, 1090, 345, 1022, 712, -48, 298], [217, 12, 65, 1080, 345, 1012, 700, -42, 303], [218, 20, 78, 1045, 345, 980, 680, -28, 320], [219, 46, 102, 990, 345, 925, 640, 2, 340], [220, 92, 152, 962, 346, 880, 575, 44, 350], [220.5, 190, 236, 800, 326, 760, 486, 164, 370], [221, 296, 302, 638, 306, 632, 396, 298, 393], [222, 300, 303, 650, 306, 646, 396, 300, 394]];
const WG = [[[211, 380], [212, 520], [214, 440], [220, 440], [221, 380]], [[211, 380], [212, 440], [214, 480], [220, 480], [221, 440]], [[211, 380], [212, 410], [213, 640], [220, 690], [221, 880]], [[211, 380], [212, 460], [213, 760], [214, 800], [221, 880]], [[211, 380], [212, 600], [213, 860], [214, 900], [221, 880]]];
const T = canvas(1500, 560), PX = 300, BASE = 420;
export function drawBig(g, f) {
  g.fillStyle = f < 211.6 ? '#070706' : '#0c0c0b'; g.fillRect(0, 0, W, H);
  const q = T.getContext('2d'); q.clearRect(0, 0, 1500, 560); let x = 60; const x0 = x;
  [...BIG].forEach((c, i) => { const F = sans(key(f, WG[i]), PX); txt(q, c, x, BASE, F, '#f2f2f1'); x += tw(c, F, 0) - 7; });
  const v = keys(f, Q), h = homog([[v[0], v[1]], [v[2], v[3]], [v[4], v[5]], [v[6], v[7]]]), xh = PX * .546, U = (px) => (px - x0) / (x - x0), V = (py) => (py - (BASE - xh)) / xh, w = Math.ceil(x + 40);
  const c = [[0, 0], [w, 0], [w, 560], [0, 560]].map(([a, b]) => h(U(a), V(b)).slice(0, 2));
  g.save(); g.globalAlpha = key(f, [[211, .03], [211.4, .35], [211.8, 1]]); quadPart(g, c, w); g.restore();
}
const M = canvas(1500, 560); // the letters, cropped to the word
function quadPart(g, c, w) { if (M.width !== w) M.width = w; const m = M.getContext('2d'); m.clearRect(0, 0, w, 560); m.drawImage(T, 0, 0); quad(g, M, c, 16); }

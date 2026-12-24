// 111-157: the disc is a camera shutter. It drops to the bottom, a viewfinder falls in, two presses, then a zoom blur away.
import { W, H, key, seg, cl, lerp, at, alpha, disc, rr, fill, sans, txt, tw, layer, put, S, canvas, lin } from './kit.js';
import { ICON } from './icons.js';
import { drawDesk, exposure, prepare as deskPics, VW } from './desk.js';
let VIEW; export function prepare() { deskPics(); VIEW = canvas(VW * 2, VW * 2); }
// whole camera shrinks a step at each press, about (480, 365)
const Z = [[136, 1], [136.4, .985], [137, .932], [145, .928], [145.5, .915], [146, .874], [151, .877], [154, .88], [155, .866], [156, .803], [157, .592], [158, .22]];
const CY = [[114.8, 374], [115, 375], [116, 386], [117, 409], [118, 520], [119, 580], [120, 603], [121, 614], [122, 623], [123, 629], [124, 633.5], [125, 636], [126, 638]];
const RW = [[114.8, 90], [115, 89], [116, 78], [117, 71], [118, 64], [119, 58], [120, 55], [121, 52.5], [122, 51], [124, 49.5], [126, 48.5], [135, 48.2], [136, 41], [136.6, 36], [137, 38], [138, 46], [139, 48.3], [145, 48], [146, 42], [147, 35.5], [148, 45], [149, 48.3]];
const RO = [[114.8, 90], [116, 78.5], [117, 75.5], [118, 69.5], [119, 65], [120, 62.5], [121, 61.5], [123, 60.3], [126, 59.5]];
const SIDE = [[111.4, 218], [112, 210], [113, 198], [114, 192], [115, 187], [116, 180], [117, 173], [118, 158], [119, 144.5], [120, 140], [121, 137], [122, 134], [124, 131], [126, 130]];
// viewfinder: half width, half height, centre y, corner radius as a share of the half width
const HW = [[113, 60], [114, 80], [115, 100], [116, 120], [117, 146], [118, 184], [119, 207], [120, 213], [121, 217], [122, 218.5], [126, 219.5]];
const VY = [[113, -84], [114, -80], [115, -76], [116, -62], [117, -35], [118, 110], [119, 204], [120, 238], [121, 261], [122, 276], [123, 285], [124, 291], [125, 297], [126, 300], [129, 302]];
const VR = [[117, 1], [118, .97], [119, .77], [120, .66], [121, .61], [122, .585], [125, .565]];

function view(g, f) {
  const h = key(f, HW), cy = key(f, VY); if (cy + h < 0) return;
  const q = VIEW.getContext('2d'); q.setTransform(2, 0, 0, 2, 0, 0); q.globalAlpha = 1; drawDesk(q, f);
  g.save(); rr(g, 480 - h, cy - h, h * 2, h * 2, h * key(f, VR)); g.fillStyle = '#000'; g.fill(); g.clip(); const e = exposure(f); g.filter = `brightness(${key(f, [[114, .9], [119, 1.02], [136, 1.02], [137, .96]]) + e * .62}) contrast(${1.05 + e * .1}) saturate(${.82 - e * .2})`; g.drawImage(VIEW, 480 - h, cy - h, h * 2, h * 2); g.restore();
  rr(g, 480 - h, cy - h, h * 2, h * 2, h * key(f, VR)); g.lineWidth = 1; g.strokeStyle = 'rgba(120,120,90,.22)'; g.stroke();
}
function ui(g, f) {
  view(g, f);
  if (f > 122.4) { // title grows from its middle letters outwards
    const s = 'New find', F = sans(600, 17.5), y = key(f, [[122.4, 0], [123, 12], [124, 22], [125, 34], [126, 41], [129, 47]]), w = tw(s, F, 0), n = key(f, [[122.4, .5], [124, 1.2], [126, 2.4], [128, 3.6], [129, 4.6]]); let x = 480 - w / 2;
    [...s].forEach((c, i) => { const cw = tw(c, F, 0), a = cl(n - Math.abs(i - 3.5)) * seg(f, 122.4, 124.4); alpha(g, a, () => txt(g, c, x, y, F, '#f4f4f2')); x += cw; });
    const k = seg(f, 124.6, 128); alpha(g, k, () => { at(g, 480 - lerp(208, 201, k), y - 4, .55 + .45 * k, 0, () => ICON.cross(g, '#f4f4f2')); at(g, 480 + lerp(204, 200, k), y - 4, .55 + .45 * k, 0, () => ICON.tiles(g, '#f4f4f2')); });
  }
  if (f >= 114.8) { const y = key(f, CY); disc(g, 480, y, key(f, RO), '#59636a'); disc(g, 480, y, key(f, RW), '#f4f4f4'); }
  const y = f < 114.8 ? key(f, [[111, 364], [113, 367], [114, 369], [114.8, 374]]) : key(f, CY), sx = key(f, SIDE), r = key(f, [[111.3, 0], [112, 27], [113, 34], [114, 37], [117, 38], [119, 34], [126, 33]]), on = seg(f, 111.3, 112);
  for (const [k, ic] of [[-1, 'flashOff'], [1, 'turn']]) { disc(g, 480 + sx * k, y, r, '#12130f'); at(g, 480 + sx * k, y, r / 33 * .98 * on, 0, () => ICON[ic](g, '#eceeea')); }
}
export function drawCamera(g, f) {
  if (f >= 114.8) fill(g, '#0c0c0b');
  const z = key(f, Z), zoomed = (q, k) => at(q, 480, 365, k, 0, () => { q.translate(-480, -365); ui(q, f); });
  if (f < 156.05) return zoomed(g, z);
  // rushes away: radial blur, sharp in the middle
  const q = layer('cam'); zoomed(q, z); const m = layer('camM'), str = key(f, [[156, 0], [157, .2], [158, .5]]), n = 22; m.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const k = 1 + str * (i / (n - 1) - .7); m.save(); m.globalAlpha = 1 / n; m.translate(480, 330); m.scale(k, k); m.translate(-480, -330); m.drawImage(q.canvas, 0, 0, W, H); m.restore(); }
  m.globalCompositeOperation = 'source-over'; put(g, m, 0, 1 - seg(f, 157.2, 158) * .6);
}

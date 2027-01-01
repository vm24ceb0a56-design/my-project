// The dark room: "Ready to Build" with the emblem, the glowing tile that opens from it, and the row of tiles.
import { key, keys, seg, lerp, cl, smooth, out3, alpha, at, rr, grad, txt, sheet } from './kit.js';
import { word } from './type.js';
import { emblem, big } from './marks.js';
const GROW = [[676.4, .60], [678, .673], [679, .72], [680, .777], [681, .836], [682, .881], [683, .911], [684, .933], [685, .955], [686, .967], [687, .977], [688, .985], [690, .996], [694, 1], [710, 1], [711.5, .996], [713, .965], [714, .93], [715, .885], [716, .83]];
const EYE = [[676.4, .72], [678, .765], [679, .79], [680, .82], [681, .87], [682, .915], [683, .94], [684, .955], [686, .978], [690, 1], [720, 1]], TILT = [[676.4, -.17], [678, -.16], [681, -.13], [682, -.07], [683, 0], [684, .05], [685, .072], [687, .055], [690, .01], [693, 0]];
export function ready(g, f) {
  if (f > 717.4) return; const a = seg(f, 676.3, 677.8), out = 1 - seg(f, 713.4, 716.6), s = key(f, GROW), drop = 5 * (1 - seg(f, 678, 690)) + 13 * seg(f, 711.5, 716) ** 1.4;
  alpha(g, a, () => { g.save(); g.shadowColor = 'rgba(255,250,255,.40)'; g.shadowBlur = 14;
    alpha(g, out, () => at(g, 480.6, 197 + drop, s, () => word(g, 'Ready to Build', -134.5, 16.4, 51, { width: 269, weight: 520, ink: '#f7f6f8', blur: 3 * (1 - seg(f, 676, 681)) + 2.4 * seg(f, 712, 716) })));
    alpha(g, 1 - seg(f, 715.4, 717.4), () => emblem(g, 480.5, 299 - 3 * (1 - seg(f, 678, 690)), key(f, EYE) * .912, { ink: '#f7f6f8', tilt: key(f, TILT), turn: -1.4 * (1 - out3(seg(f, 676, 700))) + f * .012, moon: lerp(-2.6, 2.5, smooth(seg(f, 676, 697))) + .010 * (f - 697) }));
    g.restore(); });
}
const ITEMS = [['compass', 'Studio ops'], ['palette', 'Design'], ['rocket', 'Product'], ['horn', 'Marketing']];
const SIZE = [[712.4, 8, 20, 254], [713, 13, 44, 256], [714, 26, 92, 262], [715, 62, 142, 266], [715.6, 118, 180, 267], [716, 160, 206, 267.6], [717, 212, 234, 268], [718, 232, 247, 268], [719, 240, 254, 268], [720, 247, 259, 268], [722, 253, 259, 268], [725, 254.5, 255, 268.4], [733, 250, 251, 268.5], [752, 246, 246, 269], [756, 244, 244, 269], [758, 238, 238, 269.6], [760, 229, 229, 268], [761, 217, 217, 262], [762, 200, 200, 248], [763, 180, 180, 226]];
const SHIFT = [[732.6, 0], [733.4, 4], [734, 18], [735, 92], [736, 203], [737, 329], [738, 442], [739, 552], [740, 631], [741, 704], [742, 762], [743, 808], [744, 843], [745, 871], [746, 892], [747, 908], [748, 919], [749, 926], [750, 930], [753, 932.5], [763, 930]];
const SHOW = [0, [[733.4, 0], [734, .15], [735, .6], [736, 1]], [[735.8, 0], [736.4, .25], [737, .7], [738, 1]], [[738, 0], [738.5, .25], [739, .65], [740.2, 1]]]; // tiles fade in while they already slide
const HALO = sheet(840, 840); { const h = HALO; h.scale(2, 2); h.filter = 'blur(26.4px)'; h.fillStyle = '#fff'; rr(h, 64, 64, 292, 292, 82); h.fill(); h.filter = 'none'; }
export function glowTiles(g, f) {
  if (f < 712.4 || f > 763) return; const [w, h, y] = keys(f, SIZE), shift = key(f, SHIFT), pitch = 309, gone = 1 - smooth(seg(f, 759.9, 761.8)), pale = smooth(seg(f, 734, 746));
  ITEMS.forEach(([ic, name], i) => {
    const x = 480.5 + i * pitch - shift; if (x < -200 || x > 1200) return; const a = (i ? key(f, SHOW[i]) : 1) * gone;
    alpha(g, a * seg(f, 712.4, 713.6), () => {
      const r = Math.min(60 * Math.min(w, h) / 250, w / 2, h / 2), grow = Math.min(1, w / 250);
      g.save(); g.globalAlpha *= .64 * grow ** .5 + (f < 716 ? .08 : 0); g.drawImage(HALO.canvas, x - w * 1.0 * .84, y - h * .84, w * 1.68, h * 1.68); g.restore();
      rr(g, x - w / 2, y - h / 2, w, h, r); g.fillStyle = grad(g, x - w / 2, y - h / 2, x + w / 2, y + h / 2, [0, i === 2 ? '#f6f5f2' : '#ffffff'], [.5, '#ffffff'], [1, pale > .5 ? '#f3f2f3' : '#fbfafc']); g.fill(); g.lineWidth = 1.2; g.strokeStyle = 'rgba(255,255,255,.95)'; g.stroke();
      const k = (i ? 1 : smooth(seg(f, 720, 724.5))) * (1 - smooth(seg(f, 758, 760.8))), s = Math.min(w, h) / 250; alpha(g, k, () => { big(g, ic, x, y - 8 * s, 72 * s, '#1c1b1f'); txt(g, name, x, y + 48 * s, 17 * s, '#77757c', 500, 'center', .1); });
    });
  });
}

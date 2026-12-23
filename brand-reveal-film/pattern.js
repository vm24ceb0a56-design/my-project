// 328-363: the outlined marks draw in along the diagonal, an orange wave crosses them, one mark grows into a window on the billboard.
import { g, W, at, seg, cl, lerp, key, alpha, mesh, img, layer, lin } from './kit.js';
import { C } from './colors.js';
import { MARK, trace, mark } from './logo.js';
const A = mesh(C.patA), B = mesh(C.patB), D = mesh(C.patC);
const ZOOM = [[330, 1.066], [336, 1.04], [341, 1.018], [345, 1.006], [350, 1], [363, .992]], INK = 'rgba(232,226,208,.95)';
const PIN = [.36, .72]; // the point of the left arc that stays put while the window grows
const WIN = [[355.6, 60], [356, 62], [357, 80], [358, 134], [359, 250], [360, 520], [361, 1240], [362, 3100], [363, 6200], [363.6, 9000]];
// orange at the top right, yellow toward the lower left
const warm = (i, j, x, y, r) => { const k = cl(j / 6 * .75 + (1 - i / 9) * .4), c = (a, b) => `rgb(${a.map((v, n) => Math.round(lerp(v, b[n], k))).join()})`; return lin(x - r, y - r, x + r, y + r, [0, c([244, 178, 118], [246, 206, 122])], [.5, c([246, 186, 114], [249, 211, 120])], [1, c([240, 176, 124], [242, 202, 126])]); };
export function pattern(f, scene) {
  img(A); alpha(seg(f, 336, 345), () => img(B)); alpha(seg(f, 349, 357), () => img(D));
  const z = key(f, ZOOM), y3 = 536 + (z - 1) * 450, r = 60 * z;
  for (let j = -1; j < 8; j++) for (let i = -1; i < 14; i++) {
    const x = 960 + (i - 6) * 150 * z, y = y3 + (j - 3) * 143 * z, d = i + j, e = i + 1.25 * j; if (x < -90 || x > W + 90) continue;
    const p = seg(f, 329.7 + e / 2.3, 333.7 + e / 2.3); if (p <= 0) continue; const hero = i === 6 && j === 3;
    const on = seg(f, 344.9 + d / 2, 346.1 + d / 2), k = on * (1 - seg(f, 350.6 + d * .46, 351.8 + d * .46));
    if (hero ? f > 352 : k > 0) alpha(hero ? seg(f, 352, 354.4) : k, () => mark(x, y, r, hero ? lin(0, y - r, 0, y + r, [0, '#f8662a'], [.5, '#ff9428'], [1, '#ffb63a']) : warm(i, j, x, y, r)));
    g.strokeStyle = k > .5 ? 'rgba(250,206,150,.9)' : INK;
    if (p < 1) { g.lineWidth = 3; g.lineJoin = 'round'; trace(1, p ** .8, x, y, r); trace(-1, p ** .8, x, y, r); } else at(x, y, r, () => { g.lineWidth = 3 / r; g.stroke(MARK); });
  }
  if (f > 355.8 && scene) { const h = key(f, WIN); layer(scene, () => mark(960 + PIN[0] * (h - 60), 532 - PIN[1] * (h - 60), h, '#000'), 1); if (f < 359.6) alpha(.9, () => mark(960, y3, r * .62, '#ffc046')); }
}

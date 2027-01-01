// Scene 3 (96-140): blue and navy halves, each with the mark. Offsets come from the push in and the push up.
import { W, H, key, img, mesh, lin, at } from './kit.js';
import { mark, MW } from './brand.js';
import { T } from './timing.js';
let blue, navy;
export const buildSplit = () => {
  blue = mesh(['0124f3 002afa 002cfc 0031fc', '0125f7 002bf9 0032fb 0136fa', '0029f9 0130f8 0137f7 013df5', '012bfb 0131f9 003ff2 0044f6', '002dfd 0133fc 003ef7 0048fa', '002ffe 0236fe 013ff9 0247fb']);
  navy = mesh(['000b2d 010929 000825 000824', '010b31 010d31 00092e 000828', '010d36 000d36 010b35 00072a', '010b37 010b35 000c31 000a2c']);
};
export function split(f, dy = 0) {
  const bx = key(f, T.p1Blue), sx = 640 + key(f, T.p1Split), h = key(f, T.splitW) / MW * .98;
  if (bx < W) { img(blue, bx, dy, Math.max(1, sx - bx + 1), H); mark(325 + bx, 357 + dy, h, '#fafcfb'); }
  if (sx < W) { img(navy, sx, dy, 641, H); shade(sx + 317, 356 + dy, h); }
}
// the gradient lives in the mark's own box, so it moves with it
const shade = (x, y, h) => at(x, y, h, () => mark(0, 0, 1, lin(-.95, .5, .95, -.5, [0, '#01d7f3'], [.38, '#03a6f5'], [.72, '#0281fa'], [1, '#0251fc'])));

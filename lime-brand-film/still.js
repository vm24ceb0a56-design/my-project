// Small still-life pictures that stand where the original showed portraits: vases, plants, bowls and lamps.
import { g, box, lin, rad, group, rgba, hash } from './kit.js';
const blob = (x, y, rx, ry, c, r = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, 7); g.fillStyle = c; g.fill(); };
// a fan of broad leaves rising out of a vase mouth; cx, cy is the middle of the fan
export function plume(cx, cy, rx, ry, dark, light, n = 90, seed = 1) {
  const by = cy + ry * 1.25, m = Math.round(n / 5);
  for (let i = 0; i < m; i++) {
    const a = -1.5708 + ((i * 7 % m) / (m - 1) - .5) * 2.5, l = 1.9 + .5 * hash(seed + i * 3.3), x = cx + Math.cos(a) * rx * l * .82, y = by + Math.sin(a) * ry * l, nx = Math.sin(a) * rx * .24, ny = -Math.cos(a) * ry * .24, mx = (cx + x) / 2, my = (by + y) / 2 - ry * .1;
    g.beginPath(); g.moveTo(cx, by); g.quadraticCurveTo(mx + nx, my + ny, x, y); g.quadraticCurveTo(mx - nx, my - ny, cx, by); g.fillStyle = hash(seed + i * 7.9) > .6 ? light : dark; g.fill();
    g.strokeStyle = 'rgb(255 236 214 / .16)'; g.lineWidth = rx * .02; g.beginPath(); g.moveTo(cx, by); g.quadraticCurveTo(mx, my, x, y); g.stroke();
  }
}
export function vase(cx, top, w, h, a, b, c) { // lit from the left
  g.beginPath(); g.moveTo(cx - w * .24, top); g.bezierCurveTo(cx - w * .2, top + h * .2, cx - w * .55, top + h * .26, cx - w * .5, top + h * .56); g.bezierCurveTo(cx - w * .46, top + h * .82, cx - w * .3, top + h, cx - w * .24, top + h);
  g.lineTo(cx + w * .24, top + h); g.bezierCurveTo(cx + w * .3, top + h, cx + w * .46, top + h * .82, cx + w * .5, top + h * .56); g.bezierCurveTo(cx + w * .55, top + h * .26, cx + w * .2, top + h * .2, cx + w * .24, top); g.closePath();
  g.fillStyle = lin(cx - w * .5, 0, cx + w * .5, 0, [0, b], [.3, a], [.65, b], [1, c]); g.fill(); blob(cx, top, w * .24, w * .05, c);
}
export function leaves(cx, cy, r, dark, light, n = 60, seed = 3) {
  for (let i = 0; i < n; i++) { const a = hash(seed + i * 2.3) * 6.283, d = Math.sqrt(hash(seed + i * 4.1)) * r * .82, s = r * (.16 + hash(seed + i * 6.7) * .16); blob(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .92, s, s * .42, hash(seed + i * 9.1) > .55 ? light : dark, a + .6); }
}
export function bowl(cx, y, w, h, a, c) { g.beginPath(); g.moveTo(cx - w / 2, y); g.bezierCurveTo(cx - w * .48, y + h, cx + w * .48, y + h, cx + w / 2, y); g.closePath(); g.fillStyle = lin(cx - w / 2, 0, cx + w / 2, 0, [0, a], [1, c]); g.fill(); blob(cx, y, w / 2, h * .13, c); }
// ready pictures, each filling w x h
export const PICS = {
  sky(w, h) { box(lin(0, 0, w, h, [0, '#8fd4f5'], [.45, '#e9fbff'], [1, '#c8ecfa']), 0, 0, w, h); g.filter = `blur(${w * .02}px)`; blob(w * .2, h * .3, w * .2, h * .08, '#ffffff'); blob(w * .86, h * .5, w * .2, h * .1, '#fff'); g.filter = 'none'; vase(w * .5, h * .4, w * .5, h * .7, '#e8a57e', '#b96a45', '#6b3320'); plume(w * .5, h * .25, w * .24, h * .2, '#1d120e', '#6b4632', 110, 4); },
  amber(w, h) { box(lin(0, 0, w, 0, [0, '#4a1c0e'], [.35, '#a3522a'], [.7, '#e8b06a'], [1, '#c98548']), 0, 0, w, h); g.filter = `blur(${w * .012}px)`; for (let i = 0; i < 5; i++) box(i % 2 ? '#3a140b' : '#c56b33', 0, h * (.03 + i * .055), w * .42, h * .03); g.filter = 'none'; bowl(w * .54, h * .42, w * .42, h * .5, '#f0b68e', '#8a4526'); plume(w * .54, h * .34, w * .19, h * .2, '#170a08', '#4a261a', 90, 9); },
  slate(w, h) { box(lin(0, 0, w, h, [0, '#8d93a6'], [.5, '#4a4f63'], [1, '#1b1d2b']), 0, 0, w, h); vase(w * .52, h * .42, w * .56, h * .66, '#38426e', '#1c2344', '#0b0e22'); plume(w * .52, h * .26, w * .22, h * .19, '#a7745a', '#d9a988', 80, 12); },
  teal(w, h) { box(lin(0, 0, w, h, [0, '#6fa7ab'], [.5, '#3f7a80'], [1, '#234a50']), 0, 0, w, h); vase(w * .5, h * .5, w * .62, h * .6, '#8c5230', '#5a2f1a', '#2c150c'); plume(w * .5, h * .3, w * .25, h * .22, '#2a1510', '#7a4a34', 90, 21); },
  butter(w, h) { box(lin(0, 0, w, h, [0, '#f3e6a8'], [1, '#dcc270']), 0, 0, w, h); vase(w * .5, h * .5, w * .66, h * .6, '#e0503c', '#b02a24', '#651010'); plume(w * .5, h * .3, w * .24, h * .21, '#5a2c18', '#a9663c', 90, 31); },
  fern(w, h) { // a potted shrub in front of an out-of-focus garden
    box(lin(0, 0, w, h, [0, '#5d8a66'], [.4, '#3f6f58'], [1, '#16301f']), 0, 0, w, h); g.filter = `blur(${w * .05}px)`;
    for (const [x, y, r, c] of [[.12, .2, .2, '#24452f'], [.36, .06, .14, '#a8cfd0'], [.84, .16, .2, '#6fa6b8'], [.1, .62, .12, '#d3cf5a'], [.18, .8, .14, '#7f9a3c'], [.92, .62, .16, '#86a65a'], [.66, .1, .12, '#2d5638'], [.9, .88, .2, '#1b3a2a']]) blob(w * x, h * y, w * r, h * r, c);
    g.filter = 'none'; vase(w * .52, h * .56, w * .36, h * .5, '#d9d2c8', '#a89c90', '#5e544c'); leaves(w * .5, h * .34, w * .36, '#0f2216', '#3d6b36', 130, 41); plume(w * .5, h * .34, w * .2, h * .2, '#16301c', '#6d9448', 70, 43);
  },
  blue(w, h) { box(lin(0, 0, w, 0, [0, '#1f6fe0'], [.5, '#3c8cf2'], [1, '#1560cc']), 0, 0, w, h); vase(w * .5, h * .44, w * .2, h * .62, '#f2e4d6', '#c9b09c', '#7a5f50'); plume(w * .5, h * .27, w * .1, h * .22, '#20130f', '#5a3a2c', 90, 51); },
};

// A phone lying on its side of the light: four invented apps on a sparkling dark wallpaper. 1280 px coordinates of reference frame 250.
import { poly, box, line, lin, rad, rng, text, rr, clip } from '../kit.js';
import { plate, lay, inside } from '../tex.js';
import { MARK, NAME } from '../brand.js';

// Screen plane: x runs right, y runs down and to the left. One icon is a 100 x 100 rounded square.
export const PLANE = { ax: 3.06, ay: -.02, bx: -.87, by: 2.72 };
export const onPlane = (g, x, y, fn) => { g.save(); g.transform(PLANE.ax, PLANE.ay, PLANE.bx, PLANE.by, x, y); fn(); g.restore(); };
export const SLOT = [613.5, 325]; // top-left corner of the brand's icon

const caption = (g, s, x, y) => { g.save(); g.transform(1, -.012, -.27, 1, x, y); text(g, s, 0, 0, 46, 470, '#f3f3f1', { ls: .005 }); g.restore(); };
const tileShape = (g, c) => rr(g, 0, 0, 100, 100, 23, c);
const inTile = (g, fn) => { g.save(); g.beginPath(); g.roundRect(0, 0, 100, 100, 23); g.clip(); fn(); g.restore(); };

export function brandIcon(g) { tileShape(g, lin(g, 0, 0, 100, 100, [[0, '#fffff4'], [1, '#f6faf0']])); g.save(); g.translate(27.5, 23); g.scale(.45, .45); g.fillStyle = '#0c0c0e'; g.fill(MARK); g.restore(); }
function dials(g) { // grey: a ribbed dial
  tileShape(g, lin(g, 0, 0, 60, 100, [[0, '#f4f5f8'], [1, '#b9bbcc']])); g.translate(50, 50);
  g.fillStyle = '#3f4047'; g.beginPath(); g.arc(0, 0, 42, 0, 6.3); g.fill(); g.fillStyle = '#d4d6df';
  for (let i = 0; i < 48; i++) { g.save(); g.rotate(i * Math.PI / 24); g.fillRect(-1, -40, 2, i % 4 ? 6 : 11); g.restore(); }
  g.fillStyle = lin(g, -26, -26, 26, 26, [[0, '#eef0f5'], [1, '#a9abba']]); g.beginPath(); g.arc(0, 0, 25, 0, 6.3); g.fill(); g.fillStyle = '#4a4b53'; g.beginPath(); g.arc(0, 0, 19, 0, 6.3); g.fill(); g.fillStyle = '#dcdee7'; g.beginPath(); g.arc(0, 0, 14.5, 0, 6.3); g.fill();
  g.save(); g.rotate(.62); g.fillStyle = '#3f4047'; g.beginPath(); g.roundRect(-2, -24, 4, 20, 2); g.fill(); g.restore();
}
function sketch(g) { // blue: three stacked steps
  tileShape(g, lin(g, 0, 0, 0, 100, [[0, '#19a0ff'], [1, '#0064fb']])); g.fillStyle = '#eef8ff'; [[18, 66, 64], [32, 47, 50], [46, 28, 36]].forEach(([x, y, w]) => { g.beginPath(); g.roundRect(x, y, w, 12, 6); g.fill(); });
}
function wander(g) { // a sand-coloured valley: two slopes, a low sun and a dotted trail
  inTile(g, () => { box(g, 0, 0, 100, 100, lin(g, 0, 0, 0, 100, [[0, '#ffd9b0'], [1, '#f7a77c']])); g.fillStyle = '#fff6e4'; g.beginPath(); g.arc(68, 36, 13, 0, 6.3); g.fill(); poly(g, [[0, 100], [0, 58], [34, 30], [82, 100]], '#c4513f'); poly(g, [[26, 100], [70, 54], [100, 78], [100, 100]], '#6d2b46'); });
  g.fillStyle = '#ffe9cf'; [[20, 86], [30, 77], [38, 67], [40, 55]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 3.1, 0, 6.3); g.fill(); });
}
function tunes(g) { // violet: a row of sound bars
  tileShape(g, lin(g, 0, 0, 40, 100, [[0, '#b27bff'], [1, '#6a43f5']])); g.fillStyle = '#f4eeff'; [[62, 30, 46], [76, 18, 64], [48, 40, 28], [34, 26, 50], [20, 42, 22]].forEach(([x, y, h]) => { g.beginPath(); g.roundRect(x, y, 8, h, 4); g.fill(); });
}
function sparkle(g) {
  const r = rng(77); for (let i = 0; i < 24000; i++) { const x = -84 + r() * 1320, y = -84 + r() * 860, near = Math.exp(-(((x - 760) / 330) ** 2) - ((y - 210) / 300) ** 2), a = (.24 + .6 * near) * r() ** 1.5 * 1.6; if (a < .05) continue; g.fillStyle = r() > .4 ? `rgba(255,240,212,${a.toFixed(2)})` : `rgba(205,206,212,${a.toFixed(2)})`; const s = .55 + 1.7 * r() ** 3 + near * .4; g.beginPath(); g.arc(x, y, s, 0, 6.3); g.fill(); }
}
function body(g) {
  // Room behind, metal rim, black border: all lean by the same slant.
  box(g, -84, -84, 1400, 860, lin(g, 1150, 300, 1330, 700, [[0, '#dfe8f4'], [1, '#f6feff']]));
  poly(g, [[-84, -84], [1432, -84], [1290, 330], [1156, 720], [1128, 800], [-84, 800]], lin(g, 1040, 380, 1240, 450, [[0, '#8f8f98'], [.16, '#d9dadf'], [.34, '#c9c9d0'], [.6, '#bdbbca'], [.86, '#d8d9e2'], [1, '#a4a3b0']]));
  g.save(); g.globalAlpha = .5; for (let i = 0; i < 26; i++) line(g, [[1284 + i * 4, -84], [952 + i * 5.2, 800]], i % 3 ? 'rgba(255,255,255,.22)' : 'rgba(90,88,104,.22)', 1.2); g.restore();
  poly(g, [[-84, -84], [1267, -84], [1230, 14], [962, 730], [930, 800], [-84, 800]], '#17171b'); poly(g, [[-84, -84], [1252, -84], [1218, 6], [948, 730], [918, 800], [-84, 800]], '#0b0b0d'); line(g, [[1267, -84], [962, 730], [936, 800]], 'rgba(255,255,255,.75)', 2.6);
  g.save(); g.strokeStyle = 'rgba(70,68,82,.8)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(1052, 730); g.bezierCurveTo(1072, 660, 1088, 612, 1100, 596); g.bezierCurveTo(1112, 578, 1130, 592, 1130, 618); g.bezierCurveTo(1130, 654, 1108, 700, 1098, 730); g.stroke(); g.restore();
  const S = [[-84, -84], [1204, -84], [1170, 8], [896, 730], [872, 800], [-84, 800]]; poly(g, S, '#211f1d');
  inside(g, S, () => { g.fillStyle = rad(g, 790, 220, 430, [[0, 'rgba(118,106,88,.72)'], [.5, 'rgba(80,72,60,.38)'], [1, 'rgba(30,28,26,0)']]); g.fillRect(-84, -84, 1400, 900); lay(g, 'fine', .3, 'overlay', 1.2); sparkle(g); g.filter = 'blur(26px)'; poly(g, [[880, 170], [1300, -60], [1300, 800], [760, 800], [930, 420]], 'rgba(12,12,16,.72)'); g.filter = 'none'; });
}
export const phone = plate('phone', [-130, -130, 2080, 1200], 1.3, (g) => {
  g.save(); g.scale(1.5, 1.5); body(g);
  const at = (x, y, fn) => { g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 14; g.shadowOffsetY = 5; onPlane(g, x, y, () => { tileShape(g, '#333'); }); g.restore(); onPlane(g, x, y, () => fn(g)); };
  at(143, 332, dials); at(336, -132, sketch); at(806, -140, wander); at(-108, -124, tunes);
  caption(g, 'Dials', 104, 672); caption(g, 'Sketch', 262, 208); caption(g, 'Wander', 744, 200); caption(g, 'Tunes', -100, 214); caption(g, NAME, 560, 668);
  // The empty slot the brand's icon will drop into.
  onPlane(g, ...SLOT, () => { tileShape(g, 'rgba(8,8,9,.86)'); g.strokeStyle = 'rgba(214,216,222,.28)'; g.lineWidth = .8; g.stroke(); }); g.restore();
});

// Original marks: the Hexlo cube, the Lowmoon emblem, the folder tile and the line icons.
import { alpha, at, rr, grad, shadow, lerp, seg, smooth, out3, cl } from './kit.js';
export const NAME = 'Hexlo', STUDIO = ['Designed', 'By', 'Lowmoon', 'Studio'];
const poly = (p, P) => { P.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); };
const CUBE = (() => { // 164 x 172, dark side on the right, an arch cut from the front
  const body = new Path2D(), holes = new Path2D(), glyph = new Path2D();
  poly(body, [[7, 36], [48, 7], [157, 12], [157, 130], [126, 164], [7, 160]]);
  poly(holes, [[24, 33], [52, 15], [140, 19], [121, 37]]);
  poly(holes, [[14, 47], [118, 51], [118, 154], [14, 150]]);
  glyph.moveTo(36, 66); glyph.lineTo(54, 66.6); glyph.lineTo(54, 91); glyph.bezierCurveTo(60, 85, 67, 83, 73, 83.4); glyph.bezierCurveTo(88, 84, 97, 94, 97, 110); glyph.lineTo(97, 136); glyph.lineTo(79, 135.4); glyph.lineTo(79, 112); glyph.bezierCurveTo(79, 103, 74, 99, 67.5, 99); glyph.bezierCurveTo(59, 99, 54, 105, 54, 113); glyph.lineTo(54, 134.6); glyph.lineTo(36, 134); glyph.closePath();
  return { body, holes, glyph };
})();
export function cube(g, x, y, s = 1, { ink = '#18171b', face = '#f4f2f5', squeeze = 1, sweep = -1 } = {}) { // x, y = centre
  g.save(); g.translate(x, y); g.scale(s * squeeze, s); g.translate(-82, -86); g.lineJoin = 'round';
  let c = ink; if (sweep > -.5 && sweep < 1.5) { c = g.createLinearGradient(-20, 190, 184, 0); for (let i = 0; i <= 12; i++) { const b = Math.exp(-(((i / 12 - sweep) / .16) ** 2)); const v = (a) => Math.round(lerp(a, 226, b * .92)); c.addColorStop(i / 12, `rgb(${v(24)},${v(23)},${v(27)})`); } }
  g.fillStyle = c; g.strokeStyle = c; g.lineWidth = 13; g.fill(CUBE.body); g.stroke(CUBE.body);
  g.fillStyle = face; g.strokeStyle = face; g.lineWidth = 8; g.fill(CUBE.holes); g.stroke(CUBE.holes); g.fillStyle = c; g.strokeStyle = c; g.lineWidth = 2; g.fill(CUBE.glyph); g.stroke(CUBE.glyph); g.restore();
}
// emblem: a lens with two points, a ring in three parts, and a moon that keeps turning inside. 197 x 131
const LENS = new Path2D('M-98.5 0C-79 -3 -67 -16 -56 -33A65.5 65.5 0 0 1 56 -33C67 -16 79 -3 98.5 0C79 3 67 16 56 33A65.5 65.5 0 0 1 -56 33C-67 16 -79 3 -98.5 0Z');
export function emblem(g, x, y, s, { ink = '#18171b', turn = 0, moon = 0, squeeze = 1, tilt = 0, skew = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(tilt); g.transform(1, skew, 0, 1, 0, 0); g.scale(s * squeeze, s); g.fillStyle = ink; g.strokeStyle = ink;
  const p = new Path2D(LENS); p.moveTo(54, 0); p.arc(0, 0, 54, 0, Math.PI * 2, true); g.fill(p, 'evenodd');
  g.lineWidth = 12.5; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0, 0, 39.6, turn + i * 2.0944 + .1, turn + (i + 1) * 2.0944 - .1); g.stroke(); }
  g.rotate(moon); const m = new Path2D(); m.arc(0, 0, 23, .62, Math.PI * 2 - .62); m.arc(14.6, 0, 14.2, Math.PI * 2 - 1.93, 1.93, true); m.closePath(); g.fill(m); g.beginPath(); g.arc(14.6, 0, 6, 0, 7); g.fill(); g.restore();
}
// the glossy folder tile, 205 across: dark back, a fan of white cards with the cube, a glass pocket in front
export function folder(g, fan = 1, press = 0) {
  const R = 102.5; g.save();
  shadow(g, (c) => rr(c, -R + 8, -R + 14, 189, 189, 28), 34, 26, 'rgba(40,34,52,.34)');
  g.save(); g.beginPath(); g.roundRect(-R, -R, 205, 205, [32, 32, 9, 9]); g.clip();
  g.fillStyle = grad(g, 0, -R, 0, R, [0, '#58565b'], [.34, '#86848a'], [.7, '#c4c2c7'], [1, '#dddbe0']); g.fillRect(-R, -R, 205, 205);
  g.fillStyle = grad(g, -R, -R, R, 0, [0, 'rgba(255,255,255,.18)'], [.45, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,.14)']); g.fillRect(-R, -R, 205, 205); g.restore();
  g.save(); g.beginPath(); g.rect(-R - 40, -R - 60, 285, 262); g.clip();
  for (let i = 0; i < 5; i++) { // from the back card to the front card
    const k = i / 4, a = lerp(-.56, -.15, k) * fan + lerp(-.02, -.11, k) * (1 - fan);
    g.save(); g.translate(lerp(-4, 20, k), lerp(4, 13, k)); g.rotate(a); g.translate(0, -8 * k);
    shadow(g, (c) => rr(c, -72, -72, 144, 144, 33), 9, 4, 'rgba(50,46,60,.30)');
    rr(g, -72, -72, 144, 144, 33); g.fillStyle = grad(g, -66, -66, 40, 66, [0, '#ffffff'], [1, '#f1eff3']); g.fill(); g.lineWidth = 1.1; g.strokeStyle = 'rgba(120,117,126,.55)'; g.stroke();
    if (i === 4) { rr(g, -65, -65, 130, 130, 28); g.strokeStyle = 'rgba(150,147,156,.45)'; g.lineWidth = .9; g.stroke(); g.save(); g.rotate(.15); shadow(g, (c) => rr(c, -26, -30, 62, 62, 8), 12, 8, 'rgba(30,26,40,.42)'); cube(g, 5, -4, .46, { face: '#fbfafc' }); g.restore(); }
    g.restore();
  }
  g.restore(); // glass pocket: higher on the left, stepping down on the right
  const P = new Path2D(); P.moveTo(-R, -25); P.quadraticCurveTo(-R, -30, -R + 6, -30); P.lineTo(-R + 18, -30); P.bezierCurveTo(-60, -30, -50, 19, -10, 19); P.lineTo(R - 6, 19); P.quadraticCurveTo(R, 19, R, 25); P.lineTo(R, R - 8); P.quadraticCurveTo(R, R, R - 8, R); P.lineTo(-R + 8, R); P.quadraticCurveTo(-R, R, -R, R - 8); P.closePath();
  g.fillStyle = grad(g, 0, -30, 0, R, [0, 'rgba(236,234,240,.50)'], [.5, 'rgba(214,212,219,.34)'], [1, 'rgba(200,198,206,.62)']); g.fill(P);
  g.save(); g.clip(P); g.fillStyle = grad(g, -R, 0, R, 90, [.1, 'rgba(255,255,255,0)'], [.3, 'rgba(255,255,255,.34)'], [.42, 'rgba(255,255,255,.05)'], [.6, 'rgba(255,255,255,0)']); g.fillRect(-R, -40, 205, 150); g.restore();
  g.lineWidth = 1.8; g.strokeStyle = grad(g, -R, -30, R, R, [0, 'rgba(255,255,255,.98)'], [.5, 'rgba(255,255,255,.62)'], [1, 'rgba(255,255,255,.95)']); g.stroke(P); g.restore();
}
export function pointer(g, x, y, s = 1, r = 0, { a = 1, blur = 0 } = {}) { // tip at x, y
  alpha(g, a, () => { g.save(); if (blur > .2) g.filter = `blur(${blur}px)`; g.translate(x, y); g.rotate(r); g.scale(s * 1.35, s * 1.35); const p = (c) => { c.beginPath(); c.moveTo(0, 0); c.lineTo(9.4, 24); c.lineTo(0, 19.4); c.lineTo(-9.4, 24); c.closePath(); };
    shadow(g, p, 8, 5, 'rgba(30,26,40,.42)'); p(g); g.fillStyle = grad(g, -8, 0, 8, 20, [0, '#4a484f'], [.5, '#1a191d'], [1, '#0d0c10']); g.fill(); g.lineJoin = 'round'; g.lineWidth = 1.1; g.strokeStyle = 'rgba(255,255,255,.72)'; g.stroke(); g.restore(); });
}
// line icons on a 16 grid (small ones) and a 64 grid (tile ones); `f` parts are filled
const I = {
  board: 'M2 3h12v10H2zM6 3v10M10 3v10', table: 'M2 3h12v10H2zM2 7h12M7 3v10', list: 'M2 4h2M6 4h8M2 8h2M6 8h8M2 12h2M6 12h8', line: 'M2 4h6M5 8h7M8 12h6', cal: 'M2.5 3.5h11v10h-11zM2.5 6.5h11M5.5 2v3M10.500 2v3', grid: 'M2.500 2.500h4.500v4.500H2.500zM9 2.500h4.500v4.500H9zM2.500 9h4.500v4.500H2.500zM9 9h4.500v4.500H9z',
  search: 'M11 7a4 4 0 1 1-8 0a4 4 0 1 1 8 0M10 10l4 4', clock: 'M14 8a6 6 0 1 1-12 0a6 6 0 1 1 12 0M8 4.500v4l2.500 1.500', gear: 'M10.200 8a2.200 2.200 0 1 1-4.400 0a2.200 2.200 0 1 1 4.400 0M8 2v2M8 12v2M2 8h2M12 8h2M3.800 3.800l1.400 1.400M10.800 10.800l1.400 1.400M12.200 3.800l-1.400 1.400M5.200 10.800l-1.400 1.400', house: 'M2.500 7.500L8 3l5.500 4.500V13.500h-11zM6.500 13.500v-4h3v4', team: 'M8 7a2.300 2.300 0 1 1-4.600 0a2.300 2.300 0 1 1 4.600 0M2 13c0-5 7.400-5 7.400 0M10 5a2 2 0 1 1 1.500 3.500M11 9.500c2 0 3 1.500 3 3.500',
  up: 'M8 13V3M4 7l4-4 4 4', person: 'M10.500 5.500a2.500 2.500 0 1 1-5 0a2.500 2.500 0 1 1 5 0M3 14c0-6 10-6 10 0', ring: 'M13.500 8a5.500 5.500 0 1 1-11 0a5.500 5.500 0 1 1 11 0', target: 'M14 8a6 6 0 1 1-12 0a6 6 0 1 1 12 0M10 8a2 2 0 1 1-4 0a2 2 0 1 1 4 0', plus: 'M8 3v10M3 8h10', down: 'M4 6l4 4 4-4', side: 'M6 4l4 4-4 4', chat: 'M2.500 3h11v8H8l-3 2.500V11H2.500zM5 6h6M5 8.500h4', info: 'M14 8a6 6 0 1 1-12 0a6 6 0 1 1 12 0M8 7.500V11M8 5v.5', star: 'M8 2l1.800 4 4.200.4-3.200 2.800 1 4.300L8 11.300l-3.800 2.200 1-4.300L2 6.400 6.200 6z', doc: 'M4 2h5l3.500 3.500V14H4zM9 2v3.500h3.500M6 8.500h4.500M6 11h4.500', lock: 'M4 7.500h8V14H4zM5.500 7.500V5a2.500 2.500 0 0 1 5 0v2.500', check: 'M3 8.500l3.500 3.500L13 4.500'
};
const cache = new Map(), path = (d) => { if (!cache.has(d)) cache.set(d, new Path2D(d)); return cache.get(d); };
export function icon(g, name, x, y, s, color, w = 1.25) { g.save(); g.translate(x, y); g.scale(s / 16, s / 16); g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = color; g.stroke(path(I[name])); g.restore(); }
const BIG = {
  compass: { s: 'M55 36a23 23 0 1 1-46 0a23 23 0 1 1 46 0M50 36a18 18 0 1 1-36 0a18 18 0 1 1 36 0M41 25l-5.500 14.500L23 47l5.500-14.500zM32 20.500v3M32 48.500v3M16.500 36h3M44.500 36h3', f: 'M35.500 7a3.500 3.500 0 1 1-7 0a3.500 3.500 0 1 1 7 0M34 36a2 2 0 1 1-4 0a2 2 0 1 1 4 0' },
  palette: { s: '', f: 'M31 9C16 9 5 19 5 32c0 13 10 22 22 22 5 0 6-3 5-6-2-5 1-9 7-9h9c7 0 11-4 11-11C59 17 47 9 31 9zM21 24a4 4 0 1 1-8 0a4 4 0 1 1 8 0M33 18a4 4 0 1 1-8 0a4 4 0 1 1 8 0M46 21a4 4 0 1 1-8 0a4 4 0 1 1 8 0M20 38a4.500 4.500 0 1 1-9 0a4.500 4.500 0 1 1 9 0' },
  rocket: { s: 'M38 6c10 9 12 23 5 37l-20-6C24 22 28 12 38 6zM22 30c-6 2-9 7-9 15l10-4M45 36c4 4 5 9 2 16l-8-6M36 21a4.500 4.500 0 1 0 .1 0M24 45c-4 3-5 6-4 9M30 47c-3 4-3 7-1 10M36 48c0 4 1 6 4 8', f: 'M23 38l20 6-3 5-18-5z' },
  horn: { s: 'M12 20c-5 9-4 20 3 28L42 40 34 13zM19 23c-3 6-2 13 2 18M4 14l5 3M2 28l6 0M5 43l5-3', f: 'M34 13l22 6c4 4 5 11 2 16l-16 5zM38 42l10-3 3 15-8 2z' },
  tools: { s: 'M10 56L40 24M14 60L44 28M40 24c-3-8 2-15 10-15l-5 7 5 5 7-5c1 8-6 14-13 12M8 16l12-9 8 3 3 6-9 8-6-4-4 3zM10 56l4 4', f: 'M24 24l5-5 28 31-6 6z' },
  piece: { s: 'M8 18l24-10 24 10v28L32 56 8 46zM32 28v28M8 18l24 10 24-10', f: 'M8 18l24 10v9c-4-3-8 0-8 4s4 7 8 5v10L8 46zM41 24l5-2c0 4 5 4 5-2l5-2v11c-4 0-5 6 0 6v11l-10 4v-9c-6 2-7-6 0-7v-9z' }
};
export function big(g, name, x, y, s, color = '#1a191d') { const b = BIG[name]; g.save(); g.translate(x - s / 2, y - s / 2); g.scale(s / 64, s / 64); g.lineWidth = 1.9; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = color; if (b.s) g.stroke(path(b.s)); g.fill(path(b.f), 'evenodd'); g.restore(); }
export { cl, seg, smooth, out3 };

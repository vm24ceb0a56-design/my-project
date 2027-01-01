// Small interface symbols, all drawn as strokes in a box about 24 units wide, centre 0,0.
import { disc, rr, seq, line, at, lin, W, H } from './kit.js';
const st = (g, c, w = 2.4) => { g.strokeStyle = c; g.fillStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; };
export const ICON = {
  back: (g, c) => { st(g, c, 3.6); seq(g, [[4, -9], [-5, 0], [4, 9]]); g.stroke(); },
  share: (g, c) => { st(g, c); seq(g, [[-5, -3], [-9, -3], [-9, 12], [9, 12], [9, -3], [5, -3]]); g.stroke(); seq(g, [[0, 5], [0, -13]]); g.stroke(); seq(g, [[-5, -8], [0, -13], [5, -8]]); g.stroke(); },
  dots: (g, c) => { for (const x of [-9, 0, 9]) disc(g, x, 0, 2.7, c); },
  heart: (g, c) => { st(g, c, 2.8); g.beginPath(); g.moveTo(0, 12); g.bezierCurveTo(-24, -4, -11, -18, 0, -8); g.bezierCurveTo(11, -18, 24, -4, 0, 12); g.stroke(); },
  info: (g, c) => { st(g, c, 2.6); disc(g, 0, 0, 15); g.stroke(); disc(g, 0, -7, 2.2, c); g.lineWidth = 3; seq(g, [[-3, -1.5], [.6, -1.5], [.6, 7]]); g.stroke(); seq(g, [[-3.5, 7], [4.5, 7]]); g.stroke(); },
  undo: (g, c) => { st(g, c, 2.6); seq(g, [[-3, -8], [-8, -3], [-3, 2]]); g.stroke(); g.beginPath(); g.moveTo(-8, -3); g.lineTo(2, -3); g.arc(2, 2, 5, -1.57, 1.57); g.lineTo(-3, 7); g.stroke(); },
  redo: (g, c) => { g.save(); g.scale(-1, 1); ICON.undo(g, c); g.restore(); },
  check: (g, c) => { st(g, c, 3.2); seq(g, [[-7, 1], [-2, 6], [7, -6]]); g.stroke(); },
  cross: (g, c) => { st(g, c, 3); seq(g, [[-8, -8], [8, 8]]); g.stroke(); seq(g, [[8, -8], [-8, 8]]); g.stroke(); },
  tiles: (g, c) => { st(g, c, 2.2); for (const x of [-10, 2]) for (const y of [-10, 2]) { rr(g, x, y, 8.5, 8.5, 2.6); g.stroke(); } },
  flashOff: (g, c) => { st(g, c, 2); seq(g, [[2, -13], [-7, 2], [-1, 2], [-3, 13], [7, -3], [1, -3]], 1); g.stroke(); g.lineWidth = 2.4; seq(g, [[-10, -12], [11, 12]]); g.stroke(); },
  turn: (g, c) => { st(g, c, 2.5); for (const s of [1, -1]) { g.save(); g.scale(s, s); g.beginPath(); g.arc(0, 0, 11, 3.4, 5.6); g.stroke(); seq(g, [[3.5, -7.5], [9, -7], [9.6, -13]]); g.stroke(); g.restore(); } },
  find: (g, c, m = 0) => { st(g, c, 2.4); disc(g, -2, -2, 7.5); g.stroke(); seq(g, [[3.6, 3.6], [9, 9]]); g.stroke(); g.lineWidth = 2; if (m) { seq(g, [[-5, -2], [1, -2]]); g.stroke(); if (m > 1) { seq(g, [[-2, -5], [-2, 1]]); g.stroke(); } } },
  pencil: (g, c) => { st(g, c, 1.8); seq(g, [[-9, 9], [-6, 2], [6, -10], [10, -6], [-2, 6]], 1); g.stroke(); seq(g, [[-9, 11], [10, 11]]); g.stroke(); },
  down: (g, c) => { st(g, c, 2); seq(g, [[-4, -2], [0, 2.5], [4, -2]]); g.stroke(); },
  more: (g, c) => { st(g, c, 2.6); for (const x of [-6, 3]) { seq(g, [[x, -7], [x + 6, 0], [x, 7]]); g.stroke(); } },
  frame: (g, c) => { st(g, c, 2); rr(g, -11, -9, 22, 18, 3); g.stroke(); disc(g, 0, 0, 5); g.stroke(); for (const [a, b] of [[[-11, 0], [-4, -9]], [[4, 9], [11, 0]], [[-11, 7], [-5, 1]], [[5, -1], [11, -7]]]) { seq(g, [a, b]); g.stroke(); } },
  rotate: (g, c) => { st(g, c, 2.2); rr(g, -9, -5, 14, 15, 2.5); g.stroke(); g.beginPath(); g.arc(3, -3, 7, -1.7, 0); g.stroke(); seq(g, [[5, -13], [2, -10], [5, -7]]); g.stroke(); },
  side: (g, c) => { st(g, c, 2); rr(g, -11, -8, 22, 16, 3); g.stroke(); seq(g, [[-4, -8], [-4, 8]]); g.stroke(); },
  wifi: (g, c) => { st(g, c, 3); for (const r of [6, 12]) { g.globalAlpha *= r > 6 ? .45 : 1; g.beginPath(); g.arc(0, 6, r, -2.3, -.84); g.stroke(); } g.globalAlpha /= .45; disc(g, 0, 5, 2.2, c); },
};
const glass = (g, x, y, w, h, r, dark) => { rr(g, x, y, w, h, r); g.fillStyle = dark; g.fill(); g.lineWidth = 1.2; g.strokeStyle = lin(g, x, y, x + w, y + h, [0, 'rgba(255,255,255,.45)'], [.4, 'rgba(255,255,255,.07)'], [.7, 'rgba(255,255,255,.05)'], [1, 'rgba(255,255,255,.35)']); g.stroke(); };
export function glassUI(g, i) { // floating glass buttons on the right of the close-ups
  const c = '#f6f8f8', d = ['rgba(26,30,42,.5)', 'rgba(40,42,40,.5)', 'rgba(70,40,28,.5)', 'rgba(44,48,48,.55)'][i];
  at(g, 890, 42, 1, 0, () => { g.lineWidth = 4.4; g.lineCap = 'round'; g.strokeStyle = c; g.beginPath(); g.arc(0, 0, 25, 2.4, 4.12); g.stroke(); g.beginPath(); g.arc(0, 0, 25, 5.3, 7.02); g.stroke(); for (const a of [1.05, 1.4, 1.74, 2.09]) disc(g, Math.cos(a) * 25, Math.sin(a) * 25, 2.2, c); ICON.wifi(g, c); g.font = '800 13px Tight'; g.textAlign = 'center'; g.fillText('86', 0, -19); g.textAlign = 'left'; });
  glass(g, 855, 98, 76, 76, 38, d); at(g, 890, 136, 1.5, 0, () => ICON.back(g, c)); glass(g, 855, 193, 76, 159, 38, d); at(g, 893, 233, 1.3, 0, () => ICON.share(g, c)); at(g, 893, 314, 1.15, 0, () => ICON.dots(g, c));
  glass(g, 855, 524, 76, 240, 38, d); at(g, 893, 562, 1.05, 0, () => ICON.heart(g, c)); at(g, 893, 644, 1.08, 0, () => ICON.info(g, c)); line(g, [[878, 717], [908, 717]], c, 3.4); disc(g, 900, 717, 5, c);
  if (i === 0) { glass(g, 768, 654, 50, 50, 25, 'rgba(120,130,140,.45)'); at(g, 793, 679, .95, 0, () => { g.strokeStyle = c; g.lineWidth = 2.4; for (const r of [0, 1, 2, 3]) { g.save(); g.rotate(r * 1.5708); seq(g, [[-12, -5], [-12, -9], [-9, -12], [-5, -12]]); g.stroke(); g.restore(); } for (const [y, w] of [[-5, 6], [0, 6], [5, 3]]) line(g, [[-6, y], [w, y]], c, 2.2); }); }
}

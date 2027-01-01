// Opening: mark zooms out, two beams draw and undraw it, the camera pulls out, letters rise, the house fades in.
import { W, H, key, keys, line, rad, seg, smooth, lerp, cam } from '../kit.js';
import { PL, PR, ANCHORS, HANDLES, MW, MH, lockup, lockWidth } from '../brand.js';
import { building, siteOnBuilding } from '../plates/building.js';
import { layer, above, below, beam } from '../fx.js';
import * as T from '../timing.js';

const ink = (f) => { const k = key(f, T.INK_LEVEL); return `rgb(${Math.round(244 * k)},${Math.round(249 * k)},${Math.round(241 * k)})`; }, M = -.4295;
const halves = (f) => { const [x0, y1, hl] = keys(f, T.HALF_L), [x1, y0, hr] = keys(f, T.HALF_R), a = hl / MH, b = hr / MH; return [[a, x0, y1 - MH * a, PL], [b, x1 - MW * b, y0, PR]]; };
const each = (g, P, fn) => P.forEach(([s, x, y, p]) => { g.save(); g.translate(x, y); g.scale(s, s); fn(p, s, x); g.restore(); });
export const markBox = (f) => { const [x, h, cy] = keys(f, T.PULL); return [x + (5.55 * h - lockWidth(document.getElementById('c').getContext('2d'), h)) / 2 * smooth(seg(f, 129, 142)), cy - h / 2, h]; };

function guides(g, x, y, s, a) { // thin construction lines through every edge of the mark
  if (a <= .01) return; const reach = seg(a, 0, .7), X = (u) => x + u * s, Y = (v) => y + v * s, c = `rgba(255,255,255,${(.13 * a).toFixed(4)})`, L = (P, Q) => { const mx = (P[0] + Q[0]) / 2, my = (P[1] + Q[1]) / 2; line(g, [[lerp(mx, P[0], reach), lerp(my, P[1], reach)], [lerp(mx, Q[0], reach), lerp(my, Q[1], reach)]], c, 1.6); };
  [0, 23, 55, 87, 120].forEach((v) => L([-20, Y(v)], [W + 20, Y(v)])); [0, 30, 37, 46.5, 53.5, 70, 88, 100].forEach((u) => L([X(u), -20], [X(u), H + 20])); L([X(-190), Y(43 + 81.7)], [X(290), Y(43 - 124.7)]); L([X(-130), Y(-181.5)], [X(290), Y(233.9)]);
  g.strokeStyle = c; g.lineWidth = 1.6; g.beginPath(); g.arc(X(50), Y(65), 20 * s * reach, 0, 6.3); g.stroke();
}
function outline(q, P, f) {
  each(q, P, (p, s) => { q.strokeStyle = '#eef3ec'; q.lineWidth = 2.6 / s; q.stroke(p); });
  const [[a, x, y], [b, u, v]] = P; ANCHORS.forEach((side, n) => side.forEach(([i, j]) => { const X = n ? u + i * b : x + i * a, Y = n ? v + j * b : y + j * a; q.fillStyle = '#0d0d0e'; q.fillRect(X - 5, Y - 5, 10, 10); q.strokeStyle = '#f3f8f1'; q.lineWidth = 2; q.strokeRect(X - 5, Y - 5, 10, 10); }));
  HANDLES.forEach(([i, j]) => { q.fillStyle = '#f3f8f1'; q.beginPath(); q.arc(x + i * a, y + j * a, 4.6, 0, 6.3); q.fill(); }); line(q, [HANDLES[0], HANDLES[1]].map(([i, j]) => [x + i * a, y + j * a]), 'rgba(243,248,241,.5)', 1.4); line(q, [HANDLES[2], HANDLES[3]].map(([i, j]) => [u + i * b, v + j * b]), 'rgba(243,248,241,.5)', 1.4);
}
function beams(g, f) {
  const P = halves(f), at = (K) => key(f, K) + M * 510, y1 = at(T.BEAM1), y2 = at(T.BEAM2), fill = (q) => each(q, P, (p) => { q.fillStyle = ink(f); q.fill(p); });
  const [s, x, y] = P[0]; guides(g, x, y, s, key(f, T.GUIDES));
  if (f < 88.4 || f > 127) { fill(g); return; }
  g.drawImage(layer('a', (q) => { outline(q, P, f); above(q, y1, 60); if (f > 110) below(q, y2, 60); }), 0, 0); g.drawImage(layer('b', (q) => { fill(q); below(q, y1, 60); }), 0, 0); if (f > 110) g.drawImage(layer('c', (q) => { fill(q); above(q, y2, 60); }), 0, 0);
  beam(g, y1, 118, .5 * key(f, T.BEAM1, 2), '236,240,240'); beam(g, y2, 118, .5 * key(f, T.BEAM2, 2), '236,240,240');
}
export function house(g, f, alpha = 1) { g.save(); g.globalAlpha = alpha; cam(g, ...keys(f, T.BUILDING_CAM), () => { building.draw(g); siteOnBuilding(g); }); g.restore(); }
export function open(g, f) {
  if (f < 76) { g.fillStyle = rad(g, 960, 540, 760, [[0, `rgba(120,122,126,${.42 * (1 - smooth(seg(f, 57, 75)))})`], [.35, `rgba(100,102,106,${.2 * (1 - smooth(seg(f, 57, 75)))})`], [1, 'rgba(90,90,94,0)']]); g.fillRect(0, 0, W, H); }
  if (f < 128) return beams(g, f);
  if (f > 154) house(g, f, key(f, T.BUILDING_IN)); const [x, y, h] = markBox(f); guides(g, x, y, h / MH, key(f, T.GUIDES));
  g.save(); if (f > 154) { g.shadowColor = 'rgba(10,8,6,.3)'; g.shadowBlur = 14; } lockup(g, x, y, h, ink(f), { f, at: f < 160 ? T.LETTERS : null }); g.restore();
}

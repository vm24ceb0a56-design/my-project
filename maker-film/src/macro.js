// Frames 27-50: macro of the hinge. Tracked points, orbits, crossed boxes, blue surface crops, a field of plus signs, then the relief.
import { g, W, H, RED, key, keys, seg, cl, lerp, hash, fill, rect, line, sq, save, clip, label } from './kit.js';
import { A } from './assets.js';
const DRIFT = [[27, -5], [30, 1], [38, 6], [43, 9], [46, 6], [50, 38]];
const picture = (img, f) => save(() => { g.translate(640 + key(f, DRIFT), 360 + key(f, [[27, 0], [46, 2], [50, 2]])); g.rotate(key(f, [[27, 0], [43, .010], [46, .030], [50, .034]])); const s = key(f, [[27, 1.035], [43, 1.045], [46, 1.045], [50, 1.075]]); g.scale(s, s); g.drawImage(img, -640, -360, 1280, 720); });
// clusters, in the reference's 1920-wide coordinates
const HUBS = [[560, 610], [1480, 392], [868, 806], [1352, 692], [1062, 505]];
const PTS = Array.from({ length: 560 }, (_, i) => { const h = HUBS[i % 5], r = 5 + 205 * hash(i, 2) ** 1.75, a = hash(i, 3) * 6.283; return { x: h[0] + Math.cos(a) * r * 1.15, y: h[1] + Math.sin(a) * r * .8, s: 1.9 + 2.6 * hash(i, 4), on: 26.2 + 6.2 * hash(i, 5) ** 1.8, t: hash(i, 6) < .36, box: 5 + 8 * hash(i, 8) }; });
// from 30 on the tracker loses and finds its points again: two in three get a new place on every frame
const spot = (i, n) => { const j = n > 29 && hash(i, n) < .68 ? i + 600 * (n - 29) : i, h = HUBS[i % 5], r = 5 + 205 * hash(j, 2) ** 1.75, a = hash(j, 3) * 6.283; return [h[0] + Math.cos(a) * r * 1.15, h[1] + Math.sin(a) * r * .8]; };
function points(f) {
  const n = Math.floor(f + 1e-4);
  for (const [i, q] of PTS.entries()) { const [px, py] = spot(i, n), p = { ...q, x: px, y: py, s: q.s * (n > 29 ? 1.18 : 1) }; if (f < p.on) continue; const x = p.x / 1.5, y = p.y / 1.5; sq(x, y, p.s, '#fff'); if (p.t) label(`x:${Math.round(p.x)} y:${Math.round(p.y)}`, x + 4.5, y + 3.2, 8.7, 'rgba(255,255,255,.92)', 600); }
}
function orbits(f) { // nearly all there at once at 30, redrawn elsewhere on every frame
  const n = Math.floor(f + 1e-4);
  for (let q = 0; q < 58; q++) { const i = q + 60 * Math.max(0, n - 30), k = n < 30 ? .3 : .75 + .25 * hash(i, 11), h = HUBS[q % 5], big = hash(i, 12);
    save(() => { g.translate(lerp(h[0], 960, .45) / 1.5 + (hash(i, 13) - .5) * 220, lerp(h[1], 560, .4) / 1.5 + (hash(i, 14) - .5) * 130); g.rotate((hash(i, 15) - .5) * 2.4); g.strokeStyle = `rgba(255,255,255,${.3 + .42 * hash(i, 16)})`; g.lineWidth = .9; if (q % 3 === 0) g.setLineDash([2, 3.4]);
      g.beginPath(); g.ellipse(0, 0, 150 + 290 * big, 60 + 170 * hash(i, 17), 0, hash(i, 18) * 6.28, hash(i, 18) * 6.28 + k * (2.4 + 4 * hash(i, 19))); g.stroke(); }); }
}
function boxes(f) {
  const step = Math.floor(f - 33), out = seg(f, 37.6, 39);
  save(() => { g.globalAlpha = 1 - out; g.translate(640, 360); g.rotate(step * .0028); g.translate(-640, -360); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = .9;
    PTS.forEach((p, i) => { if (i > 200) return; const s = p.box, [px, py] = spot(i, step + 33), x = px / 1.5, y = py / 1.5, w = s * 1.12, h = s * .9; g.strokeRect(x - w, y - h, w * 2, h * 2); g.beginPath(); g.moveTo(x - w * .6, y - h * .6); g.lineTo(x + w * .6, y + h * .6); g.moveTo(x + w * .6, y - h * .6); g.lineTo(x - w * .6, y + h * .6); g.stroke(); });
    g.strokeStyle = 'rgba(255,255,255,.34)'; for (let i = 0; i < 15; i++) { const j = i + 40 * step, x = hash(j, 41) * 1100, y = 120 + hash(j, 42) * 420, w = 130 + hash(j, 43) * 260, h = 60 + hash(j, 44) * 200; g.strokeRect(x, y, w, h); } });
}
// blue crop with a label and four handles; src is drawn exactly over the scene behind it
export function surface(name, x, y, w, h, draw) {
  clip(x, y, w, h, draw); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.3; g.strokeRect(x, y, w, h);
  [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(([a, b]) => sq(a, b, 11.8)); label(name, x - 1, y - 13.5, 19.6, '#fff', 600);
}
const S2 = [[31.8, 576, 128], [33, 584, 140], [34, 569, 130], [36, 569, 132], [38, 574, 134], [40, 576, 135], [43, 572, 132]], S3 = [[36, 628, 486], [37, 630, 466], [38, 638, 474], [40, 634, 472], [43, 632, 468]], S1 = [[40, 299, 156], [41, 319, 160], [42, 310, 166], [43, 310, 166]], S4 = [[42, 917, 204], [43, 917, 195]];
export function macro(f) {
  if (f >= 46) return relief(f);
  if (f >= 44) return plus();
  fill('#000'); picture(A.macro, f);
  if (f >= 29.5 && f < 33) orbits(f);
  if (f < 33) points(f); else if (f < 39) boxes(f);
  const blue = (img) => () => picture(img, f);
  if (f >= 40) { const [x, y] = keys(f, S1); surface('Surface_01', x, y, 179, 246, blue(A.rimBlue)); }
  if (f >= 32) { const [x, y] = keys(f, S2); surface('Surface_02', x, y, 266, 159, blue(A.macroBlue)); }
  if (f >= 36) { const [x, y] = keys(f, S3); surface('Surface_03', x, y, 159.5, 158.5, blue(A.macroBlue)); }
  if (f >= 42) { const [x, y] = keys(f, S4); surface('Surface_04', x, y, 246, 133, blue(A.macroHot)); }
}
// first plus from the left on every row below the rim, and the small group that shows again at the lower left (columns)
const FIRST = [0, 0, 0, 0, 0, 0, 3, 5, 6, 6, 7, 8, 7, 7, 7, 8, 9, 9, 9, 9, 8, 9, 11, 12, 12, 14, 15], GROUP = { 6: [0, 0], 7: [0, 1], 19: [0, 2], 20: [0, 1], 21: [0, 1], 22: [0, 2], 23: [0, 2], 24: [0, 3], 25: [0, 3], 26: [0, 4] };
const shown = (c) => { if (c.j < 6 || c.i > 22) return c.l <= .105; const q = GROUP[c.j]; return c.i >= FIRST[c.j] || (q && c.i >= q[0] && c.i <= q[1]) || (c.i === 7 && c.j > 23) || (c.i === 6 && c.j === 25); };
function plus() { // a plus on every dark spot of the picture
  fill('#000'); g.fillStyle = '#fff';
  for (const c of A.dark) { if (!shown(c)) continue; const x = 13 + c.i * 26.67, y = 13 + c.j * 26.67; g.fillRect(x - 4.4, y - .75, 8.8, 1.5); g.fillRect(x - .75, y - 4.4, 1.5, 8.8); }
}
// the picture jumps once per frame, 46 to 50: scale and shift in px, each on top of the one before
const JUMP = [[1.12, -65.7, -4.1], [1.036, 0, 0], [.897, 91.8, 6.3], [1, .4, -.1]];
function relief(f) {
  const set = Math.floor(f + 1e-4) - 46; fill('#000'); save(() => { JUMP.slice(0, set).reverse().forEach(([s, x, y]) => { g.translate(640 + x, 360 + y); g.rotate(.2 * Math.PI / 180); g.scale(s, s); g.translate(-640, -360); }); picture(A.relief, 46); });
  save(() => { g.setLineDash([5, 4.5]); g.strokeStyle = 'rgba(255,255,255,.62)'; g.lineWidth = 1; const d = [0, -16, -20, 14, 15][set];
    [[570, 78, 900, 55, 1190, 470, 1176, 640], [745, 20, 960, 110, 1190, 420, 1170, 620], [505, 225, 760, 20, 1130, 180, 1182, 610], [950, 90, 1040, 190, 1165, 380, 1178, 560]].forEach((q) => { g.beginPath(); g.moveTo(q[0] + d, q[1]); g.bezierCurveTo(q[2] + d, q[3], q[4] + d, q[5], q[6] + d, q[7]); g.stroke(); }); });
  // red blocks: about thirty at a time, a third of them replaced on every frame
  for (let i = 0; i < 34; i++) { const j = i + 100 * (Math.min(set, 3) + i % 3 >> 1), wide = hash(j, 51), x = hash(j, 52) * 1250 - 20, y = hash(j, 53) * 690, w = wide < .3 ? 24 + 30 * hash(j, 54) : 40 + 110 * hash(j, 54) ** 1.4, h = wide < .3 ? 40 + 45 * hash(j, 55) : 14 + 52 * hash(j, 55);
    if (hash(j, 57) < .18) continue; rect(x, y, w, h, `rgba(222,38,44,${.44 + .16 * hash(j, 56)})`); if (w > 60 && h > 34) label(`${Math.round(x * 1.5)} . ${Math.round(y * 1.5)}`, x + 3, y + 9, 6.6, 'rgba(255,255,255,.9)', 600); }
}

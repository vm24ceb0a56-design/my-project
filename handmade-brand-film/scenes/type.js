// Type specimens on black, then the marching pattern that opens onto the hall.
import { W, H, key, keys, box, poly, rise, text, fade, cam, seg, smooth, lerp } from '../kit.js';
import { MARK, WINDOW, hull } from '../brand.js';
import { hall, passer } from '../plates/hall.js';
import * as T from '../timing.js';

const FACE = 'Eavory Grotesk', KINDS = [['Light', 300], ['Regular', 500], ['Medium', 600], ['Bold', 740]], DIM = '#73777a';
const ink = (f) => { const k = key(f, T.TYPE_LEVEL); return `rgb(${Math.round(201 * k)},${Math.round(206 * k)},${Math.round(198 * k)})`; };
function specimen(g, f) {
  KINDS.forEach(([n, w], i) => { const y = 178 + i * 200, out = T.SPEC_OUT + i * T.SPEC_STEP; rise(g, f, T.SPEC_IN[i], y - 8, y + 176, () => text(g, FACE, key(f, i % 2 ? T.DRIFT_B : T.DRIFT_A), y + 128, 176, w, ink(f), { ls: -.035 }), out); rise(g, f, T.WEIGHT_IN[i], y + 40, y + 92, () => text(g, n, 1800, y + 78, 35, 400, DIM, { align: 'right', ls: -.01 }), out + .4); });
}
function letters(g, f) {
  const w = [300, 480, 600, 680], at = (i) => (i ? smooth(seg(f, T.AA_STEPS[i - 1] - .5, T.AA_STEPS[i - 1] + .5)) : 1), a = (i) => at(i) * (i < 3 ? 1 - at(i + 1) : 1);
  rise(g, f, T.AA, 225, 720, () => w.forEach((k, i) => fade(g, a(i), () => text(g, 'Aa', 100, 643, 550, k, ink(f), { ls: -.045 }))), T.AA_OUT);
  const u = f - 534, rows = [['ABCDEFGHIJKLMN', 385, 996 - 5.5 * u, 400, DIM], ['abcdefghijklmnop', 532, 730 + 5.3 * u, 640, ink(f)], ['0123456789&@?!', 682, 996 - 5.5 * u, 400, DIM]];
  rows.forEach(([s, y, x, k, c], i) => { rise(g, f, T.ROWS_IN[i], y - 74, y + 22, () => text(g, s, x, y, 83, k, c, { ls: .27 }), T.ROWS_OUT[i]); });
}
const SCALE = [['Rooftop Title', 262, 152, '8.0'], ['Upper Storey', 419, 104, '5.5'], ['Main Storey', 541, 77, '4.0'], ['Window Line', 646, 62, '3.2'], ['Stair Line', 722, 36, '1.9'], ['Letters, Plans & Long Reads', 786, 25, '1.3'], ['Door Tags', 847, 19, '1.0']];
function hierarchy(g, f) {
  fade(g, key(f, T.SCALE_OUT), () => { g.translate(0, key(f, T.SCALE_DRIFT)); SCALE.forEach(([s, y, z, times], i) => { const t = T.SCALE_IN[i], top = y - z * .85, foot = y + z * .27; rise(g, f, t, top, foot, () => text(g, s, 129, y, z, 570, ink(f), { ls: -.03 })); const m = y - z * .36 + 6; rise(g, f, t + .8, m - 30, m + 14, () => text(g, `${z > 50 ? 'snug' : z > 20 ? 'even' : 'open'}  /  × ${times}`, 1798, m, 26, 430, '#5d6164', { align: 'right', ls: -.01 })); if (i < 6) { const q = g.createLinearGradient(125, 0, 1500, 0); q.addColorStop(0, 'rgba(120,124,126,.28)'); q.addColorStop(1, 'rgba(120,124,126,0)'); box(g, 125, foot + z * .06 + 8, 1500 * smooth(seg(f, t + 1, t + 8)), 1.5, q); } }); });
}
export function typeScene(g, f) { if (f < 533) specimen(g, f); if (f > 529 && f < 559) letters(g, f); if (f > 553) hierarchy(g, f); }

// Mark whose roof and floor can stretch out of frame, so that it covers the picture while it is huge.
export function tallMark(g, k, color) { g.fillStyle = color; if (k < .05) return g.fill(MARK); g.save(); poly(g, hull(k)); g.clip(); const p = new Path2D(); p.rect(-20, -400, 140, 800); p.addPath(WINDOW); g.fill(p, 'evenodd'); g.restore(); }
export function hallPage(g, f) { cam(g, ...keys(f, T.HALL_CAM), () => { hall.draw(g); const w = key(f, T.WALK); g.filter = 'blur(3px)'; passer(g, 62 + 14 * w, 742 - 4 * w, .92); passer(g, 1846 - 20 * w, 770 + 4 * w, .95, -1); g.filter = 'none'; }); }
export function pattern(g, f) {
  const a = key(f, T.HALL_IN); if (f < 587.4) { g.save(); hierarchy(g, f); g.restore(); } if (a > 0) fade(g, a, () => hallPage(g, f)); if (f > 611) return; const s = key(f, T.GROW) / .1219, k = key(f, T.ROOF), lift = 13.5 * seg(s, 3, 7) * s;
  g.save(); g.translate(960, 540 - lift); g.scale(s, s); g.translate(-963, -540); const m = 270 / 120, wide = 230 / 100, v = key(f, T.ROW_LEVEL), tint = `rgb(${Math.round(241 * v)},${Math.round(246 * v)},${Math.round(239 * v)})`;
  for (let r = 0; r < 3; r++) { if (s > 4.6 && r !== 1) continue; const d = key(f - T.ROW_DELAY[r], T.ROW_IN) * W * (r === 1 ? -1 : 1), y = [66, 405, 744][r]; for (let i = -4; i < 30; i++) { const x = 38 + 270 * (r === 1 ? 6 - i : i) + d, X = (x - 963) * s + 960; if (X > W + 40 || X + 234 * s < -40) continue; g.save(); g.translate(x, y); if (r !== 1) { g.translate(230, 0); g.scale(-1, 1); } g.scale(wide, m); tallMark(g, r === 1 && Math.abs(x - 848) < 4 ? k : 0, tint); g.restore(); } }
  g.restore();
}

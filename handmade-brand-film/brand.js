// The invented brand: Eavory, an architecture studio. The mark is a house with one low and one steep roof, split around an arched door.
import { text, font, widthOf, rise, FONT } from './kit.js';
export const NAME = 'Eavory', SITE = 'eavory.example';
export const LINE = ['Every Threshold Opens', 'Unhurried Mornings.'], BANNER = ['Every Threshold', 'Opens Unhurried', 'Mornings.'], CRAFT = ['Drawing Daylight', 'into Every Room', 'We Build.'];
export const INK = '#111113', PLASTER = '#fafaf2', CREAM = '#f6faee';
export const MW = 100, MH = 120, DOOR = { x: 50, y: 66, half: 20 }; // mark box and the middle of its door, in mark units

// Left half: a pent roof over a plain wall. Right half: the high side of a gable that falls to an overhanging eave, with the door's threshold.
const R = 3.2, SILL = 87, WALL = 88, EAVE = 46, UNDER = 55, roof = (x) => 43 - .43 * x;
const LEFT = [[0, roof(0), R], [46.5, roof(46.5), R], [46.5, 45.4, 0], ['arc', 50, 65, 20, -1.747, -Math.PI, true], [30, 120, R], [0, 120, R]];
const RIGHT = [[53.5, -3.4, 2], [100, EAVE, 2.4], [100, UNDER, 2.4], [WALL, UNDER, 1.5], [WALL, 120, R], [37, 120, R], [37, SILL, R], [70, SILL, 1.5], [70, 65, 0], ['arc', 50, 65, 20, 0, -1.395, true]];
function trace(p, S) {
  const n = S.length, pt = (i) => { const q = S[(i + n) % n]; return q; }, last = S[n - 1], start = last[0] === 'arc' ? null : [(last[0] + S[0][0]) / 2, (last[1] + S[0][1]) / 2];
  if (start) p.moveTo(...start); else p.moveTo(last[1] + last[3] * Math.cos(last[5]), last[2] + last[3] * Math.sin(last[5]));
  for (let i = 0; i < n; i++) { const q = pt(i); if (q[0] === 'arc') { p.arc(...q.slice(1)); continue; } const r = pt(i + 1); if (q[2] && r[0] !== 'arc') p.arcTo(q[0], q[1], r[0], r[1], q[2]); else p.lineTo(q[0], q[1]); }
  p.closePath();
}
const make = (...S) => { const p = new Path2D(); S.forEach((s) => trace(p, s)); return p; };
export const PL = make(LEFT), PR = make(RIGHT), MARK = make(LEFT, RIGHT);
// The door and its two slits, running far past the mark: the window used by the transitions.
export const WINDOW = (() => { const p = new Path2D(); p.moveTo(46.5, -900); p.lineTo(46.5, 45.4); p.arc(50, 65, 20, -1.747, -Math.PI, true); p.lineTo(30, 900); p.lineTo(37, 900); p.lineTo(37, SILL + R); p.arcTo(37, SILL, 37 + R, SILL, R); p.lineTo(68.5, SILL); p.arcTo(70, SILL, 70, SILL - 1.5, 1.5); p.lineTo(70, 65); p.arc(50, 65, 20, 0, -1.395, true); p.lineTo(53.5, -900); p.closePath(); return p; })();
// The outline without its corners; k pushes roof and floor outwards and closes the eave, so the mark can cover the whole picture.
export const hull = (k) => { const e = Math.min(1, k / 70), w = WALL + (100 - WALL) * e; return [[0, 43 - k], [46.5, 23 - k], [53.5, -k], [100, EAVE - k], [100, UNDER - k], [w, UNDER - k], [w, 120 + k], [0, 120 + k]]; };
// Anchor points shown on the construction drawing, left half then right half.
export const ANCHORS = [[[0, 46.2], [2.9, 41.7], [44, 24.3], [46.5, 26], [46.5, 45.4], [32.7, 55], [30, 65], [30, 117], [27, 120], [3, 120], [0, 117]], [[53.5, 2.6], [56, .4], [98.4, 44.4], [100, 48], [100, 53], [97.6, 55], [88, 57], [88, 117], [85, 120], [40, 120], [37, 117], [37, 90], [40, 87], [68.5, 87], [70, 85.5], [70, 65], [67.3, 55], [53.5, 45.4]]];
export const HANDLES = [[40, 47.7], [30.7, 60], [60, 47.7], [69.3, 60]];

// Draw the mark with its box at (x, y), height h.
export function mark(g, x, y, h, color) { g.save(); g.translate(x, y); g.scale(h / MH, h / MH); g.fillStyle = color; g.fill(MARK); g.restore(); }

// Lock-up measured on the reel: mark 1.084 cap heights tall, word one third of a cap after it.
const CAP = .727, LS = -.012, WEIGHT = 420;
let adv = null;
const advances = (g) => { if (adv) return adv; font(g, 100, WEIGHT, LS); return (adv = [...NAME, '.'].map((_, i, a) => g.measureText(a.slice(0, i).join('')).width / 100)); };
export const lockWidth = (g, h) => { const cap = h / 1.084, s = cap / CAP; return h * MW / MH + cap * .415 + widthOf(g, NAME + '.', s, WEIGHT, LS); };
// h = mark height. at(i) gives the start frame of letter i, so letters can rise one by one.
export function lockup(g, x, y, h, color, o = {}) {
  const cap = h / 1.084, s = cap / CAP, tx = x + h * MW / MH + cap * .415, base = y + h * .9615;
  mark(g, x, y, h, o.markColor || color); g.fillStyle = color;
  const A = advances(g); font(g, s, o.weight || WEIGHT, LS); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  if (!o.at) { g.fillText(NAME, tx, base); g.save(); g.fillText('.', tx + A[NAME.length] * s, base); g.restore(); return; }
  [...NAME, '.'].forEach((c, i) => rise(g, o.f, o.at(i), base - cap * 1.12, base + (c === 'y' ? cap * .32 : cap * .02), () => { g.fillStyle = color; font(g, s, WEIGHT, LS); g.fillText(c, tx + A[i] * s, base); }));
}
export const site = (g, x, y, size, color, weight = 400, align = 'left') => text(g, SITE, x, y, size, weight, color, { ls: -.02, align });
export { FONT };

// 222-268: a line with a symbol in brackets. Words cut, the symbol shrinks and swaps, the arrow turns; then it shrinks into a chat bubble.
import { W, H, BG, INK, key, seg, cl, lerp, at, alpha, disc, rr, seq, line, lin, fill, sans, tw, txt } from './kit.js';
import { BIG, PAIR, WE } from './story.js';
const PX = 113, F = sans(600, PX), TR = -1.4, BL = '#0a0b0a';
// the last letter runs down the alphabet; letters before it settle one after another
const ROLL = [[222, 'buh'], [222.5, 'buit'], [223, 'buiyo'], [223.5, 'builr'], [224, 'builn'], [225, 'buill'], [226, 'builj'], [227, 'buili'], [228, 'builh'], [229, 'builg'], [230, 'builf'], [231, 'buile'], [232, 'build']];
const rolled = (f) => ROLL.reduce((s, [t, w]) => (f >= t ? w : s), 'b');
const SIZE = [[222, .94], [223, .86], [228, .86], [228.6, .7], [229, .36], [229.5, .22], [230, .34], [231.6, .32], [232, .36], [232.6, .6], [233, .76], [234, .86], [235, 1.03], [236.5, 1], [249, 1], [249.6, .7], [250, .36], [250.5, .22], [251, .3], [252, .38], [252.6, .75], [253, .97], [254, 1.03], [255.5, 1]];
export const SYMBOL = {
  cross: (g) => { g.save(); g.rotate(Math.PI / 4); g.fillStyle = '#9c0a0c'; g.fillRect(-42, -7.5, 84, 15); g.fillRect(-7.5, -42, 15, 84); g.restore(); },
  pencil: (g) => { g.save(); g.rotate(Math.PI / 4 + .12); rr(g, -9, -46, 18, 13, 5); g.fillStyle = '#e0787e'; g.fill(); g.fillStyle = '#c9cdd2'; g.fillRect(-9, -34, 18, 7); g.fillStyle = lin(g, -9, 0, 9, 0, [0, '#f0b43a'], [.36, '#f7cd5c'], [.37, '#e59a2c'], [.68, '#e59a2c'], [.69, '#b8701c'], [1, '#b8701c']); g.fillRect(-9, -27, 18, 50); g.fillStyle = '#ecd2a6'; seq(g, [[-9, 23], [9, 23], [0, 44]], 1); g.fill(); g.fillStyle = '#2b2440'; seq(g, [[-3.6, 35.6], [3.6, 35.6], [0, 44]], 1); g.fill(); g.restore(); g.lineCap = 'round'; line(g, [[-40, 40], [-24, 42], [-12, 38]], '#5a3a86', 4.4); },
  links: (g) => { const ringAt = (x, a, b) => { for (const [w, c] of [[14, '#8e5410'], [11, '#e0a02c'], [4, '#f8d878']]) { g.beginPath(); g.ellipse(x, 0, 21, 21, 0, a, b); g.lineWidth = w; g.strokeStyle = c; g.stroke(); } }; g.save(); g.rotate(-.28); g.lineCap = 'butt'; ringAt(-14, 0, 6.3); ringAt(14, 0, 6.3); ringAt(-14, -1.25, .2); g.restore(); },
};
export function arrow(g, dir, s, c = BL) { g.save(); g.rotate(dir); g.scale(s, s); g.fillStyle = c; g.beginPath(); [[59, 0], [6, -57], [-5, -46], [28, -8], [-59, -8], [-59, 8], [28, 8], [-5, 46], [6, 57]].forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.fill(); g.restore(); }
// draws the whole line; the symbol's middle is the origin (or the line's middle when `centre` goes to 1)
export function sentence(g, f, x, y, s, centre = 0) {
  const L = f < 242.6 ? BIG : WE, R = f < 232.5 ? rolled(f) : f < 250.6 ? PAIR[0] : PAIR[1], wl = tw(L, F, TR), wr = tw(R, F, TR), pw = tw('(', F, 0), slot = 48, k = seg(f, 232.2, 233);
  const third = f >= 250.6, aw = third ? 90 : 118, left = -slot - pw - 12 - wl, end = slot + pw + 6 + wr, right = end + 18 + aw, mid = (left + right) / 2;
  at(g, x, y, s, 0, () => { g.translate(-mid * centre, 0); g.shadowColor = 'rgba(255,255,255,.9)'; g.shadowBlur = 26 * s; const by = 34;
    txt(g, L, left, by, F, BL, { track: TR }); txt(g, '(', -slot - pw, by, F, BL); txt(g, ')', slot, by, F, BL); txt(g, R, slot + pw + 6, by, F, BL, { track: TR }); g.shadowColor = 'transparent';
    at(g, 0, -.5, key(f, SIZE) * 1.05, 0, () => SYMBOL[f < 229.5 ? 'cross' : f < 250.5 ? 'pencil' : 'links'](g));
    if (k > 0) { const dir = key(f, [[232.2, 140], [233, 162.7], [234, 173.6], [235, 177.5], [236.5, 180], [250.2, 180], [250.6, 212], [251, 246], [251.5, 284], [252, 308], [253, 314], [254, 315]]) * Math.PI / 180, z = key(f, [[232.2, .2], [233, .78], [234, .93], [235, .98], [236, 1]]); at(g, end + 18 + aw / 2, third ? 2 : 0, 1, 0, () => arrow(g, dir, z * 1.05)); }
  });
}
// a pill with a small tail; x,y,w,h of the body, side 1 = right, -1 = left
export function bubble(g, x, y, w, h, side, c, tail = 1) {
  const r = Math.min(h, w) / 2; rr(g, x, y, w, h, r); g.fillStyle = c; g.fill(); if (tail < .05) return; const X = side > 0 ? x + w : x, m = -side, b = y + h, t = h / 62 * tail;
  g.beginPath(); g.moveTo(X + m * r * .1, b - 26 * t); g.bezierCurveTo(X - m * 1 * t, b - 12 * t, X - m * 2 * t, b - 3 * t, X - m * 8.5 * t, b + 3.4 * t); g.bezierCurveTo(X - m * 1 * t, b + 3 * t, X + m * 10 * t, b - 1 * t, X + m * 17 * t, b - 7 * t); g.closePath(); g.fill();
}
export const BLUE = '#0a6fd8';
const LS = [[222, 2.3], [222.5, 1.6], [223, 1.18], [224, 1.062], [225, 1.03], [226, 1.015], [228, 1], [257, 1], [259, .985], [260, .97], [261, .936], [261.5, .8], [262, .655], [262.5, .49], [263, .368], [264, .262], [265, .229]];
const SX = [[222, 484], [223, 479], [224, 489], [226, 489], [231.2, 490], [232, 459], [233, 432], [234, 428], [242.5, 427], [242.6, 420], [243, 415], [244, 402], [250, 400], [250.6, 394], [251, 380], [253, 374], [257, 374], [259, 375], [260, 376], [261, 379.5], [262, 438], [263, 473], [264, 484], [265, 482]];
export function drawLine(g, f) {
  fill(g, BG); if (f > 261.2) { const [x, r, y, b] = [0, 1, 2, 3].map((i) => key(f, [[261.2, 452, 470, 356, 362], [262, 432, 519, 346, 373], [263, 386, 578, 332, 387], [264, 360, 602, 325, 390], [265, 374, 589, 328, 386], [266, 375, 590, 328, 387], [268, 376, 592, 328, 387]].map((k) => [k[0], k[i + 1]]))); bubble(g, x, y, r - x, b - y, 1, BLUE, seg(f, 262.3, 263.4)); }
  sentence(g, f, key(f, SX), key(f, [[222, 360], [261, 360], [263, 359], [265, 357.5]]), key(f, LS), seg(f, 261, 263.4));
}

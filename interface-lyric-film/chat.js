// 268-320: the bubble joins a conversation, the page scrolls, a line is typed, the camera pushes in, a word is fixed.
import { W, H, BG, key, seg, cl, lerp, oCub, at, alpha, disc, rr, fill, sans, tw, txt, soft } from './kit.js';
import { bubble, sentence, BLUE } from './line.js';
import { REPLY, TYPED, WRONG, RIGHT } from './story.js';
const SCROLL = [[268, 162], [269, 142], [270, 124], [271, 122], [278, 122], [279, 120], [280, 118], [280.5, 98], [281, 60], [281.5, 28], [282, 10], [283, 4], [284, 2], [286, 0]];
const SLIDE = [[268, -262], [268.5, -214], [269, -152], [269.5, -98], [270, -56], [271, -6], [272, 8], [273, 2], [274, 0]];
const ZOOM = [[290, 1], [291, 1.004], [292, 1.015], [293, 1.03], [294, 1.055], [295, 1.135], [295.5, 1.36], [296, 1.7], [296.5, 2.04], [297, 2.21], [298, 2.32], [299, 2.36], [300, 2.39], [302, 2.43], [306, 2.455], [310, 2.47], [321, 2.49]];
const LEFT = [[292, 107], [294, 106], [295, 102], [296, 80], [297, 59], [298, 54], [299, 52], [300, 49], [302, 47], [306, 44], [310, 42], [316, 38], [321, 36]];
const BOTTOM = [[290, 318], [292, 316], [293, 314], [294, 310], [295, 300], [295.5, 268], [296, 225], [296.5, 184], [297, 158], [298, 145], [299, 139], [300, 136], [302, 132], [306, 129], [310, 128], [321, 124]];
const N = [[282.6, 1], [283.7, 2], [284.7, 3], [285.7, 4], [286.7, 5], [288.6, 6], [289.6, 7], [290.6, 8], [291.6, 9], [292.6, 10], [293.6, 11], [295.7, 12], [296.6, 13], [297.7, 14], [298.7, 15], [299.5, 16], [300.2, 17], [300.7, 18]];
const typed = (f) => { if (f < 308.6) return (TYPED + ' ' + WRONG).slice(0, N.reduce((n, [t, k]) => (f >= t ? k : n), 0)); const n = f < 309.6 ? -1 : f < 311.6 ? 1 : f < 313.4 ? 2 : f < 314.8 ? 3 : f < 316.4 ? 4 : 5; return n < 0 ? TYPED : TYPED + ' ' + RIGHT.slice(0, n); };
const FT = sans(700, 35), GOLD = '#ad7a16';

export function drawChat(g, f) {
  fill(g, BG); const dy = key(f, SCROLL), dx = key(f, SLIDE), s = key(f, ZOOM), X = key(f, LEFT), Y = key(f, BOTTOM);
  g.save(); g.translate(X, Y); g.scale(s, s); g.translate(-107, -318);
  if (f < 297.5) { bubble(g, 638 + dx, 166 + dy, 215, 59, 1, BLUE); sentence(g, 260, 638 + dx + 107.5, 195.5 + dy, .229, 1); }
  const top = 132 + dy; alpha(g, seg(f, 270.4, 273.4) * .82, () => { const a = tw('Today ', sans(700, 18), 0), b = tw('9:41PM', sans(400, 18), 0), x = 480 - (a + b) / 2 + dx * .3; txt(g, 'Today ', x, top + 3, sans(700, 18), '#5c5e5b'); txt(g, '9:41PM', x + a, top + 3, sans(400, 18), '#666865'); });
  if (f >= 270.4) { // the reply: its words rise in one at a time
    alpha(g, seg(f, 270.2, 271), () => bubble(g, 107 + dx, 258 + dy, 260, 60, -1, '#d6d7d9')); let x = 133 + dx; const F = sans(600, 28);
    REPLY.forEach((w, i) => { const t = 271.3 + i * 2, k = seg(f, t, t + 2.6); alpha(g, k ** .7, () => soft(g, (1 - k) * 1.2, (q) => { if (q !== g) q.setTransform(g.getTransform()); txt(q, w, x, 297 + dy + (1 - oCub(k)) * 13, F, '#0c0d0c'); })); x += tw(w + ' ', F, 0); });
  }
  if (f >= 280.4) { alpha(g, seg(f, 280.4, 281.2), () => txt(g, 'November 6, 2026 at 12:15AM', 478, 388 + dy, sans(400, 20), '#646663', { align: 'center' })); type(g, f, dy, s); }
  g.restore(); if (f > 300.6 && f < 313.2) menu(g, f);
}
function type(g, f, dy, s) {
  const t = typed(f), y = 438 + dy, x = 104, a = x + tw(TYPED + ' ', FT), b = a + tw(WRONG, FT), sel = seg(f, 300.7, 302) * (f < 307.7 ? 1 : 0);
  if (sel > 0) alpha(g, sel, () => { g.fillStyle = 'rgba(214,204,148,.5)'; g.fillRect(a - 1, y - 33.5, b - a + 1, 27.5 + 12.5); });
  txt(g, t, x, y, FT, '#20221f');
  if (sel > 0) alpha(g, sel, () => { g.fillStyle = GOLD; for (const [u, v] of [[a - 1, y - 38], [b + 1, y + 11]]) { g.fillRect(u - .7, y - 34, 1.4, 41); disc(g, u, v, 7, GOLD); } });
  if (f < 307.4) { const w = tw(t, FT); g.fillStyle = '#20221f'; g.fillRect(x + w + (t ? 3.2 : 1.5), y - 27, 4, 30); }
}
function menu(g, f) { // slides open from the middle of the row
  const s = key(f, [[300.6, .62], [301, .715], [302, .87], [303, .925], [304, .955], [306, .98], [309, 1]]), y = key(f, [[300.6, 526], [301, 530], [302, 537], [304, 544], [308, 548]]), a = seg(f, 300.6, 301.1) * key(f, [[309.4, 1], [310, .84], [311, .52], [312, .22], [313.2, 0]]), F = sans(600, 41);
  alpha(g, a, () => { g.save(); g.filter = 'blur(7px)'; g.fillStyle = 'rgba(246,246,246,.75)'; g.fillRect(610 - 640 * s, y - 14 - 44 * s, 1400, 88 * s); g.restore();
    for (const [w, x, c] of [['Cut', -38, 0], ['Copy', 152, 0], ['Paste', 376, 0], ['Delete', 612, 1], ['Look up', 872, 0], ['Share', 1110, 0]]) at(g, 610 + (x - 610) * s, y, s, 0, () => txt(g, w, 0, 0, F, c ? '#ab3038' : '#141513', { align: 'center' }));
    g.fillStyle = 'rgba(0,0,0,.13)'; for (const x of [52, 264, 484, 738, 1000]) g.fillRect(610 + (x - 610) * s, y - 40 * s, 1.6, 52 * s); });
}

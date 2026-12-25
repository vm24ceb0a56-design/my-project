// The white panel that arrives in space and fills with a planning board. Sheet space: 1000 x 560.
import { key, seg, cl, lerp, out3, smooth, alpha, sheet, txt, rr, grad, shadow, wide } from './kit.js';
import { corners, sheets, texture, outline, place } from './gl.js';
import { icon, emblem, pointer } from './marks.js';
const K = 2.4, SW = 1000, SH = 560, S = sheet(SW * K, SH * K);
const REST = [[118, 72], [852, 72], [912, 455], [65, 455]];
const IN = [[277, -462], [278, -446], [279, -434], [280, -417], [281, -387], [282, -343], [283, -262], [284, -156], [285, -104], [286, -76], [287, -56], [288, -36], [289, -25], [290, -16], [291, -9], [292, -5], [294, -1], [296, 0], [385.6, 0], [387, -4], [388, -14], [389, -36], [390, -108], [391, -285], [392, -440], [393, -580]];
const TAG = { blue: ['#dbe7f3', '#3f6286', '#4f86bd'], amber: ['#f7eecb', '#7d6420', '#d3a92c'], red: ['#f8d9d8', '#96403d', '#d64b45'], grey: ['#ecebee', '#6f6d75'], plum: ['#efe2ef', '#7c5480'], rust: ['#f8e4d8', '#93583a'], green: ['#dceee2', '#3f7355', '#4f9a70'] };
export { TAG };
export function chip(g, s, x, y, c, { size = 13, dot = false, h = 20 } = {}) { const w = wide(s, size, 500) + (dot ? 26 : 13); rr(g, x, y - h * .72, w, h, dot ? h / 2 : 5); g.fillStyle = c[0]; g.fill(); if (dot) { g.beginPath(); g.arc(x + 11, y - h * .22, 3.6, 0, 7); g.fillStyle = c[2]; g.fill(); } txt(g, s, x + (dot ? 19 : 6.5), y, size, c[1], 500); return w; }
const COLS = {
  plan: { x: 148, tag: ['Shaping', 'amber', 5], from: 350.6, items: [['Import from sheets', [['Platform', 'amber'], ['Data', 'rust']], 1, '#6d6b73', 'table'], ['Keyboard shortcuts', [['Mobile', 'grey']], 5, '#6d6b73', 'grid'], ['Access review', [['Data', 'rust']], 2, '#8d8b93', 'lock']] },
  done: { x: 416, tag: ['Shipped', 'blue', 20], from: 354.6, items: [['Night theme', [['Desktop', 'plum'], ['Mobile', 'grey']], 20, '#b98b2c', 'star'], ['Review reminders', [], 11, '#cf7a35', 'chat'], ['Guest links, no login', [], 4, '#c9575a', 'person'], ['Single sign-on', [], 3, '#6d6b73', 'lock']] },
  risk: { x: 700, tag: ['At risk', 'red', 11], from: 359.6, items: [['Journal view', [['Desktop', 'plum']], 7, '#b8413d', 'doc'], ['Tablet layout', [['Mobile', 'grey']], 3, '#8d8b93', 'board'], ['Offline sync', [['Data', 'rust']], 9, '#7d5aa8', 'ring']] }
};
const GAP = [118, 88, 88, 88];
function column(g, f, c, dx, dy = 0) {
  const x = c.x + dx, k = out3(seg(f, c.from + 8, c.from + 14));
  alpha(g, k, () => { const y = 258 + dy - 16 * (1 - k), w = chip(g, c.tag[0], x - 9, y, TAG[c.tag[1]], { dot: true, size: 13.5, h: 21 }); txt(g, String(c.tag[2]), x + w + 1, y, 13, '#a7a5ac', 500); });
  let y = 299 + dy;
  c.items.forEach(([title, tags, n, col, ic], i) => {
    const q = seg(f, c.from + i * 1.1, c.from + 10 + i * 1.1), a = out3(q), yy = y - 38 * (1 - a) + (c.x === 148 || i < 1 ? 0 : 0);
    alpha(g, a, () => { icon(g, ic, x, yy - 13.5, 16, col, 1.5); txt(g, title, x + 23, yy, 16, '#2c2b30', 600, 'left', -.1); let tx = x + 5; tags.forEach(([s, t]) => { tx += chip(g, s, tx, yy + 28, TAG[t], { size: 12.6 }) + 8; }); const cy = yy + (tags.length ? 57 : 29); icon(g, 'chat', x + 2, cy - 12, 14.5, '#a9a7ae', 1.2); txt(g, String(n), x + 22, cy, 13, '#a09ea6', 500); });
    y += tags.length ? GAP[i] : 88;
  });
}
const PLAN_DX = [[371, 0], [372, 11], [374, 36], [375, 57], [376, 82], [377, 118], [378, 166], [379, 206], [380, 232], [381, 250], [383, 264], [386, 268]], DONE_DX = [[376, 0], [378, -18], [379, -38], [380, -78], [381, -142], [382, -200], [383, -238], [385, -262], [387, -268]];
const PLAN_DY = [[370, 0], [371, 2.5], [372, 7], [374, 17], [376, 35], [377, 45], [378, 52], [379, 52.5], [380, 46], [381, 35], [382, 22], [383, 13], [384, 6.5], [386, .8], [387, 0]], DONE_DY = [[372, 0], [374, 3], [376, 8], [377, 12], [378, 19], [379, 28], [380, 43], [381, 58], [382, 41], [383, 26], [384, 16.5], [386, 5.5], [388, 0]]; // both columns swing on an arc
function paint(g, f) {
  g.setTransform(K, 0, 0, K, 0, 0); g.globalAlpha = 1; const paper = grad(g, 0, 0, 1000, 560, [0, '#fbfafb'], [.45, '#fefefe'], [1, '#f5f3f6']); g.fillStyle = paper; g.fillRect(0, 0, SW, SH);
  for (let i = 0; i < 4; i++) { const r = seg(f, 293 + i * 3.4, 313 + i * 3.4); if (r > 0 && r < 1) { const s = lerp(.12, 1.02, out3(r)); alpha(g, .07 * Math.sin(Math.PI * r), () => { g.lineWidth = 16; g.strokeStyle = '#8d8896'; g.filter = 'blur(9px)'; rr(g, 500 - 470 * s, 280 - 250 * s, 940 * s, 500 * s, 70); g.stroke(); g.filter = 'none'; }); } }
  const h = out3(seg(f, 325.4, 333)), t = out3(seg(f, 327.4, 334.5)), e = out3(seg(f, 330.4, 335.5));
  g.save(); g.beginPath(); g.rect(0, 26, SW, SH); g.clip();
  alpha(g, e, () => emblem(g, 114, 81 - 8 * (1 - e), .148, { ink: '#2a292e', turn: f * .02, moon: .6 }));
  alpha(g, t, () => txt(g, 'Product', 142, 90 - 44 * (1 - t), 32, '#232227', 650, 'left', -.4));
  alpha(g, h, () => { const y = 147 - 22 * (1 - h); let x = 106;
    [['board', 'By status'], ['board', 'By sprint'], ['line', 'Launch plan'], ['cal', 'Calendar'], ['grid', 'By owner'], ['list', 'List']].forEach(([ic, s], i) => { icon(g, ic, x, y - 13, 16, i ? '#97959c' : '#3a393e', 1.4); txt(g, s, x + 23, y, 14.6, i ? '#89878f' : '#2c2b30', i ? 500 : 600); const w = 23 + wide(s, 14.6, i ? 500 : 600); if (!i) { g.fillStyle = '#2c2b30'; g.fillRect(x - 5, y + 13, w + 9, 2.2); } x += w + 26; });
    g.fillStyle = '#e7e5e9'; g.fillRect(100, y + 15.6, 838, 1); txt(g, 'Filter', 834, y, 14, '#6f93bd', 500); txt(g, 'Sort', 884, y, 14, '#6f93bd', 500); icon(g, 'search', 924, y - 12, 15, '#9d9ba2', 1.4);
    const p = seg(f, 326.4, 335); alpha(g, p, () => { let cx = 100; const cy = y + 48; [['up', 'Due date', 1], ['person', 'Team', 1], ['ring', 'Status', 1], ['target', 'Priority', 0]].forEach(([ic, s, on]) => { const w = wide(s, 13.6, 500) + 47; rr(g, cx, cy - 17, w, 25, 12.5); g.fillStyle = on ? '#edf3f9' : '#f6f5f7'; g.fill(); g.lineWidth = 1; g.strokeStyle = on ? '#dbe6f1' : '#e8e6ea'; g.stroke(); icon(g, ic, cx + 9, cy - 11, 13, on ? '#4a7fb5' : '#9c9aa1', 1.5); txt(g, s, cx + 26, cy, 13.6, on ? '#3f6f9f' : '#8f8d95', 500); icon(g, 'down', cx + w - 17, cy - 9, 10, on ? '#7ea3c8' : '#b5b3ba', 1.8); cx += w + 13; }); txt(g, '+ Add filter', cx + 6, cy, 13.6, '#a7a5ac', 500); }); });
  g.restore(); g.save(); g.beginPath(); g.rect(0, 222, SW, SH - 222); g.clip();
  const pd = key(f, PLAN_DX), dd = key(f, DONE_DX), lift = Math.sin(Math.PI * cl(pd / 268)); column(g, f, COLS.risk, 0); column(g, f, COLS.done, dd, key(f, DONE_DY));
  if (f > 350) { const py = key(f, PLAN_DY); if (pd > 0) { const card = (c) => rr(c, COLS.plan.x + pd - 24, 233 + py, 270, 500, 12); alpha(g, lift, () => shadow(g, card, 12, 4, 'rgba(60,52,76,.07)')); card(g); g.fillStyle = paper; g.fill(); } column(g, f, COLS.plan, pd, py); }
  g.restore();
}
const PTR = [[337.4, 96, 190, 1.9, .3], [339, 122, 180, 1.4, .1], [341, 166, 172, 1, -.3], [343, 188, 171, .98, -.42], [345.6, 187, 172, .98, -.42], [347, 174, 190, 1, -.2], [348, 163, 214, 1, .2], [349, 147, 246, 1, .6], [350, 133, 288, 1, .8], [351, 124, 346, 1, .85], [352, 130, 402, 1, .85], [353, 154, 432, 1, .85], [354, 180, 440, 1, .8], [355, 203, 435, 1, .75], [356, 238, 418, 1, .55], [357, 274, 392, 1, .3], [358, 301, 358, 1, .1], [359, 316, 322, 1, 0], [360, 322, 290, 1, -.05], [361, 321, 268, 1, -.12], [363, 314, 243, 1, -.2], [365, 311, 236, 1, -.22], [368, 317, 243, 1, -.18], [370, 330, 252, 1, -.12], [372, 366, 262, 1, 0], [374, 412, 272, 1, 0], [376, 462, 274, 1, 0], [378, 514, 266, 1, 0], [380, 546, 252, 1, -.08], [382, 558, 234, 1, -.2], [384, 562, 224, 1, -.3], [386.5, 563, 219, 1, -.34]];
const NEAR = [[377.6, 716, 590, .1], [379, 746, 470, .1], [380, 764, 398, .1], [381, 779, 326, .12], [382, 794, 258, .12], [383, 808, 198, .1], [384, 818, 148, .05], [385, 823, 110, -.05], [386, 826, 90, -.12], [387, 827, 84, -.16]];
export function panel(g, f) {
  if (f < 277 || f > 393) return; const dy = key(f, IN), m = corners(SW, SH, REST.map(([x, y]) => [x, y + dy])), rect = [0, 0, SW, SH];
  const path = (c) => outline(c, m, [6, 10, SW - 12, SH - 14], 50);
  shadow(g, path, 60, 30, 'rgba(62,54,78,.30)'); shadow(g, path, 14, 5, 'rgba(62,54,78,.20)');
  const q = Math.min(Math.round(f * 200) / 200, 386.5); if (S.ver !== q) { paint(S, q); S.ver = q; }
  sheets(g, [{ m, rect: [-1.6, -1.6, SW + 3.2, SH + 3.2], color: [255, 255, 255, .8], radius: 49 }, { m, rect, tex: texture('board', S.canvas, q), radius: 47, bias: -.4 }]);
}
export function boardPointers(g, f) {
  if (f < 337 || f > 393) return; const dy = f > 385 ? key(f, IN) : 0, v = (T, c) => key(f, T, c);
  pointer(g, v(PTR, 1), v(PTR, 2) + dy, v(PTR, 3) * .84, v(PTR, 4), { a: smooth(seg(f, 337.4, 341)), blur: 5 * (1 - seg(f, 337.4, 340.4)) });
  if (f > 377.6) pointer(g, v(NEAR, 1), v(NEAR, 2) + dy * 1.25, 1.6, v(NEAR, 3), { a: seg(f, 377.6, 379), blur: 1.4 + 3 * (1 - seg(f, 380, 385)) });
}
export { place };

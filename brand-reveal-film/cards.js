// 190-266: colour cards push each other off (left, up, right), then shrink into one row of swatches that folds away.
import { g, W, H, seg, lerp, key, alpha, F, txt, mesh, img, lin, rr } from './kit.js';
import { C } from './colors.js';
// the four colours are our own: every sampled grid is shifted by the same amount as its label
const shift = (rows, d) => rows.map((r) => r.trim().split(/\s+/).map((c) => d.map((v, i) => Math.max(0, Math.min(255, parseInt(c.slice(i * 2, i * 2 + 2), 16) + v)).toString(16).padStart(2, '0')).join('')).join(' '));
const M1 = mesh(shift(C.card1, [-5, 5, -4])), M2 = mesh(shift(C.card2, [-5, -5, 6])), M3 = mesh(shift(C.card3a, [5, 2, 1])), M4 = mesh(shift(C.card3, [5, 2, 1])), WHITE = '#f3f4f4';
const RISE = [[-1, 200], [0, 150], [1, 48], [2, 9], [3, 2], [4, 0]];
function label(f, f0, title, l1, l2, col, wt = 540, sub = col) { // big title rises, two small lines type on
  const o = f - f0; if (o > -1) { g.save(); g.beginPath(); g.rect(-400, 480, 3000, 260); g.clip(); txt(title, 106, 690 + key(o, RISE), F(wt, 190), col, -7.6); g.restore(); }
  const u = (s, q, d) => s.slice(0, Math.ceil(s.length * seg(o, q, q + d))); txt(u(l1, .3, 1), 104, 802, F(650, 35), sub); txt(u(l2, 1.4, 5), 104, 857, F(650, 35), sub);
}
export const cardOne = (f) => { img(M1); label(f, 191, 'Ember Red', 'RGB 250, 85, 32', '#FA5520', '#fff8e6', 540, '#fff3c8'); };
const cardTwo = (f) => { img(M2); label(f, 210.2, 'Mango Orange', 'RGB 250, 171, 64', '#FAAB40', '#fffae0', 540, '#fff6c2'); };
const cardThree = (f) => { const card = (m) => { g.drawImage(m, m.width - 4, 0, 1, m.height, W - 12, 0, 180, H); g.drawImage(m, 0, 0, m.width - 4, m.height, 0, 0, W - 10, H); }; card(M3); alpha(seg(f, 225, 230), () => card(M4)); label(f, 220.6, 'Dark Walnut', 'RGB 43, 38, 35', '#2B2623', '#ffffff'); };
const SINK = [[242.2, 0], [243, 46], [244, 128], [245, 210]];
function cardFour(f) { g.fillStyle = WHITE; g.fillRect(0, 0, W, H); if (f > 245.2) return;
  const o = f - 235.1; if (o > -1) { g.save(); g.beginPath(); g.rect(-400, 480, 3000, 240); g.clip(); txt('Soft Chalk', 106, 690 + key(o, RISE) + key(f, SINK), F(300, 190), `rgba(118,122,122,${lerp(.5, .92, seg(f, 235.5, 238))})`, -7.6); g.restore(); }
  alpha(1 - seg(f, 242, 243), () => { txt('RGB 243, 244, 244', 104, 802, F(400, 35), `rgba(150,152,152,${.4 * seg(f, 236.5, 238.5)})`); txt('#F3F4F4', 104, 857, F(400, 35), `rgba(150,152,152,${.4 * seg(f, 237, 239)})`); }); }
// edge of the incoming card, px
const E1 = [[207.4, 1920], [208, 1846], [209, 1340], [210, 860], [211, 380], [212, 148], [213, 42], [214, 6], [215, 0]];
const E2 = [[219.6, 1080], [220, 1066], [221, 810], [222, 412], [223, 168], [224, 56], [225, 15], [226, 3], [227, 0]];
const E3 = [[231.2, 0], [232, 230], [233, 880], [234, 1420], [235, 1660], [236, 1840], [237, 1904], [238, 1920]];
const push = (dx, dy, fn) => { g.save(); g.translate(dx, dy); fn(); g.restore(); };
const clip = (x, y, w, h, fn) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); fn(); g.restore(); };
const shade = (x0, y0, x1, y1, c) => { g.fillStyle = lin(x0, y0, x1, y1, [0, c + '0)'], [1, c + '.75)']); g.fillRect(x0, y0, x1 - x0 || W, y1 - y0 || H); };
export function cards(f) {
  if (f < 215) { const e = key(f, E1); push(-(W - e) * .085, 0, () => cardOne(f)); if (e < W) { shade(e - 70, 0, e, 0, 'rgba(236,120,0,'); clip(e, 0, W, H, () => push(e, 0, () => cardTwo(f))); } return; }
  if (f < 227) { const e = key(f, E2); push(0, -(H - e) * .05, () => cardTwo(f)); if (e < H) { shade(0, e - 130, 0, e, 'rgba(240,118,30,'); clip(0, e, W, H, () => push(0, e, () => cardThree(f))); } return; }
  if (f < 245.4) { const e = key(f, E3); if (e < W) push(-e * .06, 0, () => cardThree(f)); if (e > 0 && e < W) { g.fillStyle = lin(e, 0, e + 110, 0, [0, 'rgba(226,232,248,.75)'], [1, 'rgba(200,208,228,0)']); for (let i = 0; i < 24; i++) alpha(1 - i / 24, () => g.fillRect(e, i * 22, 110, 22)); } if (e > 0) clip(0, 0, e, H, () => push((e - W) * 1, 0, () => cardFour(f))); return; }
  swatches(f);
}
// ---- the row of swatches: every card runs the same curve, one frame after the one on top of it
const P = [[-1, 0], [0, .055], [1, .19], [2, .455], [3, .725], [4, .875], [5, .965], [6, .994], [7, 1]];
const COLS = [[66, 512], [512, 961], [961, 1405], [1405, 1850]], TOP = 146, BOT = 936;
const FOLD = [[259.6, 1850], [260, 1500], [261, 1366], [262, 1246], [263, 944], [264, 440], [265, 140], [266, 60]];
const FILLS = [() => lin(0, 146, 300, 936, [0, '#eeaf00'], [.6, '#edbf00'], [1, '#ebc500']), () => lin(0, 146, 0, 936, [0, '#eac450'], [.35, '#eada4e'], [.65, '#eadf50'], [1, '#e7c84e']), () => lin(0, 146, 0, 936, [0, '#989290'], [.45, '#a09792'], [1, '#a2948a'])];
const NAMES = [['Ember Red', 'RGB 250, 85, 32', '#FA5520'], ['Mango Orange', 'RGB 250, 171, 64', '#FAAB40'], ['Dark Walnut', 'RGB 43, 38, 35', '#2B2623'], ['Soft Chalk', 'RGB 243, 244, 244', '#F3F4F4']];
function swatches(f) {
  g.fillStyle = WHITE; g.fillRect(0, 0, W, H); const R = key(f, FOLD); if (R <= 66) return; g.save(); if (f > 252) { rr(66, 100, R - 66, 880, 0); g.clip(); }
  COLS.forEach(([a, b], i) => { const p = key(f - 246 - (3 - i) * .98, P), x = a * p, r = lerp(W, b, p), y = TOP * p, h = lerp(H, BOT, p) - y, q = seg(f, 249, 252);
    if (i === 0) { rr(x, y, r - x, h, [18 * q, 0, 0, 18 * q]); g.fillStyle = FILLS[0](); g.fill(); return; }
    g.fillStyle = i < 3 ? FILLS[i]() : WHITE; g.fillRect(x, y, r - x + 1, h); const m = p > 0 && p < 1 ? Math.sin(Math.PI * Math.min(1, p * 1.05)) : 0;
    if (i === 2 && m > 0) { g.fillStyle = lin(x - 190 * m, 0, x, 0, [0, 'rgba(255,130,50,0)'], [.7, `rgba(255,112,48,${.85 * m})`], [1, `rgba(236,104,60,${m})`]); g.fillRect(x - 190 * m, y, 190 * m, h); }
    if (i === 3 && m > 0) { g.fillStyle = lin(x - 90 * m, 0, x, 0, [0, 'rgba(206,214,176,0)'], [1, `rgba(214,220,190,${.9 * m})`]); g.fillRect(x - 90 * m, y, 90 * m, h); } });
  NAMES.forEach(([n, l1, l2], i) => { const o = f - 251.6 - i * .8, x = COLS[i][0] + 28, c = i < 3 ? 'rgba(255,255,255,.96)' : 'rgba(150,152,152,.55)', out = seg(f, 259.6, 260.8); if (o <= 0) return; const k = (1 - seg(o, 0, 2.6)) ** 2.4;
    g.save(); g.beginPath(); g.rect(x - 6, 172, 420, 52); g.clip(); txt(n, x, 212 + 44 * k + 40 * out, F(500, 31), c, -.6); g.restore();
    alpha(seg(o, .6, 2) * (1 - seg(f, 260.2, 261.6)), () => { txt(l1, x, 872, F(500, 20), c); txt(l2, x, 898, F(500, 20), c); }); });
  g.restore();
}

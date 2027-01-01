// 16 seconds, one pointer, one camera: a product page, then the page turns out to be one cell of the sheet.
import { film, moves, arrow } from '../scripts/cursors.js';
import { INK, PAPER, HOT, FONT, SWATCHES, CARDS, INFO, BUY, ready, drawPage, drawBuy, print } from './page.js';
import { CW, CH, HERO, cellAt, makeSheet, drawCell, drawLines, drawTitle } from './sheet.js';

const W = 1920, H = 1080, S = CW / W, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, u) => a + (b - a) * u;
const smooth = (u) => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); }, seg = (t, a, d) => smooth((t - a) / d);
const g = document.getElementById('c').getContext('2d');
window.DUR = 16;

// The pointer, in page units. Moves overlap, so the path bends and never turns a corner.
const HOLD = [1.2, 1.35], LIT = HOLD[0] + 1.15, PICK = 4.55, BUYS = 11.3, BACK = 11.75, LONG = 3.3;
const stops = [
  { t: -.45, d: 1.6, x: 512, y: 520, bend: -.24 },
  { t: 2.55, d: 1.15, x: 1210, y: 350, bend: .13 }, { t: 3.72, d: .6, x: 1310, y: 351 },
  { t: 4.95, d: .95, x: 1150, y: 466, bend: .16 }, { t: 5.75, d: 1.6, x: 1545, y: 467 },
  { t: 7.05, d: 1.1, x: 1720, y: 625, bend: -.14 }, { t: 7.9, d: 1.2, x: 1590, y: 690, bend: -.12 },
  { t: 8.95, d: 1, x: 1434, y: 828, bend: -.12 }, { t: 10.15, d: 1, x: 1346, y: 936, bend: .16 }, { t: 10.8, d: .7, x: 1322, y: 929 },
];
const walk = moves({ x: 150, y: 800 }, stops, [HOLD, [PICK, .14], [BUYS, .14]]);
const path = (t) => {
  const q = walk(t), late = smooth((t - BACK) / 1.5), a = (t - BACK) * 1.55;      // after the click it keeps circling on the button
  return { x: q.x + Math.sin(t * 1.7) * 3 + late * Math.sin(a) * 118, y: q.y + Math.cos(t * 2.1) * 2.4 + late * Math.sin(a * 2) * 20, down: q.down };
};
// One effect is on during [from, to]; the engine fades it in and out by itself.
const fx = (name, from, to, o = {}) => film(name, { w: W, h: H, size: 1.65, font: FONT, ink: INK, paper: PAPER, color: HOT, ...o, path: (t) => ({ ...path(t), inside: t >= from && t < to }) });
const E = {
  line: fx('lineTrail', 0, 1.35, { ink: PAPER, size: 2.6 }),
  hold: fx('holdToFill', .85, 2.72, { ink: PAPER, time: 1.15, radius: 27 }),
  snap: fx('snapToButton', 3, 5.0, { targets: SWATCHES }),
  ripple: fx('clickRipple', 4.4, 6),
  lens: fx('magnifier', 5.35, 7.3, { scene: print, radius: 41, zoom: 2 }),
  tilt: fx('tiltCard', 7.2, 9.25, { targets: CARDS, angle: .2 }),
  view: fx('viewLabel', 7.2, 9.25, { targets: [CARDS[1]], size: 1.9 }),
  tip: fx('tooltip', 9.3, 10.45, { targets: [INFO], size: 1.75, swing: true }),
  magnet: fx('magnetic', 9.8, 99, { targets: [BUY], power: .3, reach: 34 }),
  burst: fx('clickBurst', 11, 14, { size: 2.7 }),
};
const HUD = [[.05, '02', 'Line trail'], [1.15, '29', 'Hold to fill'], [2.9, '23', 'Snap to button'], [4.5, '27', 'Click ripple'], [5.6, '20', 'Magnifier'], [7.2, '35', 'Tilt card and view label'], [9.25, '25', 'Tooltip'], [10.4, '22', 'Magnetic'], [11.2, '28', 'Click burst']];

// The camera on the page: middle of the view and zoom. Long moves that overlap; it never leaves the page.
const eyeAt = moves({ x: 560, y: 505 }, [{ t: .6, d: 3.4, x: 900, y: 500 }, { t: 4.7, d: 1.9, x: 1330, y: 470 }, { t: 6.8, d: 1.9, x: 1400, y: 640 }, { t: 8.9, d: 2.3, x: 1330, y: 850 }]);
const zoomAt = moves({ x: Math.log(1.86), y: 0 }, [{ t: 1.4, d: 2.7, x: Math.log(1.24), y: 0 }, { t: 4.7, d: 1.9, x: Math.log(1.9), y: 0 }, { t: 7, d: 3.6, x: Math.log(2.06), y: 0 }]);
function camera(t) {
  const z = Math.exp(zoomAt(t).x + .012 * Math.sin(t * .8)), e = eyeAt(t), [ox, oy] = cellAt(HERO);
  const px = clamp(e.x, W / 2 / z, W - W / 2 / z), py = clamp(e.y, H / 2 / z, H - H / 2 / z);
  const Z0 = z / S, u = smooth(((t - BACK) / LONG) ** .8 || 0), Z = Math.exp(mix(Math.log(Z0), 0, u));
  const k = (1 / Z - 1 / Z0) / (1 - 1 / Z0), x0 = ox + px * S, y0 = oy + py * S;     // one straight pull: a fixed point stays fixed on screen
  return { Z, x: mix(x0, W / 2, k), y: mix(y0, H / 2, k), u };
}

let sheet;
function hud(t) {
  const i = HUD.findLastIndex(([a]) => t >= a); if (i < 0) return;
  const show = seg(t, .05, .5) * (1 - seg(t, BACK - .1, .5)); if (show < .01) return;
  const wide = ([, n, s]) => { g.font = `600 25px ${FONT}`; return g.measureText(s).width + 92; };
  const u = i ? seg(t, HUD[i][0], .5) : 1, w = mix(i ? wide(HUD[i - 1]) : 0, wide(HUD[i]), u), y = 990 + (1 - show) * 60;
  g.save(); g.globalAlpha = show; g.fillStyle = INK; g.beginPath(); g.roundRect(56, y - 27, w, 54, 27); g.fill(); g.clip(); g.textBaseline = 'middle'; g.textAlign = 'left';
  for (const [j, off] of [[i - 1, -u * 44], [i, (1 - u) * 44]]) { if (j < 0 || Math.abs(off) > 43) continue; g.globalAlpha = show * (1 - Math.abs(off) / 44); g.font = `600 25px ${FONT}`; g.fillStyle = '#ff7a4d'; g.fillText(HUD[j][1], 80, y + 1 + off); g.fillStyle = PAPER; g.fillText(HUD[j][2], 120, y + 1 + off); }
  g.restore();
}

window.render = (t) => {
  const c = camera(t), p = path(t), v = smooth((Math.log(3.4) - Math.log(c.Z)) / Math.log(3.4 / 1.12)) * +(c.u > 0);   // v: page to specimen
  for (const k in E) E[k].at(t);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  g.setTransform(c.Z, 0, 0, c.Z, W / 2 - c.x * c.Z, H / 2 - c.y * c.Z); g.zoom = 1;
  if (c.u > 0) {
    const L = c.x - W / 2 / c.Z, R = c.x + W / 2 / c.Z, T = c.y - H / 2 / c.Z, B = c.y + H / 2 / c.Z;
    if (L < cellAt(0)[0]) drawTitle(g);
    sheet.forEach((cell, i) => { const [x, y] = cellAt(i); if (i !== HERO && x < R && x + CW > L && y < B && y + CH > T) drawCell(g, cell, i, t); });
    drawLines(g, c.Z);
  }
  const [ox, oy] = cellAt(HERO);
  // The page, at its true size inside the cell; near the end of the pull everything but the button leaves.
  const q = E.hold.at(t).s.f, level = t < LIT ? .82 * smooth(q) : .82 + .18 * seg(t, LIT, .35), ember = seg(t, PICK + .04, 1.15);
  const frame = (fn) => { g.save(); g.translate(ox, oy); g.scale(S, S); fn(); g.restore(); };
  g.zoom = c.Z * S;
  if (v < 1) frame(() => { g.globalAlpha = 1 - smooth(v * 1.7); g.beginPath(); g.rect(0, 0, W, H); g.clip(); drawPage(g, { level, ember, ember2: seg(t, PICK + .04, .55), near: .05 * (t / 16), swatches: E.snap.targets, cards: E.tilt.targets, info: E.tip.targets[0], bag: +(t > BUYS + .2) }); });
  if (v > 0) drawCell(g, sheet[HERO], HERO, t, smooth(v * 2.2 - 1.2));
  // The button and the pointer live in the button's own space, which slides from the page into the middle of the cell.
  const bx = BUY.x + 200, by = BUY.y + 52, k = mix(S, .27, v), X = mix(ox + bx * S, ox + CW / 2, v), Y = mix(oy + by * S, oy + 65, v);
  g.save(); g.translate(X, Y); g.scale(k, k); g.translate(-bx, -by); g.zoom = c.Z * k;
  drawBuy(g, E.magnet.targets[0], seg(t, BUYS + .1, .5));
  for (const n of ['line', 'hold', 'snap', 'ripple', 'lens', 'tip', 'view', 'burst']) if (E[n].env && t < 14) E[n].draw(g, t);
  const away = Math.max(...['snap', 'lens', 'view'].map((n) => E[n].hides()));
  arrow(g, p.x, p.y, mix(1.75, 3.45, v) * (1 - away), p.down, E.line.env.arrowEnv ||= { ink: INK }); g.restore();
  g.setTransform(1, 0, 0, 1, 0, 0); hud(t);
};
(async () => { await Promise.all([document.fonts.load(`600 20px Tight`), ready()]); await document.fonts.ready; sheet = makeSheet(); window.READY = true; const at = new URLSearchParams(location.search).get('t'); if (at !== null) return window.render(+at);
  if (!navigator.webdriver) { const t0 = performance.now(), play = (n) => { window.render(((n - t0) / 1000) % window.DUR); requestAnimationFrame(play); }; requestAnimationFrame(play); } })();

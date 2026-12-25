// The phone and its screens, in the phone's own units (screen 492 x 1013). All motion values arrive as numbers in `s`.
import { mix, clamp, box, carryCard, growMenu, echo } from './carry.js';
import { THINGS } from './things.js';
import { text } from './words.js';
export const SHOP = 'Yelio';
const PAPER = '#f3f2f5', NIGHT = '#131217', BLACK = '#09080b', SOFT = '#5d5c62';
const W = 492, H = 1013, S = 219;
const spot = (i) => ({ x: i % 2 ? 254.3 : 19, y: 117.6 + 297.8 * (i >> 1), w: S, h: S, r: 23.5 });
export const CARD = spot(1), HERO = { x: 0, y: 0, w: W, h: 374.2, r: 0 };
const BUTTON = { x: 425.4, y: 46.6, w: 48, h: 48, r: 24 }, PANEL = { x: 136.9, y: 46.6, w: 336.5, h: 366.2, r: 24 };
const MARK = [449.4, 70.6];

function thing(g, i, { x, y, w, r }) {
  g.save(); g.translate(x, y); g.scale(w / S, w / S); g.fillStyle = THINGS[i].bg; box(g, { x: 0, y: 0, w: S, h: S, r: r * S / w }); g.fill(); THINGS[i].paint(g); g.restore();
}
const names = (g, i, x, y) => {
  text(g, THINGS[i].name, { x: x + 1.6, y: y + 248.8, size: 21.4, track: -.055, color: BLACK });
  text(g, THINGS[i].made, { x: x + 1.7, y: y + 268.4, size: 15.7, weight: 400, track: -.018, color: SOFT });
};
function header(g) {
  g.strokeStyle = BLACK; g.lineWidth = 4.2; g.beginPath(); g.arc(32.6, 71, 9.3, -.15, Math.PI * 2 - 1.15); g.stroke();
  g.fillStyle = BLACK; g.beginPath(); g.arc(32.6 + 9.3 * Math.cos(-.65), 71 + 9.3 * Math.sin(-.65), 2.5, 0, 7); g.fill();
  text(g, SHOP, { x: 52.9, y: 79.7, size: 25.8, track: -.035, color: BLACK });
  g.strokeStyle = '#d9d8dc'; g.lineWidth = 1.3; g.beginPath(); g.arc(...MARK, 23.6, 0, 7); g.stroke();
}
/** Two lines that turn into a cross. k: 0 lines, 1 cross. */
function lines(g, k, color) {
  g.strokeStyle = color; g.lineWidth = 2.7; g.lineCap = 'round';
  for (const d of [-1, 1]) { g.save(); g.translate(MARK[0], MARK[1] + 4 * d * (1 - k)); g.rotate(-d * k * Math.PI / 4); g.beginPath(); g.moveTo(-8, 0); g.lineTo(8, 0); g.stroke(); g.restore(); }
}
/** Outline that marks where a card is, or was. */
export function outline(g, { gap = 0, color, width, dash = [], alpha }) {
  if (alpha <= .003) return;
  const { x, y, w, h, r } = CARD;
  g.save(); g.globalAlpha *= alpha; g.strokeStyle = color; g.lineWidth = width; g.setLineDash(dash); g.lineCap = dash.length ? 'round' : 'butt';
  box(g, { x: x - gap, y: y - gap, w: w + 2 * gap, h: h + 2 * gap, r: r + gap }); g.stroke(); g.restore();
}
const top = (g) => { header(g); lines(g, 0, BLACK); };
function grid(g, press, keepCard) {
  THINGS.forEach((_, i) => {
    if (i === 1 && !keepCard) return;
    const at = spot(i);
    g.save();
    if (i === 1 && press) { const k = 1 - .036 * press; g.translate(at.x + S / 2, at.y + S / 2); g.scale(k, k); g.translate(-at.x - S / 2, -at.y - S / 2); }
    thing(g, i, at); names(g, i, at.x, at.y); g.restore();
  });
}
function buy(g) {
  g.fillStyle = BLACK; box(g, { x: 24.6, y: 505.6, w: 443.6, h: 66.4, r: 33.2 }); g.fill();
  text(g, 'Add to bag', { x: 246, y: 546.2, size: 22.3, weight: 500, track: -.03, align: 'center', color: '#fff' });
}
function about(g) {
  g.fillStyle = '#d8d7da'; g.fillRect(27, 601.4, 438, 1.2);
  text(g, 'A moon of soft light.', { x: 26.8, y: 640.3, size: 19.4, weight: 400, track: -.013, color: SOFT });
  text(g, 'Made to order.', { x: 26.6, y: 667.3, size: 19.6, weight: 400, track: -.022, color: SOFT });
}
function more(g) {
  thing(g, 0, { x: 27, y: 703, w: 212.4, r: 22.8 }); thing(g, 3, { x: 253, y: 703, w: 212.4, r: 22.8 });
}
function backButton(g) {
  g.fillStyle = '#323136'; g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 1.1; g.beginPath(); g.arc(45.7, 70.6, 23.6, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = '#f5f4f7'; g.lineWidth = 2.7; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(48.6, 63.2); g.lineTo(41.2, 70.6); g.lineTo(48.6, 78); g.stroke();
}
/** The list (p = 0), the page (p = 1) and every moment between them. */
function screen(g, p, press) {
  g.fillStyle = PAPER; g.fillRect(-2, -2, W + 4, H + 4);
  if (p <= 0) { top(g); return grid(g, press, true); }
  // A press that is still letting go when the card sets off carries over into its first rectangle.
  const q = 1 - .036 * press * (1 - p), half = S / 2;
  const from = { ...CARD, x: CARD.x + half * (1 - q), y: CARD.y + half * (1 - q), w: S * q, h: S * q };
  carryCard(g, p, {
    from, to: HERO, lift: 30, recede: .08,
    oldPage: [{ fade: [.065, .34], paint: top }, { fade: [.06, .455], shrink: true, paint: (c) => grid(c, 0, false) }],
    newPage: [{ fade: [.563, .945], paint: buy }, { fade: [.58, .945], paint: about }, { fade: [.575, .945], paint: more }], over: backButton,
    picture(c, r) {
      c.fillStyle = NIGHT; c.fillRect(r.x, r.y, r.w, r.h);
      // On the page the lamp is 1.69 times larger and sits 17 lower than the middle; both arrive with the rectangle.
      const k = mix(q, 1.69, p), y = mix(CARD.y + 105 * q + half * (1 - q), 201.6, p);
      c.save(); c.translate(r.x + r.w / 2, y); c.scale(k, k); c.translate(-109.5, -105); THINGS[1].paint(c); c.restore();
    },
    title(c) {
      const x = mix(CARD.x + 1.6, 25.2, p);
      text(c, THINGS[1].name, { x, y: mix(CARD.y + 248.8, 440.6, p), size: mix(21.4, 49.3, p), track: mix(-.055, -.05, p), color: BLACK });
      text(c, THINGS[1].made, { x: x + mix(.1, 1, p), y: mix(CARD.y + 268.4, 475.6, p), size: mix(15.7, 21.2, p), weight: 400, track: -.019, color: SOFT });
    },
  });
}
const layers = {};
function layer(name, scale, paint) {
  const c = layers[name] ||= document.createElement('canvas'), w = Math.ceil(W * scale) + 2, h = Math.ceil(H * scale) + 2;
  c.width = w; c.height = h; const g = c.getContext('2d'); g.scale(scale, scale); paint(g); return c;
}
/** s: { carry, cut, press, dash, focus, land, menu, dim, scale, over(g) }. cut = 0..1 plain dissolve to the page. */
export function phone(g, s) {
  const { a, d, e, f } = g.getTransform(), px = a;
  g.save();
  g.shadowColor = 'rgba(0,0,0,.62)'; g.shadowBlur = 90 * px; g.shadowOffsetY = 46 * px; g.fillStyle = NIGHT;
  box(g, { x: -7.6, y: -7.6, w: W + 15.2, h: H + 15.2, r: 53 }); g.fill(); g.shadowColor = 'transparent';
  g.strokeStyle = '#232227'; g.lineWidth = 1.4; g.stroke();
  g.strokeStyle = '#0d0c10'; g.lineWidth = 3; box(g, { x: -1, y: -1, w: W + 2, h: H + 2, r: 46 }); g.stroke();
  box(g, { x: 0, y: 0, w: W, h: H, r: 45 }); g.clip();
  if (s.cut < 1) screen(g, s.carry, s.press);
  if (s.cut > 0) { const page = layer('page', px, (c) => screen(c, 1, 0)); g.save(); g.globalAlpha *= s.cut; g.setTransform(1, 0, 0, 1, e, f); g.drawImage(page, 0, 0); g.restore(); }
  outline(g, { gap: 5.9, color: BLACK, width: 1.4, alpha: s.focus });
  echo(g, CARD, s.land, BLACK);
  outline(g, { color: '#fff', width: 2.5, dash: [8.6, 9.2], alpha: s.dash });
  if (s.menu > 0) { g.fillStyle = `rgba(0,0,0,${.292 * s.menu})`; g.fillRect(0, 0, W, H); }
  g.fillStyle = BLACK; box(g, { x: 184.4, y: 14.8, w: 123.4, h: 33.4, r: 16.7 }); g.fill();
  growMenu(g, s.menu, {
    button: BUTTON, panel: PANEL, paper: [243, 242, 245], fill: [19, 18, 23], edge: 'rgba(255,255,255,.07)', mark: (c, k, solid) => { if (solid > .4) lines(c, k, `rgba(255,255,255,${clamp((solid - .4) / .5)})`); },
    items: ['Shop', 'New in', 'Journal', 'About'].map((label, i) => (c) => text(c, label, { x: 168.4, y: 162.7 + 65.6 * i, size: 34.5, weight: i ? 500 : 600, track: -.045, color: i ? '#a8a7ae' : '#fff' })),
  });
  s.over?.(g);
  g.restore();
}

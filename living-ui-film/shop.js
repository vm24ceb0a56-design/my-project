// D. The shop: a pressed card grows into its product page while the shoe turns once over its sole. Measured from frames 213-267.
import { Spring, cl, lerp, key, group, lin, rr, txt, font, scaleOf, soft, chevron } from './kit.js';
import { shoe } from './shoe.js';
import { heart, search, filter, home, bag, person, status } from './icons.js';

export const VIEW = { x: 60, y: 326, w: 600, h: 624 };
export const FAR = 1.4564, NEAR = .6974, W = 390, H = 852;
export const camera = (s) => { const k = lerp(FAR, NEAR, s.cam.x); return { s: k, x: 359.5 - 195 * k, y: 341.7 - (k - .6974) * 588 }; };
export const GOODS = [
  { model: 'ridgeDark', name: 'Sundry Ridge III', price: '$285', x: 12.7, y: 170.4, w: 177.2, h: 176.8, sold: true, fill: '#f4f5f9' },
  { model: 'ridge', name: 'Sundry Ridge', price: '$245', x: 204.3, y: 170.4, w: 176.8, h: 176.8 },
  { model: 'court', name: 'Sundry Court 04', price: '$120', x: 14.1, y: 438.8, w: 171.3, h: 170.7 },
  { model: 'runner', name: 'Sundry Pace 27', price: '$210', x: 204.3, y: 436.6, w: 176.8, h: 176.6 },
];
export const COLORS = ['court', 'green', 'navy', 'red'], COLOR_NAMES = ['black', 'green', 'navy', 'red'], SIZES = ['US 7', 'US 8', 'US 9', 'US 10', 'US 11'];
export const PAGE = { x: 13.6, y: 113.7, w: 362.8, h: 354.2 }, THUMBS = [13.6, 99.7, 187, 273.2], THUMB = 72.4, THUMB_Y = 483.7, DOTS = 6;
export const RECTS = { back: { x: 12, y: 64, w: 36, h: 36 }, filter: { x: 295, y: 64, w: 36, h: 36 }, search: { x: 340, y: 64, w: 36, h: 36 }, size: { x: 13.6, y: 690, w: 124.7, h: 54 }, add: { x: 152.7, y: 690, w: 223, h: 54 } };
const INK = '#0e0d10', PRICE = '#e5764f';

// Seconds after the tap at which each part sets off, its spring, and (if any) a faster spring that leads it, for a softer start.
const PARTS = { gone0: [0, 7.31, 1.095], gone1: [.105, 7.31, 1.095], gone2: [.165, 7.31, 1.095], cam: [.165, 7.31, 1.095], right: [.156, 16.75, 1.17, 32.3], top: [.148, 14.66, 1.305, 26.8], bottom: [.156, 7.02, .936, 52.3], turn: [.1, 11.33, .82, 15.4], grow: [.175, 7.6, 1], text: [.417, 12.7, 1], size: [.307, 8.8, 1], act: [.392, 16, .92], head: [.41, 19, 1], th0: [.5, 11, 1], th1: [.6, 11, 1], th2: [.67, 11, 1], th3: [.76, 11, 1], dots: [.7, 13, 1] };
export function make() {
  const s = { sel: 2, open: false, since: 9, still: false, press: null, liked: new Set(), color: 0, fit: 2, view: 0, added: 0, spin: new Spring(0, 9, 1), squash: new Spring(0, 30, .8), push: new Spring(0, 34, .7), pop: new Spring(0, 16, .5), dot: new Spring(0, 18, .8), fade: new Spring(1, 14, 1), touch: null };
  s.leads = {}; for (const [k, [, w, z, lead]] of Object.entries(PARTS)) { s[k] = new Spring(0, w, z); if (lead) s.leads[k] = new Spring(0, lead, 1); } return s;
}
export function open(s, i) { if (s.open) return; Object.assign(s, { sel: i, open: true, since: 0, color: 0, view: 0 }); s.spin.set(0); s.dot.set(0); }
export function close(s) { if (!s.open) return; s.open = false; s.since = 0; s.press = null; s.spin.set(((s.spin.x % 360) + 360) % 360 > 180 ? (s.spin.x % 360) - 360 : s.spin.x % 360); s.spin.to = 0; }
export function pickColor(s, i) { if (i === s.color) return; s.was = s.color; s.color = i; s.fade.set(s.still ? 1 : 0); s.fade.to = 1; if (!s.still) s.spin.to += 360; }
export function pickView(s, i) { s.view = i; s.spin.to = Math.round(s.spin.to / 360) * 360 + i * 60; }
export function step(s, h) {
  s.since += h; for (const [k, [wait]] of Object.entries(PARTS)) { const lead = s.leads[k], goal = lead ?? s[k]; if (!s.open) goal.to = 0; else if (s.since >= wait) goal.to = 1; if (s.still) { lead?.set(s.open ? 1 : 0); s[k].set(s.open ? 1 : 0); continue; } if (lead) { lead.step(h); s[k].to = lead.x; } s[k].step(h); }
  s.squash.to = typeof s.press === 'number' && !s.open ? 1 : 0; s.push.to = s.press === 'add' ? 1 : 0; s.pop.to = s.added > 0 ? 1 : 0; s.dot.to = s.view;
  if (s.still) { s.spin.set(s.spin.to); s.dot.set(s.view); } for (const k of ['squash', 'push', 'pop', 'dot', 'spin', 'fade']) s[k].step(h);
}

export function ground(g, x0, y0, x1, y1) { g.fillStyle = '#f5f4f6'; g.fillRect(x0, y0, x1 - x0, y1 - y0); }

function drawShoe(g, name, cx, cy, w, deg, blur, a = 1) {
  if (a <= .01) return; const span = (w / 4.27) * 4.75, px = Math.min(1100, Math.ceil((span * scaleOf(g) * 1.6) / 64) * 64), im = shoe(name, deg, px, blur); g.save(); g.globalAlpha *= a; g.imageSmoothingQuality = 'high'; g.drawImage(im, cx - span / 2, cy - span / 2, span, span); g.restore();
}
const words = (g, p, x, y, k, d) => { const z = lerp(16.1, 22, k); txt(g, p.name, x, y, font(650, z), INK, 'left', -.032 * z); txt(g, 'everyday shoes', x, y + lerp(17.5, 26.5, k), font(430, z * .855), '#29282c', 'left', -.03 * z); txt(g, p.price, x, y + lerp(37.8, 52.3, k), font(620, z * .87), PRICE, 'left', -.03 * z); };
function like(g, p, on) { const x = p.x + p.w - 24, y = p.y + p.h - 24; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fillStyle = '#fff'; g.fill(); heart(g, x, y + .4, 7); if (on) { g.fillStyle = PRICE; g.fill(); } g.strokeStyle = on ? PRICE : INK; g.lineWidth = 1.5; g.lineJoin = 'round'; g.stroke(); }

const haze = (d) => .045 * Math.max(0, d - 26); // a neighbour stays sharp for its first steps, then blurs with distance
function neighbour(g, s, p, i, order) {
  const go = s[`gone${Math.min(2, order)}`].x, left = p.x < 100, dist = 298 * go, dx = left ? -dist : dist, dy = i === 3 ? -.115 * dist : i === 1 ? .068 * dist : .025 * dist; if (Math.abs(dx) > 385) return;
  soft(g, haze(dist), 1, () => {
    g.translate(dx, dy); const q = 1 - .075 * (s.sel === i ? s.squash.x : 0), cx = p.x + p.w / 2, cy = p.y + p.h / 2; g.save(); g.translate(cx, cy); g.scale(q, q); g.translate(-cx, -cy);
    rr(g, p.x, p.y, p.w, p.h, 19); g.fillStyle = p.fill ?? '#f6f5f8'; g.fill(); const wd = p.w * .86; drawShoe(g, p.model, cx, p.y + p.h * (p.sold || i === 1 ? .56 : .5), wd, 0, 0, p.sold ? .5 : 1);
    if (p.sold) { rr(g, p.x + 10.6, p.y + p.h - 34, 49.2, 20.2, 10.1); g.fillStyle = '#bebec2'; g.fill(); txt(g, 'sold out', p.x + 35.2, p.y + p.h - 20.7, font(600, 9.6), '#fff', 'center', -.1); } if (i !== 2) like(g, p, s.liked.has(i)); g.restore();
    words(g, p, p.x + 5.5, p.y + p.h + 25.4, 0);
  });
}
function row(g, s) { // the tops of the next row
  for (const [x, k] of [[13.6, -1], [204.3, 1]]) { const d = 298 * s.gone2.x; if (d > 385) continue; soft(g, haze(d), 1, () => { rr(g, x + k * d, 704.2 - .06 * d, 176.8, 176.8, 19); g.fillStyle = '#f6f5f8'; g.fill(); }); }
}
function chips(g, s) { // they leave one after another, left to right
  const gone = (i) => (s.open || s.cam.x > .02 ? (s.open ? cl((s.since - .36 - i * .032) / .11) : cl(s.cam.x * 6 - .4)) : 0), out = (i, fn) => { const v = gone(i); if (v < .98) soft(g, v * 8, 1 - v, fn); }, list = [['all', 13.6, 46], ['running', 66, 72], ['court', 144, 60], ['trail', 210, 56], ['basketball', 272, 96]];
  out(0, () => txt(g, 'Shoes', 13.6, 92, font(680, 25), INK, 'left', -.8));
  list.forEach(([t, x, w], i) => out(i, () => { rr(g, x, 110, w, 30, 15); g.fillStyle = i ? '#f3f2f5' : INK; g.fill(); txt(g, t, x + w / 2, 129.4, font(560, 12.5), i ? '#49484d' : '#fff', 'center', -.2); }));
}
function nav(g) {
  g.fillStyle = '#fefefe'; g.fillRect(0, 767, W, H - 767); g.fillStyle = '#e4e3e7'; g.fillRect(0, 766.8, W, 1.3); const off = '#d5d4d8';
  [['Home', 38.7, home], ['Shop', 117, search], ['Favourites', 195.7, (q, x, y, z) => { heart(q, x, y, z * 1.05); q.fill(); }], ['Bag', 273.9, (q, x, y, z) => bag(q, x, y, z, '#fefefe')], ['Profile', 352.7, person]].forEach(([t, x, f], i) => { g.fillStyle = i === 1 ? INK : off; g.strokeStyle = g.fillStyle; g.lineWidth = 2; g.lineCap = 'round'; f(g, x, 789, 10); txt(g, t, x, 811.8, font(i === 1 ? 650 : 560, 9.5), i === 1 ? INK : '#cfced3', 'center', -.05); });
  rr(g, 127.6, 837.4, 134.1, 5, 2.5); g.fillStyle = '#060507'; g.fill();
}

function product(g, s) {
  const p = GOODS[s.sel], r = s.right.x, t = s.top.x, b = s.bottom.x, q = 1 - .075 * s.squash.x, x0 = lerp(p.x, PAGE.x, r), x1 = lerp(p.x + p.w, PAGE.x + PAGE.w, r), y0 = lerp(p.y, PAGE.y, t), y1 = lerp(p.y + p.h, PAGE.y + PAGE.h, b), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = x1 - x0, h = y1 - y0;
  g.save(); g.translate(cx, cy); g.scale(q, q); g.translate(-cx, -cy); rr(g, x0, y0, w, h, lerp(18, 17, r)); g.fillStyle = '#f6f5f8'; g.fill();
  const spin = s.turn.x * 360 + s.spin.x, rate = Math.abs(s.turn.v * 360 + s.spin.v) / 60 * 1.6, wd = lerp(p.w * .823, PAGE.w * .846, s.grow.x) * (1 - .05 * s.squash.x), scx = cx - lerp(1.4, 4.3, r), scy = cy + lerp(1.3, -5.4, r), blur = s.still ? 0 : Math.min(26, rate);
  if (p.model === 'court') { if (s.fade.x < .99) drawShoe(g, COLORS[s.was ?? 0], scx, scy, wd, spin, blur); drawShoe(g, COLORS[s.color], scx, scy, wd, spin, blur, cl(s.fade.x)); } else drawShoe(g, p.model, scx, scy, wd, spin, blur, p.sold ? lerp(.5, 1, r) : 1);
  if (r < .98 && p.model !== 'court') { g.globalAlpha = cl(1 - r * 3); like(g, p, s.liked.has(s.sel)); g.globalAlpha = 1; } g.restore();
  const k = s.size.x, z = lerp(16.1, 22, k); words(g, p, lerp(p.x + 5.4, 17.8, r), lerp(p.y + p.h + 18.3 + 11.7, 583.6 + 16, s.text.x) + (z - 16.1) * 0, k);
  const d = s.dots.x; if (d > .02) soft(g, (1 - d) * 7, d, () => { for (let i = 0; i < DOTS; i++) { g.beginPath(); g.arc(155.6 + i * 16, 446.4, 4, 0, 7); g.fillStyle = '#cdccd1'; g.fill(); } g.beginPath(); g.arc(155.6 + s.dot.x * 16, 446.4, 4, 0, 7); g.fillStyle = INK; g.fill(); });
  THUMBS.forEach((x, i) => { const v = s[`th${i}`].x; if (v < .02) return; soft(g, (1 - v) * 9, cl(v * 1.05), () => {
    const y = THUMB_Y + (1 - v) * 6, on = (p.model === 'court' ? s.color : s.view) === i; rr(g, x, y, THUMB, THUMB, 17); g.fillStyle = on ? '#fdfdfe' : '#f6f5f8'; g.fill(); if (on) { rr(g, x + .7, y + .7, THUMB - 1.4, THUMB - 1.4, 16.4); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke(); }
    drawShoe(g, p.model === 'court' ? COLORS[i] : p.model, x + THUMB / 2, y + THUMB * .49, 60.5, p.model === 'court' ? 0 : i * 60, 0); }); });
  header(g, s); actions(g, s, p);
}
function header(g, s) {
  const v = s.head.x; if (v < .02) return; soft(g, (1 - v) * 8, v, () => { g.strokeStyle = INK; g.lineWidth = 2.1; g.lineCap = g.lineJoin = 'round'; chevron(g, 30.1, 82, 7.6, 'left'); filter(g, 312.6, 82.2, 10.6); g.lineWidth = 2.2; search(g, 357.8, 82, 10); });
}
function actions(g, s, p) {
  const v = s.act.x; if (v < .02) return; const dy = (1 - v) * 62, blur = Math.max(0, 1 - v) * 9;
  g.save(); g.beginPath(); g.rect(0, 0, W, 767); g.clip(); soft(g, blur, cl(v * 5), () => {
    g.translate(0, dy); rr(g, 14.3, 690.7, 123.3, 52.6, 14); g.fillStyle = '#fefefe'; g.fill(); g.strokeStyle = '#e1e0e4'; g.lineWidth = 1.4; g.stroke(); txt(g, 'Size', 28.6, 722, font(650, 15.2), INK, 'left', -.4); txt(g, SIZES[s.fit], s.fit > 2 ? 67.5 : 71.4, 722, font(420, 15.2), '#29282c', 'left', -.7); g.strokeStyle = INK; g.lineWidth = 1.7; g.lineCap = g.lineJoin = 'round'; chevron(g, s.fit > 2 ? 121 : 117.2, 717.4, 5.6, 'down');
    const z = 1 - .04 * s.push.x; g.translate(264.2, 717); g.scale(z, z); g.translate(-264.2, -717); rr(g, 152.7, 690, 223, 54, 14.5); g.fillStyle = p.sold ? '#8d8c92' : '#050406'; g.fill();
    const lab = p.sold ? 'Sold out' : s.added ? `In your bag  ${s.added}` : 'Add to Bag', pop = 1 + .18 * s.pop.x * (1 - s.pop.x) * 4; txt(g, lab, 251, 722.4, font(620, 15.8), '#fff', 'center', -.5); if (!p.sold) { g.fillStyle = '#fff'; g.save(); g.translate(s.added ? 318 : 306, 717.4); g.scale(pop, pop); bag(g, 0, 0, 8, '#050406'); g.restore(); } }); g.restore();
}

export function draw(g, s) {
  const c = camera(s), u = scaleOf(g) * c.s; g.save(); g.translate(c.x, c.y); g.scale(c.s, c.s);
  group(g, () => { g.shadowColor = 'rgba(28,26,30,.5)'; g.shadowBlur = 92 * u; g.shadowOffsetY = 16 * u; rr(g, 0, 0, W, H, 66); g.fillStyle = '#d6d5d9'; g.fill(); });
  rr(g, -1.7, -1.7, W + 3.4, H + 3.4, 68); g.fillStyle = '#d9d8dc'; g.fill(); rr(g, 0, 0, W, H, 66); g.fillStyle = '#fefefe'; g.fill();
  group(g, () => { rr(g, 0, 0, W, H, 66); g.clip(); chips(g, s); row(g, s);
    const others = [0, 1, 3, 2].filter((i) => i !== s.sel); others.forEach((i, k) => neighbour(g, s, GOODS[i], i, k)); product(g, s); nav(g);
    txt(g, '9:41', 69.5, 37.2, font(620, 17), '#0b0a0c', 'center', -.3); status(g, 31.2); });
  g.restore();
  if (s.touch) { const [x, y, r, a] = s.touch; group(g, () => { g.globalAlpha = a; g.shadowColor = 'rgba(60,50,70,.26)'; g.shadowBlur = r * 1.1 * scaleOf(g); g.shadowOffsetY = r * .12 * scaleOf(g); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = 'rgba(253,252,254,.74)'; g.fill(); }); }
}

// The film: the finger's place in every reference frame; it presses at 223.6 and lets go at 226.5.
const FINGER = [[210, 286, 728], [213, 270.5, 736], [216, 247, 742], [219, 229, 745], [222, 221, 746], [230, 219, 746], [234, 226, 746], [235, 232, 746], [237, 244, 746], [240, 259, 746], [242, 266, 746], [244, 272, 747], [246, 276, 747], [251, 286, 749], [253, 298, 752], [255, 311, 755], [258, 332, 760], [260, 350, 763], [264, 384, 768], [267, 406.5, 771], [270, 416, 772]];
export const T0 = 211;
export const filmMake = () => make();
export function filmStep(s, h, f) { if (f >= 223.6 && f < 226.5) s.press = 2; if (f >= 226.5 && !s.open) { s.press = null; open(s, 2); } step(s, h); s.touch = [key(f, FINGER, 1), key(f, FINGER, 2), 17.4 * camera(s).s, 1]; }

// A. The wallet: state, springs and the picture. Numbers are measured from reference frames 72-119.
import { Spring, cl, lerp, layer, lay, group, soft, rr, lin, rad, txt, font, width, letters, mix, rgba, chevron, FILTERS, scaleOf, key } from './kit.js';
import { drawCard, drawFlap, drawBack, LEATHERS, swatch } from './leather.js';

export const VIEW = { x: 0, y: 236, w: 720, h: 1010 };
export const SWATCHES = [187, 277.5, 367.5, 458, 548.5], SW_Y = 1131;
const CX = 363.5, BOTTOM = 654, LIFT = [45, 92], CLOSED = 15, OPEN = 68;
export const PILL = { w: 94, h: 41.5 };

export function make() {
  return {
    px: 495, py: 581, hover: false, open: false, press: false, since: 9, leather: 1, was: 1, tint: 1, word: 'open', from: 'open', wordAge: 9, still: false,
    pillX: new Spring(495, 34), pillY: new Spring(581, 34), show: new Spring(1, 20), rise: new Spring(1, 16), flap: new Spring(0, 14, .735), white: new Spring(0, 14.4, .735), black: new Spring(0, 14.4, .735),
    squash: new Spring(0, 26, .9), pillPress: new Spring(0, 46, .9), lift: new Spring(0, 14.4, .49), arrow: new Spring(0, 21), tiltX: new Spring(495, 8), tiltY: new Spring(581, 8), onAge: 0, milk: new Spring(0, 40), close: new Spring(1, 40),
  };
}
export const whiteBox = (s) => ({ x: lerp(210, 46.5, s.white.x), y: lerp(376.5, 356.2, s.white.x), w: 307.5, h: 193.5 });
export const blackBox = (s) => ({ x: lerp(211, 375.7, s.black.x), y: lerp(331, 357.6, s.black.x), w: 305, h: 192.5 });
const inside = (s, b) => s.px > b.x && s.px < b.x + b.w && s.py > b.y && s.py < b.y + b.h;
export const overCard = (s) => (s.open && s.since > .3 ? (inside(s, whiteBox(s)) ? 'white' : inside(s, blackBox(s)) ? 'black' : null) : null);
export const toggle = (s) => { s.open = !s.open; s.since = 0; };
export function pickLeather(s, i) { if (i === s.leather) return; s.was = s.leather; s.leather = i; s.tint = 0; }
function say(s, w) { if (w === s.word) return; s.from = s.word; s.word = w; s.wordAge = 0; }

export function step(s, h) {
  s.since += h; s.wordAge += h; s.tint = Math.min(1, s.tint + h / .35);
  s.pillX.to = s.px; s.pillY.to = s.py; s.tiltX.to = s.hover ? s.px : CX; s.tiltY.to = s.hover ? s.py : 544; s.show.to = s.hover ? 1 : 0; s.rise.to = s.hover || s.open ? 0 : 1;
  const o = s.open ? 1 : 0;
  s.flap.to = o; if (s.since > .038) s.white.to = o; if (s.since > .092) s.black.to = o; if (s.since > .03) s.arrow.to = o;
  s.squash.to = s.press ? 1 : 0; s.pillPress.to = s.press ? 1 : 0; s.close.to = s.open ? 0 : 1;
  // The word changes as soon as the pill's edge touches the card; the card answers a moment later.
  const on = overCard({ ...s, px: s.px - PILL.w * .48 }); s.onAge = on === 'white' ? s.onAge + h : 0;
  s.lift.to = s.onAge > .062 ? 1 : 0; s.milk.to = s.onAge > .045 ? 1 : 0;
  say(s, on === 'white' ? 'edit' : s.open ? 'close' : 'open');
  for (const k of ['pillX', 'pillY', 'show', 'rise', 'flap', 'white', 'black', 'squash', 'pillPress', 'lift', 'arrow', 'tiltX', 'tiltY', 'milk', 'close']) s[k].step(h);
  if (s.still) for (const k of ['flap', 'white', 'black', 'rise', 'lift', 'arrow']) s[k].set(s[k].to);
}

export function ground(g, x0, y0, x1, y1) {
  g.fillStyle = lin(g, 0, 150, 0, 1280, [0, '#d3d4d8'], [.2, '#d8d9dd'], [.36, '#dcdde1'], [.62, '#d9dade'], [.8, '#d1d2d7'], [1, '#c3c3cd']); g.fillRect(x0, y0, x1 - x0, y1 - y0);
}
function panel(g, s) {
  group(g, () => { g.shadowColor = 'rgba(120,118,142,.42)'; g.shadowBlur = 66 * scaleOf(g); g.shadowOffsetY = 40 * scaleOf(g); rr(g, 104, 330, 520, 880, 62); g.fillStyle = '#cfd0d6'; g.fill(); });
  rr(g, 96.5, 289, 535, 931.5, 64); g.fillStyle = lin(g, 0, 289, 0, 1220, [0, '#e9eaee'], [.3, '#e3e4e8'], [.5, '#dfdfe4'], [.75, '#d6d7dc'], [1, '#dcdce1']); g.fill();
  g.strokeStyle = lin(g, 0, 289, 0, 1220, [0, 'rgba(255,255,255,.95)'], [.4, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,.85)']); g.lineWidth = 1.3; g.stroke();
  const c = s.close.x;
  soft(g, (1 - c) * 7, c, () => { g.shadowColor = 'rgba(120,118,140,.16)'; g.shadowBlur = 14 * scaleOf(g); g.beginPath(); g.arc(572.5, 348, 26.5, 0, 7); g.fillStyle = '#f2f0f5'; g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = '#8a879c'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(565, 340.5); g.lineTo(580, 355.5); g.moveTo(580, 340.5); g.lineTo(565, 355.5); g.stroke(); });
  txt(g, 'Customize Wallet', 363.5, 728, font(700, 36.8), lin(g, 214, 0, 512, 0, [0, '#8b8b91'], [.55, '#707077'], [1, '#606069']), 'center', -.1);
}
function box(g, y, h) {
  group(g, () => { g.shadowColor = 'rgba(100,98,120,.13)'; g.shadowBlur = 16 * scaleOf(g); g.shadowOffsetY = 7 * scaleOf(g); rr(g, 127.5, y, 472.5, h, 36); g.fillStyle = lin(g, 0, y, 0, y + h, [0, '#e4e5ea'], [.35, '#e8e9ed'], [1, '#e8e9ed']); g.fill(); });
  rr(g, 127.5, y, 472.5, h, 36); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1; g.stroke();
}
function lists(g, s) {
  box(g, 759.5, 254); box(g, 1033.5, 154);
  txt(g, 'Saved Cards', 160.5, 802.5, font(600, 20), '#1a191d', 'left', -.1); txt(g, 'Manage', 575.5, 802.5, font(500, 20), '#2f55d4', 'right', -.1);
  g.fillStyle = 'rgba(130,130,145,.22)'; g.fillRect(127.5, 904.5, 472.5, 1);
  [[840, 'black', 'Orro ending with 2604', 'Secondary', '#b3b3b9'], [932, 'white', 'Tallow ending with 7190', 'Default', '#31b14c']].forEach(([y, k, a, b, c]) => {
    group(g, () => { g.translate(160, y); g.scale(71.5 / 307.5, 71.5 / 307.5); drawCard(g, k, 0, 0, 307.5, 193.5, 0, 4); });
    txt(g, a, 252.5, y + 14.5, font(500, 18.4), '#1a191d', 'left', -.05); txt(g, b, 252.5, y + 41.5, font(450, 18.4), c, 'left', -.05);
    g.strokeStyle = '#b1b1b9'; g.lineWidth = 2; g.lineCap = g.lineJoin = 'round'; chevron(g, 562.5, y + 23.5, 8);
  });
  txt(g, 'Select Leather', 160.5, 1076, font(600, 20), '#1a191d', 'left', -.1);
  SWATCHES.forEach((x, i) => swatch(g, x, SW_Y, i, i === s.leather ? s.tint : i === s.was ? 1 - s.tint : 0));
}

const ICON = { arrow: (g) => { g.beginPath(); g.moveTo(-5.4, 5.4); g.lineTo(5.2, -5.2); g.moveTo(-3.8, -5.4); g.lineTo(5.4, -5.4); g.lineTo(5.4, 3.8); g.stroke(); }, pen: (g) => { g.beginPath(); g.moveTo(-6, 6); g.lineTo(-5, 1.6); g.lineTo(3, -6.2); g.quadraticCurveTo(6.6, -6.4, 6.2, -3); g.lineTo(-1.6, 5); g.closePath(); g.stroke(); } };
const FULL = { open: [28.5, .8, 2.2], close: [22, 1.25, 4.2], edit: [24, 1.1, 4] };
function pill(g, s) {
  const a = cl(s.show.x); if (a < .02) return;
  const k = lerp(1, .935, s.pillPress.x) * lerp(.8, 1, a), w = PILL.w * k, h = PILL.h * k, x = s.pillX.x - w / 2, y = s.pillY.x - h / 2, m = cl(s.milk.x), u = scaleOf(g), M = g.getTransform();
  g.save(); g.globalAlpha = a;
  group(g, () => { g.beginPath(); g.rect(x - 60, y - 40, w + 120, h + 90); g.roundRect(x, y, w, h, h / 2); g.clip('evenodd'); g.shadowColor = `rgba(${m > .5 ? '90,88,104' : '30,8,8'},${lerp(.3, .62, m)})`; g.shadowBlur = 20 * u; g.shadowOffsetY = 8 * u; rr(g, x + 3, y + 2, w - 6, h - 3, h / 2); g.fillStyle = '#6b3a36'; g.fill(); });
  // What lies behind the glass, blurred and a little enlarged.
  const pad = 20, sx = (x - pad) * M.a + M.e, sy = (y - pad) * M.d + M.f, sw = (w + pad * 2) * M.a, sh = (h + pad * 2) * M.d;
  const back = layer(g, 'glass', (c) => { c.setTransform(1, 0, 0, 1, 0, 0); if (FILTERS) c.filter = `blur(${(4.2 * u).toFixed(1)}px) saturate(${lerp(1.45, .6, m)}) brightness(${lerp(1.1, .98, m)})`; c.drawImage(g.canvas, sx, sy, sw, sh, sx - sw * .03, sy - sh * .03, sw * 1.06, sh * 1.06); });
  group(g, () => {
    rr(g, x, y, w, h, h / 2); g.clip(); lay(g, back);
    g.globalAlpha = a * (1 - m); g.fillStyle = lin(g, x, y, x + w * .5, y + h, [0, 'rgba(255,214,206,.17)'], [.5, 'rgba(255,190,180,.05)'], [1, 'rgba(255,205,196,.12)']); g.fillRect(x, y, w, h);
    if (m > .01) { g.globalAlpha = a * m; g.fillStyle = lin(g, 0, y, 0, y + h, [0, 'rgba(214,212,218,.9)'], [1, 'rgba(226,225,230,.92)']); g.fillRect(x, y, w, h); }
  });
  rr(g, x + .5, y + .5, w - 1, h - 1, h / 2); g.strokeStyle = lin(g, x, y, x + w, y + h, [0, 'rgba(255,240,238,.62)'], [.5, 'rgba(255,240,238,.42)'], [1, 'rgba(255,240,238,.62)']); g.lineWidth = 1.05; g.stroke();
  g.translate(s.pillX.x, s.pillY.x); g.scale(k, k); words(g, s); g.restore();
}
function words(g, s) {
  const f = font(500, 18.6), t = s.wordAge * 30, ink = '#fff', L = (w) => (w === 'open' ? -31 : w === 'close' ? -34.5 : -30), base = (w) => (w === 'close' ? 4.6 : 4.6);
  const [d0, gap, len] = FULL[s.word], first = s.word === 'close' && s.from === 'open' ? 1.6 : s.word === 'edit' ? 6 : 8;
  if (t < 12) letters(g, s.from, L(s.from), base(s.from), f, ink, -.35, (i) => 1 - cl((t - .2 - i * (s.word === 'edit' ? 1.4 : .85)) / 2.3), 4, -5);
  letters(g, s.word, L(s.word), base(s.word), f, ink, -.35, (i) => cl((t - first - i * gap) / len), 4, 4);
  const pen = s.word === 'edit' ? cl((t - 6) / 4) : 1 - cl(t / 2.5), wasPen = s.from === 'edit', showPen = s.word === 'edit' ? pen : wasPen ? pen : 0, arr = s.word === 'edit' ? 1 - cl(t / 3) : wasPen ? cl((t - 3) / 3) : 1;
  g.strokeStyle = ink; g.lineWidth = 2; g.lineCap = g.lineJoin = 'round';
  soft(g, (1 - arr) * 4, arr, () => { g.translate(26, 1.4); g.rotate(s.arrow.x * Math.PI); ICON.arrow(g); });
  soft(g, (1 - showPen) * 4, showPen, () => { g.translate(20, 0); ICON.pen(g); });
}

export function draw(g, s) {
  panel(g, s); lists(g, s);
  const q = 1 - .0125 * s.squash.x, r = cl(s.rise.x, 0, 1.2), tx = s.tiltX.x - 425, th = (lerp(CLOSED, OPEN, s.flap.x) + (s.tiltY.x - 544) * .042 * s.flap.x) * Math.PI / 180, skew = (s.tiltX.x - 364) * .065 * Math.sin(th);
  g.save(); g.translate(365, 500); g.scale(q, q); g.translate(-365, -500);
  const L = { now: s.leather, was: s.was, k: s.tint };
  group(g, () => { g.shadowColor = 'rgba(48,44,78,.85)'; g.shadowBlur = 36 * scaleOf(g); g.shadowOffsetY = 20 * scaleOf(g); rr(g, 206, 560, 316, 88, 30); g.fillStyle = '#4b2f2e'; g.fill(); });
  drawBack(g, L, s.flap.x);
  const b = blackBox(s), w = whiteBox(s), par = tx * .014 * cl(s.black.x);
  drawCard(g, 'black', b.x - par, b.y + r * LIFT[1] - 2.4 * cl(s.lift.x), b.w, b.h, s.tiltX.x, 18);
  const z = 1 + .0385 * s.lift.x;
  drawCard(g, 'white', w.x - par * .8 - w.w * (z - 1) / 2, w.y + r * LIFT[0] - 7 * s.lift.x - w.h * (z - 1) / 2, w.w * z, w.h * z, s.tiltX.x, 16 + 16 * cl(s.lift.x));
  drawFlap(g, L, { th, skew, cx: CX + 1.8 * cl(s.flap.x), bottom: BOTTOM, open: cl(s.flap.x) });
  g.restore(); pill(g, s);
}

// The film: where the pill was in each reference frame, and when the click happens. The pointer is led ahead of the pill by the pill's own lag.
const TRACK = [[68, 540, 596], [70, 522, 590], [71, 522, 589], [72, 503, 579], [73, 476.5, 563.5], [74, 466, 557.5], [75, 457.5, 553], [76, 450, 550], [77, 440.5, 547], [78, 432.5, 545], [79, 429.5, 544.5], [80, 428, 544], [83, 426.5, 544], [101.5, 426, 544], [103, 419.5, 543.5], [104, 407, 541.5], [105, 376, 532], [106, 333, 518], [107, 308, 508.5], [108, 286, 499], [109, 271, 492], [110, 260, 487], [111, 255, 485], [112, 252.5, 484], [114, 250.5, 482], [119, 252, 481]];
export const FILM = [72, 120];
export function filmMake() { const s = make(); s.pillX.set(540); s.pillY.set(596); s.pillX.v = -270; s.pillY.v = -90; s.tiltX.set(545); s.tiltY.set(600); return s; }
export function filmStep(s, h, f) {
  const w = s.pillX.w, d = 1, at = (c) => { const p = key(f, TRACK, c), a = key(f - d, TRACK, c), b = key(f + d, TRACK, c); return p + (2 / w) * ((b - a) / 2) * 30 + ((b - 2 * p + a) * 900) / (w * w); };
  s.px = at(1); s.py = at(2); s.hover = f >= 68.5; s.press = f > 83.4 && f < 86; if (f >= 85.85 && !s.open) toggle(s);
  step(s, h);
}
export const T0 = 68;

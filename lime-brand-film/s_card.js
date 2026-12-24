// Frames 303-400: a browser bar drops in, grows into a profile card on lime, and black takes the frame.
import { S, W, H, canvas, on, g, LIME, WARM, key, keys, seg, cl, smooth, out3, lerp, full, box, group, alpha, clip, rr, lin, line, txt, fit, font, rise, wipe, mix, affine } from './kit.js';
import { NAME, STROKES, mark, icon } from './brand.js';
import * as T from './times.js';
const NAVY = '#17475c';
const sheet = canvas(W * S, H * S).getContext('2d'); // the card is drawn whole, then cut out once, so no black shows through its edge

function barContents() {
  for (const [x, c] of [[182, '#16141c'], [240, '#aa9fa1'], [299, '#fbff45']]) { g.beginPath(); g.ellipse(x, 283, 17.5, 16, 0, 0, 7); g.fillStyle = c; g.fill(); }
  txt('voldra', 438, 289, font(400, 30), '#3a5a70', 'left', -.8);
  g.lineCap = 'butt'; line(653, 273, 675, 294, '#16323f', 3.6); line(675, 273, 653, 294, '#16323f', 3.6); line(748, 283.5, 778, 283.5, '#0f2430', 3.4); line(763, 269, 763, 298, '#0f2430', 3.4);
  const c = '#2a5868', L = (p) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = c; g.lineWidth = 3.2; g.stroke(); };
  L([[197, 431], [162, 431]]); L([[178, 415], [161, 431], [178, 447]]);
  g.beginPath(); g.ellipse(374, 431, 17.5, 15.5, 0, -.45, 5.35); g.strokeStyle = c; g.lineWidth = 3.4; g.stroke(); L([[393, 413], [393, 425], [380, 425]]);
  L([[455, 451], [455, 426], [474, 412], [493, 426], [493, 451], [480, 451], [480, 434], [468, 434], [468, 451], [453, 451]]);
  fit('www.voldra.example', 607, 939, 443, 33, 380, '#25465a');
}
function favicon(f, r) {
  const [x, y, w, h, rad] = r, k = smooth(seg(f, 332.6, 336)), i = smooth(seg(f, 336, 339));
  rr(x - w / 2, y - h / 2, w, h, [{ x: Math.min(w / 2, rad * w / h), y: Math.min(h / 2, rad) }]); g.fillStyle = mix('#1b1812', '#fbff45', k); g.fill();
  alpha(1 - smooth(seg(f, 333, 335.6)), () => mark(x, y, w * .573, '#f4f53c')); alpha(i, () => mark(x, y + 1, 42, '#23220a'));
}
const shade = (l, t, r, b, cool) => {
  const w = r - l, h = b - t;
  box('#fff', l, t, w, h);
  alpha(1 - cool, () => box(lin(l + w * .6, 0, r, 0, [0, 'rgb(255 238 232 / 0)'], [.3, '#ffefea'], [.75, '#f9e4df'], [1, '#f2dcd8']), l, t, w, h));
  alpha(cool, () => box(lin(l + w * .70, t + h * .60, l + w * 1.04, t + h * .46, [0, 'rgb(238 249 253 / 0)'], [.3, '#f3fbfe'], [.65, '#dcecf3'], [1, '#c3d6df']), l, t, w, h));
};

export function bar(f) { // over whatever is behind it
  const z = f < 327 ? key(f, T.BAR_ZOOM) : 1, dy = key(f, T.BAR_DROP), [l, t, r, b] = keys(f, T.BAR_RECT);
  group(() => {
    g.translate(640, 360 + dy); g.scale(z, z); g.translate(-640, -360);
    clip(() => rr(l, t, r - l, b - t, f < 327 ? 76 : lerp(76, 56, smooth(seg(f, 324, 331)))), () => shade(l, t, r, b, smooth(seg(f, 333, 338))));
    alpha(1 - smooth(seg(f, T.BAR_FADE[0], T.BAR_FADE[1])), barContents);
    favicon(f, keys(f, T.FAV));
  });
}
export function browser(f) {
  full('#000');
  if (f > 328.5) wipe(key(f, T.WIPE_LIME), .53, 48, WARM);
  bar(f);
}

function banner(f) {
  const y = key(f, T.BANNER); if (y <= 32) return;
  box('#050002', 330, 20, 620, y - 20);
  clip(() => { g.beginPath(); g.rect(330, 20, 620, y - 20); }, () => group(() => {
    g.translate(126, -177); g.translate(530, 194); g.scale(1.01, 1.01); g.translate(-530, -194);
    T.BANNER_FILL.forEach(([a, b], i) => {
      const k = seg(f, a, b), p = STROKES[i], up = i % 2 === 0, y0 = 194, y1 = 526; if (k <= 0) return;
      clip(() => { g.beginPath(); p.forEach(([x, q], j) => (j ? g.lineTo(x, q) : g.moveTo(x, q))); g.closePath(); }, () => box(WARM, 0, up ? lerp(y1, y0, k) : y0, 1280, (y1 - y0) * k));
      if (k >= 1) { g.strokeStyle = WARM; g.lineWidth = .8; g.stroke(); }
    });
  }));
}
function cardText(f) {
  const L = (n, x, base, cap, fn) => { const [a, b] = T.CARD_TEXT[n]; rise(out3(seg(f, a, b)), x - 6, 330, base - cap * 1.5, base + cap * .55, fn); };
  L('name', 408, 499, 20, () => fit('Voldra', 408, 488, 499, 20, 480, NAVY));
  L('handle', 408, 537, 9, () => fit('@voldra', 408, 460, 537, 9, 400, '#7db3b4'));
  L('bio1', 408, 567, 13, () => fit('Wiring Stories For', 408, 572, 567, 13, 440, NAVY));
  L('bio2', 408, 588, 13, () => fit('Everywhere.', 408, 500, 588, 13, 440, NAVY));
  L('count1', 408, 620, 13, () => txt(`${Math.floor(key(f, T.COUNT_A))} Following`, 408, 620, font(540, 18), NAVY, 'left', .2));
  L('count2', 584, 620, 13, () => txt(`${Math.round(key(f, T.COUNT_B))}k Followers`, 584, 620, font(540, 18), NAVY, 'left', .2));
  L('url', 408, 655, 13, () => fit('www.voldra.example', 408, 556, 655, 13, 440, NAVY));
  const b = seg(f, ...T.CARD_TEXT.badge); if (b > 0) { const r = 8 * out3(b); g.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, q = r * (i % 2 ? 1 : .86); g.lineTo(506 + Math.cos(a) * q * 1.08, 492 + Math.sin(a) * q); } g.closePath(); g.fillStyle = '#1b86ae'; g.fill(); if (b > .7) { g.beginPath(); g.moveTo(502.4, 492); g.lineTo(505, 495); g.lineTo(510, 489); g.strokeStyle = '#fff'; g.lineWidth = 1.8; g.stroke(); } }
}
export function profile(f) {
  full(WARM);
  const [sx, sy, tx, ty] = keys(f, T.CAM_CARD), k = smooth(seg(f, 344, 363));
  group(() => {
    g.translate(tx * k, ty * k); g.scale(lerp(1, sx, k), lerp(1, sy, k));
    const at = g.getTransform(); sheet.setTransform(at); on(sheet, () => { shade(330, 24, 948, 696, 1); banner(f); });
    clip(() => rr(338, 32, 602, 656, 56), () => { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(sheet.canvas, 0, 0); });
    g.beginPath(); g.ellipse(470, 410, 64.5, 58.5, 0, 0, 7); g.fillStyle = '#fff'; g.fill();
    favicon(f, T.FAV[T.FAV.length - 1].slice(1)); cardText(f);
  });
  if (f > 390.5) wipe(key(f, T.WIPE_BLACK), .64, 60, '#000000');
}

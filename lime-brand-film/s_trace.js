// Frames 39-256: the mark is drawn as a glowing outline, filled stroke by stroke, then turned into the app icon.
import { g, W, H, LIME, WARM, key, keys, seg, cl, smooth, full, fillPoly, poly, line, alpha, group, lin, clip, rr, rgba, mix } from './kit.js';
import { MARK, STROKES, markPath, mark, trail, shorten, MX, MY } from './brand.js';
import * as T from './times.js';
const LOOP = [...MARK, MARK[0]];

function polyline(p) { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); }
function guides(a) {
  alpha(a, () => {
    const c = 'rgb(112 52 34 / .55)';
    for (const y of [194, 350, 426, 526]) line(200, y, 1130, y, lin(200, 0, 1130, 0, [0, 'rgb(112 52 34 / 0)'], [.12, c], [.8, c], [1, 'rgb(112 52 34 / 0)']), 1.1);
    for (const x of [450, 558, 774, 882]) line(x, 60, x, 680, lin(0, 60, 0, 680, [0, 'rgb(112 52 34 / 0)'], [.2, c], [1, c]), 1.1);
    for (const d of [-1, 1]) line(666 + d * 470, 188, 666 - d * 30, 651, c, 1.1); // the V the steps follow
  });
}
function nodes(count, sc, a = 1) {
  alpha(a, () => MARK.slice(0, count).forEach(([x, y]) => { const r = 4.2 / sc; g.fillStyle = '#050000'; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.strokeStyle = '#fbf6c8'; g.lineWidth = 1.5 / sc; g.strokeRect(x - r, y - r, 2 * r, 2 * r); }));
}
function glow(pts, w, b, sc) {
  if (b <= .01) return;
  clip(markPath, () => {
    g.lineJoin = 'round'; g.lineCap = 'round';
    const px = sc * 1.5; // blur is given in output pixels
    for (const [k, blur, c, a] of [[1, .30, '#5a4a00', .9], [.86, .2, '#c7c312', .85], [.72, .15, '#ffff3c', 1]]) {
      g.filter = `blur(${(w * blur * px).toFixed(2)}px)`; g.globalAlpha = a * b; g.strokeStyle = c; g.lineWidth = 2 * w * k; polyline(pts); g.stroke();
    }
    g.filter = 'none';
  });
}
const cam = (f, fn) => { const [x, y, s] = keys(f, T.TRACE_CAM); g.save(); g.translate(x + T.MARK_SHIFT * smooth(seg(f, 94, 119)), y + 6); g.scale(s, s); g.translate(-746, -194); fn(s); g.restore(); };

export function trace(f) {
  full('#000'); if (f < 38.75) return;
  const [w, b] = keys(f, T.GLOW), head = f >= 125 ? MARK.length : key(f, T.TRACE_HEAD), pts = trail(LOOP, head);
  cam(f, (sc) => {
    const [a0, a1, a2, a3] = T.GUIDES; guides(smooth(seg(f, a0, a1)) * (1 - seg(f, a2, a3)));
    glow(f >= 122.6 ? pts : shorten(pts, w * .9), w * 1.12, b, sc); // the round end of the glow stops at the head
    g.lineJoin = 'miter'; g.lineCap = 'butt'; g.strokeStyle = mix('#fbffa6', '#d9bb6c', seg(f, 118, 130)); g.lineWidth = 1.7 / sc; polyline(pts); g.stroke();
    T.FILL.forEach(([p, q], i) => stroke(i, seg(f, p, q)));
    nodes(Math.floor(head) + 1, sc);
  });
}
// one stroke of the mark filled up to a level front with a pale band on it
function stroke(i, k) {
  if (k <= 0) return;
  const p = STROKES[i], ys = p.map((q) => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), up = i % 2 === 0;
  if (k >= 1) { fillPoly(p, WARM); g.strokeStyle = WARM; g.lineWidth = .7; g.stroke(); return; }
  clip(() => poly(p), () => {
    const y = up ? y1 - (y1 - y0) * k : y0 + (y1 - y0) * k, d = up ? 1 : -1, b = 17;
    g.fillStyle = WARM; g.fillRect(0, up ? y : y0, W, up ? y1 - y : y - y0);
    g.fillStyle = lin(0, y, 0, y + d * b, [0, '#8f7f3c'], [.2, '#fff6c0'], [.55, '#ffffb8'], [1, rgba('#ffffb8', 0)]); g.fillRect(0, up ? y : y - b, W, b);
  });
}

export function icon(f) {
  full('#000');
  const [w, h, r] = keys(f, T.ICON), mw = key(f, T.ICON_MARK), sm = seg(f, 189, 196), home = MX + T.MARK_SHIFT - 1.5, cx = home + (640 - home) * smooth(sm), own = (fn) => group(() => { g.translate(home - MX, 0); fn(); });
  const [a, b, c, d, x, y] = keys(f, T.ICON_TURN);
  alpha(1 - seg(f, 188, 191), () => own(() => guides(1)));
  if (f < 196.5) mark(cx, MY, mw, WARM);
  const still = 1 - seg(f, 189, 193.4);
  alpha(still * .8, () => own(() => { markPath(); g.strokeStyle = '#a98a3a'; g.lineWidth = 1.2; g.stroke(); nodes(MARK.length, 1); }));
  if (w <= 0) return;
  g.save(); g.translate(x, y); g.transform(a, c, b, d, 0, 0); g.translate(-640, -360);
  const meet = smooth(seg(f, 240, 255)), shape = () => rr(640 - w / 2, 359 + meet - h / 2, w, h, r); // `meet`: ends exactly as the phone draws it
  clip(shape, () => { shape(); g.fillStyle = WARM; g.fill(); mark(cx, MY, mw, '#030000', 1 - .054 * meet); });
  g.restore();
}

// Frames 0 to 194: the zero fills, the camera falls into the blue, "Hi", who we are, what we do, and the words fold into a heading.
// The same number scene closes the film (frames 917 to 936), so the last frame meets the first.
import { g, BLUE, INK, LIGHT, W, H, key, lerp, seg, cl, fill, save, at, alpha, clip } from './kit.js';
import { font, line, rise, leave, box, set, NUM } from './type.js';
import { LIQUID } from './data.js';
import { liquid, fall } from './square.js';
import { T, square, NAME } from './copy.js';

// "1,500+": measured ink edges of every glyph, so spacing and widths are the reference's
const DIGITS = [['1', 53, 105], [',', 134, 162], ['5', 181, 284], ['0', 298, 417], ['0', 432, 551], ['+', 569, 669]];
export function bigNumber(c, only) {
  g.font = font(212.5, 500, NUM); g.letterSpacing = '0px'; g.textAlign = 'left'; g.fillStyle = c;
  for (const [ch, a, b] of DIGITS) {
    const m = g.measureText(ch), l = -m.actualBoundingBoxLeft, r = m.actualBoundingBoxRight, k = (b - a) / (r - l);
    save(() => { g.translate(a - l * k, 667 + (ch === '+' ? .4 : 0)); g.scale(k, 1); g.fillText(ch, 0, 0); });
  }
}
// Camera: natural log of the zoom around the bowl of the last zero
const PIVOT = [490, 622.5];
const ZOOM = [[57.5, 0], [58, .05], [59, .122], [60, .219], [61, .378], [62, .623], [63, .966], [64, 1.399], [65, 1.905], [66, 2.46], [67, 3.02], [68, 3.6], [69, 4.2],
  [917.8, 4.45], [918.4, 4.38], [919, 4.24], [920, 3.78], [921, 3.31], [922, 2.89], [923, 2.37], [924, 1.924], [925, 1.519], [926, 1.154], [927, .842], [928, .591], [929, .401],
  [930, .263], [931, .169], [932, .098], [933, .037], [934, .004], [935, 0]];
const surface = (f) => {
  const end = f > 900, q = end ? 0 : cl(f, 0, 57), i = Math.min(56, Math.floor(q)), k = q - i, live = end ? 936 - f : Math.max(0, f - 57);
  const c = LIQUID[i].map((v, n) => v + (LIQUID[i + 1][n] - v) * k);
  return (v) => { const u = cl((90 * v - 9.5) / 70); return c.reduce((s, a, n) => s + a * (end && n % 2 ? 1 - seg(live, 0, 10) : 1) * Math.cos(Math.PI * n * u), 0) + (live ? (end ? 1.6 * seg(live, 0, 9) : 0) + (end ? 0 : 1.3) * Math.sin(live * .45) * Math.cos(Math.PI * u) + (end ? 1.7 : .9) * Math.sin(live * .3) * Math.cos(2 * Math.PI * u) : 0); };
};
const HEADDOT = 6.4;
export function numberScene(f) {
  fill(LIGHT);
  const z = Math.exp(key(f, ZOOM)), side = f > 900 ? seg(f, 928, 932.4) : 1;
  save(() => {
    g.translate(...PIVOT); g.scale(z, z); g.translate(-PIVOT[0], -PIVOT[1]);
    for (const t0 of [6.15, 21.15, 36.15]) { // three drops, 15 frames apart, falling at 12.3 units per frame squared
      const t = f - t0; if (t < -.15 || t > 8.7) continue;
      const y = fall(f, t0, 162.5, 12.3); g.fillStyle = BLUE; g.fillRect(492 - 8.8, y - 8.8, 17.6, 17.6);
    }
    liquid(g, { x: 491.5, y: 592, rx: 45, ry: 66, surface: surface(f), color: BLUE });
    bigNumber(INK);
    alpha(side, () => { line(T.stats, 746, INK); line(T.head, 201, INK); g.fillStyle = BLUE; g.fillRect(401.6, 201.2 - HEADDOT, HEADDOT, HEADDOT); });
  });
}
export function setIntro() {
  T.stats = set('stores designed.', { size: 38.5, weight: 500, x0: 228, x1: 493 });
  T.head = set(NAME, { size: 28.2, weight: 600, x0: 311, x1: 399.5 });
}

// "Hi" is set 2.83 times larger, rises, then shrinks into the first line
const RISE = [[76.6, 480], [77, 357], [78, 142.6], [79, 42.3], [80, 4.9], [81, .4], [82, 0]];
const FOLD = [[98.2, 0], [99.1, .06], [99.6, .24], [100.1, .57], [100.6, .82], [101.1, .94], [102, 1]];
function hi(f) {
  if (f < 76.6) return;
  const k = key(f, FOLD), size = lerp(337, 119, k), y = lerp(756.3, 480, k) + key(f, RISE), s = size / 119, [h, i] = T.hi.L;
  g.fillStyle = INK; g.font = T.hi.f; g.textAlign = 'left';
  for (const [l, x] of [[h, lerp(112, h.l, k)], [i, lerp(339.2, i.l, k)]]) at(x - (l.l - l.x) * s, y, s, () => g.fillText(l.ch, 0, 0));
}
const REVEAL = [[149.8, 262], [151, 283], [152, 336], [153, 470], [154, 545], [155, 602]];
export function words(f) {
  fill(LIGHT);
  if (f < 73) { square.draw(g, f); return; } // the flood closes into the square
  if (f < 103) hi(f); else if (f < 150) {
    if (f < 146.8) {
      line(T.hi, 480, INK, 2); rise(T.hi, 480, INK, f, 103, .6, { from: 2 }); rise(T.name, 602.5, INK, f, 105.9); rise(T.agency, 724.5, INK, f, 109.9);
    } else { leave(T.hi, 480, INK, f, 147.3); leave(T.name, 602.5, INK, f, 148); leave(T.agency, 724.5, INK, f, 148.4); }
  }
  if (f >= 150) {
    if (f < 180.6) { rise(T.we, 493.5, INK, f, 149.9); rise(T.what, 616, INK, f, 153.9); rise(T.stores, 738, INK, f, 156.6); outlined(f); } else heading(f);
  }
  if (f > 74) square.ring(g, f, .17 * seg(f, 77, 79)); square.draw(g, f);
}
// "design" is drafted as a dotted outline from left to right, then filled in
function outlined(f) {
  const ink = seg(f, 155.6, 157.8);
  alpha(ink ** 1.6, () => line(T.design, 493.5, INK));
  const a = 1 - seg(f, 157, 158.2); if (a <= 0) return;
  clip(255, 380, key(f, REVEAL) - 255, 150, () => alpha(a, () => {
    g.strokeStyle = '#3850bd'; g.lineWidth = 1.7; g.setLineDash([3.1, 2.5]); g.font = T.design.f; for (const l of T.design.L) g.strokeText(l.ch, l.x, 493.5); g.setLineDash([]);
  }));
}
// three lines fold into a two-line heading at the top; "stores" slides behind first
const P = [[181.2, 0], [181.8, .012], [182.7, .05], [183.7, .165], [184.7, .41], [185.7, .73], [186.7, .917], [187.7, .985], [188.9, 1]];
const SIDE = [[180.6, 0], [181, .06], [182, .44], [183, .75], [184, .94], [185, 1]];
export function heading(f, c = INK) {
  const p = key(f, P), S = 48 / 119, slide = key(f, SIDE), small = lerp(1, S, p);
  at(80 * (1 - lerp(1, 91 / 518, p)), lerp(493.5, 200, p), lerp(1, 91 / 518, p), () => { if (p < .97) { line(T.we, 0, c); line(T.design, 0, c); } });
  if (p >= .97) { const d = 24 * Math.max(0, f - 316.4) ** 2; if (!d) line(T.weDesign, 200, c); else if (d < 26) box(T.weDesign, 200, () => line(T.weDesign, 200 - d, c)); }
  const x = T.what.x0; at(lerp(x, 82, p) - x * small, lerp(616, 247, p), small, () => { alpha(1 - seg(p, .8, 1), () => line(T.what, 0, c)); alpha(seg(p, .8, 1), () => line(T.whatDots, 0, c)); });
  at(lerp(83, T.headStores, slide) - 83 * small, lerp(738, 247, p), small, () => line(T.stores, 0, c));
}

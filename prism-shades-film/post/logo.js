// Logo end, frames 687-775: colours run through the marks from right to left, a block glitch, then black on pale grey.
import { layer, reset, lerp, seg, clamp, track, line, rect, ramp, rgb, S } from './kit.js';
import { signature } from './signature.js';
export const FROM = 687;
// colour by phase; at the right end of the signature the phase is the frame number (measured)
const RUN = ramp([[678, [150, 244, 236]], [680, [226, 242, 240]], [681.5, [244, 244, 236]], [683, [248, 240, 100]], [684, [246, 190, 60]], [684.6, [242, 110, 50]], [685.3, [232, 30, 66]], [686.2, [196, 0, 130]], [687.2, [112, 0, 142]], [688.1, [42, 14, 92]], [689, [14, 42, 42]], [691, [18, 22, 24]], [693, [14, 14, 20]], [694, [16, 6, 84]], [696, [18, 8, 222]], [697, [44, 34, 236]], [698, [56, 116, 240]], [699, [70, 176, 240]], [700, [84, 222, 240]], [702, [138, 216, 218]], [704, [156, 192, 192]], [706, [164, 168, 170]], [712, [168, 168, 160]]]);
const LAG = [[687, 7], [690, 6.4], [695, 6], [700, 8.6], [702, 11], [704, 12], [706, 13], [710, 15.5], [714, 19], [720, 24]], DIM = [[706, 1], [710, .7], [712, .5], [714, .32], [717, .12], [720, .03]];
const penColour = (f, x) => { const u = (x - 427) / 425, late = 1 - seg(f, 692, 696), c = RUN(f - .9 * late * (1 - .6 * u) - track(LAG, f) * (1 - u)), k = track(DIM, f) * lerp(1, lerp(.62, 1, u ** .8), seg(f, 700, 705)); return c.map((v) => v * k); };
function wordColour(f, x) {
  const u = (x - 505) / 292, p = lerp(track([[687, 679], [691, 682], [693, 682.8], [695, 683.7], [697, 685], [699, 686.4], [700, 686.9], [702, 687.8], [704, 688.6], [708, 691]], f), track([[687, 683], [689, 684.6], [691, 686.1], [693, 687.4], [695, 688.4], [697, 690], [699, 691.6], [702, 692]], f), u), c = RUN(p);
  const navy = seg(f, 706, 710) * (1 - .8 * seg(f, 714, 724)) * clamp(u * 1.8 - .7), k = lerp(1, .3, seg(f, 704, 716)); return [c[0] * k + 14 * navy, c[1] * k, c[2] * k + 78 * navy];
}
const ink = layer();
/** Paint a shape, then fill it with a colour that changes along x. */
function dye(g, x0, x1, colour, paint, alpha = 1) {
  reset(ink); ink.clearRect(0, 0, 1920, 1080); ink.scale(S, S); paint(ink); ink.globalCompositeOperation = 'source-in'; const q = ink.createLinearGradient(x0, 0, x1, 0);
  for (let i = 0; i <= 40; i++) q.addColorStop(i / 40, rgb(colour(lerp(x0, x1, i / 40)).map(Math.round))); ink.fillStyle = q; ink.fillRect(0, 0, 1280, 720); g.globalAlpha = alpha; g.drawImage(ink.c, 0, 0, 1280, 720); g.globalAlpha = 1;
}
const GX = [10, 220, 430, 640, 850, 1060, 1270], GY = [20, 250, 480, 700], GREY = [[228, 232, 236, 240, 243, 243, 243], [228, 229, 235, 237, 242, 243, 243], [228, 228, 230, 235, 239, 243, 243], [228, 228, 228, 233, 236, 241, 243]];
const small = layer(64, 36), cell = (a, v) => { let i = 0; while (i < a.length - 2 && v > a[i + 1]) i++; return [i, clamp((v - a[i]) / (a[i + 1] - a[i]))]; };
{ const im = small.createImageData(64, 36); for (let j = 0; j < 36; j++) for (let i = 0; i < 64; i++) { const [a, u] = cell(GX, (i + .5) * 20), [b, v] = cell(GY, (j + .5) * 20), k = lerp(lerp(GREY[b][a], GREY[b][a + 1], u), lerp(GREY[b + 1][a], GREY[b + 1][a + 1], u), v), o = (j * 64 + i) * 4; im.data.set([k, k, k + 2, 255], o); } small.putImageData(im, 0, 0); }
const paper = (g) => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(small.c, 0, 0, 1280, 720); };
function fit(g, text, font, x0, x1, y) { g.font = font; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const m = g.measureText(text), l = m.actualBoundingBoxLeft, w = m.actualBoundingBoxRight + l; g.save(); g.translate(x0, y); g.scale((x1 - x0) / w, 1); g.fillStyle = '#000'; g.fillText(text, l, 0); g.restore(); }
function wordmark(g) {
  fit(g, 'orvia', '700 51px Outfit', 505, 613, 441.5); fit(g, 'VALENCIA', '600 21.5px Outfit', 679, 797, 436.8);
  g.strokeStyle = '#000'; g.lineWidth = 8.6; g.beginPath(); g.arc(645.5, 428.5, 19.5, Math.PI * .36, Math.PI * 2.14); g.stroke(); g.fillStyle = '#000'; g.beginPath(); g.arc(666.5, 452, 6.1, 0, 7); g.fill(); // open ring, its dot sits outside the gap
}
function name(g) { g.font = '400 12.6px "Inter Tight"'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#000'; const s = 'NILO VARREN'; const w = 245 / (s.length - 1); [...s].forEach((c, i) => g.fillText(c, 530 + i * w, 273.6)); }
function corners(g, f) {
  const x1 = track([[687, 799], [690, 806], [695, 820], [700, 825], [706, 827], [712, 827.5], [775, 828]], f), x0 = 1302 - x1, y0 = track([[687, 285], [690, 274], [695, 258], [700, 251.6], [706, 247], [712, 243], [775, 242]], f), y1 = track([[687, 440], [690, 451], [695, 464], [700, 470], [706, 474], [712, 476], [775, 477]], f), L = 15.5;
  const dim = (c) => c.map((v) => v * track(DIM, f)), right = dim(RUN(f < 691 ? f - 1.6 : track([[691, 682], [692.5, 683], [694, 685], [695, 686], [697, 687.4], [698, 696], [700, 698.4], [702, 700.6], [704, 703], [706, 706]], f))), left = dim(RUN(track([[694, 681], [697, 683.4], [698, 684.4], [699, 685.6], [701, 687], [703, 689], [706, 691]], f)));
  const mark = (x, y, sx, sy, c, a) => { const col = rgb(c.map(Math.round), a); line(g, x, y, x + sx * L, y, col, 1.25); line(g, x, y - sy * .6, x, y + sy * L, col, 1.25); };
  mark(x1, y0, -1, 1, right, 1); mark(x1, y1, -1, -1, f < 691 ? RUN(f - 3.6) : RUN(Math.min(692, f - 3)).map((v) => v + 60 * (1 - seg(f, 704, 714))), 1); mark(x0, y0, 1, 1, left, seg(f, 694, 698)); mark(x0, y1, 1, -1, left, seg(f, 694, 698));
}
function thinX(g, f) { const a = track([[687, -45], [688, -30], [689, -20], [690, -10], [691, -2], [692, 3], [694, 13], [697, 25], [702, 35], [706, 41], [710, 44], [713, 45]], f) * Math.PI / 180; g.save(); g.translate(651.5, 367.6); g.rotate(a); line(g, -24, 0, 24, 0, '#4a4a4c', .85); line(g, 0, -24, 0, 24, '#4a4a4c', .85); g.restore(); }
function dots(g, f) {
  if (f < 689 || f > 716) return; const cx = track([[689, 420], [692, 430], [695, 560], [698, 650], [702, 760], [706, 800], [710, 840], [716, 900]], f), cy = track([[689, 220], [695, 290], [700, 360], [706, 380], [710, 430], [716, 520]], f), k = seg(f, 688.5, 692) * (1 - seg(f, 711, 716));
  for (let y = 187; y < 560; y += 31.3) for (let x = 316; x < 1000; x += 31.3) { const a = k * (1 - seg(Math.hypot(x - cx, (y - cy) * 1.2), 150, 330)); if (a > .03) rect(g, x - .8, y - .8, x + .8, y + .8, `rgba(110,110,116,${a * .75})`); }
}
const CW = 12.35, X = (i) => 418.5 + i * CW; // glitch cells: columns of 12.35, rows of 24 from y 288
/** Colour cells [column, row, opacity, dye] where row 0 is y 288-312. */
function cells(g, f, list, dyeAt) { for (const [i, r, a, w = 1] of list) rect(g, X(i), 288 + r * 24, X(i + w) + .2, 312 + r * 24 + .2, rgb(dyeAt(f, X(i + w / 2)).map(Math.round), a)); }
const wipe = (g, list) => { for (const [x0, y0, x1, y1] of list) { g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); paper(g); g.restore(); } };
const TOP = { 698: [[4, .95], [9, .95], [12, .5], [25, .15], [26, .85], [30, .8]], 699: [[4, .95], [9, .75], [12, .95], [20, .4], [25, .75], [26, .95], [30, .85]], 700: [[4, .95], [8, .1], [12, .95], [20, .95], [22, .5], [25, .9], [26, .85], [30, .95], [34, .2]], 701: [[4, .5], [8, .55], [11, .35], [12, .95], [20, .95], [22, .8], [25, .85], [26, .5], [30, .9], [34, .5]] };
const MID = { 698: [[15, .15], [19, .75], [20, .97], [21, .85]], 699: [[18, .35], [19, .97], [20, .97], [21, .25]], 700: [[19, .97], [20, .97], [21, .97], [18, .05]], 701: [[17, .3], [18, .97], [19, .97], [20, .3]] };
function glitch(g, f, n) {
  if (n >= 694 && n <= 696) {
    wipe(g, [[500, 400, 615, 446], [420, 360, 575, 384]]); cells(g, f, [[3, 4, n === 694 ? .08 : .22]], () => [40, 40, 44]);
    const on = n === 694 ? [7, 9, 10, 11, 12, 14] : [7, 9, 10, 11, 12, 13, 14]; cells(g, f, on.map((i) => [i, 5, .95]), wordColour); cells(g, f, [[16, 4, 1], [16, 5, 1]], wordColour); if (n === 696) cells(g, f, [[4, 6, .6]], () => RUN(683));
  }
  if (n >= 698 && n <= 701) {
    wipe(g, [[418, 276, 860, 312], [603, 312, 690, 337], [604, 384, 616, 432], [616, 384, 677, 432], [676, 420, n === 698 ? 684 : 682, 440]]);
    cells(g, f, TOP[n].map(([i, a]) => [i, 0, a]), penColour); cells(g, f, MID[n].map(([i, a]) => [i, 1, a]), penColour); if (n >= 700) cells(g, f, [[17, 2, n === 701 ? .7 : .15]], () => [40, 40, 44]);
    cells(g, f, n === 698 ? [[16, 4, .35], [17, 4, 1], [18, 4, 1], [19, 4, .5], [16, 5, 1], [19, 5, 1]] : [[17, 4, 1], [18, 4, 1], [16, 5, 1], [19, 5, 1], [21, 5, [.2, .6, .85][n - 699]]], wordColour);
  }
  if (n === 704) { wipe(g, [[672, 262, 690, 276], [X(22), 288, X(23), 336]]); cells(g, f, [[22, 0, .95]], penColour); }
}
export function draw(g, f) {
  const n = Math.floor(f + 1e-6), hidden = n >= 698 && n <= 701; paper(g); dots(g, f); if (!hidden) dye(g, 427, 852, (x) => penColour(f, x), name);
  dye(g, 427, 852, (x) => penColour(f, x), signature); dye(g, 505, 797, (x) => wordColour(f, x), wordmark); glitch(g, f, n); corners(g, f); if (!hidden) thinX(g, f);
}

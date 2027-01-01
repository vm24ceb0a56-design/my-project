// Frames 0-91: giant letter crops "Sh" and "re" with colour running through them, then "Showreel" over a huge melting "2026".
import { W, H, S, track, layer, lerp } from '../kit.js';

// one turn of the colour bands, read from frame 19 every 20 px; the pure green sits at offset 0
const BAND = '53e53a b5fb4a aef955 a7f55c 9ff369 9bf073 96ef7e 9aef8a a2ef99 abeda5 b1edb2 b6eeb7 b2ecb5 a6eaa1 92e985 7ee867 6ae64c 58e834 4ee62f 51e540 59e25f 5fe17a 68e09a 72ddb7 7edcc7 8ee0c5 9de5b4 aeeba5 bff195 cff583 d5f974 d8fc68 d5fc5f d0fd57 ccfe4c c5fd47 bffd3f'.split(' ').slice(1).map((h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)));
const TURN = 735, STEP = 20, FIRST = -340;
function band(off) {
  const p = ((off - FIRST) % TURN + TURN) % TURN / STEP, i = Math.floor(p), n = BAND.length - 1;
  const a = BAND[Math.min(i, n)], b = i >= n ? BAND[0] : BAND[i + 1], k = i >= n ? (p - n) / (TURN / STEP - n) : p - i;
  return a.map((v, c) => Math.round(lerp(v, b[c], k)));
}
const css = (c, a = 1) => `rgb(${c.join(' ')} / ${a})`;
// a gradient along (x0,y0)-(x1,y1) whose band offset runs from a to b
function bands(g, x0, y0, x1, y1, a, b, pale = 0) {
  const s = g.createLinearGradient(x0, y0, x1, y1), n = Math.ceil(Math.abs(b - a) / 10);
  for (let i = 0; i <= n; i++) s.addColorStop(i / n, css(band(lerp(a, b, i / n)).map((v) => Math.round(lerp(v, 255, pale)))));
  return s;
}
let ink, tint, soft;
export const loadLetters = () => { ink = layer(); tint = layer(); soft = layer(); };
const clear = (l) => { l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-over'; l.filter = 'none'; l.globalAlpha = 1; l.clearRect(0, 0, 1920, 1080); l.scale(S, S); };
const page = (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); };
// lay ink, coloured by `fill`, blurred by `blur` px (canvas pixels)
function colour(g, fill, blur, amount = 1) {
  clear(tint); if (blur) tint.filter = `blur(${blur}px)`; tint.drawImage(ink.c, 0, 0, W, H); tint.filter = 'none'; tint.globalCompositeOperation = 'source-in'; tint.fillStyle = fill; tint.fillRect(0, 0, W, H);
  g.globalAlpha = amount; g.drawImage(tint.c, 0, 0, W, H); g.globalAlpha = 1;
}
const SPACE = -.0715;
// letter shapes measured on frames 10 and 29
const SH = new Path2D('M960 362 C930 90 760 -62 480 -62 C190 -62 30 110 30 320 C30 560 190 610 400 670 C560 712 700 745 760 800 L985 800 C940 690 850 610 640 548 C500 508 430 492 380 473 C280 437 230 390 230 310 C230 200 310 132 470 132 C650 132 750 220 758 372 Z M1060 -40 H1258 V432 C1280 372 1310 322 1400 282 V560 C1320 560 1258 610 1258 740 V800 H1060 Z');
const RE = new Path2D('M-49 3 H143 V172 C170 85 250 1 380 1 H462 V174 H330 C200 174 150 250 150 420 V760 H-49 Z M437 470 C440 185 612 -28 882 -28 C1130 -28 1330 150 1330 536 H641 C645 640 668 695 700 760 H500 C450 660 437 580 437 470 Z M1105 670 L1340 688 V760 H1070 Z M640 390 H1120 C1115 240 1020 143 882 143 C750 143 655 240 640 390 Z');
const SLIDE = [[0, 73], [1, 53], [2, 43], [3, 36.5], [4, 32], [5, 28.5], [6, 24.5], [8, 20], [10, 15], [12, 11], [14, 7], [16, 3], [17, 0], [18, -4], [19, -9.5], [19.9, -14]];
const GREEN = [[0, 477], [2, 476.5], [3, 474], [4, 470], [5, 462], [6, 449], [8, 433], [10, 418], [12, 402], [14, 382], [16, 365], [18, 350], [19, 341], [19.9, 334]];
const GREEN2 = [[20, 690], [21, 687], [22, 680], [23, 666], [24, 652], [26, 629], [28, 608], [30, 591], [32, 575], [34, 556], [36, 541], [38, 525], [39, 516], [39.9, 509]];
function crop(g, shape, x, green) {
  page(g); clear(ink); ink.fillStyle = '#000'; ink.translate(x, 0); ink.fill(shape, 'evenodd');
  colour(g, bands(g, 0, 0, 12, H, -green + 30, H - green + 30, .25), 15, .9); // light leaks a little past the edge, one band late
  colour(g, bands(g, 0, 0, 12, H, -green, H - green), 2.6);
}
export const drawSh = (g, f) => crop(g, SH, track(SLIDE, f) - 15, track(GREEN, f));
export const drawRe = (g, f) => crop(g, RE, track(SLIDE, f - 20) - 17.5, track(GREEN2, f));

const WORD_X = [[40, 424], [41, 417], [42, 414], [43, 411], [44, 409], [46, 406.5], [48, 404.8], [50, 403], [53, 401], [56, 399.7], [60, 398.4], [66, 397.6], [72, 397.4], [92, 397.8]];
const WORD_BAND = [[40, 8], [50, 105], [60, 207], [70, 283], [80, 365], [92, 424]];
const YEAR_TOP = [[40, 484.5], [41, 464.5], [42, 457.5], [43, 452.5], [44, 449.3], [45, 447.2], [46, 445.3], [47, 444.3], [48, 443.3], [50, 442], [54, 440.7], [60, 440.2], [70, 440], [76, 440], [80, 440.8], [82, 443], [85, 447.4], [87, 455], [88, 461.3], [89, 470], [90, 484.5], [91, 522.5], [91.9, 580]];
const YEAR = { size: 598, mid: 655, half: 221, far: 2500, spots: [[52, 336], [341, 656], [656, 942], [943, 1237]] };
let digits = null;
function yearSheet() { // the four digits, upright, drawn once at double size
  if (digits) return digits; const d = layer(W * 3, 480 * 3); d.scale(3, 3); d.font = `380 ${YEAR.size}px Inter`; d.fillStyle = '#000';
  [...'2026'].forEach((n, i) => { const m = d.measureText(n), [a, b] = YEAR.spots[i], w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, k = (b - a) / w; d.save(); d.translate(a + m.actualBoundingBoxLeft * k, 240 + YEAR.size * .3635); d.scale(k, 1); d.fillText(n, 0, 0); d.restore(); });
  return (digits = d.c);
}
function year(top, lean) { // the row of digits leans back about its middle; every output row is one slice of the sheet
  const sheet = yearSheet(), want = (YEAR.mid - top) / YEAR.half; let c = want; for (let i = 0; i < 6; i++) c = want * (YEAR.far + lean * YEAR.half * Math.sqrt(Math.max(0, 1 - Math.min(1, c) ** 2))) / YEAR.far;
  c = Math.min(1, c); const s = lean * Math.sqrt(1 - c * c); clear(ink); ink.setTransform(1, 0, 0, 1, 0, 0);
  const at = (py) => { const v = py / S - YEAR.mid; return v * YEAR.far / (c * YEAR.far + v * s); };
  for (let py = Math.floor(top * S) - 3; py < 1080; py++) {
    const v0 = at(py), v1 = at(py + 1), k = YEAR.far / (YEAR.far - (v0 + v1) / 2 * s); if (v1 < -238) continue;
    ink.drawImage(sheet, 0, (v0 + 240) * 3, W * 3, (v1 - v0) * 3, 960 - 960 * k, py, 1920 * k, 1);
  }
}
const FOOT = [[440, '60c9cc'], [500, '63cacd'], [530, '6fcdd1'], [560, '7dd0d5'], [592, '91d9dd'], [624, 'a8dee2'], [656, 'bee7e9'], [688, 'd5f1f3'], [720, 'ebf7f7']];
export function drawTitle(g, f) {
  page(g); const x = track(WORD_X, f), off = track(WORD_BAND, f), top = track(YEAR_TOP, f);
  clear(ink); ink.fillStyle = '#000'; ink.strokeStyle = '#000'; ink.font = '520 124px Inter'; ink.letterSpacing = `${124 * SPACE}px`; ink.fillText('Showree', x - 5.8, 393.4);
  ink.lineWidth = 14.6; ink.beginPath(); ink.moveTo(x + 463, 303); ink.lineTo(x + 463, 372); ink.quadraticCurveTo(x + 463, 387, x + 479.5, 387); ink.stroke(); // an l with a small foot
  colour(g, bands(g, 400, 306, 401.8, 396, off, off + 108), 1);
  // the year: colour thins toward the foot, focus is lost toward the sides and the foot
  year(top, f < 66 ? -1 : 1); const s = g.createLinearGradient(0, 440, 0, 720); FOOT.forEach(([y, c]) => s.addColorStop((y - 440) / 280, `#${c}`));
  const fade = (a, b) => { const q = tint.createLinearGradient(0, 0, W, 0); [[0, a], [.2, a], [.32, b], [.62, b], [.76, a], [1, a]].forEach(([p, v]) => q.addColorStop(p, `rgb(0 0 0 / ${v})`)); return q; };
  clear(soft); for (const [blur, a, b] of [[9, 1, 0], [1.4, 0, 1]]) {
    clear(tint); tint.filter = `blur(${blur}px)`; tint.drawImage(ink.c, 0, 0, W, H); tint.filter = 'none'; tint.globalCompositeOperation = 'source-in'; tint.fillStyle = s; tint.fillRect(0, 0, W, H); tint.globalCompositeOperation = 'destination-in'; tint.fillStyle = fade(a, b); tint.fillRect(0, 0, W, H);
    soft.globalCompositeOperation = 'lighter'; soft.drawImage(tint.c, 0, 0, W, H); }
  g.drawImage(soft.c, 0, 0, W, H);
  const mist = g.createLinearGradient(700, 0, 1280, 0); mist.addColorStop(0, 'rgb(255 255 255 / 0)'); mist.addColorStop(1, 'rgb(255 255 255 / .42)'); // the last digit melts away sooner
  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); const low = g.createLinearGradient(1000, 520, 1090, 740); low.addColorStop(0, 'rgb(255 255 255 / 0)'); low.addColorStop(1, 'rgb(255 255 255 / .75)'); g.fillStyle = low; g.fillRect(700, 480, 580, 240); g.restore();
}

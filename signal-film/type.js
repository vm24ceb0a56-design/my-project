// Type scenes: grid headline (381-428), names-filled type (527-655), block grid headline (797-855), panel wall (1220-1324).
import { g, W, H, SANS, canvas, key, seg, lerp, oCub, io, smooth, iCub, hash, fill, txt, width, scramble, alpha, at, line, rad, lin, on, use, cl } from './kit.js';

export function gridLine(f) {
  fill('#fefdff');
  const half = key(f, [[381, 57], [384, 66], [386, 92], [388, 112], [390, 138], [392, 154], [396, 166], [404, 170], [418, 170], [428, 155]]);
  const push = smooth(seg(f, 416, 430)) * 1.05, L = lerp(393, 442, push), R = lerp(1553, 1508, push), cy = 554, S = 'One connected system', c = '#4b484f';
  for (const y of [cy - half, cy + half]) line(0, y, W, y, c, 1.6);
  for (const x of [L, R]) { line(x, 0, x, H, c, 1.6); for (const y of [cy - half, cy + half]) { g.fillStyle = '#000'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); } }
  const size0 = 100 * 1030 / width(S, `400 100px ${SANS}`), z = key(f, [[381, .72], [386, .75], [390, .88], [394, .97], [398, 1], [416, 1], [430, .925]]);
  const font = `400 ${size0}px ${SANS}`, n = f < 388 ? 3 : f < 396 ? 13 : 20, x0 = key(f, [[381, 612], [386, 612], [390, 520], [396, 468], [402, 458], [416, 458], [430, 500]]);
  const settle = (i) => (i < 3 ? 398 - i * 4 : i < 13 ? 392 + ((i * 5) % 9) * 1.9 : i === 14 ? 419 : 404 + (20 - i) * 1.2);
  at(x0, cy + size0 * .33 * z, z, () => scramble(S.slice(0, n), 0, 0, font, f, settle, (d) => (d ? '#66437c' : '#0b0a0d')));
}

const TERMS = ['Resistor', 'Firmware', 'Oscillator', 'Bootloader', 'Capacitor', 'Transistor', 'Solder Mask', 'Ground Plane', 'Regulator'];
const ROW = 64, big = canvas(W, H), mask = canvas(W, H);
function terms(f, s = 1) { // rows of words sliding in opposite directions
  g.fillStyle = '#020104'; g.fillRect(0, 0, W, H); g.save(); g.scale(s, s);
  const font = `500 44px ${SANS}`;
  for (let r = 0; r < 28; r++) {
    const str = Array.from({ length: 9 }, (_, i) => `•${TERMS[(i * 2 + r * 4) % 9]}`).join('   ') + '   ', w = width(str, font), o = ((f * 3.1 * (r % 2 ? 1 : -1) + r * 211) % w + w) % w;
    for (let x = o - w; x < W / s; x += w) txt(str, x, r * ROW + 28, font, '#fff');
  }
  g.restore();
}
export function names(f) {
  fill('#020104');
  const phrase = 'Solutions that scale', FB = '600 1240px "DM Sans"', fs = 1800 / width('that scale', `600 100px ${SANS}`) * 100, FS = `600 ${fs}px ${SANS}`;
  if (f >= 641) { // the fill floods solid and its bloom decays
    const b = 1 - oCub(seg(f, 641, 648)), x = 58 - smooth(seg(f, 645, 656)) * 0;
    for (const [blur, a] of [[70, .75], [28, .9]]) if (b > .01) { g.save(); g.filter = `blur(${blur * b + .5}px)`; g.globalAlpha = a * b; txt('that scale', x, 610, FS, '#fff'); g.restore(); }
    txt('that scale', x, 610, FS, '#fff'); return;
  }
  const c = big.getContext('2d'), m = mask.getContext('2d'); 
  on(c, () => terms(f, f < 585 ? 1 : .62));
  on(m, () => {
    g.clearRect(0, 0, W, H);
    if (f < 585) {
      const u = -width('Sol', FB) + 40, x = key(f, [[527, 430], [530, 250], [536, 165], [545, 140], [553, 95], [557, -20], [561, -213], [566, u + 420], [571, u + 130], [576, u + 45], [585, u]]);
      txt('Solutions', x, 1004, FB, '#fff');
    } else {
      const t = -width('Solutions ', FS) + 58, x = key(f, [[585, 372], [587, 268], [590, 180], [595, 128], [602, 92], [614, 66], [626, 58], [629, -60], [632, t * .55], [635, t + 190], [638, t + 40], [641, t]]);
      txt(phrase, x, 610, FS, '#fff');
    }
  });
  on(m, () => { g.save(); g.globalCompositeOperation = 'source-in'; g.drawImage(big, 0, 0); g.restore(); });
  g.drawImage(mask, 0, 0);
}

// ---- words arriving one at a time, line re-centring ----
export function wordLine(words, f, y, size, col, gapIn = 120, held = 1) { // held: how many words have their room from the start
  // words: [text, start, end, weight]
  const sp = width(' ', `400 ${size}px ${SANS}`), w = words.map(([s, , , wt]) => width(s, `${wt || 400} ${size}px ${SANS}`)), k = words.map(([, a, b], i) => (i >= held ? smooth(seg(f, a - 8, a + 2)) : 1));
  const tot = w.reduce((s, x, i) => s + (x + (i ? sp : 0)) * k[i], 0); let x = 960 - tot / 2;
  words.forEach(([s, a, b, wt], i) => {
    const e = oCub(seg(f, a, b + 3)); if (i) x += sp * k[i];
    alpha(seg(f, a, b), () => txt(s, x + (1 - e) * gapIn, y, `${wt || 400} ${size}px ${SANS}`, col)); x += w[i] * k[i];
  });
}
// [from, to, x, y, w, h, shade] in 220-wide thumbnail units: the squares hop on a grid, dimming a step each hop
const HOPS = [[797, 798, 54, 14, 9, 9, 1], [797, 800, 137, 92, 18, 9, 2], [797, 798, 165, 94, 9, 9, 1], [798, 802, 165, 83, 9, 9, 0], [800, 808, 117, 92, 18, 9, 0], [802, 805, 58, 33, 9, 9, 2], [805, 808, 67, 33, 9, 9, 0], [808, 811, 74, 92, 18, 9, 0], [808, 811, 5, 24, 9, 18, 2], [808, 812, 78, 33, 9, 9, 0], [811, 814, 5, 48, 9, 18, 1], [812, 815, 58, 33, 9, 9, 2], [812, 815, 88, 33, 9, 9, 0], [814, 818, 5, 72, 9, 18, 0], [815, 824, 67, 33, 9, 9, 0], [818, 821, 184, 102, 9, 9, 2], [821, 824, 184, 91, 9, 9, 1], [823, 826, 137, 92, 18, 9, 2], [824, 827, 184, 79, 9, 9, 0], [826, 829, 117, 92, 18, 9, 0], [828, 831, 203, 37, 9, 9, 2], [829, 832, 94, 92, 18, 9, 0], [831, 834, 212, 37, 9, 9, 0], [832, 835, 74, 92, 18, 9, 0], [834, 837, 5, 24, 9, 18, 2], [837, 840, 5, 48, 9, 18, 1], [840, 843, 5, 72, 9, 18, 0], [844, 847, 156, 18, 9, 9, 2], [846, 849, 58, 109, 9, 9, 2], [847, 850, 156, 5, 9, 9, 1], [849, 852, 65, 43, 18, 9, 2], [849, 856, 87, 109, 9, 9, 0], [852, 856, 43, 43, 18, 9, 0], [854, 857, 213, 112, 9, 9, 2]];
export function identity(f) {
  fill('#020104'); const U = W / 220;
  for (const [a, b, x, y, w, h, s] of HOPS) if (f >= a && f < b) { g.fillStyle = ['#46205f', '#7a3fa6', '#a878cc'][s]; g.fillRect((x - w / 2) * U, (y - h / 2) * U, w * U, h * U); }
  at(960, 540, 1 + smooth(seg(f, 840, 862)) * .1, () => { g.translate(-960, -540); const F = `300 102px ${SANS}`, ws = ['Strong', 'visual', 'identity'], sp = width(' ', `400 102px ${SANS}`), w = ws.map((s) => width(s, F)); let x = 960 - (w[0] + w[1] + w[2] + sp * 2) / 2;
    // each word flies straight to its final place (offsets measured from the reference)
    [[[797, 430], [800, 312], [802, 241], [804, 123], [806, 0]], [[806, 210], [808, 133], [810, 51], [812, 0]], [[812, 130], [814, 66], [816, 27], [820, 0]]].forEach((K, i) => { alpha(seg(f, K[0][0] + (i ? 0 : 1.8), K[0][0] + (i ? 5 : 9)) ** 1.2, () => txt(ws[i], x + key(f, K), 564, F, '#fff')); x += w[i] + sp; }); });
}

export function wall(f) {
  fill('#020104');
  const out = 1 - seg(f, 1311, 1324), rise = (x) => { // two ripples cross the wall left to right
    let d = 0; for (const [a, b] of [[1250, 1278], [1290, 1315]]) { const p = lerp(-300, 2400, seg(f, a, b)), q = (x - p) / 330; d -= Math.exp(-q * q) * 118; } return d;
  };
  alpha(out, () => {
    for (const L of [0, 1]) for (let i = -1; i < 23; i++) {
      const x = i * 90 + L * 22, a = seg(f, 1218 + i * .45, 1222 + i * .52); if (a <= 0) continue;
      const top = -30 + x * .118 * 1 - (L ? 14 : 95), bot = 712 + x * .178 + (L ? 72 : 0), d = rise(x + L * 60);
      g.strokeStyle = `rgba(206,196,226,${(L ? .16 : .27) * a})`; g.lineWidth = 1.5; g.strokeRect(x, top + d, 104, bot - top + d * .35);
    }
    g.save(); g.translate(960, 540); g.scale(1, .42); g.fillStyle = rad(0, 0, 900, [0, 'rgba(2,1,4,.97)'], [.55, 'rgba(2,1,4,.8)'], [1, 'rgba(2,1,4,0)']); g.fillRect(-900, -900, 1800, 1800); g.restore();
    wordLine([['Ready', 1231.5, 1235], ['to', 1235.5, 1239], ['wire', 1260.5, 1267, 700], ['your', 1290.5, 1293.5], ['next idea?', 1293.8, 1299]], f, 504, 84, '#fff', 190, 3);
  });
}

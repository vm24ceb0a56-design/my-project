// Frames 92-109: "MEET" over dark brush lettering, then the light page with the wordmark "Studio two".
import { W, H, S, track, layer, lerp, seg, smooth } from '../kit.js';

// a smooth closed curve through points measured on frame 109 (in 960x540 units)
function loop(p, pts) {
  const n = pts.length, at = (i) => pts[(i + n) % n]; p.moveTo(...pts[0]);
  for (let i = 0; i < n; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }
  p.closePath();
}
const TEE = new Path2D(), WO = new Path2D();
loop(TEE, [[-172, 222], [-150, 210], [-90, 222], [0, 238], [48, 234], [80, 220], [118, 180], [152, 136], [190, 86], [213, 67], [240, 62], [267, 76], [278, 100], [268, 127], [236, 150], [203, 175], [184, 200], [188, 213], [240, 216], [292, 221], [316, 238], [303, 253], [250, 258], [170, 264], [112, 271], [82, 300], [48, 348], [10, 395], [-4, 430], [4, 457], [40, 453], [86, 436], [100, 470], [50, 500], [0, 513], [-52, 512], [-92, 486], [-96, 430], [-66, 350], [-30, 290], [-60, 262], [-130, 255], [-170, 243]]);
loop(WO, [[0, 458], [84, 437], [170, 385], [270, 326], [325, 292], [355, 266], [368, 234], [392, 217], [425, 219], [442, 240], [438, 272], [416, 305], [398, 330], [402, 346], [425, 341], [462, 318], [500, 288], [526, 260], [556, 249], [584, 258], [591, 285], [578, 322], [563, 354], [570, 370], [598, 364], [645, 336], [686, 303], [687, 262], [698, 234], [722, 222], [744, 234], [762, 258], [795, 261], [835, 248], [882, 226], [932, 215], [975, 219], [1003, 244], [1004, 290], [985, 332], [955, 370], [915, 406], [868, 431], [822, 439], [786, 425], [768, 390], [770, 350], [784, 311], [772, 305], [736, 314], [698, 348], [645, 397], [596, 424], [550, 430], [516, 414], [501, 382], [499, 354], [487, 349], [442, 374], [392, 413], [350, 433], [312, 428], [290, 400], [286, 366], [272, 359], [230, 390], [150, 441], [70, 490], [0, 513]]);
loop(WO, [[964, 266], [925, 269], [864, 299], [828, 346], [818, 375], [836, 391], [875, 380], [930, 350], [962, 312], [972, 284]]);
const two = (g) => { g.fill(TEE); g.fill(WO, 'evenodd'); };

let mask, lit;
export const loadTwo = () => { mask = layer(); lit = layer(); };
// the giant lettering as a mask; focus falls off toward both ends
function brush(blurMid, blurEnds) {
  mask.setTransform(1, 0, 0, 1, 0, 0); mask.globalCompositeOperation = 'source-over'; mask.clearRect(0, 0, 1920, 1080);
  for (const [blur, stops] of [[blurMid, [[0, 0], [.16, 1], [.62, 1], [.86, 0], [1, 0]]], [blurEnds, [[0, 1], [.16, 0], [.62, 0], [.86, 1], [1, 1]]]]) {
    lit.setTransform(1, 0, 0, 1, 0, 0); lit.globalCompositeOperation = 'source-over'; lit.clearRect(0, 0, 1920, 1080); lit.filter = `blur(${blur}px)`; lit.setTransform(2, 0, 0, 2, 0, 0); lit.fillStyle = '#000'; two(lit); lit.filter = 'none';
    lit.setTransform(1, 0, 0, 1, 0, 0); const q = lit.createLinearGradient(0, 0, 1920, 0); stops.forEach(([p, a]) => q.addColorStop(p, `rgb(0 0 0 / ${a})`)); lit.globalCompositeOperation = 'destination-in'; lit.fillStyle = q; lit.fillRect(0, 0, 1920, 1080);
    mask.globalCompositeOperation = 'lighter'; mask.drawImage(lit.c, 0, 0);
  }
}
const pool = (g, x, y, r, stops) => { const q = g.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([p, c]) => q.addColorStop(p, c)); g.fillStyle = q; g.fillRect(0, 0, W, H); };
function plus(g, x, size, a, blur = 0, y = 360) { if (a <= .01) return; g.save(); g.globalAlpha = a; if (blur) g.filter = `blur(${blur}px)`; g.strokeStyle = '#fff'; g.lineWidth = Math.max(1.5, size * .062); g.beginPath(); g.moveTo(x - size / 2, y); g.lineTo(x + size / 2, y); g.moveTo(x, y - size / 2); g.lineTo(x, y + size / 2); g.stroke(); g.restore(); }
export function drawMeet(g, f) {
  g.fillStyle = '#030303'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
  pool(g, -60, 740, 760, [[0, '#262c2a'], [.25, '#212725'], [.5, '#131816'], [.75, '#060807'], [1, '#000']]);
  pool(g, 1340, -30, 780, [[0, '#232927'], [.3, '#1b1f1d'], [.55, '#0e0f0e'], [.8, '#040404'], [1, '#000']]);
  // the lettering catches the same light, stronger; its right end lights up last
  brush(5, 13); lit.setTransform(S, 0, 0, S, 0, 0); lit.globalCompositeOperation = 'copy'; lit.fillStyle = '#000'; lit.fillRect(0, 0, W, H); lit.globalCompositeOperation = 'lighter';
  pool(lit, -30, 690, 900, [[0, '#282e2c'], [.28, '#1b201e'], [.45, '#121514'], [.62, '#0a0b0a'], [.8, '#040404'], [1, '#030303']]);
  const right = smooth(seg(f, 95.2, 97.2)), q = lit.createLinearGradient(700, 0, 1280, 0); [[0, 0], [.4, 8], [.75, 14], [1, 24]].forEach(([p, c]) => { const v = Math.round(c * right); q.addColorStop(p, `rgb(${v} ${v} ${v})`); }); lit.fillStyle = q; lit.fillRect(700, 0, 580, H);
  lit.setTransform(1, 0, 0, 1, 0, 0); lit.globalCompositeOperation = 'destination-in'; lit.drawImage(mask.c, 0, 0); g.drawImage(lit.c, 0, 0, W, H); g.globalCompositeOperation = 'source-over';
  // one plus opens into seven, the middle one becomes the word
  const one = track([[92, 0], [92.6, .15], [93, .5], [94, .84], [95, .58], [95.8, 0]], f); plus(g, 640, track([[92, 58], [94, 56], [95, 44], [96, 14]], f), one, .5);
  const open = 1 - (1 - seg(f, 95, 96.2)) ** 3, out = 1 - (1 - seg(f, 97, 98.4)) ** 3, seen = seg(f, 95.3, 96.2);
  for (const [x, a, blur, to] of [[470, .62, .6, 387], [807, .62, .6, 862], [304, .4, 1.6], [976, .4, 1.6], [135, .16, 4], [1143, .2, 4]]) { const gone = to === 387 ? 1 - .75 * seg(f, 97.6, 99) : x === 304 ? 1 - .55 * seg(f, 98, 100) : 1; plus(g, lerp(640, to ? lerp(x, to, out) : x, open), 14, a * seen * gone, blur); }
  const word = smooth(seg(f, 96, 97.5)); g.save(); g.globalAlpha = .9 * word; g.fillStyle = '#fff'; g.font = '560 19.6px Inter'; g.letterSpacing = '-.9px'; g.textAlign = 'center'; if (word < 1) g.filter = `blur(${2 * (1 - word) + .1}px)`; g.fillText('MEET', 638.6, 366.6); g.restore();
}
const MARK = .087;
export function drawStudio(g, f) {
  g.fillStyle = '#d9dbd8'; g.fillRect(0, 0, W, H); brush(5, 16); mask.setTransform(1, 0, 0, 1, 0, 0); mask.globalCompositeOperation = 'source-in'; mask.fillStyle = '#cfd1ce'; mask.fillRect(0, 0, 1920, 1080); g.drawImage(mask.c, 0, 0, W, H);
  for (const [x0, y0, x1, y1] of [[0, 0, 0, 14], [0, H, 0, H - 14], [0, 0, 12, 0], [W, 0, W - 14, 0]]) { const e = g.createLinearGradient(x0, y0, x1, y1); e.addColorStop(0, 'rgb(150 155 150 / .28)'); e.addColorStop(1, 'rgb(217 219 216 / 0)'); g.fillStyle = e; g.fillRect(0, 0, W, H); }
  const k = 1 - (1 - seg(f, 102, 103.2)) ** 3, clear = smooth(seg(f, 101.6, 104)), x = lerp(553, 482, k) + lerp(3, 0, seg(f, 103, 106)) * k;
  g.save(); g.fillStyle = `rgb(24 28 25 / ${lerp(.62, .97, clear)})`; g.filter = clear < 1 ? `blur(${6 * (1 - clear) + .2}px)` : 'none'; g.font = '300 60px Outfit'; const m = g.measureText('Studio'), w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft; g.translate(x, 383); g.scale(174 / w, 1); g.lineWidth = .9; g.strokeStyle = g.fillStyle; g.fillText('Studio', m.actualBoundingBoxLeft, 0); g.strokeText('Studio', m.actualBoundingBoxLeft, 0); g.restore();
  const show = seg(f, 102.2, 103.4); if (show <= 0) return; const s = smooth(seg(f, 102.4, 104.4));
  g.save(); g.globalAlpha = smooth(show); g.beginPath(); g.rect(640, 300, lerp(20, 190, out(show)), 120); g.clip(); g.filter = s < 1 ? `blur(${4 * (1 - s) + .2}px)` : 'none'; g.translate(709 - 320 * MARK + lerp(-4, 0, seg(f, 103, 106)), 334 - 84 * MARK); g.scale(MARK * 4 / 3, MARK * 4 / 3); g.fillStyle = '#181c19'; two(g); g.restore();
}
const out = (k) => 1 - (1 - k) ** 3;

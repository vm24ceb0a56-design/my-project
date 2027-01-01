// The big words. Every x, size and speed is a measured value from the straightened reference.
import { key, keys, seg, cl, lerp, out3, smooth, alpha, at, wide, ink as inkBox, FONT, grad } from './kit.js';
const fits = new Map();
export function track(s, size, weight, width) { const id = s + size + weight + width; if (!fits.has(id)) fits.set(id, (width - inkBox(s, size, weight)[0] - inkBox(s, size, weight)[1]) / (s.length - 1)); return fits.get(id); }
// words = [[text, dx], ...] measured inside one line; ink may be a colour or a gradient
export function word(g, s, x, y, size, { width, weight = 400, ink = '#1b1a1f', blur = 0, tr } = {}) {
  g.save(); g.font = FONT(size, weight); g.letterSpacing = `${tr ?? track(s, size, weight, width)}px`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = ink;
  if (blur > .15) g.filter = `blur(${blur}px)`; g.fillText(s, tr === undefined ? x + inkBox(s, size, weight)[0] : x, y); g.restore();
}
// black ink with a soft light passing through the letters; `lo` and `hi` are grey levels
const tone = (v) => `rgb(${v},${v - 1},${v + 4})`;
export function sheen(g, x0, x1, c, { half = 46, lo = 28, hi = 172, from = lo, to = lo } = {}) {
  const w = x1 - x0, q = grad(g, x0, 0, x1, 0);
  for (let i = 0; i <= 24; i++) { const x = x0 + w * i / 24, b = Math.exp(-(((x - c) / half) ** 2)); q.addColorStop(i / 24, tone(Math.round(lerp(lerp(from, to, i / 24), hi, b)))); }
  return q;
}
const CREATE = [[82, 306], [84, 298], [85, 293], [86, 288], [87, 285], [88, 282], [90, 278], [92, 275], [94, 273], [96, 271], [98, 270], [100, 268.5], [104, 267.4], [108, 267]];
const YOUR = [[86, 318], [87.5, 309], [88, 305], [89, 299], [90, 293], [91, 290], [92, 288], [94, 284], [96, 281], [98, 278.6], [100, 277], [103, 275], [107, 273.4], [112, 273]];
const SHRINK1 = [[103, 308], [105, 307], [107, 304], [109, 297], [111, 288], [112, 282], [113, 275], [114, 263], [115, 245], [116, 222], [117, 191], [118, 164], [119, 143], [120, 122], [121, 104]];
const WORK = [[119.5, 478], [121, 458], [122, 433], [123, 404], [124, 372], [125, 350], [126, 330], [127, 317], [128, 306], [129, 297], [130, 291], [131, 285], [132, 282], [134, 276], [137, 272], [142, 270], [148, 269], [151, 266], [153, 261], [155, 254], [156, 249], [157, 241], [158, 229], [159, 217], [160, 199], [161, 175], [162, 148], [163, 124], [164, 106], [165, 93], [166, 82]];
const ALLIN = [[165.5, 192], [167, 179], [168, 167], [169, 157], [170, 149], [171, 142], [172, 136], [173, 132], [174, 129], [175, 127], [177, 121], [179, 119], [182, 117], [187, 116.4]];
const SLIDE = [[186, 418], [190, 417], [192, 414], [194, 411], [195, 408.5], [196, 405], [197, 400], [198, 393], [199, 384], [200, 370], [201, 351], [202, 334], [203, 318], [204, 308], [205, 301], [206, 296], [207, 292.6], [209, 287], [211, 283], [214, 280], [219, 279], [220, 262], [221, 210], [222, 152], [223, 119], [224, 106], [225, 98], [226, 92.5], [227, 90], [229, 89]];
const PLACE = [[203, 1010], [204.5, 890], [206, 748], [207, 655], [208, 610], [209, 584], [210, 571], [211, 565], [213, 562], [219, 562], [220, 570], [221, 598], [222, 636], [223, 660], [224, 673], [225, 681], [226, 686], [228, 689]];
export const FALL = [[276.6, 0], [278, 5], [279, 13], [280, 26], [281, 46], [282, 74], [283, 122], [284, 205], [285, 320]];
export function openWords(g, f) {
  if (f < 121.2) { // Create Your
    const s = key(f, SHRINK1) / 308, a = 1 - .78 * smooth(seg(f, 112, 120.6)) - .22 * seg(f, 119.8, 121), b = 9 * seg(f, 112.5, 120.5) ** 1.5, ink = (x0) => sheen(g, 0, 308, lerp(-60, 380, seg(f, 90, 109)) , { hi: 150 });
    at(g, 468, 294, s, () => {
      const p = seg(f, 81.6, 86.5), q = seg(f, 85.4, 90);
      alpha(g, a * smooth(p), () => { g.translate(-154, key(f, CREATE) - 267 + 26.4); word(g, 'Create', 0, 0, 72, { width: 176, ink: ink(), blur: 12 * (1 - out3(p)) + b }); });
      alpha(g, a * smooth(q), () => { g.translate(-154, key(f, YOUR) - 273 + 31.4); word(g, 'Your', 188, 0, 72, { width: 120, ink: ink(), blur: 12 * (1 - out3(q)) + b }); });
    });
  }
  if (f > 119.4 && f < 166.4) { // Workflow: arrives large, settles, and shrinks to a point
    const s = key(f, WORK) / 268, a = smooth(seg(f, 119.4, 122.2)) * (1 - .7 * smooth(seg(f, 157, 165)) - .3 * seg(f, 165, 166.4)), b = 10 * (1 - seg(f, 119.4, 126)) + 8 * seg(f, 157, 166);
    const cx = lerp(480, 480, 0), c = f < 146 ? lerp(-50, 330, seg(f, 134, 146)) : 900;
    alpha(g, a, () => at(g, cx, 296, s, () => word(g, 'Workflow', -134, 27.5, 73, { width: 268, blur: b, ink: sheen(g, -134, 134, c - 134, { from: lerp(120, 140, seg(f, 126, 148)), to: 52, hi: 196, half: 34 }) })));
  }
  if (f > 165.4 && f < 285) { // all In One Place
    const s = key(f, ALLIN) / 116.4, a = smooth(seg(f, 165.4, 167.4)), x = key(f, SLIDE), y = 323.5 + key(f, FALL), blur = 7 * (1 - seg(f, 165.4, 169)), gone = 1 - .75 * seg(f, 281, 285);
    const c = f < 207 ? lerp(-60, 60, seg(f, 188, 204)) : lerp(60, 520, seg(f, 207, 226)) - (f > 219.5 ? 0 : 0);
    alpha(g, a * gone, () => at(g, 476 + (x - 418), y - 28, f < 190 ? s : 1, () => word(g, 'all In', -58.2, 28, 73, { width: 116, blur, ink: sheen(g, -58, 202, c - 58, { hi: 150 }) })));
    const o = seg(f, 186.6, 193.4); alpha(g, smooth(o) * gone, () => word(g, 'One', x + 134.5, y, 73, { width: 121.5, ink: sheen(g, x, x + 260, x + c, { hi: 150 }) }));
    if (f > 203) { const px = key(f, PLACE), pc = f > 219 ? lerp(562, 690, 1) + lerp(20, 210, seg(f, 225, 234)) : -900; alpha(g, seg(f, 203.4, 209) * gone, () => word(g, 'Place', px, y, 73, { width: 152.5, ink: sheen(g, px, px + 152, pc, { hi: 160, half: 30 }) })); }
  }
}
const rise = (g, f, f0, s, x, y, size, o, len = 7.5, drop = 17) => { const k = seg(f, f0, f0 + len); alpha(g, smooth(seg(f, f0, f0 + len * .6)), () => word(g, s, x, y + drop * (1 - out3(k)) ** 1.6, size, { ...o, blur: 11 * (1 - k) ** 1.25 + (o.blur || 0) })); };
export { rise };
// "One" and "tool": frames after the start, height below the line, blur, strength (measured)
const LIFT = [[-1, 36, 19, 0], [0, 34, 19, .2], [1, 29, 18, .62], [2, 20.5, 15, .72], [3, 9.5, 7, .72], [4, 6, 4, .8], [5, 3.4, 1.9, .9], [6, 2, .6, 1], [8, .6, 0, 1], [10, 0, 0, 1]];
const lift = (g, f, f0, s, x, y, size, o) => { const [dy, blur, a] = keys(f - f0, LIFT); alpha(g, a, () => word(g, s, x, y + dy, size, { ...o, blur })); };
const OUT1 = [[436.2, 0], [437, -7], [438, -30], [439, -86], [440, -118], [441, -168], [442, -225], [443, -262], [444.5, -300]];
const EVERY = [[444.6, 440], [446, 413], [447, 401], [448, 391.5], [449, 383.5], [450, 376.5], [451, 371], [452, 367], [453, 364], [454, 361], [455, 359], [457, 357], [481.4, 357], [482, 352], [483, 330], [483.6, 296], [484, 250], [485, 186], [486, 140], [487, 108], [488, 82], [489, 60], [490, 40]];
const TASKS = [[484, 690], [485, 636], [486, 590], [487, 545], [488, 520], [489, 502], [490, 489], [491, 478.5], [492, 470], [493, 462], [494, 455], [495, 449.6], [496, 446], [497, 443.4], [498, 441.6], [500, 440], [505, 439.4], [506, 438], [507, 434], [508, 427], [509, 420.6], [510, 414], [511, 409], [512, 405.6], [514, 401.6], [517, 398.6], [525, 397.4], [526, 394], [527, 386], [528, 376], [529, 366], [530, 355.6], [531, 345.6], [532, 336.6], [533, 329.6], [534, 324.6], [536, 318.4], [538, 313], [541, 308.4], [546, 306.4]];
const between = (g, x0, x1, fn) => { // letters vanish at the edges of an invisible slot
  g.save(); g.beginPath(); g.rect(x0, 180, x1 - x0, 180); g.clip(); fn(); g.restore();
};
export function toolWords(g, f) {
  if (f < 444.6) { // One tool
    const c = lerp(340, 640, seg(f, 401, 417.5)), dx = key(f, OUT1), fade = 1 - seg(f, 441, 444.4);
    alpha(g, fade, () => between(g, 314, 700, () => { const ink = sheen(g, 368, 591, c, { hi: 125, half: 24 }); g.translate(dx, 0); lift(g, f, 394, 'One', 367.6, 299.6, 66, { width: 113, ink }); lift(g, f, 400, 'tool', 496.5, 299.6, 66, { width: 94, ink }); }));
  }
  if (f > 444.6 && f < 490.5) { const x = key(f, EVERY), a = smooth(seg(f, 444.8, 449.5)); alpha(g, a, () => between(g, 312, 760, () => word(g, 'For everything', x, 293, 57.5, { width: 311, ink: sheen(g, x, x + 311, x + lerp(-50, 370, seg(f, 463.5, 482)), { hi: 176, half: 30, lo: lerp(90, 28, seg(f, 446, 454)) }) }))); }
  if (f > 484 && f < 553) {
    const x = key(f, TASKS), y = 293.6, out = seg(f, 546.4, 552), base = f < 514 ? lerp(-20, 62, seg(f, 503, 514)) : lerp(62, 200, seg(f, 530, 549)), ink = sheen(g, x, x + 396, x + base, { hi: 182, half: 24 });
    alpha(g, 1 - smooth(out), () => { g.translate(480, 290); g.rotate(-.06 * smooth(out)); g.translate(-480, -290);
      alpha(g, seg(f, 484, 492), () => word(g, 'Tasks,', x, y, 49, { width: 110, ink }));
      alpha(g, smooth(seg(f, 510, 516)), () => word(g, 'Teams,', x + 122, y, 49, { width: 122, ink }));
      alpha(g, smooth(seg(f, 535.6, 541)), () => word(g, 'Projects', x + 252, y, 49, { width: 144, ink })); });
  }
}
// Think it. Make it: a caret writes on the dark
const LEFT = [[832, 526], [834, 521], [835, 500], [836, 462], [837, 422], [838, 385], [839, 364], [840, 356], [841, 350.5], [847, 349.6], [848, 340], [849, 320], [850, 262], [851, 230], [852, 220], [853, 217.4], [854, 215], [855, 209.5], [857, 207], [872, 207]];
const SMALL = [[871.5, 1], [873, .993], [874, .985], [875, .967], [876, .936], [877, .886], [878, .81], [879, .70], [880, .575], [881, .46]];
const TYPED = [[835.4, 1], [836.6, 3], [837.2, 4], [837.8, 6], [838.8, 7], [840.4, 8], [847.4, 9], [849.4, 14], [851.6, 16], [854.4, 17]];
export function think(g, f) {
  const T = 'Think it. Make it', tr = track(T, 86, 550, 529), s = key(f, SMALL), a = 1 - .8 * seg(f, 877.5, 881); let n = 0; for (const [at0, k] of TYPED) if (f >= at0) n = k;
  g.save(); g.globalAlpha *= a; g.translate(478, 282); g.scale(s, s); g.translate(-478, -282); const x = key(f, LEFT); g.shadowColor = 'rgba(255,250,255,.42)'; g.shadowBlur = 16;
  let k0 = 0; for (const [at0, k] of TYPED) { const p = cl((f - at0) / 1.6); if (p > 0) alpha(g, .25 + .75 * p, () => word(g, T.slice(k0, k), x + wide(T.slice(0, k0), 86, 550) + tr * k0, 314, 86, { tr, weight: 550, ink: '#fbfafc' })); k0 = k; }
  const cx = x + (n ? wide(T.slice(0, n), 86, 550) + tr * n + 5 : 2), on = f < 843.6 || (f > 847.4 && f < 864.6) || f > 872; if (on) { g.fillStyle = '#fbfafc'; g.fillRect(cx, 248, 5.2, 67); } g.restore();
}
export const counter = (g, f) => {
  const X = [[596.4, 830], [597.4, 790], [598, 750], [599, 690], [600, 648], [601, 612], [602, 580], [603, 554], [604, 532.6], [605, 514], [606, 498.6], [607, 485], [608, 473.6], [609, 464], [610, 456], [611, 449], [612, 442.4], [613, 437], [614, 433], [616, 428], [618, 424.4], [621, 423]], Y = [[597, 187.6], [600, 188], [604, 193], [608, 198], [612, 200.2], [616, 201], [667, 201], [670, 199.4], [672, 197.4], [674, 194], [675, 191], [676, 187], [677, 182], [678, 176]];
  const N = [[596, 70], [600, 71], [602, 72], [604.6, 73], [607.6, 74], [610, 75], [612, 76], [615, 77], [617, 78], [619, 79], [621, 80], [623, 81], [626, 82], [628, 83], [630, 84], [632, 85], [634, 86], [637, 87], [639, 88], [641, 89], [643, 90], [645.6, 91], [648, 92], [651, 93], [654, 94], [657, 95], [660, 96], [664, 97], [668, 98], [674, 99]];
  const x = key(f, X), y = key(f, Y), a = smooth(seg(f, 596.6, 599.4)); let i = 0; while (i < N.length - 1 && f >= N[i + 1][0]) i++;
  const v = N[i][1], p = i ? cl((f - N[i][0]) / .9) : 1, ink = '#201f24', w = wide('0', 45, 400) - 2.6;
  const digits = (n, k) => alpha(g, k, () => { String(n).split('').forEach((d, j) => { g.font = FONT(45, 400); g.textAlign = 'center'; g.fillStyle = ink; g.fillText(d, x + w * (j + .5), y); }); });
  alpha(g, a, () => { if (p < 1) digits(N[i - 1][1], 1 - p); digits(v, p); word(g, '/100', x + w * 2 + 5, y, 42, { width: 80, weight: 300, ink: '#98969c' }); });
};

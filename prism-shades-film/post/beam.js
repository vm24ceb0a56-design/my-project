// The perspective colour beam: long level layers of colour that open to the right like a fan (frames 88-123).
import { layer, clamp, lerp, seg, track, hash, ramp, scramble, pixels, rect, rgb, line } from './kit.js';
const XK = [2, 430, 860, 1270];
// upper and lower outline of the fan at four places along the picture, by frame (measured)
const TOP = [[88, [334, 334, 334, 334]], [92, [328, 326, 326, 326]], [95, [320, 320, 320, 317]], [96, [317, 319, 318, 313]], [100, [313, 313, 307, 292]], [105, [306, 298, 280, 262]], [110, [296, 279, 257, 228]], [114, [279, 258, 228, 194]], [117, [262, 238, 196, 170]], [119, [246, 217, 174, 158]], [122, [219, 176, 147, 143]], [123, [207, 165, 144, 147]], [124, [198, 158, 143, 146]]];
const LOW = [[88, [396, 396, 396, 396]], [92, [396, 396, 397, 403]], [96, [396, 399, 404, 414]], [100, [397, 404, 414, 430]], [105, [402, 412, 431, 452]], [110, [408, 430, 446, 481]], [114, [420, 445, 480, 514]], [117, [435, 466, 505, 530]], [119, [447, 487, 527, 539]], [122, [470, 516, 545, 549]], [123, [484, 526, 548, 552]], [124, [494, 533, 550, 553]]];
// colour by height above the dark core (at frame 122) and by height in the picture below it
const UP = ramp([[24, 0x1c1c1c], [38, 0x22171f], [46, 0x2a1836], [52, 0x35174a], [66, 0x3e1355], [73, 0x521172], [80, 0x640d80], [88, 0x86057a], [95, 0xb00058], [102, 0xd2003c], [109, 0xe3002c], [116, 0xe90026], [124, 0xec0a26], [130, 0xef2a26], [137, 0xf26432], [144, 0xf48f33], [151, 0xf5a930], [158, 0xf6bd2e], [165, 0xf8d02e], [172, 0xf8df38], [179, 0xf7ea4c], [186, 0xf7f262], [193, 0xf8f280], [200, 0xf6eeb4], [214, 0xf3efd8]].map(hex));
const DOWN = ramp([[360, 0x1c1c1c], [374, 0x1c1c1d], [382, 0x1a1a2c], [392, 0x191c44], [402, 0x1a1c60], [412, 0x181a72], [420, 0x10198a], [428, 0x08189e], [436, 0x0519b4], [448, 0x041bbe], [457, 0x0528c0], [464, 0x0646c0], [478, 0x0758c0], [490, 0x0a6cbc], [504, 0x0d7cc0], [511, 0x169cc0], [518, 0x18b0bd], [526, 0x1cb8be], [534, 0x4cc4c4], [543, 0x9cd4d2], [553, 0xd4e2e0]].map(hex));
function hex([p, h]) { return [p, [h >> 16, (h >> 8) & 255, h & 255]]; }
const SCALE = [[88, 30], [92, 33], [96, 38], [100, 45], [105, 55], [110, 61], [114, 67], [119, 80], [122, 87], [124, 90]];
const along = (v, x) => track(XK.map((k, i) => [k, v[i]]), x), Y0 = 136, RH = 424, page = layer(1280, RH * 2);
const tear = (n, s) => { const q = hash(n, s); return q < .22 ? -(60 + 150 * hash(n, s + 1)) * hash(n, s + 2) : q < .5 ? 60 * hash(n, s + 1) : 14 * hash(n, s + 1); };
/** The dark core and red spread with the fan; orange and yellow keep their width. */
const rise = (d, k) => (d < 112 * k ? d / k : 112 + (d - 112 * k) * lerp(.86, 1, seg(k, .7, 1)));
export function drawBeam(g, f, from = -100) {
  const t = track(TOP, f), b = track(LOW, f), k = track(SCALE, f) / 87, up = new Float32Array(1500), lo = new Float32Array(1500), wild = seg(f, 95, 100), soft = seg(f, 107, 114), open = 143 / Math.max(30, b[3] - 410), reach = track([[101, 0], [106, .35], [111, .85], [119, 1]], f);
  for (let x = 0; x < 1500; x++) { up[x] = along(t, x - 110); lo[x] = along(b, x - 110); }
  const img = page.createImageData(1280, RH * 2), d = img.data, slow = Math.floor(f / 3);
  for (let j = 0; j < RH * 2; j++) {
    const y = Y0 + j / 2 + .25, upper = y < 362, lane = Math.floor(y / 3.2 + 2 * hash(Math.floor(y / 9), 5)), run = tear(lane, slow) * wild, vein = (hash(lane, 21) - .5) * 7;
    for (let i = Math.max(0, Math.floor(from)); i < 1280; i++) {
      const night = lerp(lerp(.2, .62, (i / 1280) ** 1.5), lerp(.36, 1, seg(i, 0, 1000)), seg(f, 98, 114)), q = clamp(Math.round(i + 110 - run), 0, 1499), inn = upper ? y - up[q] : lo[q] - y; if (inn < -.6) continue;
      const side = lerp(lerp(.7, 1, seg(i, 100, 1150)), lerp(.93, 1, seg(i, 0, 620)), seg(f, 106, 115)), c = upper ? UP(rise((360 - y) * (f < 115 ? side : 1 / side), k)) : DOWN(lerp(y, 410 + (y - 410) * open, reach * seg(y, 405, 415))), edge = 1 - seg(inn, 0, 16), pale = upper ? .06 : .2 * seg(400 - y, -70, 0) + .12, tip = (1 - seg(inn, 0, upper ? 30 : 34)) ** 1.5 * soft * seg(i, upper ? 150 : 250, 1000), a = Math.max(edge * pale, tip * .82), core = c[0] < 60 ? lerp(night, 1, clamp((c[2] - 34) / 36)) : 1, o = (j * 1280 + i) * 4;
      d[o] = lerp(c[0] * core + (core < 1 ? vein * .2 : vein), lerp(214, 238, soft), a); d[o + 1] = lerp(c[1] * core + vein * .5, lerp(196, 236, soft), a); d[o + 2] = lerp(c[2] * core + vein * .4, lerp(232, upper ? 205 : 232, soft), a);
      d[o + 3] = 255 * clamp(inn + .6) * seg(i, from, from + 90);
    }
  }
  page.putImageData(img, 0, 0); g.drawImage(page.c, 0, Y0, 1280, RH);
  if (f >= 96) threads(g, f);
}
/** Hair-thin pale and dark threads inside and beside the fan. */
function threads(g, f) {
  for (let i = 0; i < 9; i++) { const age = f / 9 + hash(i, 31), e = Math.floor(age), y = [321, 337, 387, 401, 350, 291, 424, 372, 330][i] + 6 * (hash(i, e) - .5), len = 260 + 520 * hash(i, e + 2), x = 1400 * hash(i, e + 3) - 200 - (age - e) * 260, up = track(TOP, f), top = along(up, clamp(x + len / 2, 2, 1270));
    if (y < top + 6) continue; const q = g.createLinearGradient(x, 0, x + len, 0), c = i % 3 === 1 && f < 104 ? [236, 230, 244] : i % 3 === 0 ? [120, 60, 150] : [90, 90, 130]; q.addColorStop(0, rgb(c, 0)); q.addColorStop(.4, rgb(c, .7)); q.addColorStop(1, rgb(c, 0)); g.fillStyle = q; g.fillRect(x, y, len, 1); }
}
/** Code text, data pixels and thin white lines that flicker over the fan. */
export function drawBeamNotes(g, f) {
  const n = Math.floor(f + 1e-6), white = [228, 228, 234];
  if (n === 110) pixels(g, [...Array(28)].flatMap((_, i) => { const x = 818 + i * 17.6, a = hash(i, 4); return [[x, 382, a > .55 ? a : a * .15], [x - 8.8 * (a > .5), 389.3, hash(i, 9) * .65]]; }), white);
  if (n === 112) rect(g, 725, 415, 977, 424, 'rgba(48,40,200,.6)');
  if (n === 113) { scramble(g, 505, 356, 22, 13, rgb([215, 215, 220], .85), 13); pixels(g, [[697, 344, .85], [802, 344, .95], [838, 344, .95], [861, 344, .2], [879, 344, .8], [870, 351, .4], [888, 344, .3], [905, 344, .4], [931, 344, .6], [680, 344, .4]], white); }
  if (n === 114) { scramble(g, 156, 357, 32, 14, rgb([215, 215, 220], .75), 13); pixels(g, [[420, 345, .95], [438, 345, .9], [491, 345, .95], [509, 345, .95], [509, 352, .3], [553, 345, .5], [580, 345, .5], [606, 345, .3], [624, 345, .9]], white); }
  if (n === 121) scramble(g, 938, 445, 44, 21, rgb([205, 212, 250], .9), 13);
  if (n === 123) { scramble(g, 673, 392, 31, 23, rgb([225, 225, 232], .9), 13); pixels(g, [[466, 380, .5], [484, 380, .5], [502, 380, .95], [537, 380, .9], [573, 380, 1], [591, 380, .95], [627, 380, .25], [651, 380, .12]], white); }
  if (n === 120) { rect(g, 523, 181, 1040, 187, 'rgba(232,170,40,.9)'); }
  const wisps = [[111, 800, 480], [112, 330, 640], [113, -250, 760], [113, 880, 420, 94], [114, 580, 520, 94], [115, 200, 540, 94], [116, -120, 520, 94]];
  for (const [at, x, len, y = 200] of wisps) if (at === n) { const q = g.createLinearGradient(x, 0, x + len, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.5, '#fff'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x, y, len, 1.3); }
  if (n >= 116 && n <= 119) line(g, 640 - (n - 117) * 300, 414, 1300 - (n - 117) * 300, 414, 'rgba(200,210,250,.65)', .9);
}

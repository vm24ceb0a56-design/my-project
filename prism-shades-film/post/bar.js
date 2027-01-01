// The colour bar: one repeating row of colours that slides left while the bar grows.
import { layer, lerp, clamp, seg, track, hash, ramp, rgb } from './kit.js';
export const PERIOD = 865;
// colour at a distance along the bar (px at 1280 wide), measured
const STOPS = [[0, 10, 10, 10], [15, 17, 10, 54], [30, 41, 6, 110], [45, 81, 0, 145], [60, 147, 0, 146], [75, 184, 0, 145], [90, 210, 0, 112], [105, 226, 0, 30], [135, 228, 0, 21], [147, 235, 60, 20], [165, 238, 166, 22], [180, 243, 212, 23], [195, 240, 237, 22], [215, 242, 252, 30], [225, 240, 254, 71], [240, 244, 245, 213], [255, 243, 244, 239], [300, 242, 244, 243], [330, 236, 245, 242], [360, 217, 247, 239], [375, 202, 249, 239], [390, 179, 247, 236], [405, 132, 245, 239], [420, 34, 250, 235], [435, 33, 237, 236], [450, 35, 218, 236], [465, 26, 176, 235], [480, 26, 82, 237], [495, 20, 0, 242], [525, 18, 0, 233], [570, 17, 1, 214], [585, 15, 3, 197], [600, 15, 5, 164], [630, 14, 6, 105], [645, 14, 8, 68], [660, 13, 9, 44], [680, 10, 10, 14], [700, 10, 10, 10], [865, 10, 10, 10]].map(([p, ...c]) => [p, c]);
const at = ramp(STOPS); export const PALETTE = [...Array(PERIOD)].map((_, i) => at(i));
const PHASE = [[0, 2650], [2, 2420], [3, 2332], [4, 2303], [5, 2260], [6, 2212], [7, 2150], [8, 2085], [9, 2020], [10, 1961], [11, 1880], [12, 1797], [13, 1711], [14, 1624], [15, 1546], [16, 1462], [17, 1371], [18, 1278], [19, 1190], [20, 1105], [21, 1021], [22, 940], [23, 863], [24, 784], [25, 725], [26, 653], [27, 594], [28, 539], [29, 489], [30, 443], [31, 402], [32, 364], [33, 330], [34, 300], [35, 276], [36, 252], [37, 231], [38, 217], [40, 195], [42, 186], [44, 181], [48, 175], [54, 163], [60, 151], [66, 139], [69, 132], [72, 123], [74, 120], [75, 110], [76, 98], [77, 84], [78, 60], [79, 36], [80, 6], [81, -32], [82, -66], [83, -114], [84, -165], [85, -217], [86, -271], [87, -331], [88, -399], [89, -486], [90, -572], [91, -665], [92, -780], [93, -902], [94, -1024], [95, -1144], [124, -4624]];
export const phase = (f) => track(PHASE, f);
const zoom = (f) => track([[0, 1], [50, 1], [70, 1.02], [85, 1.03], [90, 1.07], [92, 1.1], [100, 1.1]], f);
const LEFT = [[1, 625], [2, 622], [3, 616], [4, 605], [5, 590], [6, 572], [7, 551], [8, 527], [9, 499], [10, 466], [11, 430], [12, 393], [13, 355], [14, 317], [15, 272], [16, 225], [17, 175], [18, 126], [19, 74], [20, 16], [21, -45], [22, -110]];
const RIGHT = [[1, 629], [2, 632], [3, 635], [4, 638], [5, 642], [6, 647], [7, 652], [8, 657], [9, 663], [10, 668], [11, 675], [12, 682], [13, 689], [14, 698], [15, 708], [16, 718], [17, 730], [18, 741], [19, 752], [20, 764], [21, 776], [22, 789], [23, 802], [24, 816], [25, 830], [26, 843], [27, 856], [28, 867], [29, 877], [30, 886], [31, 894], [32, 902], [33, 908], [34, 913], [35, 918], [36, 922], [37, 926], [38, 929], [40, 936], [48, 964], [60, 1010], [72, 1057], [74, 1065], [75, 1070], [76, 1074], [77, 1079], [78, 1088], [79, 1101], [80, 1115], [81, 1137], [82, 1160], [83, 1182], [84, 1209], [85, 1239], [86, 1273], [87, 1312]];
export const barLeft = (f) => track(LEFT, f), barRight = (f) => track(RIGHT, f);
export const barTop = (f) => track([[2, 381], [5, 378], [8, 376], [12, 372], [16, 368], [20, 363], [24, 356], [28, 352], [32, 344], [36, 342], [40, 340], [50, 337], [60, 336], [78, 335], [87, 334], [90, 331], [93, 327], [95, 320], [97, 315], [99, 313]], f);
export const BOTTOM = 396;
export const barColour = (x, f, low = 0) => PALETTE[Math.floor(((((x - phase(f)) / zoom(f) + low) % PERIOD) + PERIOD) % PERIOD)];
const strip = layer(1280, 64);
export function drawBar(g, f) {
  const x0 = Math.max(0, barLeft(f)), x1 = Math.min(1280, barRight(f)), top = barTop(f), h = BOTTOM - top; if (x1 <= x0) return;
  const step = track([[5, .42], [12, .46], [22, .6], [32, .72], [40, .74], [100, .76]], f), shift = track([[2, 14], [8, 20], [12, 26], [17, 36], [28, 41], [40, 36], [100, 38]], f), slope = track([[2, .3], [16, .22], [24, .12], [40, .05]], f);
  const img = strip.createImageData(1280, 64), d = img.data;
  for (let j = 0; j < 64; j++) { const y = (j + .5) / 64; for (let i = 0; i < 1280; i++) {
    const wave = .035 * Math.sin((i - phase(f)) / 137), k = clamp((y - step - wave) / slope + .5), c = barColour(i, f, shift * k), o = (j * 1280 + i) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; } }
  strip.putImageData(img, 0, 0); g.imageSmoothingEnabled = true;
  g.drawImage(strip.c, x0, 0, x1 - x0, 64, x0, top, x1 - x0, h);
  if (f > 7 && f < 22 && barLeft(f) > 4) { const c = barColour(x0 + 2, f), q = g.createLinearGradient(x0 - 12, 0, x0 + 1, 0); q.addColorStop(0, rgb(c.map(Math.round), 0)); q.addColorStop(1, rgb(c.map(Math.round), .75)); g.fillStyle = q; g.fillRect(x0 - 12, top, 13, h); }
  streaks(g, f, x0, x1, top);
}
/** Thin torn lines that run along the bar's edges while it moves fast. */
function streaks(g, f, x0, x1, top) {
  const speed = Math.abs(phase(f + .5) - phase(f - .5)), power = seg(f, 21, 24) * seg(speed, 6, 30); if (power <= .02) return;
  for (let i = 0; i < 9; i++) {
    const age = f / 6 + hash(i, 1), e = Math.floor(age), k = age - e, upper = hash(i, e + 2) < .5, len = (120 + 300 * hash(i, e + 3)) * Math.sin(Math.PI * k) ** .6, xc = lerp(x0, x1, hash(i, e + 4)) - (k - .5) * speed * 3;
    const off = 1 + 7 * hash(i, e + 5) ** 1.6, outside = hash(i, e + 6) < .55, y = upper ? top + (outside ? -off : off) : BOTTOM + (outside ? off * .7 : -off * .8), th = .5 + 1.1 * hash(i, e + 7);
    const a = Math.max(x0, xc - len / 2), b = Math.min(x1, xc + len / 2); if (b - a < 8) continue;
    const c = outside ? barColour(xc, f, upper ? 0 : 38).map(Math.round) : [240, 240, 242]; const q = g.createLinearGradient(a, 0, b, 0); [[0, 0], [.25, 1], [.8, 1], [1, 0]].forEach(([p, o]) => q.addColorStop(p, rgb(c, o * power * .8))); g.fillStyle = q; g.fillRect(a, y - th / 2, b - a, th);
  }
}

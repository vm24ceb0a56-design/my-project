// Frames 171-222: the shop page. A carousel of hoodies stops on black, the cursor picks it.
import { g, key, key2, seg, lerp, lin, rr, at, alpha, txt, line } from './kit.js';
import { MOM, hoodie, pick, sprite } from './hoodie.js';
import { letters, spring, paper, rgb } from './type.js';
import { cursor, ring, plus, storefront, mix } from './ui.js';
const SCROLL = [[171, .9], [178, .955], [180, 1], [182, 1.047], [184, 1.114], [186, 1.206], [187, 1.27], [188, 1.354], [189, 1.464], [190, 1.607], [191, 1.781], [192, 1.993], [193, 2.23], [194, 2.47], [195, 2.69], [196, 2.89], [197, 3.09], [198, 3.28], [199, 3.44], [200, 3.567], [201, 3.667], [202, 3.745], [203, 3.804], [204, 3.848], [205, 3.882], [206, 3.91], [207, 3.935], [208, 3.961], [209, 3.984], [210, 3.996], [212, 4.008], [214, 4.013]];
const RISE = [[171, 404], [173, 346], [175, 300], [176, 274], [178, 236], [180, 186], [181, 156], [182, 122], [183, 86], [184, 56], [185, 32], [186, 15], [187, 5], [188.4, 0]];
const NAMES = [['navy', 'Navy blue'], ['white', 'White'], ['cream', 'Apricot'], ['gray', 'Pebble gray'], ['black', 'Black'], ['navy', 'Navy blue'], ['white', 'White']];
const TILT = { 2: [[180, 5.4], [186, 6.2], [188, 5.1], [190, 2.2], [192, -.2], [194, -3], [195, -4.4]], 4: [[195, 2.4], [196, -.7], [197, -2.2], [198, -3.4], [200, -4.5], [201, -4.6], [203, -3.8], [205, -2.6], [207, -1.2], [210, -.2], [212, 0]], 5: [[200, 9], [202, 6], [204, 1], [205, -.2], [207, 1.8], [209, 2.9], [214, 2.7]], 0: [[176, -.5], [180, -2], [182, -2.2], [184, -1.2], [188, -2.6]] };
const PICKED = [[208, 0], [210, .5], [211.5, 1]];
// after the click the page falls back while the black hoodie comes on
const LEAVE = [[216.4, 0], [217, .1], [218, .32], [219, .6], [220, .82], [221, 1]];
const SELF = [[215, 628, 374.5, 1, 0], [216, 631.5, 375, .975, 0], [217, 632, 375, .98, -.4], [218, 628, 371, 1.06, -1]];
const CARD = [[215, 634, 363, 1, 0], [216, 637, 363, .975, 0], [217, 637, 362, .975, 0], [218, 624, 354, 1.02, -1], [219, 598, 334, 1.05, -2.6], [220, 568, 330, 1.07, -3.6], [221, 550, 324, 1.09, -4.4], [222, 535, 320, 1.1, -5]];
// from 219 on the hoodie hangs from the text frame on its chest
export const GROW = [[219, .445], [220, .56], [221, .75], [222, 1.04], [223, 1.48], [224, 2.0], [225, 2.5], [226, 2.86], [227, 3.12], [228, 3.32], [229, 3.44], [231, 3.48]];
export function neck(f) { const F = key2(f, FRAME), s = key(f, GROW), r = F[4] * Math.PI / 180, d = key(f, [[219, 214], [220, 226], [224, 200], [229, 170]]) * s; return [F[0] + Math.sin(r) * d, F[1] - Math.cos(r) * d, s, r]; }
const chest = (f) => { const [x, y, s, r] = neck(f), a = MOM.x * s, b = MOM.y * s; return [x + a * Math.cos(r) - b * Math.sin(r), y + a * Math.sin(r) + b * Math.cos(r), s / S0, r * 180 / Math.PI]; };
const S0 = 279 / MOM.a; // hoodie size at the centre card
function shimmer(i, f) { // colours travel over the cards while they race past
  const d = NAMES[i][0] === 'cream' ? seg(f, 193, 196.6) : 0; if (!d) return;
  const m = pick(sprite('white'), 500); g.save(); g.beginPath(); g.rect(-700, -300, 1400 * d, 1300); g.clip(); g.globalAlpha *= .9; g.drawImage(m, -660, -260, 1320, 1180); g.restore();
}
function card(i, f) {
  const p = key(f, SCROLL), d = i - p; if (Math.abs(d) > 1.95) return;
  const ad = Math.min(1, Math.abs(d)), black = i === 4, go = key(f, LEAVE);
  let x = 640 + d * 467, y = 363 + 56 * ad ** 1.4 + key(f - (i - 1) * .35, RISE) * (1 - .06 * i), s = lerp(f < 200 ? 1.015 : 1, .885, ad);
  if (f < 187 && i === 1) s = lerp(.95, s, seg(f, 183, 190)); if (d < -1) y -= 34 * Math.min(1, -d - 1);
  let r = (TILT[i] ? key(f, TILT[i]) : d * 4.2) * Math.PI / 180, a = 1;
  if (f > 216.4 && !black) { x += Math.sign(d) * go * go * (d < 0 ? 260 : 120); y += go * (d > 0 ? -62 : 8); a = 1 - go * .5 - seg(f, 220.5, 222.5) * .5; x += seg(f, 220, 222) * 110 * Math.sign(d); r += go * .04 * Math.sign(d); }
  let hx = -6, hy = 11.5, hs = 1, hr = 0;
  if (black && f > 215) { const c = key2(f, CARD), h = f < 219 ? key2(f, [...SELF, [219, ...chest(219)]]) : chest(f); x = c[0]; y = c[1]; s = c[2]; r = c[3] * Math.PI / 180; const dx = h[0] - x, dy = h[1] - y; hx = (dx * Math.cos(r) + dy * Math.sin(r)) / s; hy = (-dx * Math.sin(r) + dy * Math.cos(r)) / s; hs = h[2] / s; hr = h[3] * Math.PI / 180 - r; }
  const on = black ? key(f, PICKED) : 0, fade = black ? 1 - seg(f, 219.4, 222) : 1;
  g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.globalAlpha *= a;
  alpha(fade, () => {
    g.save(); g.globalAlpha *= 1 - go * (black ? .8 : 0); rr(-224.5, -232.5, 449, 465, 30); g.fillStyle = lin(-120, -230, 150, 235, [0, '#f0efed'], [.5, '#ebeae8'], [1, '#dcdbd9']); g.fill(); g.restore();
    if (black) { const q = f < 208 ? 0 : on; if (f > 206) { rr(-224.5, -232.5, 449, 465, 30); g.strokeStyle = rgb(mix([205, 203, 200], [22, 22, 24], q), seg(f, 206, 208) * (1 - seg(f, 218.6, 221.8) * .8)); g.lineWidth = lerp(1.2, 2.4, q); g.stroke(); } }
    const la = i < 3 ? seg(f, 182 + i * .6, 184 + i * .6) : 1;
    alpha(la * (1 - seg(f, 218, 221) * .9), () => { txt(NAMES[i][1], -211, 279, '600 30px "DM Display"', '#1b1b1e'); });
    alpha(la * (1 - seg(f, 219, 221)), () => { const c = mix([226, 225, 223], [20, 20, 24], on); g.beginPath(); g.arc(201, 268, 21 + (on > .05 ? 2.5 : 0) + (on > 0 && on < 1 ? 1.5 : 0), 0, 7); g.fillStyle = rgb(c); g.fill(); plus(201, 268, 10.5, on > .5 ? '#fff' : '#2a2a2c', 2); });
  });
  const u = S0 * hs, q = u; g.translate(hx, hy); g.rotate(hr);
  hoodie(NAMES[i][0], -MOM.x * q, -MOM.y * q, q, 0, { sh: .34, dy: 50, dx: 6, blur: 8, tint: '92,88,86', front: () => shimmer(i, f) });
  g.restore();
}
function header(f) {
  const y = key(f, [[216, 0], [217, -24], [218, -92], [219, -190]]); if (y < -150) return;
  g.save(); g.translate(0, y);
  letters('LOAFMOTH', { size: 41, weight: 400, family: '"Krona One"', x: 45, y: 91, track: 0, f, at: (i) => 181.5 + i * .64, stops: [[0, [250, 226, 220]], [1.4, [206, 60, 50]], [3, [130, 40, 34]], [5, [40, 20, 22]], [6.4, [16, 16, 20]]] });
  alpha(seg(f, 184, 190), () => line(50, 128, 50 + 1180 * seg(f, 183, 192), 128, '#dedcd8', 1.3));
  const tabs = (stops) => [['T-shirts', 415, 182.7, .45], ['Hoodies', 597, 183.6, .45], ['Sweatshirts', 804, 184.8, .4]].forEach(([s, x, t0, k]) => letters(s, { size: 32.3, weight: 500, family: '"DM Display"', x, y: 85, track: 0, f, at: (i) => t0 + i * k, stops }));
  const G = [84, 83, 83]; tabs([[0, [225, 222, 220]], [3, G]]);
  const x0 = key(f, [[183, 448], [184, 443], [185, 420], [186, 408], [188, 394], [189.4, 391], [191, 412], [192, 449], [193, 490], [194, 527], [196, 566], [198, 576], [201, 577]]), x1 = key(f, [[183, 470], [184, 495], [185, 512], [186, 533], [188, 547], [189, 566], [190, 596], [192, 676], [194, 726], [195, 738], [196, 743], [198, 744], [200, 744]]), h = key(f, [[183, 0], [184, 20], [185, 32], [186, 42], [187, 52], [188, 55]]), py = key(f, [[183, 76], [186, 70], [188, 73.5]]);
  if (f > 183) { rr(x0, py - h / 2, x1 - x0, h, h / 2); g.fillStyle = rgb(mix([90, 88, 88], [15, 15, 20], seg(f, 184, 186.5))); g.fill(); g.save(); rr(x0, py - h / 2, x1 - x0, h, h / 2); g.clip(); tabs([[0, [255, 255, 255]], [1, [255, 255, 255]]]); g.restore(); }
  const b = f - 189; if (b > 0) at(1199, 73, 1 - spring(b * 1.1) * .7, () => storefront(0, 0, 40), spring(b) * .5);
  g.restore();
}
// orange corner brackets on the chest, which become the text frame
export const FRAME = [[210, 641, 331, 100, 40, 0], [212, 641, 331, 128, 46, 0], [214, 641, 332, 131, 47, 0], [215, 641, 332, 131, 47, 0], [216, 640, 331, 126, 46, 0], [217, 637, 330, 112, 45, 0], [218, 626, 326, 133, 50, -1], [219, 606, 316, 167, 60, -3], [220, 576, 303, 213, 75, -3.6], [221, 549, 306, 286, 96, -4.5], [222, 527, 317, 398, 134, -5.4], [223, 509, 331, 572, 191, -5.9], [224, 511, 346, 759, 252, -6], [225, 534, 357, 884, 300, -5.7], [226, 568, 367, 945, 322, -4.7], [227, 601, 374, 980, 337, -3.1], [228, 626, 379, 994, 340, -1.6], [229, 640, 380, 998, 339, -.5], [230.5, 640, 380, 1002, 338, 0], [240, 640, 380, 1004, 339, 0], [260, 640, 380, 1004, 339, 0]];
export function frame(f, a = 1) {
  if (f < 209.4 || a <= 0) return; const [x, y, w, h, r] = key2(f, FRAME), c = mix([236, 96, 40], [250, 246, 242], seg(f, 219, 222.4)), l = Math.min(w * .1, 30) * seg(f, 209.4, 211.5), t = lerp(2.4, 4.6, seg(f, 219, 226));
  g.save(); g.translate(x, y); g.rotate(r * Math.PI / 180); g.globalAlpha *= a; g.lineJoin = 'round'; g.lineCap = 'round';
  alpha(seg(f, 218.5, 224) * .5, () => { g.strokeStyle = '#cfcbc6'; g.lineWidth = 1.2; g.strokeRect(-w / 2, -h / 2, w, h); });
  for (const i of [-1, 1]) for (const j of [-1, 1]) { alpha(seg(f, 209.4 + (i + 1) * .5, 211 + (i + 1) * .5), () => { g.beginPath(); g.moveTo(i * (w / 2 - l), j * h / 2); g.lineTo(i * w / 2, j * h / 2); g.lineTo(i * w / 2, j * (h / 2 - l * .85)); g.strokeStyle = rgb(c); g.lineWidth = t; g.stroke(); }); }
  g.restore();
}
export const CUR = [[200, 1290, 720, 0.9, .3], [201, 1232, 581, 0.9, .3], [202, 1176, 512, 0.92, .24], [203, 1110, 460, 0.95, .18], [204, 1032, 419, 0.97, .12], [205, 956, 388, 1.0, .06], [206, 885, 365, 1.05, .02], [207, 814, 350, 1.1, -.02], [208, 749, 341, 1.15, -.04], [209, 706, 337, 1.18, -.04], [210, 675, 336, 1.2, -.02], [212, 653, 334, 1.22, 0], [214, 661, 335, 1.22, .03], [215, 664, 336, 1.1, .12], [216, 666, 336, 0.88, .24], [217, 667, 336, 0.72, .28], [218, 661, 338, 1.0, .24], [219, 664, 336, 1.22, .16], [220, 677, 358, 1.3, .18], [221, 709, 413, 1.28, .2], [222, 768, 520, 1.25, .24], [223, 850, 652, 1.22, .28], [224, 940, 800, 1.2, .3]];
export function shop(f) {
  paper(); header(f);
  [0, 1, 2, 3, 5, 6, 4].forEach((i) => card(i, f)); frame(f);
  if (f > 216.4) ring(662, 336, f, 216.4, [226, 76, 40], 52);
  if (f > 199.5) { const [x, y, s, r] = key2(f, CUR); cursor(x, y, s, r); }
}

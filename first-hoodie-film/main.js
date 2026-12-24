// First hoodie film, 28 s. Everything is laid out in the 1280x720 space of the reference and drawn at 1920x1080.
// Fast frames are averaged over a quarter-frame shutter, which gives real motion blur.
import { use, K, canvas } from './kit.js';
import { GRADE } from './grade.js';
import { opening } from './s1.js';
import { tagScene } from './s2.js';
import { shop } from './s3.js';
import { stitch } from './s4.js';
import { sewing, macro } from './s5.js';
import { prints } from './s6.js';
import { page } from './page.js';
import { order } from './order.js';
import { belt } from './belt.js';
import { outro } from './outro.js';
const out = document.getElementById('c').getContext('2d'), leaf = canvas(1920, 1080).getContext('2d'), acc = Array.from({ length: 7 }, () => canvas(1920, 1080).getContext('2d'));
const SCENES = [[0, 130.4, opening], [130.4, 182.6, (f) => tagScene(f, () => (f < 150 ? opening(f) : shop(f)))], [182.6, 222, shop], [222, 368, stitch], [368, 463, sewing], [463, 485, macro], [485, 572, prints], [572, 638.6, page], [638.6, 678.85, order], [678.85, 749.6, belt], [749.6, 841, outro]];
// [from, to, samples]: a power of two, so that no moving edge steps more than about 2 px between samples
const FAST = [[4.4, 21, 8], [21, 38, 32], [43.4, 58, 16], [58.4, 75, 32], [75, 90, 8], [94, 103, 8], [112.4, 122, 32], [122, 130.2, 8], [130.2, 137.6, 64], [137.6, 143, 32], [167.4, 170.6, 16], [170.6, 176, 64], [176, 183, 32], [183, 188, 16], [188, 203, 32], [203, 210, 8], [214.9, 219, 8], [298, 311, 8], [219, 230, 32], [262, 280, 16], [285, 296, 8], [322.4, 334, 16], [338, 346, 16], [356, 362, 32], [362, 368, 32], [463.4, 473, 32], [485.4, 494, 8], [502.4, 510, 8], [518.4, 526, 8], [532.4, 556, 8], [571.4, 582, 32], [582, 586, 8], [606.8, 620, 16], [627, 631, 8], [631, 640, 32], [640, 645, 16], [663, 673, 16], [673, 679, 32], [679, 683, 8], [683, 692, 16], [692, 710, 8], [718, 737, 8], [741, 752, 32], [752, 766, 8], [769, 792, 8], [791, 820, 4]];
const reset = (c) => { c.setTransform(K, 0, 0, K, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.globalCompositeOperation = 'source-over'; c.shadowColor = 'transparent'; };
function draw(c, f) { use(c); reset(c); c.save(); for (const [a, b, fn] of SCENES) if (f >= a && f < b) fn(f); c.restore(); }
const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
svg.setAttribute('style', 'position:absolute;width:0;height:0');
svg.innerHTML = `<filter id="to709" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${GRADE}"/></filter>`;
document.body.append(svg);
export const ready = Promise.resolve();
const SHUTTER = .26;
const copy = (to, from, a = 1) => { to.setTransform(1, 0, 0, 1, 0, 0); to.globalCompositeOperation = a === 1 ? 'copy' : 'source-over'; to.globalAlpha = a; to.drawImage(from, 0, 0); to.globalAlpha = 1; to.globalCompositeOperation = 'source-over'; };
function blurred(f, n) { // pairs are averaged, then pairs of pairs: the rounding error stays below the number of levels
  for (let i = 0; i < n; i++) {
    draw(leaf, Math.max(0, f + ((i + .5) / n - .5) * SHUTTER)); let cur = leaf.canvas, k = 0;
    while ((i >> k) & 1) { copy(acc[k], cur, .5); cur = acc[k].canvas; k++; }
    if (i === n - 1) return cur; copy(acc[k], cur);
  }
}
window.DUR = 28;
window.render = (t) => {
  const f = Math.max(0, Math.min(839.999, t * 30)), n = FAST.find(([a, b]) => f >= a && f < b)?.[2] || 1; let pic;
  if (n === 1) { draw(leaf, f); pic = leaf.canvas; } else pic = blurred(f, n);
  out.filter = 'url(#to709)'; copy(out, pic); out.filter = 'none';
};

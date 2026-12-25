// One continuous film: every effect hands its own shape to the next one.
import { seg, lerp, smooth, inOut, outCubic, layer, fade, at, pill, mix, rgba, liquid, maskOpen, rollText, field, morph, glitch, tapped, burst, ring, bands, typewriter, thousands } from '../scripts/index.js';
import { C, W, H, wide, text, type, measure, crescent, ground, pointer } from './brand.js';
import { glow } from './scenery.js';
import { appWords, heart, search, lift } from './ui.js';
import { makeOpening } from './opening.js';
import { makeClosing } from './closing.js';
import { makeWorld } from './world.js';
import { T, DUR, LABELS } from './beats.js';

const g = document.getElementById('c').getContext('2d'), CX = W / 2;
await Promise.all([wide(80), text(40), text(40, 700)].map((f) => document.fonts.load(f, 'Sovna 0123')));
const A = makeOpening(), Z = makeClosing(), world = makeWorld(), app = ground('#eef2f5', '#d5dfe8', ['#ffffff', .8], 1400, 300, 1000, 9);
const lit = ground('#0a1424', '#14233f', ['#ffb648', .2], CX, 1150, 980, 12);

// ---- 7 headline, 8 its full stop becoming a train and then the moon
const BIG = 206, F = wide(BIG, 800), TR = -8, Y1 = 500, Y2 = 726;
const BOXED = 480, shapes = [(q) => { q.beginPath(); q.arc(240, 240, 190, 0, 7); q.fill(); },
  (q) => { q.beginPath(); q.roundRect(84, 26, 312, 380, [110, 110, 44, 44]); q.fill(); q.beginPath(); q.moveTo(120, 398); q.lineTo(360, 398); q.lineTo(412, 456); q.lineTo(68, 456); q.closePath(); q.fill(); q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.roundRect(124, 104, 232, 128, [44, 44, 20, 20]); q.fill(); q.beginPath(); q.arc(150, 318, 25, 0, 7); q.arc(330, 318, 25, 0, 7); q.fill(); q.beginPath(); q.roundRect(200, 58, 80, 16, 8); q.fill(); },
  (q) => { q.translate(240, 240); crescent(q, 190); q.fill(); }].map((f) => field((q) => { q.fillStyle = '#000'; f(q); }, BOXED, BOXED, 2));
const swap = T.type + .92, lineEnd = (s) => CX + measure(g, s, F, TR) / 2;
function headline(q, t) {
  const inn = t - T.type - .2, out = t - T.morph + .16, lines = [['Skip the', 'Take the', Y1, 0], ['layover', 'sleepover', Y2, .1]];
  for (const [a, b, y, d] of lines) {
    const o = { x: CX, y, font: F, size: BIG, color: C.moon, align: 'center', track: TR, stagger: .035 };
    if (t < swap + d - .02) rollText(q, ' '.repeat(a.length).replace(/ /g, '\u2002'), a, inn - d, o);
    else if (out - d * .6 < 0) rollText(q, a, b, t - swap - d, { ...o, stagger: .05, how: (i, p, r) => (r === 'p' ? 'swing' : r === 'k' ? 'flip' : 'roll') });
    else rollText(q, b, '\u2002'.repeat(b.length), out - d * .6, { ...o, stagger: .018 });
  }
}
function moon(q, t) { // the full stop, wherever it is by now
  const born = smooth(seg(t, T.type + .5, T.type + .72)); if (born <= 0) return;
  const wait = lerp(lineEnd('layover'), lineEnd('sleepover'), smooth(seg(t, swap + .1, swap + .95))) + 30, up = inOut(seg(t, T.morph, T.morph + .42)), sky = inOut(seg(t, T.morph + .62, T.morph + 1.25));
  const x = lerp(lerp(wait, CX, up), 1420, sky), y = lerp(lerp(Y2 - 24, 520, up), 236, sky) - 0, s = lerp(lerp(24 / 190, 1.06, up), .34, sky) * born;
  const a = smooth(seg(t, T.morph + .06, T.morph + .42)), b = smooth(seg(t, T.morph + .58, T.morph + .98));
  glow(q, x, y, 190 * s * 3.4, C.lamp, .3 * smooth(seg(up, .3, 1))); at(q, x, y, s, 0, () => { q.translate(-240, -240); q.fillStyle = mix(C.lamp, '#ffe6b8', sky); q.fill(b > 0 ? morph(shapes[1], shapes[2], b) : morph(shapes[0], shapes[1], a)); });
}
// ---- 9 the pass at night; it keeps running until its card leaves the screen
const DAWN = T.morph + .55;
function pass(q, t) {
  const k = t - DAWN, rise = 1 - outCubic(seg(k, 0, 1.05)), camera = 60 + 300 * Math.max(0, k) + 60 * smooth(k / 2);
  world(q, { dawn: smooth(seg(k, 0, .32)), camera: Math.min(camera, 1500), rise: rise * 1150, nose: 640 + 190 * k, moon: (z) => moon(z, t) });
}
const signal = (q, t) => type(q, t < T.glitch + .43 ? 'No signal.' : 'No problem.', CX, 500, wide(210, 850), C.white, 'center', -9);
function broken(q, t) { // 10
  const k = t - T.glitch; if (k < 0 || t > T.shrink + .3) { pass(q, t); return; }
  const pic = layer('scene', W, H, (z) => { pass(z, t); fade(z, 1 - seg(t, T.shrink - .06, T.shrink + .14), () => { z.shadowColor = 'rgba(8,16,34,.45)'; z.shadowBlur = 40; signal(z, t); }); }); glitch(q, pic, k, { power: k < .57 ? [1, .55, .9, .6][Math.floor(k * 7)] : 0, seed: 6 });
}
// ---- 11 app page
const HEART = [1322, 762];
function saved(q, t) {
  const k = inOut(seg(t, T.shrink, T.shrink + .5)), b = t - T.burst; q.drawImage(app, 0, 0); const s = smooth(seg(t, T.shrink + .22, T.shrink + .6)); appWords(q, s, 50 * (1 - s));
  const x = lerp(0, 160, k), y = lerp(0, 190, k), w = lerp(W, 990, k), h = lerp(H, 720, k), pic = layer('card', W, H, (z) => broken(z, t));
  q.save(); pill(q, x, y, w, h, 46 * k); if (k > 0) { lift(q, 80, 40, .32 * k); q.fillStyle = C.ink; q.fill(); q.shadowColor = 'transparent'; } q.clip(); const z = Math.max(w / W, h / H); q.drawImage(pic, x + w / 2 - W * z / 2 + 90 * k, y + h / 2 - H * z / 2, W * z, H * z); q.restore();
  if (s <= 0) return; const on = b >= 0, z2 = tapped(b);
  burst(q, ...HEART, b, { r: 185, colors: [C.ember, C.lamp, C.dusk, '#7fa6d6'], n: 18, size: 1.15 });
  fade(q, s, () => { at(q, ...HEART, z2 * (.9 + .1 * s), 0, () => { q.save(); if (on) lift(q, 34, 18, .22); heart(q, 78); const v = q.createLinearGradient(0, -60, 0, 70); v.addColorStop(0, '#ff7f5c'); v.addColorStop(1, '#e23a18'); q.fillStyle = on ? v : '#f8fafb'; q.fill(); q.shadowColor = 'transparent'; q.lineWidth = 7; q.strokeStyle = on ? 'rgba(255,255,255,.0)' : C.dusk; if (!on) q.stroke(); else { q.strokeStyle = 'rgba(255,255,255,.55)'; q.lineWidth = 9; q.lineCap = 'round'; q.beginPath(); q.arc(-34, -22, 26, 2.9, 4.5); q.stroke(); } q.restore(); });
    type(q, thousands(12417 + (on ? 1 : 0)), 1452, 788, wide(74, 750), on ? C.ember : C.ink, 'left', -2); });
  ring(q, HEART[0] + 6, HEART[1] + 10, b + .07, 130, C.ember);
  const m = smooth(seg(t, T.shrink + .3, T.burst - .1)), off = smooth(seg(t, T.burst + .1, T.burst + .6)); fade(q, seg(m, 0, .2), () => pointer(q, lerp(1780, HEART[0] + 8, m) + off * 250, lerp(1130, HEART[1] + 14, m) - Math.sin(m * Math.PI) * 70 + off * 330, 1.3, seg(b, -.12, -.02) - seg(b, .02, .12)));
}
// ---- 13 search, seen until the ticket has flown out of it
const WISH = 'Somewhere by the sea';
function ask(q, t) {
  const back = smooth(seg(t, T.trail + .1, T.trail + .5)), press = seg(t, T.trail - .14, T.trail - .06) - seg(t, T.trail, T.trail + .1), ty = typewriter(WISH, t - T.typing, { cps: 24 }); q.drawImage(lit, 0, 0); fade(q, back, () => q.drawImage(Z.dark, 0, 0));
  fade(q, 1 - back, () => at(q, CX, 540, 1 - .08 * back, 0, () => { q.translate(-CX, -540); search(q, { typed: t < T.typing ? '' : ty.text, caret: ty.caret || t < T.typing + 1, press }); }));
}
// ---- the small name of the effect, bottom left
function label(t) {
  let i = 0; while (i < LABELS.length - 1 && t >= LABELS[i + 1][0]) i++; if (t > T.end + .5) return; const k = smooth(seg(t, LABELS[i][0], LABELS[i][0] + .22)), f = text(24, 600), w = (s) => measure(g, s, f) + 40, now = LABELS[i][1], old = i ? LABELS[i - 1][1] : now, W2 = lerp(w(old), w(now), k);
  fade(g, (1 - seg(t, T.end + .2, T.end + .5)) * seg(t, .1, .4), () => { pill(g, 56, 978, W2, 46, 12); g.fillStyle = 'rgba(7,14,27,.86)'; g.fill(); g.save(); g.clip(); if (k < 1) type(g, old, 76, 1009 - 40 * k, f, C.moon); type(g, now, 76, 1009 + 40 * (1 - k), f, C.moon); g.restore(); });
}
const page = (name, draw, t) => layer(name, W, H, (q) => draw(q, t));
function scene(t) {
  if (t < T.pop + .12) { const out = t > T.pop - .05; A.fly(g, t, out ? page('a', A.page, t) : A.paper, out); return; }
  if (t < T.liquid) { A.page(g, t); return; }
  if (t < T.liquid + .95) { liquid(g, page('a', A.page, t), page('b', A.number, t), (t - T.liquid) / .95, { colors: [C.ember, C.lamp, C.dusk] }); return; }
  if (t < T.mask) { A.number(g, t); return; }
  if (t < T.type + .7) { A.number(g, t); if (t < T.mask + 1.07) { const b = page('b', A.wall, t); maskOpen(g, null, b, t - T.mask); } else { A.wall(g, t); headline(g, t); moon(g, t); } return; }
  if (t < DAWN) { g.fillStyle = C.ink; g.fillRect(0, 0, W, H); headline(g, t); moon(g, t); return; }
  if (t < T.shrink) { g.fillStyle = C.ink; g.fillRect(0, 0, W, H); broken(g, t); return; }
  if (t < T.bands) { saved(g, t); return; }
  if (t < T.bands + .95) { bands(g, page('a', saved, t), page('b', ask, t), t - T.bands, { colors: [C.ember, C.lamp, C.mist, C.dusk] }); return; }
  if (t < T.trail + .55) ask(g, t); else g.drawImage(Z.dark, 0, 0);
  if (t >= T.trail) Z.ticket(g, t); Z.finale(g, t);
}
window.DUR = DUR; window.render = (t) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H); scene(t); label(t); g.restore(); };
window.render(0); window.READY = true;

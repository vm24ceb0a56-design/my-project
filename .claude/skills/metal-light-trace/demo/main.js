// Demo film of the metal light kit: a mark is forged, a word is traced, one light crosses three products, lines of light meet in a lock-up.
import { METALS, prepare, outlines, rim, face, trace, spill, star, forge, dither, smooth, seg } from './light-trace.js';
const c = document.getElementById('c'), g = c.getContext('2d'), W = 1920, H = 1080, TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t;
await document.fonts.load('600 100px Outfit');
const text = (s, px, x, y, weight = 600, space = 0) => (q) => { q.font = `${weight} ${px}px Outfit`; q.letterSpacing = `${space}px`; q.textAlign = 'center'; q.fillText(s, x, y); };
// An invented mark: a hexagonal nut opened on one side, with a bar sliding in.
const mark = (cx, cy, r) => (q) => { q.translate(cx, cy); q.rotate(-.18); const hex = (R) => { for (let i = 0; i < 6; i++) q.lineTo(R * Math.cos(i * TAU / 6), R * Math.sin(i * TAU / 6)); q.closePath(); }; q.beginPath(); hex(r); hex(r * .56); q.fill('evenodd'); q.globalCompositeOperation = 'destination-out'; q.fillRect(0, -r * .25, r * 1.2, r * .5); q.globalCompositeOperation = 'source-over'; q.beginPath(); q.roundRect(-r * .2, -r * .13, r * 1.22, r * .26, r * .04); q.fill(); };
const rounded = (x, y, w, h, r) => outlines((q) => { q.beginPath(); q.roundRect(x, y, w, h, r); q.fill(); }, W, H, { round: 2 })[0];
const byLeft = (l) => l.sort((a, b) => Math.min(...a.p.map((q) => q[0])) - Math.min(...b.p.map((q) => q[0])));
const NUT = outlines(mark(960, 540, 300), W, H, { round: 9 });
const WORD = byLeft(outlines(text('polished', 400, 960, 660, 600, 6), W, H, { round: 4 }));
const WATCH = rounded(300, 375, 270, 330, 82), PHONE = rounded(775, 180, 370, 740, 70), CARD = rounded(1290, 400, 440, 280, 30), SCREEN = rounded(795, 200, 330, 700, 52), DIAL = rounded(322, 397, 226, 286, 64);
const SMALL = outlines(mark(470, 540, 168), W, H, { round: 6 }), NAME = byLeft(outlines(text('forgeline', 236, 1190, 612), W, H, { round: 3 }));
// Long lines that all end in the small mark; the bend changes slowly, so they have no corners.
const LINES = Array.from({ length: 14 }, (_, i) => { const P = [], a0 = i / 14 * TAU + .2, turn = (i % 2 ? 1 : -1) * (1.1 + .5 * Math.sin(i * 2.3)); for (let j = 0; j <= 120; j++) { const s = 1 - j / 120, a = a0 + turn * s * s, r = 1500 * s ** 1.15; P.push([470 + Math.cos(a) * r, 540 + Math.sin(a) * r * .8]); } return prepare(P, { closed: false, step: 5, round: 10 }); });
const glow = (x, y, r, col, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgb(${col.join(' ')} / ${a})`); q.addColorStop(.5, `rgb(${col.join(' ')} / ${a * .3})`); q.addColorStop(1, `rgb(${col.join(' ')} / 0)`); g.fillStyle = q; g.fillRect(0, 0, W, H); };
const push = (k) => { g.translate(W / 2, H / 2); g.scale(k, k); g.translate(-W / 2, -H / 2); };
function nut(t) { push(1 + .035 * t / 4); const light = -2.5 + .5 * t; glow(960, 540, 900, METALS.gold.glow, .07 * smooth(seg(t, .6, 2.6))); forge(g, NUT, seg(t, .15, 2.7), { metal: 'gold', width: 5, light, radius: 300, len: .26 }); if (t > 2.5) NUT.forEach((p, i) => trace(g, p, { u: .1 + smooth(seg(t, 2.5, 4.3)) * .75, len: .16, width: 5, metal: 'gold', power: smooth(seg(t, 2.5, 2.8)) * (1 - smooth(seg(t, 3.7, 4.2))), end: 2 })); }
function word(t) { push(1.03 - .03 * t / 3.2); const light = -2.7 + .75 * t; glow(960, 560, 1000, METALS.silver.glow, .06); forge(g, WORD, seg(t, .1, 2.3), { metal: 'silver', width: 3.4, light, stagger: .5, len: .3, radius: 200 }); }
function goods(t) {
  push(1 + .03 * t / 3.4); glow(960, 600, 1100, METALS.steel.glow, .07); const light = lerp(-3.3, -.2, smooth(seg(t, 0, 3.4)));
  [[WATCH, 'rose', .1], [PHONE, 'steel', .55], [CARD, 'gold', 1.15]].forEach(([p, metal, at]) => {
    const on = smooth(seg(t, at - .1, at + .7)); face(g, p, { metal, light, amount: .35 + .65 * on, depth: .2 }); rim(g, p, { metal, width: 5, light, amount: .22 + .78 * on });
    const u = .5 + smooth(seg(t, at, at + 1.7)); if (u > .5) { spill(g, p, p, { u, metal, radius: 260, power: .5 * Math.sin(Math.PI * seg(t, at, at + 1.7)) }); trace(g, p, { u, len: .3, width: 7, metal, start: .5, power: 1 - smooth(seg(t, at + 1.3, at + 1.75)), end: 2 }); } });
  for (const [p, m] of [[SCREEN, 'steel'], [DIAL, 'rose']]) { g.save(); g.beginPath(); p.p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.fillStyle = '#04050a'; g.fill(); g.restore(); rim(g, p, { metal: m, width: 1.6, light: light + Math.PI, amount: .5, bevel: false }); }
  g.save(); g.textAlign = 'left'; g.font = '500 34px Outfit'; g.fillStyle = 'rgb(255 236 200 / .8)'; g.fillText('forgeline', 1326, 458); g.restore();
  const k = smooth(seg(t, .5, 1.6)); g.save(); g.globalAlpha = k; g.textAlign = 'center'; g.fillStyle = '#e8f1ff'; g.font = '300 118px Outfit'; g.fillText('9:41', 960, 440); g.font = '300 74px Outfit'; g.fillStyle = '#ffe9e2'; g.fillText('9:41', 435, 565); g.restore();
}
function lockup(t) {
  push(1.02 - .02 * smooth(seg(t, 0, 3))); const light = -2.6 + .7 * smooth(seg(t, .4, 3.4)) * 1.6; glow(700, 540, 1000, METALS.gold.glow, .08 * smooth(seg(t, .6, 1.6)));
  LINES.forEach((p, i) => trace(g, p, { u: smooth(seg(t, .02 * i, 1.15 + .02 * i)) * 1.5, len: .5, width: 3 + 2.5 * ((i * 7) % 5) / 5, metal: i % 3 ? 'gold' : 'ember', glint: 0 }));
  star(g, 470, 540, 620 * smooth(seg(t, .75, 1)) * (1 - smooth(seg(t, 1, 1.7))), { metal: 'gold', power: .75 * (1 - seg(t, 1, 1.7)), turn: 0 });
  forge(g, SMALL, seg(t, .85, 2.1), { metal: 'gold', width: 4, light, len: .3, radius: 170 }); forge(g, NAME, seg(t, 1.05, 2.7), { metal: 'silver', width: 3, light, len: .3, stagger: .5, radius: 130, depth: .95 });
  for (const p of NAME) { const at = seg(t, 2.6, 3.9), x = Math.min(...p.p.map((q) => q[0])), k = Math.sin(Math.PI * seg(at, (x - 300) / 2600, (x - 300) / 2600 + .5)); if (k > 0) face(g, p, { metal: 'silver', light, depth: 1.3, amount: .7 * k }); } // a last soft flash across the front
}
const CUTS = [[0, 4.2, nut], [4.2, 7.5, word], [7.5, 11, goods], [11, 15.2, lockup]], PASS = .42; // a line of light wipes from one shot to the next
window.DUR = 15.2;
const EDGE = (x) => prepare([[x + 330, -80], [x - 330, H + 80]], { closed: false, step: 6 });
window.render = (t) => { frame(t); dither(g, W, H, Math.round(t * 60)); };
const frame = (t) => {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.filter = 'none'; g.fillStyle = '#050507'; g.fillRect(0, 0, W, H);
  const i = Math.max(0, CUTS.findIndex(([a, b]) => t >= a && t < b)), n = t >= DUR ? CUTS.length - 1 : i, [a, , draw] = CUTS[n], show = (fn, s) => { g.save(); fn(s); g.restore(); };
  const q = n ? (t - a) / PASS : 1; // the new shot appears behind the passing line
  if (q >= 1) { show(draw, t - a); return; }
  const x = lerp(-460, W + 460, smooth(q * .5 + .25) * 1.27 - .135), [pa, , old] = CUTS[n - 1], half = (left) => { g.beginPath(); g.moveTo(x + 330, -80); g.lineTo(x - 330, H + 80); g.lineTo(left ? -900 : W + 900, H + 80); g.lineTo(left ? -900 : W + 900, -80); g.closePath(); g.clip(); };
  g.save(); half(false); show(old, t - pa); g.restore(); g.save(); half(true); g.fillStyle = '#050507'; g.fillRect(0, 0, W, H); show(draw, t - a); g.restore();
  trace(g, EDGE(x), { u: 1.1, len: 1.2, width: 9, metal: 'silver', glint: 0, power: Math.sin(Math.PI * q) ** .5 });
};
window.READY = true;
if (!navigator.webdriver) { const t0 = performance.now(), go = () => { window.render(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(go); }; go(); }

// "lullow": noise melts, a drop opens a furry pool, the search pill becomes a lit card, the card turns into a phone, the phone wakes and glows.
import { velvet, aura, ripple, phoneEdge, edgeCard, letterFlow, glassPill, typed, CORNER, grain, cl, lerp, seg, smooth, MEADOW, LAKE } from '../scripts/glow-and-gloss.js';
import { W, H, sheet, pale, soundCard, screen, swing } from './parts.js';
const c = document.getElementById('c'), g = c.getContext('2d'); await Promise.all(['600 100px Outfit', '400 40px "Inter Tight"', '500 40px "Inter Tight"'].map((f) => document.fonts.load(f)));
window.DUR = 14.8; const [A, a] = sheet(), [B, b] = sheet(), CX = W / 2, CY = H / 2, PX = 640, BASE = 965;
const T = { drop1: 2.2, drop2: 2.72, pill: 3.5, type: 4.0, press: 5.5, grow: 5.62, flip: 7.75, edge: 8.42, wake: 9.6, back: 10.35, front: 11.75, home: 11.55, tap: 13.05 };
// Letter places of the big word, so the dot of its i can be lifted off
a.font = `600 ${PX}px Outfit`; a.letterSpacing = '-17px'; const WORD = 'no\u0131se', full = a.measureText(WORD).width, X0 = CX - full / 2, iw = a.measureText('no').width, dotX = X0 + iw + a.measureText('\u0131').width / 2 - 8, DOT = { x: dotX, y: BASE - PX * .655, r: PX * .066 };
let flip = null; const quint = (t) => 1 - (1 - cl(t)) ** 5, back = (t) => smooth(t);

function opening(t) { // giant letters with colour running through them, one long pull back, then the foot melts
  pale(a, smooth(seg(t, 1.5, 2.5))); const k = 1 - smooth(seg(t, .35, 1.75)), z = 1 + 1.6 * k + .03 * (1 - seg(t, 0, 3)), px = lerp(CX, X0 + 600 + 110 * t, k), py = lerp(CY, 735, k), cam = (s) => { s.translate(CX, CY); s.scale(z, z); s.translate(-px, -py); };
  const melt = smooth(seg(t, .7, 1.7)), foot = lerp(1000, 640, smooth(seg(t, .7, 2.7))), flow = .18 * t + .1 * t * t * (1 - smooth(seg(t, 1, 2.4)) * .4);
  letterFlow(a, { t, flow, melt, foot, fall: 360, sag: 110 + 90 * seg(t, 2, 3.4), period: 1020 * lerp(1, 1.25, k), draw: (s) => { cam(s); s.font = `600 ${PX}px Outfit`; s.letterSpacing = '-17px'; s.fillText(WORD, X0, BASE); } });
  const show = smooth(seg(t, 1.15, 1.75)); if (show > 0) { a.save(); a.globalAlpha = 1; letterFlow(a, { t, flow: .5 + .3 * t, stops: LAKE, melt: 0, edge: 1 + 14 * (1 - show), amount: show, period: 700, draw: (s) => { cam(s); s.font = '500 96px Outfit'; s.textAlign = 'center'; s.fillText('Too much', CX, 318 + 26 * (1 - show)); } }); a.restore(); }
  // the dot of the i: a small hop, then it drops away from us into the page
  const hop = seg(t, 1.62, T.drop1), dx = lerp(0, CX - DOT.x, smooth(hop)), up = -150 * Math.sin(Math.PI * Math.min(1, hop * 1.06) ** .8) * (1 - hop * .2), y = lerp(DOT.y, CY, hop ** 2.2) + up * (hop < 1 ? 1 : 0), r = DOT.r * (1 + .5 * Math.sin(Math.PI * cl(hop * 1.7))) * (1 - smooth(seg(hop, .5, 1)) * .93);
  if (hop < 1) letterFlow(a, { t, flow, melt: 0, period: 1020 * lerp(1, 1.25, k), draw: (s) => { cam(s); s.beginPath(); s.arc(DOT.x + dx, y, r, 0, 7); s.fill(); } });
}
const pool = (q, t, dim = 1) => { const s = t - T.drop2, push = smooth(seg(t, T.drop2, T.press + .6)); q.fillStyle = '#020403'; q.fillRect(0, 0, W, H); velvet(q, { t: s + 1.1, x: CX, y: CY - 14, zoom: lerp(1.12, .8, push), speed: .3, gap: .165, rings: .5 + .5 * smooth(seg(s, 0, .8)), amount: dim, seed: Math.round(t * 60) % 64 }); };

const LINE = 'something soft for tonight', CARD = { w: 640, h: 880, r: 72 };
function pillAndCard(t) {
  const born = quint(seg(t, T.pill, T.pill + .85)); if (born <= 0) return; const s = t - T.pill, press = Math.sin(Math.PI * seg(t, T.press, T.press + .3)), z = lerp(1, 1.1, smooth(seg(t, T.pill, T.press + .3))) * (1 - .022 * press);
  const m = smooth(seg(t, T.grow, T.grow + 1.05)), tall = smooth(seg(t, T.grow + .12, T.grow + 1.15)), w0 = lerp(96, 940, born) * z, h0 = 96 * lerp(.4, 1, quint(s / .3)) * z, w = lerp(w0, CARD.w, m), h = lerp(h0, CARD.h, tall), r = lerp(h0 / 2, CARD.r, m), txt = 1 - smooth(seg(t, T.grow, T.grow + .4));
  const lit = smooth(seg(t, T.press + .06, T.press + .7)), u = lerp(.27, CORNER(CARD.w, CARD.h, CARD.r, 'tl'), smooth(seg(t, T.press + .1, T.press + 1.75))), turnT = seg(t, T.flip, T.edge), ang = turnT * turnT * (3 * 1.5708 - .4 + (.4 - 2 * 1.5708) * turnT);
  const paint = (q, x, y, alone) => {
    if (m < 1 && !alone) glassPill(q, { x, y, w, h, radius: r, blur: 18, dim: lerp(.42, 1, lit), amount: Math.min(1, s * 7) * (1 - smooth(seg(t, T.grow + .3, T.grow + .8))) });
    if (lit > 0) edgeCard(q, { x, y, w, h, radius: r, light: u, power: lit * (1 + .12 * Math.sin(t * 3.1)) * lerp(1, 1.5, turnT), run: lerp(210, 400, m), halo: lerp(170, 330, m), star: .08 + .12 * (t - 6), echo: .55 * m, amount: Math.min(1, lit * 1.6), seed: Math.round(t * 60) % 64 });
    if (txt > 0) { q.save(); q.beginPath(); q.roundRect(x - w / 2, y - h / 2, w, h, r); q.clip(); const x0 = x - w0 / 2 + 46 * z; typed(q, LINE, (t - T.type) / .046, { x: x0, y: y + 1, font: `400 ${40 * z}px "Inter Tight"`, amount: txt * smooth(seg(s, .25, .5)), glow: '#c8ee44' });
      const bx = x + w0 / 2 - h0 / 2, on = smooth(seg(t, T.type + 1.1, T.type + 1.4)); q.globalAlpha = txt * smooth(seg(s, .3, .7)); q.fillStyle = `rgb(244 255 226 / ${.12 + .5 * on + .38 * press})`; q.beginPath(); q.arc(bx, y, 33 * z * (1 - .1 * press), 0, 7); q.fill(); q.strokeStyle = on > .5 ? '#10180a' : '#f4ffe2'; q.lineWidth = 3.4 * z; q.lineCap = q.lineJoin = 'round'; q.beginPath(); q.moveTo(bx, y + 13 * z); q.lineTo(bx, y - 13 * z); q.moveTo(bx - 10 * z, y - 3 * z); q.lineTo(bx, y - 13 * z); q.lineTo(bx + 10 * z, y - 3 * z); q.stroke(); q.restore(); }
    const open = seg(t, T.grow + .1, T.grow + 1.75); if (open > 0) { q.save(); q.beginPath(); q.roundRect(x - w / 2, y - h / 2, w, h, r); q.clip(); q.globalAlpha = 1 - smooth(seg(turnT, .62, .84)); q.translate(x - CARD.w / 2, y - h / 2 - (CARD.h - h) * .1); soundCard(q, CARD.w, CARD.h, t - T.grow, open, lit); q.restore(); }
  };
  if (!turnT) { paint(g, CX, CY); return; }
  if (turnT < 1) { flip ||= sheet(1500, 1700); const [F, f] = flip; f.clearRect(0, 0, 1500, 1700); paint(f, 750, 850, true); swing(g, F, CX, CY, 1500, 1700, ang); } // the card turns away with its light still on
}
// The phone: arrives edge-on where the card vanished, swoops past the keys, then turns its face to us. One direction of turning all the way.
const KEYF = [[8.3, { yaw: 1.5708, tip: 0, roll: 0, d: 6.38, fov: .38, ex: 0, ey: 0, lx: 0, ly: 0 }], [9.35, { yaw: 1.24, tip: -.1, roll: 1.0, d: 2.05, fov: .6, ex: -.33, ey: .33, lx: .02, ly: .1 }], [10.35, { yaw: 1.13, tip: -.12, roll: .93, d: 2.2, fov: .58, ex: -.24, ey: .22, lx: .05, ly: .06 }], [11.85, { yaw: .0, tip: 0, roll: 0, d: 5.95, fov: .38, ex: 0, ey: 0, lx: 0, ly: 0 }]];
function pose(t) { // monotone cubic through the keys: no corner in the path and no overshoot
  const P = KEYF, i = Math.max(0, Math.min(P.length - 2, P.findIndex(([k], j) => j && t < k) - 1)), j = t >= P.at(-1)[0] ? P.length - 2 : i, out = {}, slope = (n, k) => (P[n + 1][1][k] - P[n][1][k]) / (P[n + 1][0] - P[n][0]), tan = (n, k) => { if (!n && k === 'yaw') return -.55; if (n === 0 || n === P.length - 1) return 0; const p = slope(n - 1, k), q = slope(n, k); return p * q <= 0 ? 0 : 2 * p * q / (p + q); };
  const [t0, p] = P[j], [t1, q] = P[j + 1], h = t1 - t0, s = cl((t - t0) / h); for (const k of Object.keys(p)) out[k] = (2 * s ** 3 - 3 * s * s + 1) * p[k] + (s ** 3 - 2 * s * s + s) * h * tan(j, k) + (3 * s * s - 2 * s ** 3) * q[k] + (s ** 3 - s * s) * h * tan(j + 1, k); return out;
}
function phone(q, t, home) {
  const p = pose(t), show = smooth(seg(t, 8.345, 8.4)), red = 1 - smooth(seg(t, 8.45, 9.1)), wake = seg(t, T.wake, T.wake + 1.95), near = smooth(seg(t, 8.7, 9.2)) * (1 - smooth(seg(t, 10.7, 11.6))), sway = smooth(seg(t, 12, 13));
  const light = lerp(.85, -.7, smooth(seg(t, 8.3, 9.35))) + 1.3 * smooth(seg(t, 9.2, 11.1)) - .25 * smooth(seg(t, 11.1, 13.2));
  phoneEdge(q, { screen: screen(t, wake, home), wake: smooth(seg(t, T.wake - .1, T.wake + .7)), tilt: [p.tip, p.yaw + .035 * Math.sin((t - 12) * .9) * sway, p.roll], eye: [p.ex, p.ey, p.d], look: [p.lx, p.ly, 0], fov: p.fov, light, span: lerp(.42, .62, near), rest: .1 + .1 * home, tint: [234 + 21 * red, 240 - 120 * red, 255 - 135 * red], strip: lerp(1.35, 1.9, home), wall: 2.4, aim: lerp(.45, .8, home), fill: .07 + .1 * near, haze: 1.3 * (1 - home), bloom: .3 * near + .16, amount: show, scale: 1.5, seed: Math.round(t * 60) % 64 });
}
let soft = null;
function lens(t) { // shallow focus while the camera is close: near foot of the phone and far corner go soft
  const k = smooth(seg(t, 8.8, 9.3)) * (1 - smooth(seg(t, 10.5, 11.3))); if (k <= .01) return; soft ||= sheet(); const [S, s] = soft; s.globalCompositeOperation = 'copy'; s.filter = `blur(${9 * k}px)`; s.drawImage(c, 0, 0); s.filter = 'none'; s.globalCompositeOperation = 'destination-in';
  const q = s.createRadialGradient(700, 520, 330, 700, 520, 1180); q.addColorStop(0, 'rgb(0 0 0 / 0)'); q.addColorStop(.45, 'rgb(0 0 0 / .55)'); q.addColorStop(.8, '#000'); s.fillStyle = q; s.fillRect(0, 0, W, H); g.drawImage(S, 0, 0);
}
window.render = (t) => {
  t = Math.min(t, DUR - 1e-4); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.fillStyle = '#020202'; g.fillRect(0, 0, W, H);
  if (t < 4.1) {
    const next = t > T.drop2; if (t < 3.8) opening(t); if (next) pool(b, t);
    const drops = [{ x: CX, y: CY, at: T.drop1, speed: 700, power: 1 }]; if (next) drops.unshift({ x: CX, y: CY, at: T.drop2, speed: 1500, power: 1.25 });
    ripple(g, A, { t, drops, wide: 112, bend: 30, next: next ? B : null, life: 2.6, lo: '#a6c0fb', amount: 1 - smooth(seg(t, 3.35, 4.08)) });
  } else if (t < T.edge) { const dim = lerp(1, .13, smooth(seg(t, T.press + .05, T.press + .95))) * (1 - smooth(seg(t, T.flip - .3, T.edge - .1))); if (dim > .003) pool(g, t, dim); }
  if (t < T.edge) pillAndCard(t);
  if (t > 8.33) {
    const home = seg(t, T.home, T.home + 1.5), grow = smooth(seg(t, 11.25, 12.75)), rings = t > T.tap, q = rings ? a : g; if (rings) { a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'source-over'; a.fillStyle = '#020202'; a.fillRect(0, 0, W, H); }
    aura(q, { t: t - 11, shape: 'twin', x: CX, y: 610 - 20 * smooth(seg(t, 11.3, DUR)), size: 985 + 26 * (t - 11.3), grow, seed: Math.round(t * 60) % 64, breath: .022 });
    if (rings) ripple(g, A, { t, drops: [{ x: CX, y: 850, at: T.tap, speed: 1050 }, { x: CX, y: 850, at: T.tap + .62, speed: 950, power: .7 }], wide: 135, bend: 46, gloss: .2, dark: true, life: 2.8 }); // play: sound runs out through the glow
    phone(g, t, home); lens(t);
  }
  grain(g, Math.round(t * 60), t < 4 ? .008 : .016);
};
window.READY = true;
if (!navigator.webdriver) { const t0 = performance.now(), go = () => { window.render(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(go); }; go(); }

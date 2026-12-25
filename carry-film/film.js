// "Tap. Cut. Lost." against "Don't cut. Carry." Time is counted in reference frames: f = t * 30.
import { clamp, mix, smooth, during, glide, arc, ripple } from './carry.js';
import { LINES, rise, text, INK } from './words.js';
import { phone } from './shop.js';
import { LOST, LOST_SLOWLY } from './trails.js';
import { logo, PEN, START, END, I_DOT } from './logo.js';
const BLUE = '#2e5aff', FRAMES = 885;
const ramp = (f, a, b) => clamp((f - a) / (b - a));
/** Smooth curve through keys (cubic Hermite, monotone enough for our slow drifts). */
function soft(f, keys) {
  if (f <= keys[0][0]) return keys[0][1];
  const n = keys.length - 1; if (f >= keys[n][0]) return keys[n][1];
  let i = 0; while (f > keys[i + 1][0]) i++;
  const m = (j) => { const a = keys[Math.max(0, j - 1)], b = keys[Math.min(n, j + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); };
  const h = keys[i + 1][0] - keys[i][0], u = (f - keys[i][0]) / h, v = 1 - u;
  return keys[i][1] * (1 + 2 * u) * v * v + m(i) * h * u * v * v + keys[i + 1][1] * u * u * (3 - 2 * u) - m(i + 1) * h * u * u * v;
}

// --- the blue dot ---------------------------------------------------------------------------------------------------
const CARD_AT = [363.3, 247], BACK_AT = [45.1, 70.4], MENU_AT = [448.6, 70.5], REST = [245.6, 404.4], ARC_AT = [394, 514], LOW = [444.5, 139.7];
/** [start frame, frames, target, bend] in phone units */
const MOVES = [[.6, 14.4, CARD_AT], [220.2, 16.2, ARC_AT], [249, 19.5, CARD_AT], [378.6, 24, BACK_AT], [421.8, 24, REST], [489, 24, MENU_AT],
  [532.9, 17.8, LOW], [567.6, 13.2, MENU_AT], [621.6, 13.8, CARD_AT], [663.6, 11.4, BACK_AT], [700.8, 12, MENU_AT], [718.9, 10.6, LOW], [735, 10.2, MENU_AT]];
const PRESSES = [[17.6, 20.6, 24.5, 29.2], [108.3, 121, 130, 138, 1.85], [271.6, 275, 278.5, 284.2], [407.6, 410.8, 414, 420], [528, 530.8, 535, 541], [584, 586.4, 591, 597],
  [638.2, 640.6, 645.5, 650], [678.2, 680.6, 685, 690], [715.8, 718, 722, 727.5], [748.2, 750.4, 754.5, 760.5]];
const LEAVE = 768.8, LEAVE_FOR = 17.4, WRITE = [786.6, 44.6], HOP = [831.5, 12];
const pressed = (f) => { for (const [a, b, c, d] of PRESSES) if (f > a && f < d) return Math.min(smooth(ramp(f, a, b)), 1 - smooth(ramp(f, c, d))); return 0; };
function dotOnScreen(f) {
  if (f >= 29 && f < 95) return LOST.tip(lost(f));
  if (f >= 129 && f < 220) return LOST_SLOWLY.tip(lostSlowly(f));
  let at = [413.9, 439.9];
  for (const [a, n, to] of MOVES) { if (f <= a) break; const k = during(f, a, n); at = k >= 1 ? to : arc(at, to, k); }
  return at;
}
const lost = (f) => (f < 80 ? during(f, 34.4, 43.6) : 1 - during(f, 81.6, 8.4));
const lostSlowly = (f) => (f < 180 ? during(f, 130.8, 34.2) : 1 - during(f, 207.6, 9));

// --- the screens ----------------------------------------------------------------------------------------------------
const cut = (f) => (f < 60 ? ramp(f, 24.36, 28.58) : f < 110 ? 1 - ramp(f, 90.35, 94.57) : f < 180 ? ramp(f, 124.77, 129.25) : 1 - ramp(f, 216.8, 221.25));
const carry = (f) => (f < 400 ? during(f, 323.4, 39) : f < 500 ? 1 - during(f, 420, 36) : f < 672 ? during(f, 640.8, 24) : 1 - during(f, 680.4, 22.8));
const menu = (f) => (f < 570 ? during(f, 532.7, 24.2) : f < 650 ? 1 - during(f, 586.8, 18) : f < 742 ? during(f, 718.7, 17) : 1 - during(f, 749.3, 15.2));
const cardPress = (f) => { for (const i of [0, 1, 2, 6]) { const [a, b, c, d] = PRESSES[i]; if (f > a && f < d) return Math.min(smooth(ramp(f, a, b)), 1 - smooth(ramp(f, c, d))); } return 0; };
/** Where the phone stands: big, then small, then fading away. */
function stand(f) {
  if (f < 30) { const s = mix(1.0008, .9975, 1 - (1 - ramp(f, 0, 21)) ** 2); return { s, y: 402.7, a: 1 }; }
  const p = during(f, 595.8, 34.7), out = f > 764;
  if (!out) return { s: mix(.9975, .7185, p), y: mix(402.7, 400.4, p), a: 1 };
  return { s: .7185 * (1 - soft(f, [[765, 0], [767, .003], [769, .0099], [772, .025], [775, .0415], [778, .0588], [782, .081], [784, .09]])),
    y: soft(f, [[765, 400.4], [769, 400.7], [772, 401.5], [774, 403.2], [776, 406.8], [778, 415], [780, 428], [782, 443], [784, 459]]),
    a: soft(f, [[766, 1], [768, .931], [770, .815], [772, .661], [774, .498], [776, .335], [778, .188], [780, .068], [782.4, 0]]) };
}

// --- background and labels ------------------------------------------------------------------------------------------
function glow(g, x, y, rx, ry, a) {
  g.save(); g.translate(x, y); g.scale(rx, ry);
  const r = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  for (let i = 0; i <= 10; i++) { const k = i / 10; r.addColorStop(k, `rgba(255,250,255,${a * (1 - k) ** 1.25})`); }
  g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore();
}
let grain;
/** One grey level of noise, so the slow dark gradients do not show steps. */
function noise(g) {
  if (!grain) {
    grain = document.createElement('canvas'); grain.width = grain.height = 256; const c = grain.getContext('2d'), d = c.createImageData(256, 256);
    let h = 7; for (let i = 0; i < d.data.length; i += 4) { h = (Math.imul(h, 1103515245) + 12345) >>> 0; const v = (h >>> 16) & 1 ? 255 : 0; d.data.set([v, v, v, 3], i); }
    c.putImageData(d, 0, 0);
  }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 0, 1080, 1920); g.restore();
}
function backdrop(g, f) {
  g.fillStyle = '#09080b'; g.fillRect(0, 0, 720, 1280);
  glow(g, 150, 195, 345, 300, .034);
  const small = during(f, 595.8, 34.7), last = during(f, 768, 18);
  glow(g, 360, mix(mix(820, 670, small), 672, last), mix(mix(350, 385, small), 350, last), mix(500, 455, small), mix(.042, .075, Math.max(small, last)));
  noise(g);
}
const LABEL = { y: 371.1, size: 15.2, mono: true, track: .038, weight: 500 };
const label = (g, s, x, color, alpha, more) => { if (alpha <= 0) return 0; g.save(); g.globalAlpha *= alpha; text(g, s, { ...LABEL, x, color, ...more }); const w = g.measureText(s).width; g.restore(); return w; };
/** Two small arrows for rewind, one for slow motion. */
function arrows(g, x, dirs, alpha) { g.save(); g.globalAlpha *= alpha; g.fillStyle = '#fff'; for (const [dx, d] of dirs) { g.beginPath(); g.moveTo(x + dx - 3.6 * d, 361.6); g.lineTo(x + dx + 3.8 * d, 365.8); g.lineTo(x + dx - 3.6 * d, 370); g.fill(); } g.restore(); }
const STEPS = [['TAP', 400, 634.4, 641], ['PAGE', 450, 641.7, 676.6], ['BACK', 510.1, 677.7, 714.4], ['MENU', 570.1, 715.5, 763.8]];
function labels(g, f) {
  const left = 1 - ramp(f, 766.2, 773.2);
  if (left > 0) { g.save(); g.globalAlpha *= left; g.fillStyle = '#8d8c93'; g.beginPath(); g.arc(113.6, 366, 2.7, 0, 7); g.fill(); label(g, 'EXAMPLE SITE', 123.5, '#8d8c93', 1, { weight: 400 }); g.restore(); }
  const back = Math.max(Math.min(ramp(f, 82.7, 85), 1 - ramp(f, 97.4, 100)), Math.min(ramp(f, 208.7, 211), 1 - ramp(f, 225.4, 227.8)));
  if (back > 0) { label(g, 'REWIND', 550.7, '#fff', back); arrows(g, 529, [[0, -1], [8, -1]], back); }
  const slow = Math.min(ramp(f, 103.4, 105.9), 1 - ramp(f, 167.2, 170.4));
  if (slow > 0) { label(g, 'SLOW MOTION', 502.7, '#fff', slow); arrows(g, 489.6, [[0, 1]], slow); }
  const steps = smooth(ramp(f, 611.8, 620)) * (1 - ramp(f, 766.4, 772.2));
  if (steps > 0) STEPS.forEach(([s, x, a, b], i) => {
    const on = Math.min(ramp(f, a, a + 2.4), 1 - ramp(f, b, b + 2.6)), been = ramp(f, b, b + 5), k = mix(.58, .84, been);
    label(g, s, x, '#fff', steps * k * (1 - on), { weight: 400 }); label(g, s, x, '#fff', steps * on, { weight: 600 });
    if (i) { g.save(); g.globalAlpha *= steps * .55; g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 13.6, 362.4); g.lineTo(x - 10.2, 366); g.lineTo(x - 13.6, 369.6); g.stroke(); g.restore(); }
  });
}

// --- one moment -----------------------------------------------------------------------------------------------------
function dot(g, [x, y], r, shadow) {
  if (shadow > 0) { g.fillStyle = `rgba(16,15,22,${.27 * shadow})`; g.beginPath(); g.arc(x, y + r * .25, r * 1.12, 0, 7); g.fill(); }
  g.fillStyle = BLUE; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
}
function drawPhone(g, f, at) {
  const p = carry(f), c = cut(f), draw = (o) => {
    o.save(); o.translate(360 - 246 * at.s, at.y); o.scale(at.s, at.s);
    phone(o, {
      carry: f > 300 ? p : 0, cut: f < 240 ? c : 0, menu: f > 520 ? menu(f) : 0, press: cardPress(f),
      dash: f < 100 ? .92 * Math.min(c, 1 - ramp(f, 66, 77)) : f < 200 ? .92 * Math.min(c, 1 - ramp(f, 161.4, 170.4)) : 0,
      focus: .92 * Math.min(smooth(ramp(f, 279.6, 285.6)), 1 - ramp(f, 325, 330.6)), land: f < 600 ? ramp(f, 455, 471.5) : ramp(f, 703, 714),
      over(s) {
        s.strokeStyle = BLUE; s.lineWidth = 3.3; s.lineCap = s.lineJoin = 'round';
        if (f > 34.4 && f < 91) LOST.draw(s, lost(f)); if (f > 130.8 && f < 217) LOST_SLOWLY.draw(s, lostSlowly(f));
        if (f > 767) return;
        const d = dotOnScreen(f);
        PRESSES.forEach(([a, , , , slow], i) => ripple(s, d, f - a - (i ? 0 : .35), BLUE, slow));
        dot(s, d, 14.3 * (1 - .205 * pressed(f)), 1);
      },
    });
    o.restore();
  };
  if (at.a >= 1) return draw(g);
  if (at.a <= 0) return;
  // Fade the finished picture as one piece, so its layers do not shine through each other.
  const o = (drawPhone.c ||= document.createElement('canvas')); o.width = 1080; o.height = 1920; const q = o.getContext('2d'); q.scale(1.5, 1.5); draw(q);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = at.a; g.drawImage(o, 0, 0); g.restore();
}
function ending(g, f, at) {
  if (f > WRITE[0]) logo(g, during(f, ...WRITE));
  if (f <= 767) return;
  let d;
  if (f < WRITE[0]) d = arc([360 + (MENU_AT[0] - 246) * .7185, 400.4 + MENU_AT[1] * .7185], START, during(f, LEAVE, LEAVE_FOR), -.221);
  else if (f < HOP[0]) d = PEN.tip(during(f, ...WRITE));
  else d = arc(END, I_DOT, during(f, ...HOP), .302);
  const r = mix(mix(10.1, 12.2, during(f, 770, 15)), 13.35, during(f, 833, 11));
  dot(g, d, r, at.a);
  rise(g, f, { s: 'yelio.example', x: 360, y: 853.4, size: 27.3, track: -.004, mono: true, weight: 400, align: 'center', color: '#a5a4aa', a: 838.9, edge: .3 });
}
const ctx = document.getElementById('c').getContext('2d');
function render(t) {
  const f = t * 30, at = stand(f);
  ctx.setTransform(1.5, 0, 0, 1.5, 0, 0); ctx.globalAlpha = 1;
  backdrop(ctx, f); drawPhone(ctx, f, at);
  for (const l of LINES) rise(ctx, f, l);
  labels(ctx, f); ending(ctx, f, at);
}
window.DUR = FRAMES / 30;
window.render = render;
await Promise.all(['400 20px "Instrument Sans"', '500 20px "Instrument Sans"', '600 20px "Instrument Sans"', '400 20px "Geist Mono"', '600 20px "Geist Mono"'].map((x) => document.fonts.load(x)));
render(0); window.READY = true;
if (new URLSearchParams(location.search).has('play')) { const t0 = performance.now(); const loop = () => { render(((performance.now() - t0) / 1000) % window.DUR); requestAnimationFrame(loop); }; loop(); }

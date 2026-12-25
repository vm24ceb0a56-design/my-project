// The bar: pushed out of the phone, turns black inside for a moment, shortens while the counter runs and closes into a dot.
import { key, seg, lerp, cl, smooth, grad, shadow, alpha } from './kit.js';
const HEAD = [[570.4, 300], [571, 372], [572, 425], [573, 474], [574, 526], [575, 583], [576, 645], [577, 724], [578, 811], [579, 908], [580, 1012], [581, 1130], [583, 1400], [590, 1500], [592, 1180], [593, 1050], [594, 938], [595, 843], [596, 744], [597, 673], [598, 621], [599, 583], [600, 554], [601, 532], [602, 514], [604, 490], [606, 475], [608, 467], [610, 463], [613, 463], [616, 468], [620, 481], [624, 496], [628, 509], [632, 519], [636, 526], [640, 531], [646, 537], [652, 540], [664, 541], [676, 542.4]];
const TAIL = [[570, 190], [574, 170], [576, 150], [578, 110], [580, 60], [582, -10], [583, -60], [640, -60], [640.6, -18], [641, 6], [642, 51], [643, 95], [644, 130], [645, 162], [646, 189], [648, 235], [650, 271], [652, 300], [654, 324], [656, 344], [658, 360], [660, 373], [662, 384], [664, 393], [666, 400], [668, 405.6], [670, 410], [673, 413], [676, 414]];
const MID = [[570, 232], [574, 230], [578, 227], [582, 230], [586, 237], [590, 246], [594, 258.6], [598, 263.4], [602, 265], [608, 266.4], [614, 267], [676, 267.4]], TALL = [[570, 346], [574, 343], [578, 334], [580, 325], [582, 312], [584, 297], [586, 277], [588, 253], [590, 227], [592, 199], [594, 169.6], [596, 148], [598, 136], [600, 128], [602, 123], [606, 118], [612, 113], [620, 110.6], [668, 110.6], [674, 112], [676, 113]];
const BEND = [[570, 44], [578, 42], [582, 38], [585, 26], [587, 13], [589, 4], [591, 0]], REACH = [[570, 300], [574, 400], [578, 440], [583, 400], [588, 320]];
// where the black begins and ends inside the bar
const INK0 = [[581, 1200], [583, 1030], [585, 935], [586, 878], [587, 800], [588, 700], [589, 596], [590, 494], [591, 382], [592, 236], [593, 96], [594, -40], [595, -200]], INK1 = [[591, 1500], [592, 1130], [593, 890], [594, 640], [595, 440], [596, 338], [597, 268], [598, 208], [599, 158], [600, 118], [601, 88], [602, 64], [604, 34], [606, 14], [610, -4], [620, -22], [640, -30]];
export function bar(g, f) {
  if (f < 570.4 || f > 678) return; const x1 = key(f, HEAD), h = key(f, TALL), r = h / 2, x0 = Math.min(key(f, TAIL), x1 - h * .86), y = key(f, MID), b = key(f, BEND), span = key(f, REACH), rl = Math.min(r, (x1 - x0) / 2);
  const mid = (x) => y + b * (1 - smooth(cl(x / span))) - (b ? 6 * Math.sin(Math.PI * cl(x / span)) * b / 44 : 0);
  const path = (c) => {
    c.beginPath(); if (b < .5) { c.roundRect(x0, y - r, x1 - x0, h, Math.min(r, (x1 - x0) / 2)); return; }
    const xe = Math.max(x0 + 4, x1 - r); for (let i = 0; i <= 40; i++) { const x = lerp(x0, xe, i / 40); c[i ? 'lineTo' : 'moveTo'](x, mid(x) - r); } const a = Math.atan2(mid(xe + 2) - mid(xe - 2), 4); c.arc(xe, mid(xe), r, -Math.PI / 2 + a, Math.PI / 2 + a); for (let i = 40; i >= 0; i--) { const x = lerp(x0, xe, i / 40); c.lineTo(x, mid(x) + r); } c.closePath();
  };
  const show = seg(f, 570.4, 572); g.save(); g.globalAlpha = show; if (f < 584) { g.beginPath(); g.rect(phoneEdge(f), 0, 2000, 540); g.clip(); }
  shadow(g, path, 40, 18, 'rgba(58,50,72,.20)'); path(g); g.fillStyle = grad(g, 0, y - r, 0, y + r, [0, '#a9a8ab'], [.5, '#b3b2b5'], [1, '#bab9bd']); g.fill();
  const a = key(f, INK0), z = key(f, INK1), soft = 260, ease = (k) => k * k * (3 - 2 * k); // black passes through from right to left
  if (f > 581 && f < 641) { g.save(); path(g); g.clip(); const q = g.createLinearGradient(-300, 0, 1300, 0); for (let i = 0; i <= 80; i++) { const x = -300 + 1600 * i / 80, k = ease(cl((x - a + soft) / (2 * soft))) * (1 - ease(cl((x - z + soft * .8) / (1.6 * soft)))); q.addColorStop(i / 80, `rgba(9,8,12,${(k * .985).toFixed(3)})`); } g.fillStyle = q; g.fillRect(-20, y - r - 60, 1000, h + 120); g.restore(); }
  path(g); g.lineWidth = 1.3; g.strokeStyle = grad(g, 0, y - r, 0, y + r, [0, 'rgba(255,255,255,.62)'], [.45, 'rgba(255,255,255,.10)'], [1, 'rgba(255,255,255,.34)']); g.stroke();
  g.save(); path(g); g.clip(); g.fillStyle = grad(g, 0, y - r, 0, y, [0, 'rgba(255,255,255,.17)'], [1, 'rgba(255,255,255,0)']); g.fillRect(-20, y - r - 50, 1000, r + 50); g.restore(); g.restore();
}
const EDGE = [[570, 228], [572, 216], [574, 206], [576, 183], [578, 145], [579, 121], [580, 94], [581, 63], [582, 28], [583, -13]];
const phoneEdge = (f) => key(f, EDGE) - 1;
export { alpha };

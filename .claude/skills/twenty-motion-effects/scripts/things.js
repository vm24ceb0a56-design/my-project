// Effects for one object: parallax, motion trail, flip, line draw, overshoot, light sweep, impact shake.
import { clamp, seg, lerp, smooth, cruise, hash, frames, layer, canvas, at, fade, rgba, sizeOf } from './kit.js';

// 9 PARALLAX  layers [{ pic, depth, x, y }] from far to near. depth 0 = sky (still), 1 = the plane the camera follows, above 1 = in front of it.
// rise: how far the scene still has to come up; near layers come from further below.
export function parallax(g, layers, camera, { rise = 0 } = {}) {
  for (const l of layers) { const x = (l.x || 0) - camera * l.depth, y = (l.y || 0) + rise * (.4 + .6 * l.depth); if (l.draw) { g.save(); g.translate(x, y); l.draw(g); g.restore(); } else g.drawImage(l.pic, x, y); }
}

// 14 MOTION TRAIL  draw(g, time) places the thing at any time; older copies are fainter. Reference: trail about 0.2 s long, 0.6 s flight.
export function trail(g, draw, t, { copies = 16, length = .2, strength = .2 } = {}) {
  for (let i = copies; i > 0; i--) { g.save(); g.globalAlpha *= strength * (1 - i / (copies + 1)) ** 1.4; draw(g, t - i * length / copies); g.restore(); }
  draw(g, t);
}
// Rest, a small pull back, then an arc that gathers speed. Gives 0..1 along your own path.
export const launch = (k) => frames(clamp(k) * .6, [[0, 0], [2, -.03], [4, .01], [7, .16], [10, .4], [13, .68], [15, .85], [18, 1]]);

// 15 FLIP  measured half turn: 0.47 s, slowest at both ends, edge-on in the middle, where the back takes over.
const TURN = [[0, 0], [1, .025], [2, .082], [3, .134], [4, .197], [5, .278], [6, .38], [7, .5], [8, .62], [9, .727], [10, .811], [11, .872], [12, .932], [14, 1]];
export const turn = (t) => frames(t, TURN) * Math.PI;
// Real perspective, drawn in thin strips round the vertical middle. angle: 0 front .. PI back.
export function flip(g, front, back, angle, { x, y, w, h, eye = 2600 } = {}) {
  const c = Math.cos(angle), s = Math.sin(angle), n = Math.ceil(w / 3), lit = clamp(Math.abs(s));
  const face = layer('flip', w, h, (q) => {
    q.drawImage(c >= 0 ? front : back, 0, 0, w, h); q.globalCompositeOperation = 'source-atop';
    const sh = q.createLinearGradient(0, 0, w, 0), side = c * s > 0; sh.addColorStop(side ? 0 : 1, `rgba(255,255,255,${.3 * lit})`); sh.addColorStop(.5, 'rgba(120,130,150,0)'); sh.addColorStop(side ? 1 : 0, `rgba(4,8,18,${.6 * lit})`); q.fillStyle = sh; q.fillRect(0, 0, w, h);
  });
  if (Math.abs(c) < .004) return;
  const where = (u) => { const k = eye / (eye + u * s * Math.sign(c)); return [u * Math.abs(c) * k, k]; };
  for (let i = 0; i < n; i++) {
    const u0 = (i / n - .5) * w, u1 = ((i + 1) / n - .5) * w, [x0, k0] = where(u0), [x1, k1] = where(u1), k = (k0 + k1) / 2;
    g.drawImage(face, i * w / n, 0, w / n, h, x + x0, y - h / 2 * k, x1 - x0 + .7, h * k);
  }
}

// 17 LINE DRAW  smoothLine rounds the points once; drawLine shows it up to p. Reference: even speed, 1.2 s, a dot leads.
export function smoothLine(points, tension = .5) {
  const P = []; const get = (i) => points[clamp(i, 0, points.length - 1)];
  for (let i = 0; i < points.length - 1; i++) for (let s = 0; s < 40; s++) {
    const t = s / 40, [a, b, c, d] = [get(i - 1), get(i), get(i + 1), get(i + 2)], t2 = t * t, t3 = t2 * t;
    P.push([0, 1].map((j) => { const m = (c[j] - a[j]) * tension, n = (d[j] - b[j]) * tension; return (2 * t3 - 3 * t2 + 1) * b[j] + (t3 - 2 * t2 + t) * m + (3 * t2 - 2 * t3) * c[j] + (t3 - t2) * n; }));
  }
  P.push(points[points.length - 1]); const at = [0]; for (let i = 1; i < P.length; i++) at.push(at[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return { P, at, length: at[at.length - 1] };
}
export function pointOn({ P, at: A, length }, u) { const d = clamp(u) * length; let i = 1; while (i < A.length - 1 && A[i] < d) i++; const k = (d - A[i - 1]) / (A[i] - A[i - 1] || 1); return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]; }
export function drawLine(g, line, p, { color = '#ffb648', width = 8, glow = 22, head = 11, from = 0 } = {}) {
  const u = cruise(p); if (u <= 0) return pointOn(line, 0);
  const tip = pointOn(line, u), a = from * line.length, b = u * line.length; g.save(); g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pointOn(line, from));
  line.P.forEach((q, i) => { if (line.at[i] > a && line.at[i] < b) g.lineTo(...q); }); g.lineTo(...tip);
  if (glow) { const a0 = g.globalAlpha; g.strokeStyle = color; for (let i = 14; i > 0; i--) { g.globalAlpha = a0 * .052 * (1.25 - i / 14); g.lineWidth = width + glow * 2.6 * i / 14; g.stroke(); } g.globalAlpha = a0; }
  g.strokeStyle = color; g.lineWidth = width; g.stroke();
  if (head) { g.fillStyle = color; g.beginPath(); g.arc(...tip, head, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(...tip, head * .45, 0, 7); g.fill(); }
  g.restore(); return tip;
}

// 18 OVERSHOOT  runs 35% past the target at 0.2 s and settles at 0.32 s. amount 1.7 gives a polite 10%, 3.7 is the reference.
export const overshoot = (t, { dur = .32, amount = 3.7 } = {}) => { const k = clamp(t / dur) - 1; return 1 + (amount + 1) * k ** 3 + amount * k * k; };

// 19 LIGHT SWEEP  a leaning band crosses at even speed. Reference: 0.62 s, lean 13.8 degrees, half-width 11% of the card, only on the card.
export function lightSweep(g, pic, p, { x = 0, y = 0, w = sizeOf(pic)[0], h = sizeOf(pic)[1], lean = .245, width = .11, color = '#ffffff', power = .62 } = {}) {
  if (p <= 0 || p >= 1) return; const W = w * width, L = h * lean, c = lerp(-W * 2 - L / 2, w + W * 2 + L / 2, cruise(p, .12));
  const band = layer('sweep', w, h, (q) => {
    q.save(); q.transform(1, 0, -lean, 1, c + L / 2, 0); const s = q.createLinearGradient(-W * 1.9, 0, W * 1.9, 0);
    [[0, 0], [.2, .06], [.36, .3], [.47, .88], [.52, 1], [.6, .5], [.75, .12], [1, 0]].forEach(([o, a]) => s.addColorStop(o, rgba(color, a * power))); q.fillStyle = s; q.fillRect(-W * 2, 0, W * 4, h); q.restore();
    q.globalCompositeOperation = 'destination-in'; q.drawImage(pic, 0, 0, w, h);
  });
  g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(band, x, y); g.restore();
}

// 20 IMPACT SHAKE  the stamp comes at the viewer: seen faintly at 2.2x, half solid at 1.6x, on the paper 0.13 s after it appears.
export const HIT = .133;
export const stampIn = (t) => ({ scale: frames(t, [[0, 2.25], [1, 1.95], [2, 1.72], [3, 1.45], [4, .97], [5, 1.015], [7, 1]]), alpha: frames(t, [[0, .03], [1, .2], [2, .5], [3, .85], [4, 1]]), down: t >= HIT });
// The page answers on the frame of the hit: left, right, left, each time smaller, over 0.27 s. size in px (reference: 4% of the page width).
const JOLT = [[-.5, 0], [0, 1], [1, -.5], [2, -.36], [3, .7], [4, -.52], [5, .26], [6, -.16], [7, .1], [8, 0]];
export const shake = (t, size = 30) => { const j = t < 0 ? 0 : frames(t, JOLT); return { x: j * size, y: Math.abs(j) * size * .42 * (Math.floor(t * 30) % 2 ? -1 : 1) * smooth(seg(.27 - t, 0, .1)), r: j * .012 }; };
// Uneven ink: knocks specks out of any picture so it looks printed by hand.
export function worn(pic, seed = 4, amount = 1) {
  const c = canvas(pic.width, pic.height), g = c.getContext('2d'); g.drawImage(pic, 0, 0); g.globalCompositeOperation = 'destination-out'; const n = pic.width * pic.height / 260 * amount;
  for (let i = 0; i < n; i++) { const x = hash(i + seed) * c.width, y = hash(i * 1.7 + seed * 3) * c.height, patch = Math.sin(x * .013 + seed) * Math.sin(y * .021 + seed * 2); g.globalAlpha = clamp(.35 + patch * .7); g.beginPath(); g.arc(x, y, .5 + 2.4 * hash(i * 2.9) ** 3, 0, 7); g.fill(); }
  return c;
}
// Dust thrown out from the edge of the thing that landed.
export function dust(g, x, y, t, { w = 400, h = 160, color = '#fff', n = 46, seed = 5 } = {}) {
  if (t < 0 || t > .7) return; const k = 1 - 2 ** (-7 * t / .7);
  for (let i = 0; i < n; i++) { const a = hash(i + seed) * 6.283, r = 1 + (.12 + .5 * hash(i * 3 + seed)) * k; fade(g, (1 - smooth(t / .7)) * .8, () => at(g, x + Math.cos(a) * w / 2 * r * 1.05, y + Math.sin(a) * h / 2 * r * 1.15 + 60 * t * t, 1, a, () => { g.fillStyle = color; const s = 1.5 + 4 * hash(i * 7) ** 2; g.fillRect(-s, -s / 3, s * 2, s * .7); })); }
}

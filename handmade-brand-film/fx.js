// Transitions and layers shared by the scenes.
import { W, H, canvas, key, softStops, cl, lin } from './kit.js';
import { WINDOW } from './brand.js';
import * as T from './timing.js';

const M = -.4295, pool = {};
export const WHITE = (g) => { const q = g.createLinearGradient(0, 0, W, H * .6); q.addColorStop(0, '#fcfffc'); q.addColorStop(.6, '#f1f6f4'); q.addColorStop(1, '#eef3f6'); return q; };
// The first colour card, as the camera sees it: brighter on the left.
export const CHALK = (g) => lin(g, 0, 0, W, 0, [[0, '#f9fef9'], [.25, '#e7ede2'], [.5, '#e2e8dd'], [.75, '#dbe1d8'], [1, '#dce4e2']]);
// A clean named off-screen page.
export function layer(name, fn) { const c = (pool[name] ||= canvas()), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.clearRect(0, 0, W, H); g.save(); fn(g); g.restore(); return c; }
// Gradient across a slanted edge. y is its height at x = 960; a and b are vertical distances above and below it.
export function slant(g, y, a, b, stops) { const k = 1 / (1 + M * M), P = (v) => [960 - M * v * k, y + v * k], q = g.createLinearGradient(...P(a), ...P(b)); stops.forEach(([o, c]) => q.addColorStop(o, c)); g.fillStyle = q; g.fillRect(-400, -400, W + 800, H + 800); }
export const above = (g, y, soft, mode = 'destination-in') => { g.save(); g.globalCompositeOperation = mode; slant(g, y, -soft, soft, softStops(0, 1, '0,0,0', 12, true)); g.restore(); };
export const below = (g, y, soft, mode = 'destination-in') => { g.save(); g.globalCompositeOperation = mode; slant(g, y, -soft, soft, softStops(0, 1, '0,0,0')); g.restore(); };
const BELL = Array.from({ length: 25 }, (_, i) => { const t = i / 24, x = (t - .5) * 2; return [t, Math.exp(-x * x * 5.2) - .0055]; });
export function beam(g, y, reach, alpha, rgb = '255,255,252') { if (alpha <= .003) return; g.save(); g.globalCompositeOperation = 'lighter'; slant(g, y, -reach, reach, BELL.map(([t, a]) => [t, `rgba(${rgb},${Math.max(0, a * alpha).toFixed(4)})`])); g.restore(); }

// Slanted light sweep: `next` takes over above the beam.
export function sweep(g, t, prev, next) {
  if (t < -3) return prev(g); if (t > 8) return next(g); const y = key(t, T.SWEEP); prev(g);
  g.drawImage(layer('sweep', (q) => { next(q); above(q, y - 40, 150); }), 0, 0); beam(g, y, 210, .95 * key(t, T.SWEEP_LIGHT));
}
// Camera look through the brand's door. `half` is half the door's width as a share of the frame.
export function door(g, half, cx, cy, o = {}) {
  const s = half * W / 20; if (s * 20 > W * 1.5) return; const paint = (q) => { q.fillStyle = o.color || WHITE(q); const p = new Path2D(), m = new DOMMatrix().translate(cx, cy).scale(s).translate(-50, -66); p.rect(-200, -200, W + 400, H + 400); p.addPath(WINDOW, m); q.fill(p, 'evenodd'); };
  if (!o.blur && (o.alpha ?? 1) >= 1) return paint(g); g.save(); g.globalAlpha *= o.alpha ?? 1; if (o.blur) g.filter = `blur(${o.blur.toFixed(2)}px)`; paint(g); g.restore();
}
export function whip(g, k, prev, next) { const s = 1 - .045 * Math.sin(Math.PI * cl(k)) ** .7, put = (x, page) => { if (Math.abs(x) >= W * 1.03) return; g.save(); g.translate(W / 2, H / 2); g.scale(s, s); g.translate(-W / 2 + x, -H / 2); g.beginPath(); g.rect(0, 0, W, H); g.clip(); page(g); g.restore(); }; put(-k * 1.15 * W, prev); put((1 - k) * 1.15 * W, next); }
// Page turns away about its left edge; true perspective, drawn in thin columns.
export function swing(g, t, page, next) {
  next(g); if (t >= 8) return; const a = key(t, T.SWING) * Math.PI / 180, al = key(t, T.SWING_FADE); if (al <= .003) return; const c = layer('swing', page), d = .687, N = 240, P = (u) => { const z = 1 + u * Math.sin(a) / d; return [(.5 + (u * Math.cos(a) - .5) / z) * W, H / z]; };
  const o = layer('swing2', (q) => { for (let i = 0; i < N; i++) { const [x0] = P(i / N), [x1] = P((i + 1) / N), h = P((i + .5) / N)[1]; if (x1 <= x0) continue; q.drawImage(c, i * W / N, 0, W / N, H, x0, (H - h) / 2, x1 - x0 + (i < N - 1 ? .7 : 0), h); } }); g.save(); g.globalAlpha = al; g.drawImage(o, 0, 0); g.restore();
}
// Three panels rise in turn over a dimming page.
export const COLS = [[0, 642], [650, 1276], [1284, 1920]];
export function trio(g, t, prev, panels, depth = 1) {
  if (t < 14.6) { prev(g); const k = depth * (1 - key(t, T.DIM)); g.fillStyle = `rgba(8,8,9,${k})`; g.fillRect(0, 0, W, H); }
  panels.forEach((p, i) => { const y = key(t - T.TRIO_DELAY[i], T.TRIO_IN); if (y >= H) return; const [a, b] = COLS[i]; g.save(); g.translate(0, y); g.beginPath(); g.rect(a, 0, b - a, H); g.clip(); p(g); g.restore(); if (t - T.TRIO_DELAY[i] > -.5) { g.fillStyle = '#09090a'; if (i) g.fillRect(a - 8, y, 8, H - y); } });
}

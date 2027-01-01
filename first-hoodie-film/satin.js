// Satin stitches drawn thread by thread, for sizes where the lettering bitmap is too coarse.
import { g, hash, lerp } from './kit.js';
import { word } from './script.js';
import { rgb } from './type.js';
// At this weight the leg of the script "r" closes up into an "n", so the thread stops at the ear and leaves a gap before the "y".
const R = { dry: 3 }, open = {};
const strokes = (k) => (open[k] ||= (() => { const P = word(k).pts, r = P.filter((p) => p.path === R[k]), ear = r.findIndex((p, i) => i && p.x < r[i - 1].x), last = r[ear + 1]; return last ? P.filter((p) => p.path !== R[k] || p.s <= last.s).map((p) => (p === last ? { ...p, end: true } : p)) : P; })());
// x, y = text start and baseline; size = font px; only strokes that reach the frame are drawn
export function satin(k, x, y, size, { pitch = 3.4, half = 17.6, hot = [252, 104, 32], mid = [238, 82, 20], low = [168, 40, 8], to = 1e9, sh = .6, all = false, gap = true } = {}) {
  const s = size / 400, P = gap ? strokes(k) : word(k).pts, X = (p) => x + (p.x - 60) * s, Y = (p) => y + (p.y - 430) * s, m = half * s + 30, vis = (p) => p.s <= to && (all || X(p) > -m && X(p) < 1280 + m && Y(p) > -m && Y(p) < 720 + m);
  const runs = []; let run = null; for (const p of P) { if (p.start) run = null; if (!vis(p)) { run = null; continue; } if (!run) runs.push(run = []); run.push(p); }
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  if (sh) { g.save(); g.filter = `blur(${Math.min(26, 5 * s)}px)`; g.strokeStyle = `rgba(0,0,0,${sh})`; g.lineWidth = half * 2.05 * s; for (const r of runs) { g.beginPath(); r.forEach((p) => g.lineTo(X(p) + 3 * s, Y(p) + 7 * s)); g.stroke(); } g.restore(); }
  for (const r of runs) {
    g.beginPath(); r.forEach((p) => g.lineTo(X(p), Y(p))); g.strokeStyle = rgb(low); g.lineWidth = half * 1.9 * s; g.stroke();
    const a = r[0], z = r[r.length - 1], cap = half * .92; let j = 0;
    for (let q = Math.floor((a.s - (a.start ? cap : 0)) / pitch); q * pitch < z.s + (z.end ? cap : 0); q++) {
      const d = q * pitch; while (j < r.length - 1 && r[j].s < d) j++;
      const p = r[j], over = d < a.s ? a.s - d : d > z.s ? d - z.s : 0, dir = d < a.s ? -1 : 1, w = Math.sqrt(Math.max(0, 1 - (over / half) ** 2)) * half * (.97 + hash(q * 1.7) * .07); if (w < 2) continue;
      const tx = p.ny, ty = -p.nx, cx = X(p) + tx * over * dir * s, cy = Y(p) + ty * over * dir * s, lean = (.16 + (hash(q) - .5) * .16) * w, nx = p.nx * w + tx * lean, ny = p.ny * w + ty * lean;
      // the light comes from above: the upper rim is bright, the lower rim falls off
      const up = p.ny < 0 ? 1 : -1, A = [cx + nx * up * s, cy + ny * up * s], B = [cx - nx * up * s, cy - ny * up * s], v = hash(q * 3.1), gr = g.createLinearGradient(...A, ...B), c = (u, t) => rgb(u.map((e, i) => lerp(e, t[i], .5 * v)));
      gr.addColorStop(0, c(mid, low)); gr.addColorStop(.16, c(hot, mid)); gr.addColorStop(.55, c(mid, hot)); gr.addColorStop(.86, c(mid, low)); gr.addColorStop(1, rgb(low));
      g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(cx + tx * w * .1 * s, cy + ty * w * .1 * s, ...B); g.strokeStyle = 'rgba(150,34,4,.5)'; g.lineWidth = pitch * 1.5 * s; g.stroke(); g.strokeStyle = gr; g.lineWidth = pitch * (.98 + v * .22) * s; g.stroke();
      if (v > .45 && s > 1.4) { g.beginPath(); g.moveTo(lerp(A[0], B[0], .14) + s * .5, lerp(A[1], B[1], .14)); g.lineTo(lerp(A[0], B[0], .3 + v * .3) + s * .5, lerp(A[1], B[1], .3 + v * .3)); g.strokeStyle = `rgba(255,170,96,${.2 + v * .25})`; g.lineWidth = pitch * .28 * s; g.stroke(); }
    }
  }
  g.restore();
}

// Small corner captions. They stay still through every transition and turn dark or light pixel by pixel with what is behind them.
import { S, canvas, cl, lerp } from './kit.js';
import { T } from './timing.js';
const tc = (f) => { const n = Math.floor(40 + 2.4 * Math.floor(f + .001)), p = (v) => String(v).padStart(2, '0'); return `00:${p(Math.floor(n / 60))}:${p(n % 60)}`; };
const FONT = (s) => `600 ${s}px "JetBrains Mono"`, BOX = [[20, 16, 250, 22, 28, 30, 'left'], [1040, 16, 222, 22, 1251, 29, 'right'], [20, 682, 200, 20, 28, 695, 'left'], [1160, 682, 102, 20, 1250, 695, 'right']];
const tmp = BOX.map(([, , w, h]) => canvas(w * S, h * S).getContext('2d', { willReadFrequently: true }));
// The reference's half-blurred edges between paper and ink lean blue. Same response here: only neutral mid-tones shift.
// `k` = strength; the thin grey outlines of the line drawing stay neutral
export function tint(stage, k0 = 1) {
  if (k0 <= 0) return;
  const c = stage.canvas, m = stage.getImageData(0, 0, c.width, c.height), D = m.data;
  for (let k = 0; k < D.length; k += 4) {
    const r = D[k], q = D[k + 1], b = D[k + 2], L = (r + 2 * q + b) / 1020; if (L < .1 || L > .9) continue;
    const ch = Math.max(r, q, b) - Math.min(r, q, b); if (ch > 47) continue;
    const w = (4 * L * (1 - L) - .36) / .64 * (1 - ch / 48) * k0; if (w <= 0) continue; D[k] = r - 18 * w; D[k + 1] = q + 4 * w; D[k + 2] = b + 31 * w;
  }
  stage.putImageData(m, 0, 0);
}
export function hud(stage, f) {
  const label = T.labels.filter((l) => f >= l[0]).pop()[1], end = 1 - cl((f - 408.6) / 1.6) * .75;
  ['FERROWICK — BRAND IDENTITY · 2026', label, 'DESIGNED IN PLAIN CODE', tc(f)].forEach((s, i) => {
    const [x, y, w, h, tx, ty, al] = BOX[i], q = tmp[i], cw = q.canvas.width, ch = q.canvas.height;
    q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, cw, ch); q.scale(S, S); q.font = FONT(8.7); q.letterSpacing = '1.65px'; q.textAlign = al; q.fillStyle = '#fff'; q.fillText(s, tx - x + (al === 'right' ? 1.65 : 0), ty - y);
    const m = q.getImageData(0, 0, cw, ch), b = stage.getImageData(x * S, y * S, cw, ch), M = m.data, B = b.data;
    for (let k = 0; k < M.length; k += 4) {
      const a = M[k + 3] / 255; if (!a) continue;
      const L = (.2126 * B[k] + .7152 * B[k + 1] + .0722 * B[k + 2]) / 255, d = cl((L - .36) / .14), A = a * lerp(.9, .62, d) * end;
      for (let c = 0; c < 3; c++) B[k + c] = lerp(B[k + c], lerp([237, 244, 255][c], [3, 34, 86][c], d), A);
    }
    stage.putImageData(b, x * S, y * S);
  });
}

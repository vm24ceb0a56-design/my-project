// 143-191: "Bring us the daily chaos. We hand back rhythm." Words rise from a mask, letters fall out of line, guides appear, letters snap back, a dot bursts.
import { g, W, H, seg, lerp, key, alpha, F, txt, width, mesh, img, line, layer, rad, lin } from './kit.js';
import { C } from './colors.js';
import { cardOne } from './cards.js';
const A = mesh(C.slog0), B = mesh(C.slog), S = 126, LS = -1.9, FONT = F(400, S), X0 = 124, Y1 = 502, Y2 = 662;
const RISE = [[-.5, 130], [0, 84], [1, 30], [2, 13], [3, 6], [4, 2.5], [5.5, 0]]; // px below the line, frames after a word starts
const pos = (s) => X0 + width(s, FONT, LS);
const L1 = [['Bring', 146], ['us', 147], ['the', 148], ['daily', 149]], L2 = [['We', 162], ['hand', 163], ['back', 164], ['rhythm.', 166]];
function words(f, L, y) { let s = ''; g.save(); g.beginPath(); g.rect(0, y - 150, W, 193); g.clip();
  for (const [w, f0] of L) { const o = f - f0; if (o > -.5) txt(w, pos(s), y + key(o, RISE), FONT, w === 'rhythm.' ? `rgb(${Math.round(lerp(226, 249, seg(f, 166, 172)))},${Math.round(lerp(112, 178, seg(f, 166, 172)))},${Math.round(lerp(50, 60, seg(f, 166, 172)))})` : '#fbfbfa', LS); s += w + ' '; }
  g.restore(); }
// letters of "chaos.": start frame, offset from the final place, final tilt, starting tilt (degrees)
const FALL = [['c', 150.6, -64, 34, 25, 12], ['h', 151.5, 50, 24, -36, -8], ['a', 152.6, 32, -40, 12, 0], ['o', 152.9, 48, 58, 24, 6], ['s', 153.7, 18, -46, 24, 14], ['.', 155, 68, 56, 0, 0]];
const SNAP = [[180.2, 0], [181, .3], [182, .84], [183, .985], [184, 1]];
// While they are out of line the letters never rest: each rocks on its own small loop, about 14 frames a swing (measured in the reel).
// per letter: x size, frame of its right-most point, y size, frame of its lowest point, tilt size, frame of its largest tilt
const ROCK = [[6, 169, 6.5, 162, 8, 167], [5, 163, 7, 167.5, 8, 168], [5, 163.5, 7, 167, 7, 165], [9, 168, 9.5, 165, 9, 158.5], [8, 165, 8, 158.5, 7, 165], [6, 170, 4, 164, 0, 0]], SWING = 14;
const swing = (f, a, f0) => a * Math.cos(2 * Math.PI * (f - f0) / SWING);
function chaos(f) { let s = L1.map((w) => w[0]).join(' ') + ' '; const k = key(f, SNAP);
  for (const [i, [c, f0, dx, dy, r1, r0]] of FALL.entries()) { const x = pos(s), w = width(c, FONT, LS); s += c; const q = seg(f, f0, f0 + 2.4); if (q <= 0) continue;
    const t = 1 - (1 - seg(f, f0, f0 + 11)) ** 2.4, o = lerp(.93, 1, t) * (1 - k), [ax, fx, ay, fy, ar, fr] = ROCK[i], rot = (lerp(r0, r1, t) + swing(f, ar, fr)) * (1 - k) * Math.PI / 180;
    alpha(q, () => { g.save(); g.translate(x + w / 2 + dx * o + swing(f, ax, fx) * (1 - k), Y1 - 34 + dy * o + swing(f, ay, fy) * (1 - k)); g.rotate(rot); txt(c, -w / 2, 34, FONT, '#fbfbfa', LS); g.restore(); }); }
}
const GUIDES = [408, 429, 502, 566, 587, 662];
function guides(f) { GUIDES.forEach((y, i) => { const e = key(f - i * .25, [[172.6, 0], [174, 240], [176, 1500], [178, 2600]]); if (e <= 0) return; g.fillStyle = lin(e - 700, 0, e, 0, [0, 'rgba(238,240,240,.58)'], [1, 'rgba(236,238,238,0)']); g.fillRect(-200, y - 1, Math.min(e, 2500) + 200, 2); });
  alpha(seg(f, 174.5, 177) * .8, () => { for (const y of [502, 662]) { g.strokeStyle = 'rgba(240,190,150,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(X0 - 10, y, 6, 0, 7); g.stroke(); } }); }
const R = [[187.3, 0], [188, 46], [189, 222], [190, 600], [190.9, 1500]];
export function slogan(f) {
  img(A); alpha(seg(f, 150, 162), () => img(B)); const z = lerp(.978, 1, seg(f, 146, 187));
  g.save(); g.translate(960, 540); g.scale(z, z); g.translate(-960, -540); guides(f); words(f, L1, Y1); chaos(f); words(f, L2, Y2); g.restore();
  const r = key(f, R); if (r <= 0) return; const cx = 1064, cy = 597, q = r * 1.1;
  g.fillStyle = rad(cx, cy, q, [0, '#ff6a24'], [.82, '#ff6422'], [.91, 'rgba(255,84,30,.96)'], [.96, 'rgba(246,90,50,.6)'], [1, 'rgba(230,120,100,0)']); g.fillRect(0, 0, W, H);
  layer(() => cardOne(f), () => { g.fillStyle = rad(cx, cy, r, [0, '#000'], [.7, '#000'], [.8, 'rgba(0,0,0,.55)'], [.9, 'rgba(0,0,0,0)']); g.fillRect(0, 0, W, H); }, 1);
}

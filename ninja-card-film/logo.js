// Scene 2 (49-109): the lockup is drawn as thin outlines, then fills letter by letter.
import { g, W, H, at, key, seg, rect, mesh, img, alpha, line, disc, lerp, cl, oCub, sm } from './kit.js';
import { discPath, sailPath, letters, glyph, LW, MW, NAVY, grad } from './brand.js';
import { T } from './timing.js';
let paper; const D = T.draw, FL = T.fill, HGT = 92;
export const buildLogo = () => { paper = mesh(['f2f3f1 f1f3f1 f1f3f1 f2f4f2', 'eff1ee eff1ee eff1ee eff1ee', 'eff1ee eef0ed eef0ed eff1ee']); };
// fill colour of one piece: pale blue at once, then down to navy
const fillAt = (k) => (k < .3 ? grad('#9acfe8', '#76a5d9', k / .3) : k < .62 ? grad('#76a5d9', '#295292', (k - .3) / .32) : grad('#295292', '#051227', sm((k - .62) / .38)));
const PIECE = [[discPath, Math.PI], [sailPath, 2.95]];
const LINE = 'rgba(88,91,95,.41)', LEN = { f: 360, e: 390, r: 260, o: 330, w: 500, i: 150, c: 360, k: 430 }; // outline lengths at 100 px
export function logo(f) {
  img(paper); rect(0, 0, W, H, `rgba(255,255,255,${.72 * (1 - seg(f, 49, 57))})`);
  const s = key(f, T.logoS);
  // construction guides
  const ga = seg(f, 62, 66) * (1 - seg(f, 79, 83)); if (ga > 0) { const w = 341 * s; for (const y of [303, 409]) { g.globalAlpha = ga * .30; g.fillStyle = (() => { const q = g.createLinearGradient(0, 0, 300, 0); q.addColorStop(0, 'rgba(109,120,141,.7)'); q.addColorStop(1, 'rgba(109,120,141,0)'); return q; })(); g.fillRect(0, y, 300, 1); g.globalAlpha = 1; for (const [x, t0] of [[640 - w, 59.6], [640 + w, 62.4]]) alpha(seg(f, t0, t0 + .8) * (1 - seg(f, 82, 85)) * .7, () => disc(x, y, 1.1, '#27324b')); } }
  at(640, 354, HGT * s, () => {
    g.translate(-(LW / 2 - MW / 2), 0);
    PIECE.forEach(([path, len], i) => {
      const p = seg(f, D.mark[i], D.mark[i] + D.markLen[i]), k = seg(f, FL.mark[i], FL.mark[i] + FL.len + .6); if (p <= 0) return;
      if (k > 0) { path(); g.fillStyle = fillAt(k); alpha(seg(k, 0, .1), () => { path(); g.fill(); }); }
      if (k < 1) { g.save(); if (p < 1) g.setLineDash([len * 1.03 * sm(p) + .0001, 99]); path(); g.strokeStyle = LINE; g.lineWidth = .0142; g.globalAlpha *= 1 - k; g.stroke(); g.restore(); }
    });
    letters().forEach(([c, x], i) => {
      const t0 = D.first + i * D.step, p = seg(f, t0, t0 + D.len), k = seg(f, FL.first + i * FL.step, FL.first + i * FL.step + FL.len + .8); if (p <= 0) return;
      glyph(x, (u) => {
        if (k > 0) alpha(seg(k, 0, .12), () => { g.fillStyle = fillAt(k); g.fillText(c, 0, 0); });
        if (k < 1) { g.save(); if (p < 1) g.setLineDash([LEN[c] * p + .001, 9999]); g.strokeStyle = LINE; g.lineWidth = .0140 / u; g.lineJoin = 'round'; g.globalAlpha *= 1 - k; g.strokeText(c, 0, 0); g.restore(); }
      });
    });
  });
}

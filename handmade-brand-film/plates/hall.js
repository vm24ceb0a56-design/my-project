// A wide dark screen in an underground hall, with two people passing as soft silhouettes. 1280 px coordinates of reference frame 630.
import { poly, box, line, lin, rad, text } from '../kit.js';
import { plate, lay } from '../tex.js';
import { lockup, WINDOW, CRAFT, SITE } from '../brand.js';

export const hall = plate('hall', [-150, -120, 2070, 1200], 1.25, (g) => {
  g.save(); g.scale(1.5, 1.5); const X0 = -100, X1 = 1380, w = X1 - X0;
  box(g, X0, -80, w, 900, '#0c0c0d'); box(g, X0, -80, w, 90, '#1c1b20');
  box(g, X0, 24, w, 58, lin(g, 0, 24, 0, 82, [[0, '#0f0f11'], [1, '#17161a']])); g.fillStyle = rad(g, 470, 22, 190, [[0, 'rgba(190,188,200,.22)'], [.5, 'rgba(150,148,160,.07)'], [1, 'rgba(150,148,160,0)']]); g.fillRect(200, 22, 560, 60);
  g.filter = 'blur(7px)'; box(g, X0, 10, w, 14, 'rgba(210,208,222,.2)'); g.filter = 'none';
  box(g, X0, 11, w, 10, lin(g, 0, 11, 0, 21, [[0, '#4f4e54'], [.6, '#67656d'], [1, '#3e3d43']])); for (let x = -66; x < 1400; x += 128.5) { box(g, x + 26, 9, 3, 9, '#141416'); poly(g, [[x + 4, 14], [x + 26, 17], [x + 26, 20], [x + 4, 20]], 'rgba(225,224,236,.7)'); }
  box(g, X0, 82, w, 52, lin(g, 0, 82, 0, 134, [[0, '#1d1d1d'], [.8, '#1a1a1a'], [1, '#101011']])); box(g, X0, 81, w, 1.4, 'rgba(0,0,0,.7)');
  // Slatted side walls.
  const slats = (x, wd, k) => { for (let i = -1; i < 12; i++) { const y = 114 + i * 60.6; box(g, x, y, wd, 60.6, lin(g, 0, y, 0, y + 60, [[0, `rgba(44,44,47,${k})`], [1, `rgba(26,26,28,${k})`]])); box(g, x, y - 2, wd, 2.4, `rgba(168,170,178,${k * .85})`); box(g, x, y + .6, wd, 3, 'rgba(0,0,0,.7)'); } };
  slats(X0, 176, 1); slats(1152, 230, .8); box(g, X0, 82, w, 52, lin(g, 0, 82, 0, 134, [[0, '#1c1c1d'], [1, '#111112']]));
  box(g, X0, 430, 180, 400, lin(g, 0, 430, 0, 640, [[0, 'rgba(8,8,9,0)'], [1, 'rgba(8,8,9,.92)']])); box(g, 1150, 420, 240, 400, lin(g, 0, 420, 0, 620, [[0, 'rgba(8,8,9,0)'], [1, 'rgba(8,8,9,.92)']]));
  // The screen.
  box(g, 74, 132, 1080, 500, '#09090a'); box(g, 74, 132, 1080, 3, '#2b2b2e'); box(g, 74, 132, 3, 500, '#26262a'); box(g, 1151, 132, 3, 500, '#202024');
  const S = lin(g, 90, 146, 1140, 624, [[0, '#1a1a1b'], [.5, '#171717'], [1, '#121213']]); box(g, 90, 146, 1056, 478, S);
  g.save(); g.beginPath(); g.rect(804, 146, 257, 478); g.clip(); box(g, 804, 146, 257, 478, lin(g, 804, 0, 1061, 0, [[0, '#202225'], [1, '#1c1c1f']]));
  g.translate(932.5 - 50 * 4.6, 385 - 66 * 4.6); g.scale(4.6, 4.6); g.fillStyle = '#131315'; g.fill(WINDOW); g.restore();
  g.save(); g.globalAlpha = .5; for (let y = 147; y < 624; y += 3) box(g, 90, y, 1056, 1, 'rgba(0,0,0,.34)'); g.restore();
  g.save(); g.shadowColor = 'rgba(230,235,226,.35)'; g.shadowBlur = 8;
  lockup(g, 134, 206, 31, '#e9ece4'); text(g, ['DOORS OPEN ON', 'SLOWER, WARMER', 'LIVING.'], 417, 215, 15.6, 640, '#eceee8', { ls: -.025, lh: 1.0 }); text(g, CRAFT, 415, 506, 42, 430, '#e9ece4', { ls: -.03, lh: .955 }); text(g, SITE, 134, 587, 17.4, 640, '#e6e8e2', { ls: -.03 }); g.restore();
  box(g, X0, 632, w, 200, lin(g, 0, 632, 0, 820, [[0, '#191718'], [.35, '#151415'], [1, '#0a0a0b']])); box(g, 74, 629, 1080, 2, '#2a2a2d'); line(g, [[294, 640], [294, 720]], 'rgba(0,0,0,.6)', 1.5);
  lay(g, 'fine', .12, 'overlay', 1); g.restore();
});
// Passers-by, drawn live so they can walk.
export function passer(g, x, y, s, flip = 1) {
  g.save(); g.translate(x, y); g.scale(s * flip, s); g.fillStyle = '#060607'; g.beginPath(); g.ellipse(0, 0, 40, 44, .1, 0, 6.3); g.fill(); g.beginPath(); g.roundRect(-47, -40, 88, 30, 16); g.fill();
  g.beginPath(); g.moveTo(-22, 34); g.bezierCurveTo(-70, 66, -106, 110, -112, 200); g.lineTo(-118, 520); g.lineTo(150, 520); g.bezierCurveTo(150, 420, 104, 330, 66, 240); g.bezierCurveTo(58, 140, 48, 74, 22, 34); g.closePath(); g.fill(); g.restore();
}

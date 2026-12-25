// A framed pass. Where the reel shows a portrait, this one shows a linen overshirt on a tailor's stand. 1280 px coordinates of reference frame 1010.
import { poly, box, line, lin, rad, rr, text } from '../kit.js';
import { plate, lay } from '../tex.js';
import { PERSON, ROLE } from './cards.js';

const path = (g, d, c) => { const p = new Path2D(d); if (c) { g.fillStyle = c; g.fill(p); } return p; };
function shirt(g) {
  // Stand: a turned walnut post with a ball finial, stacked discs and a brass ring.
  const wood = lin(g, 612, 0, 744, 0, [[0, '#24160f'], [.3, '#6a4630'], [.55, '#46301f'], [1, '#180e09']]), disc = (y, w, h) => { rr(g, 678 - w / 2, y, w, h, h * .45, wood); line(g, [[678 - w / 2 + 5, y + 2.4], [678 + w / 2 - 14, y + 2.4]], 'rgba(255,214,170,.28)', 1.4); };
  g.fillStyle = rad(g, 664, 26, 66, [[0, '#8a6045'], [.3, '#5a3a26'], [1, '#1c110b']]); g.beginPath(); g.arc(678, 40, 40, 0, 6.3); g.fill(); disc(77, 58, 13); disc(88.5, 122, 22); disc(109, 96, 16); disc(123, 128, 29); disc(150.5, 84, 14);
  box(g, 644, 163, 68, 8, lin(g, 644, 0, 712, 0, [[0, '#7a5a2c'], [.4, '#e2be7a'], [1, '#6d4f26']])); box(g, 648, 171, 60, 130, wood); path(g, 'M604 214C640 196 716 196 752 214L752 300L604 300Z', lin(g, 604, 0, 752, 0, [[0, '#6e6358'], [.4, '#b9ad9d'], [1, '#5e544a']]));
  // Rust tee, then the open overshirt.
  const tee = path(g, 'M632 250C660 292 700 292 724 250L740 540L612 540Z', lin(g, 626, 0, 736, 0, [[0, '#87412d'], [.4, '#ab5a3e'], [1, '#8f4630']])); g.save(); g.clip(tee); lay(g, 'cloth', .3, 'overlay', .6); g.filter = 'blur(6px)'; poly(g, [[690, 300], [722, 280], [726, 540], [706, 540]], 'rgba(70,26,16,.5)'); g.filter = 'none'; g.restore(); g.strokeStyle = '#7b3825'; g.lineWidth = 5; g.beginPath(); g.moveTo(640, 262); g.quadraticCurveTo(680, 304, 718, 262); g.stroke();
  const cloth = lin(g, 440, 200, 900, 540, [[0, '#cdbfae'], [.3, '#e8ddd0'], [.62, '#e0d5c6'], [1, '#c3b5a3']]);
  const L = path(g, 'M622 212C600 240 540 268 502 292C474 312 462 380 446 452C438 490 434 520 434 542L640 542C640 460 648 380 648 300C640 268 626 240 622 212Z', cloth), R = path(g, 'M736 212C756 240 812 262 848 284C878 304 886 370 898 440C904 480 906 516 906 542L716 542C716 470 722 380 722 306C728 270 736 240 736 212Z', cloth);
  for (const [p, dir] of [[L, 1], [R, -1]]) { g.save(); g.clip(p); lay(g, 'slub', .55, 'overlay', .7); g.filter = 'blur(9px)'; const X = (x) => (dir > 0 ? x : 1352 - x); [[[512, 330], [500, 440], [494, 560], 14, .3], [[590, 300], [570, 420], [580, 560], 10, .2], [[540, 290], [610, 330], [636, 420], 9, .16]].forEach(([a, b, c, w, k]) => { g.strokeStyle = `rgba(96,76,58,${k})`; g.lineWidth = w; g.beginPath(); g.moveTo(X(a[0]), a[1]); g.quadraticCurveTo(X(b[0]), b[1], X(c[0]), c[1]); g.stroke(); }); g.strokeStyle = 'rgba(255,252,244,.4)'; g.lineWidth = 12; g.beginPath(); g.moveTo(X(550), 320); g.quadraticCurveTo(X(536), 430, X(540), 560); g.stroke(); g.filter = 'none'; g.strokeStyle = 'rgba(110,90,72,.55)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(X(512), 302); g.quadraticCurveTo(X(520), 420, X(504), 542); g.stroke(); g.restore(); }
  line(g, [[646, 312], [636, 542]], 'rgba(110,90,72,.5)', 1.6); line(g, [[624, 312], [612, 542]], 'rgba(110,90,72,.4)', 1.4); line(g, [[738, 312], [736, 542]], 'rgba(110,90,72,.4)', 1.4);
  path(g, 'M622 210C606 224 594 244 588 262L640 306C652 286 650 262 640 246Z', '#eee5d9'); path(g, 'M736 210C752 224 764 240 772 260L726 304C716 282 716 262 722 246Z', '#e6dccf'); g.strokeStyle = 'rgba(110,90,72,.55)'; g.lineWidth = 1.5; g.stroke(new Path2D('M588 262L640 306C652 286 650 262 640 246')); g.stroke(new Path2D('M772 260L726 304C716 282 716 262 722 246'));
  [[640, 293], [631, 385], [624, 486]].forEach(([x, y]) => { g.fillStyle = 'rgba(60,44,34,.4)'; g.beginPath(); g.arc(x + 1.5, y + 2, 8, 0, 6.3); g.fill(); g.fillStyle = '#26201d'; g.beginPath(); g.arc(x, y, 7.4, 0, 6.3); g.fill(); g.strokeStyle = '#5b4f48'; g.lineWidth = 1.2; g.stroke(); g.fillStyle = '#8d8078'; g.fillRect(x - 2.5, y - 1, 1.6, 1.6); g.fillRect(x + 1.2, y - 1, 1.6, 1.6); });
}
export const idcard = plate('idcard', [-60, -60, 1980, 1140], 1.4, (g) => {
  g.save(); g.scale(1.5, 1.5); box(g, -40, -40, 1360, 800, '#0b0a0c');
  box(g, 384, -40, 50, 800, lin(g, 384, 0, 434, 0, [[0, '#17171b'], [.08, '#3a3a42'], [.16, '#1d1d21'], [.34, '#55555c'], [.7, '#4b4b52'], [.9, '#26262b'], [1, '#101013']])); box(g, 366, -40, 3, 800, '#1b1b1f'); box(g, 926, -40, 54, 800, lin(g, 926, 0, 980, 0, [[0, '#1b1b1f'], [.2, '#3f4048'], [.32, '#a9abb8'], [.6, '#8d909c'], [.86, '#5a5c68'], [1, '#17171b']]));
  box(g, 433, -40, 494, 584, lin(g, 433, 0, 927, 300, [[0, '#eff2ef'], [.6, '#f0f3f1'], [1, '#e3e7ea']])); g.save(); g.beginPath(); g.rect(433, -40, 494, 583); g.clip(); shirt(g); g.restore();
  box(g, 433, 543, 494, 220, lin(g, 433, 0, 927, 0, [[0, '#ffffff'], [.8, '#fdfffc'], [1, '#e6e9ec']])); box(g, 921, -40, 8, 800, lin(g, 921, 0, 929, 0, [[0, 'rgba(20,20,26,0)'], [1, 'rgba(20,20,26,.7)']]));
  text(g, PERSON, 466, 624, 69, 350, '#141416', { ls: -.03 }); text(g, ROLE, 467, 682, 33.5, 350, '#1d1d20', { ls: -.02 }); g.restore();
});

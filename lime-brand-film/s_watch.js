// Frames 728-786: the card grows into the face of a wrist device; a tagline appears; dark wipes in from the left.
import { g, W, H, WARM, key, keys, seg, cl, smooth, full, box, group, clip, lin, rad, line, fit, txt, font, plate, wipe, fillPoly, alpha, grain } from './kit.js';
import { lockup } from './brand.js';
import { tableTop } from './s_box.js';
import * as T from './times.js';
const FACE = [212, -200, 762, -200, 632, 524, 89, 524, 114]; // laid out at frame 760
function face(v) { const [ax, ay, bx, by, cx, cy, dx, dy, r] = v; g.beginPath(); g.moveTo((ax + bx) / 2, ay); g.arcTo(bx, by, cx, cy, r); g.arcTo(cx, cy, dx, dy, r * 1.22); g.arcTo(dx, dy, ax, ay, r); g.arcTo(ax, ay, bx, by, r); g.closePath(); }
const path = (d) => new Path2D(d), P = (d, c) => { g.fillStyle = c; g.fill(path(d)); };

function shelf() {
  box(lin(0, 0, 170, 0, [0, '#fbf8ff'], [1, '#e6e2ea']), -60, -60, 300, 351);
  box(lin(0, -40, 0, 297, [0, '#3e2828'], [.18, '#6d4e4c'], [.42, '#b39b99'], [.68, '#eadad7'], [.9, '#fdf6f3'], [1, '#e8d8d4']), 780, -60, 620, 357);
  box(lin(1080, 0, 1300, 0, [0, 'rgb(120 92 92 / 0)'], [1, 'rgb(120 92 92 / .24)']), 1080, -60, 320, 357); box(rad(890, 260, 170, [0, 'rgb(255 255 255 / .9)'], [1, 'rgb(255 255 255 / 0)']), 780, 60, 300, 237);
  g.drawImage(stone(0), -60, -60, 240, 350); g.drawImage(stone(1), 780, -60, 620, 356);
}
const stones = []; // cool grain on the left slab, warm drifting patches on the right one
const stone = (i) => (stones[i] ||= i ? grain(1240, 712, 210, 5, .57, '#8d7576', 2.2) : grain(480, 700, 120, 9, .5, '#a7a3b4', 2));
const STRAP = 'M842.7 297 C853 340 854 392 849 441 C844 476 838 490 834 508 C826 540 820 568 821.8 594 C824 616 826 630 832 643 C840 660 850 672 862 680 C884 696 916 714 948 714 C986 714 1030 700 1071 673 C1110 646 1150 604 1165 580 C1186 545 1196 480 1203 419 C1210 370 1218 330 1222 297Z';
function strapBack() {
  // far half of the strap: two dark slivers with warm rims
  P('M834 640 C824 672 812 700 798 740 L905 740 L862 680Z', '#1a0e10'); P('M1140 297 L1246 297 C1240 420 1214 560 1156 740 L960 740 L1165 580Z', lin(1150, 0, 1246, 0, [0, '#050102'], [.5, '#0a0405'], [.8, '#2a1a1c'], [1, '#3c2828']));
  g.strokeStyle = '#a9806f'; g.lineWidth = 2.2; g.stroke(path('M1246 298 C1240 420 1214 560 1158 726')); g.stroke(path('M831 646 C822 672 812 696 800 724'));
  P(STRAP, lin(0, 297, 0, 714, [0, '#cfc3c2'], [.16, '#c9bab9'], [.36, '#ab9999'], [.56, '#927e81'], [.8, '#8d787b'], [.92, '#c0abab'], [1, '#dccac7']));
  group(() => {
    g.clip(path(STRAP));
    g.filter = 'blur(26px)'; g.beginPath(); g.ellipse(987, 545, 120, 98, -.7, 0, 7); g.fillStyle = 'rgb(82 62 68 / .55)'; g.fill(); // hollow round the disc
    P('M1260 280 L1192 280 C1186 400 1150 440 1112 500 C1086 556 1073 615 1049 672 L1095 730 L1260 640Z', 'rgb(44 30 36 / .8)'); // the side turning away
    P('M806 440 C800 600 830 690 930 730 L900 690 C850 650 838 590 846 470Z', 'rgb(226 208 206 / .75)'); g.filter = 'none';
    g.filter = 'blur(6px)'; g.strokeStyle = 'rgb(8 2 5 / .9)'; g.lineWidth = 26; g.stroke(path('M1222 280 C1216 400 1206 500 1178 572 C1150 624 1100 672 1040 702 C1010 714 980 722 950 726')); // black fold along the edge
    g.filter = 'blur(3px)'; g.strokeStyle = 'rgb(150 126 124 / .42)'; g.lineWidth = 5; g.stroke(path('M1204 290 C1200 400 1190 490 1162 560 C1138 606 1100 644 1062 668')); g.filter = 'none';
  });
  g.strokeStyle = '#e2b8a2'; g.lineWidth = 2.2; g.stroke(path('M842.7 297 C853 340 854 392 849 441 C844 476 838 490 834 508 C826 540 820 568 821.8 594 C824 616 826 630 832 643 C840 660 850 672 862 680'));
  const disc = (d) => { g.beginPath(); g.ellipse(987, 541, 90.5 + d, 71.5 + d, -.76, 0, 7); };
  g.filter = 'blur(1.5px)'; disc(2.6); g.fillStyle = '#4a4048'; g.fill(); g.filter = 'none'; disc(0); g.fillStyle = lin(905, 545, 1072, 520, [0, '#fffaf6'], [.5, '#ffffff'], [.8, '#fff2f4'], [1, '#fffafa']); g.fill();
}
const CASE = 'M172 -60 L166 0 C140 150 104 300 92 400 C86 480 120 540 188 566 C300 574 500 574 610 570 C700 552 760 480 790 392 C812 300 830 200 842 118 L850 -60Z';
// left edge leaves the case at its lower left, right edge ends in a rounded lug beside the case
const LUG = 'M140 530 C156 560 186 588 212 614 C244 648 264 692 284 740 L668 740 C660 706 651 668 654 632 C657 606 674 590 692 568 C704 553 716 545 719 535 C721 526 712 524 700 527 L640 540 L200 530Z';
function body() {
  // strap in front, then the case; the strap starts under the case so nothing sticks out but its rounded lug on the right
  P(LUG, lin(640, 0, 722, 0, [0, '#cbbcbd'], [.5, '#a89496'], [1, '#d8c2bd']));
  group(() => {
    g.clip(path(LUG)); box(lin(0, 604, 0, 730, [0, '#d3cbd6'], [.45, '#ece6ec'], [1, '#ffffff']), 100, 560, 552, 180);
    g.filter = 'blur(9px)'; P('M640 560 C632 620 626 680 640 750 L690 750 L672 560Z', 'rgb(150 128 132 / .75)'); P('M190 610 C240 660 262 700 280 750 L250 750 L180 620Z', 'rgb(255 255 255 / .9)'); g.filter = 'none';
    P('M130 520 L160 566 C190 590 226 608 262 610 L560 611 C616 608 648 590 668 566 L668 520Z', lin(150, 0, 672, 0, [0, '#dfe3ec'], [.14, '#ffffff'], [.72, '#fff8f6'], [.9, '#b7a5a6'], [1, '#b2a0a2']));
  });
  P(CASE, '#060102');
  group(() => {
    g.clip(path(CASE)); g.filter = 'blur(20px)';
    P('M838 210 C822 330 800 420 764 480 C730 530 690 552 640 566 L640 540 C690 510 712 470 722 430 C742 400 800 300 812 210Z', 'rgb(150 126 126 / .62)'); P('M790 392 C764 474 712 548 610 574 L590 556 C660 540 720 480 740 430Z', 'rgb(206 184 182 / .5)');
    g.filter = 'blur(6px)'; P('M150 540 C230 556 520 556 610 548 L640 580 L150 580Z', 'rgb(112 96 100 / .85)'); g.filter = 'none';
  });
  g.strokeStyle = lin(0, 0, 0, 560, [0, '#8c96a4'], [.5, '#dfe6ec'], [1, '#aab2be']); g.lineWidth = 3.4; g.stroke(path('M161 -60 L158 0 C134 150 98 300 90 400 C84 476 118 540 186 567'));
  line(764, 420, 786, 424, 'rgb(0 0 0 / .5)', 2);
  // side pusher
  P('M800 -60 L880 -60 C900 0 902 60 884 104 L838 112 C800 90 790 40 800 -60Z', '#0d0405'); for (let i = 0; i < 9; i++) line(806 + i * 1.1, -20 + i * 13, 830 + i * 1.6, -24 + i * 13, `rgb(210 180 178 / ${.16 + .05 * (i % 3)})`, 4); P('M846 -60 L884 -60 C900 0 900 60 884 100 L850 104 C858 50 858 0 846 -60Z', '#030001');
  g.filter = 'blur(1.4px)'; g.beginPath(); g.ellipse(690, 439, 9, 25, .24, 0, 7); g.fillStyle = '#fff'; g.fill(); g.filter = 'none';
}
const glass = () => { face(FACE); g.fillStyle = lin(150, 0, 700, 400, [0, '#fcff55'], [1, WARM]); g.fill(); P('M138 494 C160 512 180 520 206 521 L200 525 C176 527 152 520 138 494Z', '#fffff2'); };
function tagline(a) {
  alpha(a, () => { const c = '#1d2209'; fit('The current under', 194, 598, 320, 33, 480, c, 'Inter', 'italic'); fit('every story.', 262, 512, 366, 33, 480, c, 'Inter', 'italic'); });
  alpha(a, () => ['Voldra carries small signals to large rooms, from the', 'first rehearsal to the last encore, and keeps every', 'spark on its way.'].forEach((s, i) => txt(s, 372, 406 + i * 20, font(460, 12.4), '#6b6400', 'center')));
}
export function watch(f) {
  full('#020001'); if (f < 730.4) tableTop(f);
  const [sx, sy, tx, ty] = keys(f, T.CAM_WATCH), grown = f >= 741;
  if (f > T.WATCH_LIGHT[0]) {
    group(() => { g.translate(tx, ty); g.scale(sx, sy); g.drawImage(plate('watch', 1400, 860, 2, () => { g.translate(60, 60); box('#060102', -60, -60, 1400, 860); shelf(); strapBack(); body(); glass(); }), -60, -60, 1400, 860); tagline(f < 740 ? 1 : smooth(seg(f, ...T.TAGLINE))); });
    if (f < 743) { const q = g.createLinearGradient(0, 0, W, 0); for (let i = 0; i <= 8; i++) { const lag = i / 8 * 2.3; q.addColorStop(i / 8, `rgb(2 0 1 / ${1 - smooth(seg(f, T.WATCH_LIGHT[0] + lag, T.WATCH_LIGHT[1] + lag))})`); } full(q); }
  }
  if (!grown) { face(keys(f, T.CARD_WATCH)); g.fillStyle = WARM; g.fill(); }
  const w = keys(f, T.WORD_WATCH);
  group(() => { if (grown) { const [a, b, c, d] = keys(741, T.CAM_WATCH); g.translate(tx, ty); g.scale(sx, sy); g.scale(1 / a, 1 / b); g.translate(-c, -d); } lockup(w[0], w[1], w[2], w[3], '#0c0d05', { shear: w[4] }); });
  if (f > 775.5) wipe(key(f, T.WIPE_DUSK), .65, 95, '#060105');
}

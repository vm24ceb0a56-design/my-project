// An invented headset, "Halo One": dark glass front, fabric seal, side bands. Drawn once; 470 x 350 units at (400, 20).
import { layer, hash } from '../kit.js';
const P = (d) => new Path2D(d), K = 3;
export function visorSheet() {
  const g = layer(470 * K, 350 * K); g.scale(K / 4, K / 4); const lin = (x0, y0, x1, y1, ...c) => { const q = g.createLinearGradient(x0, y0, x1, y1); c.forEach(([p, v]) => q.addColorStop(p, v)); return q; }, soft = (blur, f) => { g.save(); g.filter = `blur(${blur * K / 4}px)`; f(); g.restore(); };
  for (const m of [0, 1]) { // side bands, then the fabric seal on each side
    g.save(); if (m) { g.translate(1864, 0); g.scale(-1, 1); } const d = m ? .72 : 1, grey = (v) => `rgb(${v * d} ${v * d * .985} ${v * d * .985})`;
    g.fillStyle = lin(75, 0, 135, 0, [0, grey(40)], [.25, grey(96)], [1, grey(58)]); g.fill(P('M75 1300 V1040 C75 975 100 945 135 948 V1310 Z'));
    g.fillStyle = lin(130, 0, 206, 0, [0, grey(48)], [.35, grey(104)], [.58, grey(120)], [.72, grey(212)], [.95, grey(150)], [1, grey(60)]); g.fill(P('M140 780 L206 850 C200 1000 196 1150 192 1320 H138 C128 1100 130 940 140 780 Z'));
    g.save(); g.clip(P('M200 850 C300 890 430 880 560 790 L780 640 L780 700 L560 860 L548 1030 L400 1100 C330 1140 260 1165 210 1180 C190 1080 190 960 200 850 Z')); g.fillStyle = lin(190, 900, 600, 960, [0, grey(80)], [.3, grey(66)], [.8, grey(36)], [1, grey(16)]); g.fillRect(180, 600, 640, 640);
    g.strokeStyle = 'rgb(0 0 0 / .32)'; g.lineWidth = 3; for (let i = -40; i < 110; i++) { g.beginPath(); g.moveTo(180, 700 + i * 11); g.lineTo(800, 520 + i * 11 + 330); g.stroke(); } g.fillStyle = lin(0, 1020, 0, 1190, [0, 'rgb(0 0 0 / 0)'], [1, 'rgb(0 0 0 / .4)']); g.fillRect(180, 1000, 640, 200); g.restore();
    g.fillStyle = lin(548, 800, 800, 900, [0, grey(20)], [.6, grey(11)], [1, grey(2)]); g.fill(P('M560 870 L760 700 L932 700 L932 876 C880 880 860 960 790 985 L675 1010 L548 1030 Z'));
    g.fillStyle = lin(200, 1180, 660, 1010, [0, grey(26)], [.5, grey(34)], [1, grey(22)]); const pad = P('M205 1185 C330 1150 430 1090 548 1035 L640 1008 C672 1000 684 1030 650 1056 C560 1110 440 1165 340 1212 C290 1230 230 1215 205 1185 Z'); g.fill(pad);
    g.strokeStyle = lin(230, 0, 690, 0, [0, grey(30)], [.4, grey(74)], [1, grey(112)]); g.lineWidth = 5; g.stroke(P('M250 1218 C300 1228 330 1216 400 1184 C500 1138 580 1096 650 1056 C672 1040 674 1020 664 1008')); g.restore();
  }
  soft(8, () => { g.fillStyle = '#2b2b2b'; g.fill(P('M850 890 C870 850 890 830 930 832 L932 870 C890 880 880 910 850 940 Z')); });
  // the frame under the glass, with slits for sound
  g.fillStyle = lin(150, 800, 1720, 800, [0, '#6e6a6a'], [.2, '#5a5757'], [.38, '#2a2929'], [.5, '#0a0a0a'], [.62, '#474747'], [.8, '#262626'], [1, '#1a1a1a']); g.fill(P('M112 730 C150 800 260 830 420 770 C600 700 760 560 940 490 C1100 520 1240 680 1420 760 C1560 820 1700 800 1752 730 C1740 800 1700 850 1650 868 C1480 890 1330 830 1200 740 C1100 670 1010 590 932 580 C840 590 740 680 620 770 C480 870 300 900 190 850 C140 820 118 780 112 730 Z'));
  g.fillStyle = '#0b0a0c'; for (let i = 0; i < 9; i++) for (const s of [0, 1]) { g.save(); if (s) { g.translate(1864, 0); g.scale(-1, 1); g.globalAlpha = .7; } g.translate(196 + i * 29, 838 + 10 * Math.sin(i / 3) - i * i * .75); g.rotate(-.12 - i * .03); g.beginPath(); g.roundRect(-6, -17, 12, 40, 6); g.fill(); g.restore(); }
  for (const [x, r] of [[562, -.5], [1300, .55]]) { g.save(); g.translate(x, 742); g.rotate(r); g.fillStyle = '#0a0a10'; g.strokeStyle = '#3a3a3e'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, 60, 38, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
  // the glass itself
  const glass = P('M112 720 C96 640 118 520 220 400 C380 220 640 142 932 142 C1230 142 1480 220 1646 400 C1746 520 1770 640 1752 720 C1720 810 1600 800 1460 730 C1260 630 1100 480 1000 480 C900 470 760 640 560 720 C360 800 150 830 112 720 Z');
  g.fillStyle = lin(0, 142, 0, 800, [0, '#0b0b10'], [1, '#020202']); g.fill(glass); g.save(); g.clip(glass);
  soft(26, () => { g.strokeStyle = 'rgb(120 120 124 / .75)'; g.lineWidth = 60; g.stroke(P('M960 520 C1060 560 1160 660 1290 740')); }); 
  const band = P('M168 668 C156 560 200 460 300 370 C450 220 700 150 932 148 C1170 150 1420 220 1572 370 C1670 460 1714 570 1700 668 C1560 610 1430 500 1300 390 C1180 290 1060 250 932 250 C800 250 690 300 570 400 C450 500 320 590 210 660 C190 672 174 676 168 668 Z');
  soft(7, () => { g.fillStyle = lin(160, 640, 1710, 640, [0, '#a5aed0'], [.12, '#98a3ce'], [.27, '#8d8fbd'], [.42, '#a4a4d2'], [.52, '#8d95be'], [.68, '#7886ac'], [.85, '#7f8aac'], [1, '#6f7ca4']); g.fill(band); });
  soft(16, () => { g.strokeStyle = 'rgb(224 226 250 / .5)'; g.lineWidth = 16; g.stroke(P('M260 380 C440 220 680 160 932 158 C1190 160 1420 230 1590 380')); }); g.restore();
  g.strokeStyle = lin(100, 0, 1760, 0, [0, '#8d8a8c'], [.15, '#a5a2aa'], [.3, '#23232a'], [.7, '#23232a'], [.88, '#8d8a92'], [1, '#56545a']); g.lineWidth = 4; g.stroke(P('M112 720 C96 640 118 520 220 400 C380 220 640 142 932 142 C1230 142 1480 220 1646 400 C1746 520 1770 640 1752 720'));
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = lin(0, 1150, 0, 1330, [0, '#000'], [1, 'rgb(0 0 0 / 0)']); g.fillRect(0, 0, 1880, 1400); g.globalCompositeOperation = 'source-over'; return g.c;
}

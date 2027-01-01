// Right half of the dock shot: a tote bag on a dark railing with wire mesh. Drawn once; origin = left edge of the panel at the icon's height, in dock units.
import { g, canvas, on, lin, poly, line, F, WM, txt, img } from './kit.js';
import { NAME, mark } from './logo.js';
const U = 1 / .536, PW = 940, PH = 1080, SS = 1.1; // drawn in the pixels of frame 142 (panel 986..1920 wide, icon height 538)
const IMG = (() => { const c = canvas(PW * SS, PH * SS), x = c.getContext('2d'); on(x, () => { g.scale(SS, SS); g.translate(-986, 0);
  g.fillStyle = '#05101f'; g.fillRect(980, 0, 960, 1080); poly([[980, 160], [1420, 160], [1300, 300], [980, 260]], '#1a2532'); poly([[1700, 160], [1920, 120], [1920, 290], [1640, 300]], '#152030');
  const bar = (y, h, x0 = 980, x1 = 1920) => { g.fillStyle = lin(0, y, 0, y + h, [0, '#dfeaf2'], [.18, '#b9cbdb'], [.5, '#8aa1b6'], [1, '#41546a']); g.fillRect(x0, y, x1 - x0, h); };
  const mesh = (x0, y0, x1, y1) => { g.fillStyle = '#06101c'; g.fillRect(x0, y0, x1 - x0, y1 - y0); for (let v = y0 + 8; v < y1; v += 22) line(x0, v, x1, v + 1, '#93a6b8', 4); for (let u = x0 + 6; u < x1; u += 21) { line(u, y0, u - 2, y1, '#8597a9', 5); for (let v = y0 + 8; v < y1; v += 22) { g.fillStyle = '#d8e4ec'; g.fillRect(u - 4, v - 3, 7, 6); } } };
  bar(112, 40); bar(300, 82); line(1220, 170, 1220, 302, '#c4d2de', 7); line(1842, 170, 1842, 302, '#c4d2de', 7); mesh(980, 412, 1300, 630); mesh(1690, 412, 1920, 560); bar(634, 24, 980, 1300); mesh(980, 670, 1300, 890); bar(900, 34, 980, 1300); g.fillStyle = lin(0, 940, 0, 1080, [0, '#7d93a8'], [1, '#93a8ba']); g.fillRect(980, 940, 450, 140);
  g.fillStyle = '#02060f'; g.fillRect(1700, 570, 220, 510); bar(636, 22, 1800, 1920); bar(908, 20, 1840, 1920); bar(28, 30, 1466, 1540);
  // handles
  g.lineCap = 'round'; const strap = (o, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(1406 + o, 400); g.bezierCurveTo(1440 + o, 240, 1450 + o * .6, 60, 1496, 60); g.bezierCurveTo(1545 - o * .6, 60, 1565 - o, 240, 1580 - o, 400); g.stroke(); };
  strap(34, '#5f7386', 30); strap(0, '#dfe8ec', 28); strap(-6, '#ffffff', 6); strap(11, '#8c9eab', 5);
  // bag
  const body = [[1286, 392], [1696, 386], [1722, 990], [1700, 1002], [1300, 994], [1284, 980]]; g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; g.shadowOffsetX = 20; poly(body, lin(0, 386, 0, 1000, [0, '#d08a57'], [.12, '#c48b62'], [.3, '#a79a90'], [.55, '#8f9aa0'], [.74, '#a59488'], [.9, '#c98c60'], [1, '#d59058'])); g.restore();
  g.save(); poly(body); g.clip(); const fold = (pts, c, b) => { g.filter = `blur(${b}px)`; poly(pts, c); g.filter = 'none'; };
  fold([[1400, 400], [1470, 400], [1420, 760], [1380, 990], [1350, 990], [1390, 700]], 'rgba(240,244,246,.55)', 16); fold([[1560, 420], [1600, 420], [1640, 700], [1700, 940], [1660, 950], [1600, 700]], 'rgba(240,240,240,.4)', 16); fold([[1290, 420], [1330, 420], [1316, 990], [1286, 990]], 'rgba(70,52,44,.45)', 12); fold([[1480, 420], [1540, 420], [1560, 700], [1500, 960], [1470, 800]], 'rgba(60,60,70,.32)', 18);
  fold([[1670, 420], [1700, 420], [1724, 980], [1690, 980]], 'rgba(50,34,28,.5)', 10); fold([[1340, 900], [1480, 850], [1660, 880], [1690, 940], [1400, 960]], 'rgba(120,66,40,.45)', 16); line(1288, 436, 1700, 430, 'rgba(110,60,34,.55)', 3); line(1290, 442, 1700, 436, 'rgba(255,214,170,.35)', 2); g.restore();
  g.save(); g.translate(1330, 712); g.rotate(-.006); mark(22, -20, 25, 'rgba(238,240,242,.75)'); txt(NAME, 62, 0, WM(700, 78), 'rgba(250,250,252,.97)', -1); g.restore();
}); return c; })();
export const drawTote = () => { img(IMG, 0, -538 * U, PW * U, PH * U); };

// The wall's brand pieces, each drawn flat at 1280 x 720.
import { g, WARM, box, group, clip, rr, lin, rad, line, fit, txt, font, fillPoly, poly, hash } from './kit.js';
import { lockup, mark, CHAIN } from './brand.js';
import { PICS, vase, plume, bowl } from './still.js';
import { cinemaPlate } from './s_cinema.js';
import { stage } from './s_box.js';
import { quad } from './warp.js';
export const TW = 1280, TH = 720;
const INKY = '#0b0708', NAVY = '#1f3d50', GREY = '#8ea0ac', PAPER = '#fdfcff';
const paper = (c = PAPER) => box(lin(0, 0, TW, TH, [0, c], [.7, '#ffffff'], [1, '#f1f1f6']), 0, 0, TW, TH);
const title = (a, b, rows = 3) => { lockup(46, 152, 52, 17, INKY); line(200, 46, 330, 46, '#c3ccd4', 3); txt(a, 50, 118, font(440, 45), NAVY); if (b) txt(b, 50, 166, font(440, 45), NAVY); for (let i = 0; i < rows; i++) line(52, 232 + i * 21, 52 + 300 - hash(i + a.length) * 60, 232 + i * 21, '#d3dae0', 5); };
const lines = (x, y, w, n, c, h = 7, gap = 17) => { for (let i = 0; i < n; i++) { rr(x, y + i * gap, w * (.7 + .3 * hash(x + y + i)), h, h / 2); g.fillStyle = c; g.fill(); } };
const pic = (n, x, y, w, h) => clip(() => { g.beginPath(); g.rect(x, y, w, h); }, () => { g.translate(x, y); PICS[n](w, h); });
const chainAt = (x, y, w, c) => group(() => { g.translate(x, y); g.scale(w / 1330, w / 1330); poly(CHAIN); g.fillStyle = c; g.fill(); });
// still life on lime used across posters and posts
const limeStill = (x, y, w, h, k = 0) => clip(() => { g.beginPath(); g.rect(x, y, w, h); }, () => { box('#fdf52e', x, y, w, h); vase(x + w * .5, y + h * .5, w * .5, h * .6, ['#41718c', '#e0715a', '#35698a'][k % 3], '#24485e', '#12283a'); plume(x + w * .5, y + h * .36, w * .15, h * .17, '#1b100d', '#50332a', 80, 60 + k); });
const post = (x, y, w, h, c, a, b, ink, seed = 0) => { box(c, x, y, w, h); const s = Math.min(26, w * .12); if (a) txt(a, x + w * .08, y + s * 1.5, font(620, s), ink); if (b) txt(b, x + w * .08, y + s * 2.6, font(620, s), ink); void seed; };

function posters() {
  box('#d9d6de', 0, 0, TW, TH); const w = 196, gap = 104, h = 330, kinds = [2, 0, 1, 0, 1, 0, 1];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) {
    const x = -10 + i * (w + 2) + (i > 2 ? gap : 0), y = -20 + r * (h + 2), k = (i + r) % 2; void kinds;
    if (k) { limeStill(x, y, w, h * .58, i); post(x, y + h * .58, w, h * .42, '#cdd6e6', 'Every spark', 'counts.', NAVY); box('#4a7ab0', x + w * .84, y + h * .94, 20, 6); } else { post(x, y, w, h, '#0c0709', 'Carried', 'by the current.', '#e9e2e4'); for (let q = 0; q < 3; q++) { rr(x + 14 + q * 64, y + h * .46, 56, 84, 10); g.fillStyle = ['#8a5a4e', '#5c4048', '#a47c6c'][q]; g.fill(); bowl(x + 42 + q * 64, y + h * .46 + 40, 40, 38, '#c99a86', '#3a2226'); } chainAt(x + 8, y + h * .88, 150, WARM); }
  }
  box(lin(0, 640, 0, 720, [0, '#8f8a92'], [.2, '#d8d4da'], [1, '#c5c0c8']), 0, 646, TW, 80);
  g.filter = 'blur(5px)'; rr(592, 250, 84, 420, 40); g.fillStyle = '#9fc4e2'; g.fill(); rr(610, 262, 26, 380, 13); g.fillStyle = '#cfe4f4'; g.fill(); g.filter = 'none'; // pale advertising column in the gap between the posters, clear of all text
}
function hat() { paper(); box(lin(560, 0, 1280, 0, [0, '#d6d3da'], [.4, '#efedf2'], [1, '#f8f7fa']), 560, 0, 720, 720); g.filter = 'blur(8px)'; fillPoly([[640, 0], [720, 0], [600, 720], [540, 720]], '#c3bfc8'); g.filter = 'none'; group(() => { fillPoly([[560, 720], [700, 560], [1100, 540], [1260, 720]], '#171016'); g.beginPath(); g.moveTo(690, 560); g.bezierCurveTo(680, 260, 1010, 220, 1050, 520); g.bezierCurveTo(1110, 540, 1150, 590, 1120, 612); g.bezierCurveTo(960, 560, 800, 560, 690, 560); g.fillStyle = lin(690, 0, 1100, 0, [0, '#2a1d22'], [.5, '#130b0e'], [1, '#080305']); g.fill(); lockup(800, 960, 470, 26, WARM); }); box('#3a4f78', 1210, 640, 26, 10); }
function cartons() { box('#0f090d', 0, 0, TW, TH); fillPoly([[0, 420], [560, 330], [1280, 470], [1280, 720], [0, 720]], '#1d151a'); fillPoly([[560, 330], [1280, 470], [1240, 560], [520, 430]], '#4d4045'); fillPoly([[700, 610], [1280, 500], [1280, 560], [760, 690]], '#a8979b'); chainAt(560, 300, 230, WARM); box('#b7a6aa', 420, 300, 70, 20); }
function hallTile() { box('#0a0002', 0, 0, TW, TH); group(() => { g.translate(182.6, 57.7); g.scale(.863, .863); g.drawImage(cinemaPlate(), -260, -90, 1620, 910); }); }
function stationery() { paper(); title('Paper', 'Goods', 0); rr(556, 112, 226, 152, 6); g.fillStyle = '#0a0506'; g.fill(); lockup(590, 750, 201, 26, WARM); line(840, 134, 916, 134, '#33475a', 6); lines(570, 300, 70, 2, '#a6b4bf', 6, 16); box('#3a6fa8', 746, 300, 22, 8); lines(884, 220, 60, 1, '#d5dde4', 5); lines(884, 470, 46, 1, '#d5dde4', 5); box('#14283a', 770, 632, 320, 20); box('#f4e42c', 1040, 632, 104, 20); box('#14283a', 1150, 634, 6, 16); }
function azure() {
  box(lin(0, 0, TW, TH, [0, '#1a86d8'], [.5, '#2496e2'], [1, '#1878c8']), 0, 0, TW, TH); mark(600, 380, 920, '#f6f424');
  g.filter = 'blur(2px)'; fillPoly([[560, 730], [700, 640], [880, 560], [1120, 530], [1240, 600], [1290, 730]], '#27466c'); fillPoly([[700, 640], [780, 560], [860, 570], [800, 730], [640, 730]], '#8fb6dc'); g.filter = 'none';
  vase(560, 300, 430, 470, '#eab394', '#b8714f', '#5e2f20'); plume(560, 170, 150, 130, '#23130e', '#6d4634', 150, 77);
}
function boxTile() { box('#030002', 0, 0, TW, TH); group(() => { g.translate(185, -4); g.scale(.77, .77); stage(0); }); }
function social() {
  paper(); title('Posts And', 'Placements', 3); const x = 610, w = 208; g.translate(0, -6); g.scale(1, 1.17);
  limeStill(x, 40, w, 150, 0); post(x, 190, w, 74, '#ffffff', 'Every spark', 'counts.', INKY);
  box('#0d090b', x + w, 40, w, 240); for (let i = 0; i < 5; i++) box(['#6a4a44', '#3c2c30', '#8a6a60'][i % 3], x + w + i * 42, 52, 38, 56); txt('Quiet rooms,', x + w + 16, 176, font(620, 24), '#efe8ea'); txt('loud signals.', x + w + 16, 206, font(620, 24), '#efe8ea'); chainAt(x + w + 120, 236, 84, WARM);
  post(x + 2 * w, 30, w, 110, '#ffffff', 'One feed for', 'every venue.', INKY); rr(x + 2 * w + 124, 14, 80, 26, 13); g.fillStyle = '#f1f02a'; g.fill(); pic('amber', x + 2 * w, 140, w, 120);
  box('#0b0709', x, 280, w, 240); txt('Late sets,', x + 16, 330, font(620, 24), '#efe8ea'); txt('early trains.', x + 16, 360, font(620, 24), '#efe8ea'); pic('slate', x + 110, 420, 90, 90);
  limeStill(x + w, 280, w, 170, 1); box('#0b0709', x + w, 450, w, 90); txt('Built to carry.', x + w + 14, 496, font(620, 24), '#efe8ea');
  box('#0d090b', x + 2 * w, 268, w, 150); lines(x + 2 * w + 14, 290, 176, 4, '#e6dfe2', 11, 24); pic('fern', x + 2 * w, 418, w / 2, 110); pic('blue', x + 2.5 * w, 418, w / 2, 110);
}
function banners() {
  paper(); title('Profile', 'Headers', 4); const x = 590, y = 120; box('#0a0607', x, y, 640, 116);
  pic('slate', x + 60, y, 60, 60); pic('butter', x + 150, y, 60, 60); chainAt(x + 200, y + 4, 160, WARM); pic('amber', x + 220, y + 60, 110, 56); pic('fern', x + 8, y + 60, 44, 56); txt('742 thousand', x + 366, y + 36, font(620, 20), '#efe8ea'); txt('reasons', x + 366, y + 60, font(620, 20), '#efe8ea'); txt('to listen', x + 366, y + 84, font(620, 20), '#efe8ea'); lockup(x + 506, x + 626, y + 66, 20, WARM);
  rr(x + 22, y + 70, 86, 104, 4); g.fillStyle = '#0a0607'; g.fill(); mark(x + 65, y + 122, 54, WARM); pic('teal', x + 112, y + 70, 56, 56);
  txt('Voldra', x + 22, y + 216, font(500, 22), INKY); line(x + 22, y + 236, x + 250, y + 236, GREY, 5); rr(x + 22, y + 290, 104, 34, 17); g.fillStyle = '#1172cc'; g.fill(); line(x + 164, y + 306, x + 226, y + 306, '#9fb0bd', 5); line(x + 300, y + 306, x + 320, y + 306, '#9fb0bd', 5); line(x + 22, y + 392, x + 54, y + 392, '#46525c', 6); line(x + 92, y + 392, x + 116, y + 392, '#9fb0bd', 5); line(x + 160, y + 392, x + 184, y + 392, '#9fb0bd', 5); line(x + 280, y + 392, x + 330, y + 392, '#d5dde4', 5);
}
function lobby() {
  box(lin(0, 0, 0, TH, [0, '#7d7a80'], [.3, '#e2e2e8'], [.7, '#fbfbfd'], [.78, '#c9ccd4'], [1, '#aeb2bc']), 0, 0, TW, TH);
  fillPoly([[0, 0], [1280, 0], [1280, 60], [980, 160], [120, 150], [0, 90]], '#3f3a3e'); for (let i = 0; i < 9; i++) line(i * 160, 0, 200 + i * 110, 150, i % 2 ? '#a8987f' : '#17131a', 7); for (let i = 0; i < 3; i++) line(0, 30 + i * 40, 1280, 20 + i * 38, '#19151b', 5);
  fillPoly([[980, 150], [1280, 60], [1280, 560], [980, 540]], lin(980, 0, 1280, 0, [0, '#ffffff'], [1, '#d2d6e0'])); for (let i = 0; i < 6; i++) line(1000 + i * 50, 170 - i * 14, 1000 + i * 50, 540, '#b9c0cc', 4); for (let i = 0; i < 4; i++) line(980, 200 + i * 80, 1280, 150 + i * 96, '#c4cad5', 3);
  for (const [x, w] of [[40, 60], [150, 46]]) box(lin(x, 0, x + w, 0, [0, '#f4f4f8'], [1, '#b7bbc6']), x, 120, w, 440); box('#fdfdff', 220, 130, 470, 440); box('#f7f126', 690, 70, 430, 520); mark(900, 330, 350, '#fdfbd0');
  bowl(900, 330, 220, 190, '#ee5a2c', '#7a2430'); g.beginPath(); g.arc(860, 296, 48, 0, 7); g.arc(940, 300, 44, 0, 7); g.fillStyle = '#f2b28c'; g.fill(); g.beginPath(); g.arc(900, 262, 46, 0, 7); g.fillStyle = '#e9e2da'; g.fill();
  txt('Voltage', 266, 220, font(600, 62), '#22333f'); txt('Finds', 266, 288, font(600, 62), '#22333f'); txt('Its Voice.', 266, 356, font(600, 62), '#22333f');
  fillPoly([[240, 420], [820, 420], [820, 640], [240, 650]], lin(0, 420, 0, 650, [0, '#0c0708'], [1, '#1c1517'])); lockup(262, 512, 496, 38, WARM); box('#c8705e', 740, 450, 34, 12); box('#d6c734', 764, 604, 24, 14); box('#a86a5e', 262, 610, 66, 7);
  box(lin(0, 640, 0, 720, [0, 'rgb(150 156 170 / .7)'], [1, 'rgb(236 238 244 / .6)']), 0, 650, TW, 80);
}
function mailers() {
  paper(); title('Letters', 'And Alerts', 3); const x = 610, w = 200;
  box('#0a0506', x, 34, w, 190); box('#7a3a9a', x + 66, 78, 90, 92); g.filter = 'blur(5px)'; box('#c9a2e6', x + 88, 88, 48, 64); g.filter = 'none'; fillPoly([[x, 176], [x + 60, 150], [x + 140, 168], [x + 200, 150], [x + 200, 224], [x, 224]], '#1c0f18'); txt('Doors open', x + 8, 256, font(640, 24), INKY); txt('at sundown.', x + 8, 284, font(640, 24), INKY); pic('blue', x, 320, w, 160); chainAt(x + 8, 380, 180, 'rgb(246 244 36 / .8)'); rr(x + 10, 500, 180, 40, 8); g.fillStyle = '#f7f33a'; g.fill(); box('#0a0506', x, 560, w, 170);
  txt('A map of every', x + w + 26, 92, font(640, 24), INKY); txt('open signal.', x + w + 26, 120, font(640, 24), INKY); g.filter = 'blur(10px)'; box('#f6f04a', x + w + 20, 190, 190, 90); g.filter = 'none'; vase(x + w + 116, 250, 120, 160, '#3a3034', '#17100f', '#050203'); plume(x + w + 116, 226, 34, 22, '#20130f', '#5a3c2e', 70, 91); rr(x + w + 26, 440, 180, 36, 8); g.fillStyle = '#f7f33a'; g.fill(); box('#0a0506', x + w + 14, 500, w, 220); lines(x + w + 30, 560, 150, 2, '#5a4a4e', 6);
  txt('Bring a friend,', x + 2 * w + 40, 70, font(640, 24), INKY); txt('bring a crowd.', x + 2 * w + 40, 98, font(640, 24), INKY); pic('butter', x + 2 * w + 40, 160, 92, 150); pic('slate', x + 2 * w + 134, 160, 110, 150); box('#0a0506', x + 2 * w + 30, 360, w + 40, 160); limeStill(x + 2 * w + 66, 380, 130, 130, 1); rr(x + 2 * w + 44, 534, 180, 34, 8); g.fillStyle = '#f7f33a'; g.fill(); box('#0a0506', x + 2 * w + 34, 584, w + 40, 150);
}
function specimen() { paper(); fit('Voldra Grotesk', 330, 1130, 176, 104, 480, '#1c3246'); lines(60, 60, 150, 2, '#b8c3cc', 8, 22); }
function desk() {
  box('#2a1c20', 0, 0, TW, TH); fillPoly([[60, 0], [420, 0], [330, 360], [80, 420]], '#57474b'); g.filter = 'blur(6px)'; fillPoly([[420, 0], [760, 0], [820, 420], [520, 520], [360, 300]], '#120a0d'); fillPoly([[520, 60], [700, 40], [760, 300], [560, 340]], '#4e4448'); g.filter = 'none';
  group(() => { g.transform(1, .06, -.25, 1, 860, 10); rr(-60, -40, 620, 420, 24); g.fillStyle = '#171013'; g.fill(); for (let r = 0; r < 6; r++) for (let i = 0; i < 10; i++) { rr(-40 + i * 58, -20 + r * 58, 48, 46, 8); g.fillStyle = '#241a1d'; g.fill(); box('#a58f8a', -20 + i * 58, 2 + r * 58, 9, 7); } rr(-60, 390, 620, 260, 20); g.fillStyle = '#6e6266'; g.fill(); });
}
const lampTile = () => { box('#0b0405', 0, 0, TW, TH); box(lin(900, 0, 1280, 0, [0, '#2c0d06'], [.7, '#d8842c'], [1, '#ffd98a']), 1080, 0, 200, 390); g.filter = 'blur(6px)'; box('#fff0c0', 1190, 30, 100, 250); g.filter = 'none'; bowl(1210, 420, 190, 130, '#7a4a28', '#1c0c08'); box('#5a3040', 1080, 540, 200, 180); };
const nightTile = () => { box('#0a0405', 0, 0, TW, TH); box(rad(1180, 200, 260, [0, '#5a2e22'], [1, 'rgb(90 46 34 / 0)']), 900, 0, 380, 500); pic('butter', 1130, 0, 150, 60); };
const plain = (a, b) => () => { paper(); title(a, b); };
const fair = () => { box('#12080c', 0, 0, TW, TH); pic('teal', 1040, 60, 240, 300); box('#e84a9a', 1150, 320, 130, 90); pic('slate', 1040, 420, 240, 260); };
export const patternPaper = () => { paper(); title('Woven', 'Current', 0); };
// column, row, drawing, name
export const TILE_LIST = [
  [-1, 0, plain('Tone', 'Of Voice'), 'tone'], [0, 0, posters, 'posters'], [1, 0, hat, 'hat'], [2, 0, cartons, 'cartons'], [3, 0, plain('Clear', 'Space'), 'space'],
  [-1, 1, lampTile, 'lamp'], [0, 1, hallTile, 'hall'], [1, 1, stationery, 'stationery'], [2, 1, azure, 'azure'], [3, 1, plain('Signal', 'Map'), 'map'],
  [-1, 2, fair, 'fair'], [0, 2, null, 'pattern'], [1, 2, boxTile, 'box'], [2, 2, social, 'social'], [3, 2, plain('Motion', 'Rules'), 'motion'],
  [-1, 3, azure, 'azure2'], [0, 3, banners, 'banners'], [1, 3, lobby, 'lobby'], [2, 3, mailers, 'mailers'], [3, 3, nightTile, 'night'],
  [-1, 4, nightTile, 'night2'], [0, 4, plain('Colour', 'Balance'), 'colour'], [1, 4, specimen, 'specimen'], [2, 4, desk, 'desk'], [3, 4, cartons, 'cartons2']];

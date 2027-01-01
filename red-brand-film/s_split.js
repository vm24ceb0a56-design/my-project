// Frames 105-148: an invented face in the dark on shapes cut from the mark, beside red folds with a glass profile card.
import { g, W, H, RED, key, seg, cl, smooth, mix, full, box, group, alpha, clip, lin, rad, rr, poly, plate, txt, font, grain, at, fillPoly, canvas, on } from './kit.js';
import { icon } from './brand.js';
import { portrait } from './art_portrait.js';
import { EXTRAS } from './switch.js';
import { drift, sheen } from './heat.js';
import * as T from './times.js';
const X = 631; // the seam
const pick = (a, b, k) => mix(a, b, k);
function left(cool) { // bands and ends of the mark, far too large, behind the head
  box(lin(0, 0, 60, 720, [0, '#2a0d0a'], [.12, '#4a0f0b'], [.4, '#7a0e10'], [.6, '#b4141e'], [.74, '#c6202f'], [1, '#e65a6e']), -40, -40, X + 40, H + 80);
  box(lin(420, 0, 631, 480, [0, '#3a0f0c'], [.3, '#5c1512'], [.45, '#a81016'], [.66, '#d01822'], [1, '#dc2a36']), 420, -40, 260, 640);
  const hot = pick('#ff8408', '#fb0a00', cool), mid = pick('#fb4a00', '#f50400', cool), low = pick('#fd2a00', '#f00000', cool);
  fillPoly([[-20, 200], [128, 100], [262, -20], [462, -20], [408, 84], [120, 330], [-20, 466]], lin(0, 400, 440, 0, [0, '#f40000'], [.5, low], [1, mid]));
  g.beginPath(); g.moveTo(566, -20); g.lineTo(660, -20); g.lineTo(660, 198); g.lineTo(520, 198); g.quadraticCurveTo(489, 196, 498, 160); g.closePath(); g.fillStyle = lin(520, 190, 640, 0, [0, mid], [1, hot]); g.fill();
  g.beginPath(); g.moveTo(-20, 544); g.lineTo(14, 550); g.lineTo(176, 550); g.quadraticCurveTo(212, 554, 200, 594); g.lineTo(140, 740); g.lineTo(-20, 740); g.closePath(); g.fillStyle = lin(0, 550, 190, 720, [0, low], [1, '#f40000']); g.fill();
  alpha(.2, () => g.drawImage(plate('split-grain', 660, 760, 2, () => { const q = grain(660, 760, 2, 5, .5, '#28000a', 1.4); g.drawImage(q, 0, 0, 330, 380); g.drawImage(q, 330, 0, 330, 380); g.drawImage(q, 0, 380, 330, 380); g.drawImage(q, 330, 380, 330, 380); }), -20, -20, 660, 760));
}
function front(cool) { // the band that passes before the neck
  const hot = pick('#ff8306', '#fa0600', cool);
  g.beginPath(); g.moveTo(X + 6, 336); g.lineTo(356, 540); g.quadraticCurveTo(326, 562, 312, 594); g.lineTo(252, 740); g.lineTo(470, 740); g.lineTo(X + 6, 604); g.closePath(); g.fillStyle = lin(270, 720, 640, 380, [0, pick('#ff5a00', '#f80800', cool)], [1, hot]); g.fill();
  fillPoly([[X + 6, 606], [X + 6, 740], [560, 740], [505, 692]], lin(520, 720, 640, 640, [0, '#e56a7c'], [1, '#f7b2ae'])); fillPoly([[505, 692], [566, 740], [440, 740]], '#12090a');
}
function folds(cool) { // blurred cloth; two states that cross-fade
  const draw = (warm) => () => {
    box(lin(0, 0, 0, 760, [0, '#4a0d13'], [.5, '#520d14'], [1, '#430a10']), 0, 0, 720, 800); g.filter = 'blur(9px)';
    const ribbon = (p, c) => { g.beginPath(); g.moveTo(p[0], p[1]); g.bezierCurveTo(...p.slice(2, 8)); g.lineTo(p[8], p[9]); g.bezierCurveTo(...p.slice(10, 16)); g.closePath(); g.fillStyle = c; g.fill(); };
    ribbon([192, -30, 120, 120, 50, 300, 0, 500, 50, 540, 110, 300, 180, 110, 226, -30], lin(0, 0, 0, 520, [0, '#7d0a08'], [.5, '#c80a05'], [1, '#a00606']));
    ribbon([170, 380, 130, 480, 50, 640, -10, 700, -10, 800, 130, 800, 170, 640, 215, 430], lin(0, 400, 0, 780, [0, '#5e080a'], [.45, '#e50700'], [1, '#c80500']));
    ribbon([330, 20, 280, 110, 260, 200, 236, 300, 262, 300, 290, 200, 330, 110, 356, 20], '#74090c');
    ribbon([372, -30, 350, 160, 322, 260, 312, 380, 480, 400, 560, 270, 610, 120, 650, -30], lin(330, 60, 620, 180, [0, '#e30a00'], [.28, '#f50c00'], [.46, warm ? '#ff5c06' : '#fb1000'], [.75, warm ? '#ff8a14' : '#ff1c04'], [1, warm ? '#f04a04' : '#ea0a00']));
    ribbon([330, 300, 318, 420, 380, 560, 420, 680, 470, 690, 480, 520, 500, 420, 520, 300], lin(0, 300, 0, 690, [0, '#f00a00'], [.4, '#b00805'], [1, 'rgb(90 8 12 / 0)']));
    ribbon([640, -30, 600, 160, 520, 330, 470, 460, 560, 760, 720, 780, 720, 400, 720, -30], lin(480, 0, 700, 120, [0, '#d80a02'], [.4, '#f31404'], [.7, '#b90602'], [1, '#e80c02']));
    ribbon([540, 260, 500, 420, 480, 560, 470, 800, 540, 800, 560, 600, 580, 430, 620, 250], lin(480, 0, 620, 0, [0, '#8d0606'], [.5, '#d60b04'], [1, '#a00505']));
    ribbon([360, 420, 370, 520, 390, 600, 410, 640, 440, 620, 440, 520, 440, 450, 430, 400], '#8a0a08');
    ribbon([620, 420, 600, 560, 580, 680, 570, 800, 600, 800, 620, 660, 640, 540, 655, 420], '#6d0506');
    g.filter = 'none';
  };
  g.drawImage(plate('folds-warm', 720, 800, 1, draw(true)), X, -40, 720, 800); alpha(cool, () => g.drawImage(plate('folds-red', 720, 800, 1, draw(false)), X, -40, 720, 800));
  box(lin(0, 0, 0, 720, [0, 'rgb(20 0 0 / .12)'], [.5, 'rgb(20 0 0 / 0)'], [1, 'rgb(20 0 0 / .3)']), X, -40, 720, 800);
}
// the same cloth, its rows shifted by a slow wave
const cloth = canvas(720, 800).getContext('2d');
function rippled(cool, f) {
  on(cloth, () => { g.setTransform(1, 0, 0, 1, -X, 40); folds(cool); });
  const amp = 7 * smooth(seg(f, 108, 122)); for (let y = 0; y < 800; y += 5) { const d = amp * (Math.sin(y * .0125 - f * .15) + .5 * Math.sin(y * .027 - f * .21 + 1)); g.drawImage(cloth.canvas, 0, y, 720, 5.6, X - 10 + d, y - 40, 744, 5.6); }
}
function card(cool) {
  const x = 811.5, y = 205.5, w = 326, h = 316, r = 46, line = 333, tint = pick('#ff8a08', '#ff1e00', cool);
  group(() => { rr(x, y, w, h, r); g.clip(); box('rgb(255 220 210 / .035)', x, y, w, h); box('#111011', x, line, w, 400); });
  rr(x + 1, y + 1, w - 2, h - 2, r - 1); g.lineWidth = 2.6; g.strokeStyle = lin(0, y, 0, y + h, [0, '#fff6f0'], [.35, 'rgb(255 236 230 / .92)'], [.62, 'rgb(255 236 230 / .5)'], [.8, 'rgb(255 236 230 / .04)'], [1, 'rgb(255 236 230 / 0)']); g.stroke();
  icon(886, 333, 70, tint, '#fff', .2);
  rr(1030, 323, 78, 23.5, 11.7); g.fillStyle = '#fffefc'; g.fill(); txt('Follow', 1069, 339.2, font(560, 12.4, 'Outfit'), '#3a3334', 'center', .1);
  txt('Tylga', 850, 404, font(620, 19.5, 'Outfit'), '#fff'); g.beginPath(); g.arc(913, 397.6, 6.2, 0, 7); g.fillStyle = tint; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(910.3, 397.8); g.lineTo(912.3, 399.8); g.lineTo(915.8, 395.6); g.stroke();
  txt('@tylga.example', 850, 421, font(400, 11.6, 'Outfit'), '#c9c2c2', 'left', .1);
  txt('Tylga joins teams, tools and timings', 850, 448, font(480, 12.6, 'Outfit'), '#fff', 'left', .1); txt('so the whole job moves as one.', 850, 463, font(480, 12.6, 'Outfit'), '#fff', 'left', .1);
  txt('34', 850, 492, font(620, 12.2, 'Outfit'), '#fff'); txt('Following', 870, 492, font(400, 11.8, 'Outfit'), '#cfc8c8'); txt('18k', 936, 492, font(620, 12.2, 'Outfit'), '#fff'); txt('Followers', 962, 492, font(400, 11.8, 'Outfit'), '#cfc8c8');
}
export function split(f) {
  const s = key(f, T.SPLIT_ZOOM), cool = smooth(seg(f, ...T.SPLIT_COOL)), d = key(f, T.SPLIT_PUSH);
  full('#0c0606');
  group(() => {
    g.translate(640 - 1 + d, 360 + d * .62); g.scale(s, s); g.translate(-640, -360);
    clip(() => { g.beginPath(); g.rect(-60, -60, X + 60, H + 120); }, () => { left(cool); { const u = seg(f, 118, 143); EXTRAS ? portrait(6 * Math.sin((f - 128) * .13), 110 + 440 * smooth(u), .62 * Math.sin(Math.PI * u) ** .6) : portrait(); } front(cool); });
    clip(() => { g.beginPath(); g.rect(X, -60, 760, H + 120); }, () => { EXTRAS ? rippled(cool, f) : folds(cool); card(cool); if (EXTRAS) { group(() => { rr(811.5, 205.5, 326, 316, 46); g.clip(); sheen(760, 1190, 360, seg(f, ...T.GLINT), 120, .3); }); group(() => { g.beginPath(); g.roundRect(809, 203, 331, 321, 48); g.roundRect(815, 209, 319, 309, 43); g.clip('evenodd'); sheen(760, 1190, 360, seg(f, T.GLINT[0] + .6, T.GLINT[1] + .6), 90, .9); }); } });
    if (EXTRAS) drift(f, 26, [-20, 60, 1320, 700], .8 * smooth(seg(f, 114, 120)), { seed: 40, rise: 2.4 });
  });
}

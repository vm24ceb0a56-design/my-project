// Shared mockup pieces: bank card art, phone screen, simple icons. All names are invented.
import { g, at, rect, box, rr, disc, txt, F, lin, line, clip, poly } from './kit.js';
import { mark, lockup, pattern, PAL, LW, MW } from './brand.js';
export const waves = (x, y, s, c) => { g.strokeStyle = c; g.lineCap = 'round'; g.lineWidth = s * .17; [.35, .7, 1.05].forEach((r) => { g.beginPath(); g.arc(x - s * .5, y, s * r, -.62, .62); g.stroke(); }); };
// lockup whose left edge is at x
export const lockL = (x, y, h, c) => lockup(x + LW / 2 * h, y, h, c);
export function cardArt(x, y, w, h, pal = PAL.blue, r = 7, chip = true) {
  clip(() => rr(x, y, w, h, r), () => { pattern(x, y, w, h, pal); rect(x, y, w, h, lin(x, y, x, y + h, [0, 'rgba(255,255,255,.06)'], [1, 'rgba(0,2,42,.06)'])); });
  if (!chip) return; const u = w / 277;
  waves(x + w * .905, y + h * .165, 11 * u, '#f1faff'); box(x + w * .815, y + h * .59, 32 * u, 23 * u, 4 * u, '#edf5fa'); line(x + w * .815, y + h * .59 + 11.5 * u, x + w * .815 + 32 * u, y + h * .59 + 11.5 * u, 'rgba(117,149,182,.55)', 1 * u);
  lockL(x + w * .085, y + h * .875, 13.5 * u, '#f7fcff'); txt('yulvra', x + w * .935, y + h * .885, F(800, 17 * u), '#f7fcff', -.4 * u, 'right');
}
// merchant icons, drawn from the invented names: a pine tree, a bowl of dots, a film frame, a sprouting ring
const ICON = [
  (x, y, s) => { box(x, y, s, s, s * .06, '#ee464e'); [[.18, .44, .17], [.36, .68, .25]].forEach(([t, b, w]) => poly([[x + s * .5, y + s * t], [x + s * (.5 + w), y + s * b], [x + s * (.5 - w), y + s * b]], '#fff')); g.fillStyle = '#fff'; g.fillRect(x + s * .45, y + s * .68, s * .1, s * .14); },
  (x, y, s) => { [['#faa537', .3, .3, .1], ['#f46c49', .52, .2, .13], ['#30a0cc', .72, .34, .09]].forEach(([c, u, v, r]) => disc(x + s * u, y + s * v, s * r, c)); g.fillStyle = '#5957c5'; g.beginPath(); g.arc(x + s * .5, y + s * .5, s * .36, 0, Math.PI); g.fill(); },
  (x, y, s) => { box(x, y, s, s, s * .06, '#0c1826'); box(x + s * .3, y + s * .26, s * .4, s * .48, s * .05, '#f0b63a'); g.fillStyle = '#f0b63a'; [.24, .41, .58].forEach((v) => [.12, .79].forEach((u) => g.fillRect(x + s * u, y + s * (v + .02), s * .09, s * .1))); },
  (x, y, s) => { g.strokeStyle = '#313f4d'; g.lineWidth = s * .1; g.beginPath(); g.arc(x + s * .46, y + s * .56, s * .26, 0, 7); g.stroke(); g.fillStyle = '#313f4d'; g.beginPath(); g.moveTo(x + s * .56, y + s * .42); g.quadraticCurveTo(x + s * .56, y + s * .1, x + s * .9, y + s * .1); g.quadraticCurveTo(x + s * .9, y + s * .42, x + s * .56, y + s * .42); g.fill(); }];
const ROWS = [['Pinemoor', '41.30 EUR'], ['Dottery', '12.75 EUR'], ['Barfilm', '7.40 EUR'], ['Quillon', '18.25 EUR']];
// phone screen in its own units: 230 wide, 480 high
export function phoneUI(pal = PAL.blue, stage = false) {
  const ink = '#19293b', soft = '#9dafbc';
  disc(26, 26, 11.5, stage ? '#02b8db' : '#007fdd'); mark(26, 26, 7.5, '#fff'); txt('Cards', 44, 29.5, F(600, 10), '#485f71'); txt('Get a Card', 201, 29, F(600, 7.6), ink, 0, 'right');
  cardArt(14, 48, 201, stage ? 119 : 113, pal, 5);
  txt('Everyday card', 60, 179, F(500, 7.6), '#5a6f79'); txt('····  2207', 152, 179, F(600, 7.6), '#5a6f79');
  if (!stage) [['Show PIN', 47], ['Details', 115], ['Add to wallet', 180]].forEach(([s, x], i) => { box(x - 7, 199, 14, 10, 3, '#a4e0df'); if (i === 1) line(x - 7, 203, x + 7, 203, '#fff', 1.6); txt(s, x, 223, F(500, 5.8), soft, 0, 'center'); });
  txt('Payments', 14, 252, F(600, 9), '#485f71'); txt('Send', 37, 274, F(600, 7), ink, 0, 'center'); if (!stage) box(63, 262, 52, 18, 9, '#42d7dc'); txt('Request', 89, 273.8, F(700, 7), '#054556', 0, 'center');
  ROWS.forEach(([n, a], i) => { const y = 294 + i * 47.5; if (stage && i > 0) return; ICON[i](18, y, 31); txt(n, 60, y + 9, F(600, 8.6), ink); txt('Monthly plan', 60, y + 20, F(400, 6), '#c2cdd4'); txt(a, 202, y + 10, F(600, 7.8), ink, 0, 'right'); });
}
export function phone(x, y, w) { // front view, width w
  at(x, y, w / 232, () => {
    box(0, 0, 232, 482, 31, lin(0, 0, 232, 0, [0, '#597589'], [.03, '#091221'], [.97, '#091221'], [1, '#4a6477'])); box(-2, 88, 3, 34, 1, '#212f3f'); box(-2, 132, 3, 34, 1, '#212f3f'); box(231, 112, 3, 52, 1, '#212f3f');
    clip(() => rr(5, 5, 222, 472, 26), () => { rect(5, 5, 222, 472, lin(0, 0, 0, 480, [0, '#ffffff'], [1, '#f3f5f5'])); phoneUI(); });
  });
}

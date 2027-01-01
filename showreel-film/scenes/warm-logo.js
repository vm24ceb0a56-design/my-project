// 270-276: the wordmark on black; blue, pink, then white runs through the letters from the left while it slides.
import { track } from '../kit.js';
import { lullow, hex, css, mix } from './warm-ui.js';
const X = [[270, 508], [271, 483], [272, 474], [273, 467], [274, 461], [275, 451], [276, 447], [277, 444]];
const RAMP = ['#0a2a7a', '#1548e1', '#5a3ec0', '#c22991', '#e35fb3', '#f19aee', '#eaa0e4', '#d93f9c', '#f3a4ea', '#ffe6fd', '#ffffff', '#ffffff'].map(hex); // the order in which colours pass a letter
const at = (p) => { const v = Math.min(RAMP.length - 1.001, Math.max(0, p)), i = Math.floor(v); return mix(RAMP[i], RAMP[i + 1], v - i); };
const HEAD = [[270, 3.7], [271, 5.2], [272, 6.1], [273, 9.3], [274, 11.1], [275, 13.2], [276, 14.3], [277, 15.5]], SPAN = [[270, 3.2], [271, 3], [272, 2.4], [273, 3.8], [274, 5], [275, 5], [276, 5], [277, 5]];
export function drawLogo(g, f) {
  const x = track(X, f), a = track(HEAD, f), s = track(SPAN, f), x0 = x + 97, w = 304; g.fillStyle = '#000'; g.fillRect(0, 0, 1280, 720); g.fillStyle = '#fff'; lullow(g, x, 306, 72, 73);
  const c = g.createLinearGradient(x0, 338, x0 + w, 254); for (let i = 0; i <= 14; i++) c.addColorStop(i / 14, css(at(a - s * i / 14))); // slanted: feet are ahead of heads
  g.fillStyle = c; g.font = '700 91px Inter'; g.letterSpacing = '-1.5px'; g.fillText('Lullow', x0, 378); g.letterSpacing = '0px';
}

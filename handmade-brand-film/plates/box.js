// A stack of cards strapped to a scuffed yellow beam and a grooved metal bar. 1280 px coordinates of reference frame 800.
import { poly, box, line, lin, rad, rng, text, lerp } from '../kit.js';
import { plate, lay, inside, warp } from '../tex.js';
import { lockup, SITE } from '../brand.js';

function bar(g) { // aluminium profile running up to the right
  const d = [.66, -.75], P = (x, y, k) => [x + d[0] * k, y + d[1] * k];
  const face = (a, b, c0, c1) => poly(g, [a, b, P(b[0], b[1], 1100), P(a[0], a[1], 1100)], lin(g, a[0], a[1], ...P(a[0], a[1], 1000), [[0, c0], [1, c1]]));
  face([14, 490], [352, 690], '#3f4550', '#4a505c');
  [[14, 490, 82, 528], [106, 542, 166, 576], [190, 592, 246, 622], [270, 638, 334, 664]].forEach(([a, b, c, e], i) => { face([a, b], [c, e], ['#eef0fb', '#e3e6f3', '#d6daea', '#cfd4e6'][i], ['#b4c4dc', '#a9bbd6', '#a2b2cc', '#8f9db4'][i]); face([c, e], [c + 7, e + 5], '#7a8291', '#5d6572'); });
  // Cut end with its slots.
  const E = [[14, 490], [334, 664], [352, 690], [312, 720], [16, 548]]; poly(g, E, '#c3c9d6'); [[40, 520], [116, 562], [196, 606], [272, 648]].forEach(([x, y], i) => { poly(g, [[x - 14, y - 12], [x + 30, y + 10], [x + 22, y + 34], [x + 2, y + 32], [x - 14, y + 10]], '#1c1f25'); g.fillStyle = '#e6e9f0'; g.beginPath(); g.ellipse(x + 42, y + 26, 13, 11, .5, 0, 6.3); g.fill(); g.fillStyle = '#3a3f49'; g.beginPath(); g.ellipse(x + 42, y + 26, 7.5, 6, .5, 0, 6.3); g.fill(); if (i % 2) { poly(g, [[x - 2, y + 2], [x + 14, y + 10], [x + 8, y + 26], [x - 4, y + 18]], '#dfe3ea'); } });
}
function beam(g) {
  const top = [[-160, -150], [130, -34], [440, 150], [1010, 440], [1440, 650], [1440, 900], [900, 730], [500, 545], [-160, 180]];
  poly(g, top, lin(g, 200, 0, 900, 900, [[0, '#ffde00'], [.45, '#ffdb00'], [.75, '#f7ca02'], [1, '#e9b800']]));
  const lip = (o, w, c) => line(g, [[-160, 128 + o], [0, 200 + o], [500, 497 + o], [860, 700 + o], [1130, 850 + o]], c, w);
  poly(g, [[-160, 128], [0, 204], [500, 500], [860, 706], [1130, 860], [1000, 900], [840, 766], [480, 553], [0, 272], [-160, 194]], lin(g, 222, 412, 258, 350, [[0, '#8a4d06'], [.2, '#c98304'], [.34, '#eeb000'], [.44, '#a86400'], [.52, '#f0b606'], [.8, '#ffdc14'], [1, '#fff06a']])); lip(2, 3, 'rgba(255,248,170,.8)'); lip(44, 2.4, 'rgba(90,46,6,.6)'); lip(68, 3, '#5d3408');
  line(g, [[110, -8], [450, 172]], 'rgba(255,250,190,.6)', 2.2); line(g, [[106, -2], [446, 178]], 'rgba(150,96,0,.4)', 2.2); line(g, [[1000, 454], [1440, 672]], 'rgba(255,240,150,.5)', 2); line(g, [[996, 460], [1440, 680]], 'rgba(130,80,0,.45)', 2.4);
  inside(g, top, () => { const r = rng(44); // chips and scrapes, clustered
    const spots = [[40, 200, 90, 50], [220, 230, 160, 40], [300, 130, 90, 50], [500, 410, 60, 50], [60, 100, 160, 60], [930, 560, 60, 60], [1180, 660, 150, 60], [1040, 620, 110, 40], [430, 470, 150, 24]];
    for (let i = 0; i < 2600; i++) { const [x, y, a, b] = spots[Math.floor(r() * spots.length)], u = (r() + r() + r() - 1.5) * a, v = (r() + r() + r() - 1.5) * b, s = .5 + 2.6 * r() ** 4; g.save(); g.translate(x + u, y + u * .4 + v); g.rotate(.5 + r() * .5); g.fillStyle = r() > .5 ? '#8a6f3a' : (r() > .5 ? '#6f5f49' : '#b58e2c'); g.globalAlpha = .75; g.beginPath(); for (let k = 0; k < 7; k++) { const an = k / 7 * 6.3, q = s * (.5 + r()); g.lineTo(Math.cos(an) * q * 2.1, Math.sin(an) * q * .8); } g.fill(); g.restore(); }
    for (let i = 0; i < 90; i++) { const x = r() * 1280, y = r() * 700, l = 8 + r() * 40; line(g, [[x, y], [x + l, y + l * .52]], `rgba(140,102,30,${.15 + r() * .3})`, .8 + r()); } lay(g, 'concrete', .24, 'overlay', 1); });
}
function stack(g) {
  g.filter = 'blur(18px)'; poly(g, [[350, 420], [820, 690], [1060, 400], [1100, 470], [860, 730], [380, 480]], 'rgba(60,30,0,.4)'); g.filter = 'none';
  poly(g, [[345, 320], [820, 584], [817, 668], [345, 402]], lin(g, 345, 0, 820, 0, [[0, '#20201f'], [.5, '#262724'], [1, '#1a1a18']])); poly(g, [[820, 584], [1022, 334], [1018, 420], [817, 668]], lin(g, 820, 0, 1022, 0, [[0, '#191a18'], [1, '#111211']]));
  for (let i = 1; i < 15; i++) line(g, [[345, 320 + i * 5.5], [820, 584 + i * 5.6], [1020, 336 + i * 5.7]], 'rgba(120,122,112,.16)', 1);
  warp(g, 580, 330, [[556, 82], [1022, 336], [820, 586], [345, 322]], (q) => { box(q, 0, 0, 580, 330, lin(q, 0, 0, 580, 330, [[0, '#f9fefd'], [.5, '#f7fdf9'], [.8, '#f1f4f0'], [1, '#f8fbf6']])); q.filter = 'blur(5px)'; poly(q, [[380, 0], [440, 0], [400, 330], [340, 330]], 'rgba(120,122,124,.09)'); poly(q, [[500, 0], [540, 0], [500, 330], [460, 330]], 'rgba(120,122,124,.08)'); q.filter = 'none'; lockup(q, 108, 104, 63, '#1a1b1c', { weight: 340 }); text(q, SITE, 210, 246, 19, 420, '#2a2b2c', { ls: -.03 }); });
}
function strap(g) { // clear cable tie around the stack
  g.filter = 'blur(5px)'; poly(g, [[715, 178], [738, 182], [512, 420], [494, 408]], 'rgba(60,64,76,.28)'); g.filter = 'none';
  poly(g, [[702, 158], [724, 168], [502, 414], [478, 402]], lin(g, 560, 270, 584, 292, [[0, '#eef3fb'], [.4, '#d4dcea'], [.8, '#c3ccda'], [1, '#e9eef6']])); poly(g, [[476, 402], [506, 414], [504, 442], [474, 432]], '#dfe6ee'); g.strokeStyle = 'rgba(120,130,146,.5)'; g.lineWidth = 1.2; g.strokeRect(482, 410, 17, 18);
  poly(g, [[476, 424], [492, 434], [440, 510], [404, 584], [370, 650], [350, 638], [382, 562], [420, 490]], lin(g, 380, 560, 410, 574, [[0, '#f7fafc'], [1, '#cfd6df']])); poly(g, [[482, 436], [504, 440], [504, 500], [508, 576], [486, 566], [480, 500]], lin(g, 482, 0, 506, 0, [[0, '#e2e2f0'], [.5, '#f7f7fd'], [1, '#c6c6da']]));
}
export const boxes = plate('boxes', [-150, -260, 2070, 1330], 1.25, (g) => {
  g.save(); g.scale(1.5, 1.5); box(g, -120, -190, 1520, 1100, '#0d0b0c'); g.fillStyle = rad(g, 1100, 200, 500, [[0, 'rgba(40,34,34,.4)'], [1, 'rgba(40,34,34,0)']]); g.fillRect(400, -190, 1000, 900);
  bar(g); beam(g); stack(g); strap(g); g.restore();
});

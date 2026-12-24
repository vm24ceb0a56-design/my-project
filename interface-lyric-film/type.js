// 0-32: the italic letter, the selection handles, the mistyped word, the flip to dark, the sign, the swell.
import { S, BG, INK, key, keys, seg, cl, lerp, oCub, io, smooth, alpha, at, disc, rr, sans, tw, txt, letters, swell, soft, curve, line, canvas, lin, homog, W, H } from './kit.js';
import { LINE1 } from './story.js';
const F = sans(600, 112), TR = -.6, GOLD = ['#a3730f', '#a06b04'], GOLD2 = ['#b07d13', '#b07f12'];
const HELD = tw(LINE1.held, F, TR), TYPO = tw(LINE1.typo, F, TR);
const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join()})`;
export const pageLight = (f) => key(f, [[20, 1], [21, .76], [22, .19], [23, 0]]);
// left bar, right bar (measured), size of the line
const XL = [[4, 455], [5, 416], [6, 400], [7, 390], [8, 382], [9, 372], [10, 360], [11, 342], [12, 294], [13, 254], [14, 238], [15, 228], [16, 218], [17, 210], [18, 202], [19, 192], [20, 178], [21, 158], [22, 190], [23, 213], [24, 201], [25, 193], [26, 189], [27, 187], [28, 189], [29, 193], [30, 201], [31, 213], [32, 236]];
const SC = [[20.6, 1], [21, .985], [22, .74], [23, .64], [24, .632], [29, .618], [30, .585], [31, .53], [32, .5]];
const OPEN = [[3.7, 0], [4, .155], [5, .6], [6, .775], [7, .87], [8, .935], [9, .98], [10, 1]];

// the italic i: a curl that unrolls, then stands up
function curlI(g, f, col) {
  const s = key(f, [[-.6, 0], [0, .4], [1, .84], [2, 1], [4, 1]]), r = key(f, [[0, -1.42], [1, -.78], [2, .04], [3, .3], [4, .12], [5, .05]]), bend = key(f, [[0, 1], [1, .35], [2, 0]]);
  const y = key(f, [[0, 316], [1, 342], [2, 374], [3, 382], [4, 368]]), x = key(f, [[0, 464], [1, 456], [2, 467], [3, 467], [3.4, 460], [4, 420]]);
  if (f >= 4) return; // from here the typeset letter takes over
  at(g, x, y, s, r + .1, () => {
    curve(g, [[-13, -14], [-5, -28 - bend * 4], [6, -33 + bend * 7], [9, -24], [3 + bend * 5, -4], [-4 + bend * 7, 16], [-3, 30], [6, 32 - bend * 4], [15, 18 - bend * 7], [18, 11]]);
    g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 4.2; g.stroke();
    line(g, [[6, -29], [-4 + bend * 6, 24]], col, 11 - bend * 2);
  });
  const d = seg(f, 2.3, 3); if (d > 0) disc(g, x + 1, y - 40 - (1 - d) * 6, 6.6 * oCub(d), col);
}

function sign(g, f, cx, cy, s) { // round plate on a post, really turning
  const q = seg(f, 21.6, 23), turn = key(f, [[21.6, -2.3], [22, -2], [23, -1.95], [24, -1.45], [25, -1.02], [26, -.42], [27, -.12], [28, 0], [31, .04]]), roll = key(f, [[21.6, -1], [22, -.8], [23, -.55], [24, .1], [25, .42], [26, .26], [27, .1], [28, .02], [31, -.02]]);
  const R = 44 * s * key(f, [[21.6, .02], [22, .2], [23, .85], [24, 1]]), c = Math.cos(turn), back = c < 0, w = Math.max(.07, Math.abs(c));
  g.save(); g.translate(cx, cy); g.rotate(roll); g.scale(w, 1);
  g.fillStyle = back ? '#444' : '#c9cbc6'; g.fillRect(-R * .1 / Math.max(w, .3), R * .9, R * .2 / Math.max(w, .3), R * .5);
  disc(g, 0, 0, R, back ? '#1b1b1a' : lin(g, -R, -R, R, R, [0, '#e9ebe6'], [.5, '#bfc1bc'], [1, '#d9dbd6']));
  g.lineWidth = R * .03; g.strokeStyle = back ? '#cfd2cf' : '#8b8d88'; disc(g, 0, 0, R * .94); g.stroke();
  if (back) { g.fillStyle = '#6a6b69'; g.fillRect(-R * .1, -R * .7, R * .2, R * 2.1); g.strokeStyle = '#444'; g.strokeRect(-R * .34, -R * .1, R * .68, R * .2); }
  else {
    disc(g, 0, 0, R * .87, lin(g, -R, -R, R, R, [0, '#1a3aa0'], [.5, '#15309a'], [1, '#0f2682']));
    if (w < .8) { g.globalAlpha = (1 - w) * .4; disc(g, 0, 0, R * .87, '#c4d2ea'); g.globalAlpha = 1; }
    g.fillStyle = '#ecece4'; const a = R * .68; g.beginPath(); // straight arrow with cut barbs
    [[-1, -.17], [.32, -.17], [.02, -.66], [.36, -.66], [1, 0], [.36, .66], [.02, .66], [.32, .17], [-1, .17]].forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * a, y * a)); g.fill();
  }
  g.restore(); return q;
}

export function drawType(g, f, { bg = true } = {}) {
  const L = pageLight(f), ink = mix([242, 242, 238], [28, 31, 28], smooth(cl(L * 1.25))), k = seg(f, 20.5, 23);
  if (bg) { g.fillStyle = `rgb(${keys(f, [[20, 236, 236, 231], [21, 178, 182, 175], [22, 54, 59, 53], [23, 12, 12, 11]]).map(Math.round)})`; g.fillRect(0, 0, W, H); }
  if (f < 4) curlI(g, f, INK);
  if (f < 3.6) return;
  const d = key(f, [[29, 0], [30, 3], [31, 8], [32, 28], [33, 34]]), fade = key(f, [[31, .95], [32, .42], [33, .12], [33.8, 0]]);
  alpha(g, fade, () => held(g, f, k, L)); // the selection fill stays out of the swell
  swell(g, d, (q) => body(q, f, ink, k, L), fade, .34, 'lighten', key(f, [[31, 0], [32, .5]]));
}

const place = (f) => { const s = key(f, SC), xl = key(f, XL), box = (HELD + 45) * key(f, OPEN); return { s, xl, xr: xl + box * s, Y: (y) => 360 + (y - 360) * s, op: seg(f, 3.72, 4) }; };
function held(g, f, k, L) { if (f < 3.72) return; const { s, xl, xr, Y, op } = place(f); g.fillStyle = k > .5 ? `rgba(70,56,8,${.27 + .18 * L})` : 'rgba(214,204,148,.5)'; g.globalAlpha *= op; g.fillRect(xl, Y(279), xr - xl, 162 * s); }
function body(g, f, ink, k, L) {
  const { s, xl, xr, Y, op } = place(f);
  const gold = GOLD.map((c, i) => (k > .5 ? GOLD2[i] : c)), dim = f > 20.5 ? key(f, [[20.5, 1], [21, .72], [22, .55], [23, .86], [24, 1]]) : 1;
  alpha(g, op, () => {
    const bar = (x) => { rr(g, x - 4.5 * s, Y(277), 9 * s, 166 * s, 4.5 * s); g.fill(); };
    g.fillStyle = gold[0]; bar(xl); disc(g, xl, Y(252), 41 * s, gold[0]); g.fillStyle = gold[1]; bar(xr); disc(g, xr, Y(469), 41 * s, gold[1]);
  });
  // the italic i, typeset
  if (f >= 4) alpha(g, dim, () => txt(g, LINE1.i, xl + (f < 6 ? lerp(-59, -48, seg(f, 4, 5.4)) : -48) * s, Y(406), `italic 400 ${118 * s}px Play`, ink));
  // the held word, one letter at a time
  const font = sans(600, 112 * s), tx = xl + 23 * s, by = Y(393);
  letters(g, LINE1.held, tx, by, font, k < .5 ? '#2a2618' : '#f4f2e2', TR * s, (i) => ({ a: seg(f, 4.55 + i * .82, 5.75 + i * .82) * dim }));
  // the second word: typed wrong, blurred away, right
  const wx = xr + 18 * s, n = Math.floor(key(f, [[10.5, 0], [11, 1], [12.4, 1], [13, 2], [14, 3], [15.4, 3], [16, 4], [16.6, 4], [17, 5]]));
  if (f >= 8.6 && f < 21.55) {
    const blur = key(f, [[19, 0], [20, 1.6], [21, 4.4], [21.5, 6]]), a = key(f, [[19.4, 1], [20, .86], [21, .6], [21.5, .3]]);
    soft(g, blur, (q) => {
      const w = tw(LINE1.typo.slice(0, n), F, TR); txt(q, LINE1.typo.slice(0, n), wx, by, font, ink, { track: TR * s });
      const dots = key(f, [[9.4, 0], [10, 1.4], [11, 3], [12, 4.5], [13, 6], [14, 8.3], [15, 9], [16, 10.4], [17, 11.2], [18, 12]]);
      const N = Math.min(12, Math.round(TYPO / 28)); for (let i = 0; i < N; i++) { const p = cl(dots - i); if (p > 0) alpha(q, p, () => disc(q, wx + (17 + i * 28.2) * s, Y(405.5), 10.8 * s, f > 20.6 ? '#c9465a' : '#ba1a1c')); }
      q.fillStyle = ink; q.fillRect(wx + (n ? w + 14 : 12) * s, Y(309), 14 * s, 100 * s);
    }, a);
  }
  if (f >= 21.4) {
    const blur = key(f, [[21.4, 7], [22, 4.4], [23, 1.7], [24, 0]]), a = key(f, [[21.4, 0], [22, .34], [23, .78], [24, 1]]), s2 = LINE1.fixed + LINE1.tail;
    soft(g, blur, (q) => letters(q, s2, wx, by, font, ink, TR * s, (i) => ({ a: i < 6 ? 1 : seg(f, 21.6 + (i - 6) * .5, 22 + (i - 6) * .8) })), a);
    const end = wx + tw(s2, font, TR * s), sx = key(f, [[22, 1], [23, .35], [24, .9], [25, .78], [26, .5], [27, .2], [28, 0], [31, -.1]]) * 26 + end + 60 + key(f, [[30, 0], [31, 14], [32, 46]]);
    if (f > 21.6) sign(g, f, sx, key(f, [[21.6, 440], [22, 415], [23, 366], [24, 353], [26, 348], [31, 348]]), s / .62);
  }
}

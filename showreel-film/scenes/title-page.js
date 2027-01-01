// The invented web page "Lullow": its mark, its header, the glow behind it, and what is written on the laptop's screen (frames 241-269).
import { lerp, seg, smooth, out3, track, clamp, S } from '../kit.js';
import { aura } from '../lib/glow/aura.js';
import { lullow } from './warm-ui.js'; // the same mark as in the wordmark shot that follows
export const NAME = 'Lullow', FONT = 'Inter';
// a heart, one unit wide, that turns into the brand's notched tile
const HEART = new Path2D('M0 .46 C-.07 .46 -.5 .12 -.5 -.17 C-.5 -.34 -.38 -.44 -.25 -.44 C-.13 -.44 -.04 -.37 0 -.27 C.04 -.37 .13 -.44 .25 -.44 C.38 -.44 .5 -.34 .5 -.17 C.5 .12 .07 .46 0 .46 Z');
export function mark(g, x, y, size, turn = 0, tile = 1) {
  g.save(); g.translate(x, y); g.rotate(turn); g.scale(size, size); const q = g.createLinearGradient(-.3, -.42, .12, .44); [[0, '#ff7a1c'], [.26, '#fb4a30'], [.5, '#ea3a82'], [.74, '#a45cf0'], [1, '#5a6cff']].forEach(([p, c]) => q.addColorStop(p, c)); g.fillStyle = q;
  const a = g.globalAlpha; if (tile < 1) { g.globalAlpha = a * Math.min(1, 2 - 2 * tile); g.fill(HEART); } if (tile > 0) { g.globalAlpha = a * Math.min(1, 2 * tile); lullow(g, -.44, -.45, .88, .9); } g.restore();
}
export function fit(g, text, x, y, w, css, space = 0) { g.font = css; g.letterSpacing = `${space}px`; const m = g.measureText(text), k = w / (m.actualBoundingBoxRight + m.actualBoundingBoxLeft); g.save(); g.translate(x + m.actualBoundingBoxLeft * k, y); g.scale(k, 1); g.fillText(text, 0, 0); g.restore(); g.letterSpacing = '0px'; }
// header, in page units (the page is 1280 wide; the row's middle is at y = 0)
const ITEMS = [['Solutions', 180, 55, 1, 240.4], ['Resources', 272, 61, 1, 241.4], ['Enterprise', 372, 58, 0, 242.1], ['Pricing', 451, 39, 0, 242.9], ['Community', 511, 65, 0, 245.6], ['Security', 597, 46, 0, 247.4], ['Log in', 1121, 32, 0, 243.3]];
export function header(g, f) {
  const rise = (at) => { const k = out3(seg(f, at - .1, at + 1.4)); return [k, 14 * (1 - k)]; }; g.save(); g.textBaseline = 'alphabetic';
  { const [a, d] = rise(240.1); g.globalAlpha = a; mark(g, 39, d, 22, -.15); g.fillStyle = '#fff'; fit(g, NAME, 58, 7.8 + d, 84, `700 23px ${FONT}`, 0); }
  for (const [t, x, w, more, at] of ITEMS) { const [a, d] = rise(at); if (a <= 0) continue; g.globalAlpha = a * .94; g.fillStyle = '#fff'; fit(g, t, x, 4.6 + d, w, `500 12.6px ${FONT}`); if (more) { g.strokeStyle = 'rgb(255 255 255 / .8)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x + w + 9, -1 + d); g.lineTo(x + w + 12, 2 + d); g.lineTo(x + w + 15, -1 + d); g.stroke(); } }
  { const [a, d] = rise(243.1); g.globalAlpha = a; g.fillStyle = '#f4f3f2'; g.beginPath(); g.roundRect(1171, -14.5 + d, 85, 29, 6); g.fill(); g.fillStyle = '#1c1b1a'; fit(g, 'Get started', 1182, 4.6 + d, 63, `500 12.6px ${FONT}`); } g.restore();
}
// the glow round the prompt box
const BOXGLOW = [[0, '#000000'], [.14, '#0c081b'], [.27, '#241a42'], [.39, '#46306a'], [.5, '#7d3e88'], [.6, '#b04694'], [.69, '#cf468c'], [.77, '#db3a70'], [.88, '#e22f4c'], [1, '#e42a40']];
const BOX = (g) => g.roundRect(-.29, -.06, .58, 1, .07), px = (g, f) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); f(); g.restore(); };
export function boxGlow(g, f, cx, boxTop, L) { const a = smooth(seg(f, 255.8, 257.4)); if (a > .004) px(g, () => aura(g, { t: 0, shape: 'title-box', draw: BOX, x: cx * S, y: (boxTop + .06 * L) * S, size: L * S, stops: BOXGLOW, reach: .36, clear: .055, soft: .035, amount: a, breath: 0, sway: 0, grain: .006, scale: .6, seed: Math.round(f * 2.5) % 64 })); }
const SAY = ['Build', 'apps', 'and', 'websites', 'by', 'chatting', 'with', 'AI'], SAYAT = [257.2, 258, 258.6, 259.2, 259.6, 260, 261.1, 262.8], TYPE = 'Build something with lullow';
const TYPED = [[256, 0], [257, 1], [258, 3], [259, 5], [260, 8], [261, 10], [262, 12], [263, 15], [264, 17], [265, 19], [266, 22], [267, 24], [268, 26], [269, 27.6]];
// everything on the laptop's page; lid's left, top and width
export function writing(g, f, x, y, L) {
  const u = L / 473, X = (v) => x + v * L, Y = (v) => y + v * L; g.save(); g.fillStyle = '#fff';
  const born = out3(seg(f, 257.05, 258.1)); if (born > 0) { g.save(); g.globalAlpha = born; g.fillStyle = '#fff'; fit(g, NAME, X(.371), Y(track([[257, .33], [258, .278], [259, .301], [261, .301], [269, .288]], f)), .343 * L, `700 ${47 * u}px ${FONT}`, .2 * u); g.restore(); }
  const pop = seg(f, 258.1, 259.2); if (pop > 0) { const turn = track([[267.2, 0], [268, -.04], [269, -.34], [270, -.3]], f); mark(g, X(.298), Y(track([[258, .27], [259, .243], [261, .262], [269, .251]], f)), .092 * L * out3(pop) * 1.02, turn, smooth(seg(f, 267.1, 267.9))); }
  g.font = `600 ${8.9 * u}px ${FONT}`; g.letterSpacing = `${-.12 * u}px`; const full = SAY.join(' '), w = g.measureText(full).width, k = .381 * L / w; g.save(); g.translate(X(.304), Y(track([[258, .34], [259, .329], [269, .328]], f))); g.scale(k, 1); let at = 0; SAY.forEach((t, i) => { const a = out3(seg(f, SAYAT[i], SAYAT[i] + 1.6)); g.globalAlpha = a; g.fillText(t, at, 9 * u * (1 - a)); at += g.measureText(`${t} `).width; }); g.restore(); g.letterSpacing = '0px';
  g.restore();
}
export const boxTopAt = (f) => track([[255.5, .66], [256.3, .57], [257, .498], [258, .474], [259, .456], [260, .445], [261, .437], [262, .429], [264, .427], [266, .424], [269, .42], [270, .419]], f);
export function promptBox(g, f, x, y, L) {
  const u = L / 473, top = y + boxTopAt(f) * L, left = x + .169 * L, w = .645 * L, h = .36 * L, a = smooth(seg(f, 256.15, 256.95)); if (a <= 0) return; g.save(); g.globalAlpha = a; g.fillStyle = '#1b1b1b'; g.beginPath(); g.roundRect(left, top, w, track([[257, .155 * L], [259, .2 * L], [262, h], [270, h]], f), 15 * u); g.fill();
  const warm = track([[257, 0], [259, .35], [262, .7], [269, .85]], f), end = y + .649 * L, q = g.createLinearGradient(0, end - 24 * u, 0, end); q.addColorStop(0, 'rgb(180 62 24 / 0)'); q.addColorStop(1, `rgb(180 62 24 / ${warm})`); g.fillStyle = q; g.fillRect(left, end - 24 * u, w, 26 * u);
  const line = top + track([[257, 22], [258, 23.5], [260, 17], [262, 14], [269, 13.4]], f) * u, bx = left + w - 19.6 * u; g.fillStyle = '#050505'; g.beginPath(); g.arc(bx, line, 11.2 * u, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.2 * u; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(bx, line + 4.6 * u); g.lineTo(bx, line - 4.6 * u); g.moveTo(bx - 4 * u, line - .8 * u); g.lineTo(bx, line - 4.6 * u); g.lineTo(bx + 4 * u, line - .8 * u); g.stroke();
  const n = track(TYPED, f), i0 = Math.min(TYPE.length, Math.floor(n)); g.font = `400 ${11 * u}px ${FONT}`; g.letterSpacing = `${-.3 * u}px`; g.fillStyle = '#f5f5f5'; const tx = left + 12.4 * u; g.fillText(TYPE.slice(0, i0), tx, line + 4 * u); g.globalAlpha = a * clamp(n - i0); g.fillText(TYPE[i0] || '', tx + g.measureText(TYPE.slice(0, i0)).width, line + 4 * u); g.globalAlpha = a; g.fillRect(tx + lerp(g.measureText(TYPE.slice(0, i0)).width, g.measureText(TYPE.slice(0, i0 + 1)).width, clamp(n - i0)) + .9 * u, line - 4.8 * u, .8 * u, 10 * u); g.letterSpacing = '0px'; g.restore();
}

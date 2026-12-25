// First half of the film: out of the tunnel, onto the page, through the number, into the pictures.
import { seg, lerp, smooth, tunnel, pop, popIn, countUp, steady, thousands, makeDots, drawDots, opening, picture, fade, at, pill, mix, rgba } from '../scripts/index.js';
import { C, W, H, wide, text, type, mark, crescent, ground, stars, pointer } from './brand.js';
import { place, glow } from './scenery.js';
import { ICONS } from './ui.js';
import { T } from './beats.js';

const CX = W / 2, CY = H / 2;
// ---- tunnel walls: windows on landscapes, and pieces of the brand
function wallPictures() {
  const sq = (n, seed) => place(n, 512, 512, seed), plain = (bg, paint) => picture(512, 512, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 512, 512); paint(g); });
  return [sq('sea', 5), plain(C.moon, (g) => type(g, '22:04', 256, 296, wide(118, 800), C.ink, 'center', -4)), sq('alps', 3), plain(C.ember, (g) => at(g, 236, 276, 1, 0, () => { crescent(g, 150); g.fillStyle = C.moon; g.fill(); })), sq('forest', 6), sq('lake', 9),
    plain(C.lamp, (g) => mark(g, 256, 256, 330, C.ink, C.lamp)), sq('city', 4), plain(C.dusk, (g) => { type(g, 'Sleep', 256, 240, wide(120, 800), C.moon, 'center', -4); type(g, 'over', 256, 350, wide(120, 800), C.lamp, 'center', -4); }), sq('dunes', 7), sq('sea', 11),
    plain(C.moon, (g) => at(g, 256, 262, 1.9, 0, () => ICONS[1](g))), sq('alps', 13), plain(C.ink, (g) => { for (let i = 0; i < 6; i++) { g.fillStyle = i % 3 === 1 ? '#22375a' : C.lamp; pill(g, 60 + (i % 3) * 138, 90 + Math.floor(i / 3) * 176, 112, 150, 36); g.fill(); } }), sq('lake', 21), plain(C.mist, (g) => at(g, 256, 256, 1.9, 0, () => ICONS[3](g)))];
}
export function makeOpening() {
  const fly = tunnel(wallPictures(), { dur: 1.62 }), paper = ground('#f3f6f8', '#d8e1e9', ['#ffffff', .9], 900, 340, 1100, 2), night = ground('#0a1424', '#12213b', ['#ffb648', .16], CX, 1180, 900, 4); stars(night.getContext('2d'), W, 620, 170, 8);
  const NUM = '1,284 km', font = wide(300, 800), dots = makeDots((g) => type(g, NUM, CX, 590, font, '#fff', 'center', -12), W, H, { gap: 9.5, seed: 3, radius: 3.1 });
  const tiles = Array.from({ length: 12 }, (_, i) => place(['city', 'alps', 'sea', 'forest', 'lake', 'dunes', 'forest', 'sea', 'dunes', 'lake', 'alps', 'city'][i], 700, 500, 5 + i * 3));

  function page(g, t) { // 2 pop-in
    g.drawImage(paper, 0, 0); const q = t - T.pop;
    ICONS.forEach((icon, i) => pop(g, q - i * .066, 594 + i * 244, 366 + Math.sin(t * 2 + i * 1.4) * 5, 200, () => { g.rotate(Math.sin(t * 1.7 + i * 2) * .035); icon(g); }));
    ['Fall asleep here.', 'Wake up there.'].forEach((s, i) => { const parts = s.split(' '); const f = wide(126, 800); g.font = f; g.letterSpacing = '-4px'; const full = g.measureText(s).width; let x = CX - full / 2; g.letterSpacing = '0px';
      parts.forEach((w, j) => { const r = q - .2 - i * .2 - j * .06, p = popIn(r); g.font = f; g.letterSpacing = '-4px'; const step = g.measureText(w + ' ').width; g.letterSpacing = '0px'; fade(g, seg(r, -.03, .16), () => type(g, w, x, 672 + i * 142 + p.lift * 88, f, mix(C.mist, C.ink, smooth(seg(r, 0, .3))), 'left', -4)); x += step; }); });
  }
  function number(g, t) { // 4 count-up, 5 particles
    g.drawImage(night, 0, 0); const q = t - T.count, v = countUp(q, { to: 1284, dur: 1.28 }), k = smooth(seg(t, T.dots, T.dots + .22)), out = smooth(seg(t, T.mask - .3, T.mask + .05));
    const s = `${thousands(v)} km`;  fade(g, (1 - k) + .07 * k * (1 - out), () => { g.font = font; g.letterSpacing = '-12px'; g.fillStyle = C.moon; steady(g, s, NUM, CX, 590); });
    fade(g, seg(q, .1, .4) * (1 - out), () => {
      type(g, 'while you sleep', CX, 716, wide(58, 600), C.mist, 'center', -1); const u = v / 1284, a = 560, b = 1360; g.fillStyle = 'rgba(169,188,207,.22)'; pill(g, a, 842, b - a, 6, 3); g.fill(); g.fillStyle = C.lamp; pill(g, a, 842, (b - a) * u, 6, 3); g.fill(); glow(g, a + (b - a) * u, 845, 70, C.lamp, .5); g.beginPath(); g.arc(a + (b - a) * u, 845, 12, 0, 7); g.fillStyle = '#fff0d3'; g.fill();
      type(g, 'Home', a - 26, 856, text(32, 550), C.mist, 'right'); type(g, 'Sea', b + 26, 856, text(32, 550), u > .985 ? C.lamp : C.mist);
    });
    if (k <= 0) return;
    const hand = (z) => { const e = smooth(seg(z, T.dots - .05, T.mask - .12)); return [lerp(180, CX, e), lerp(720, CY, e) - Math.sin(e * Math.PI) * 190]; }, r = opening(Math.max(0, t - T.mask)) * Math.hypot(CX, CY), away = smooth(seg(t, T.mask + .12, T.mask + .62));
    const gather = seg(t, T.mask - .52, T.mask + .02), target = (d) => { const a = d.n * 2.399 + (t - T.mask) * .8, R = r + 6 + 34 * d.k ** 3 + away * 60 * d.k; return [CX + Math.cos(a) * R, CY + Math.sin(a) * R]; };
    if (away < 1) drawDots(g, dots, t, { pointer: hand, radius: 270 * smooth(seg(t, T.dots - .1, T.dots + .3)), alpha: k * (1 - away), gather, target, color: (d) => (d.k > .9 ? C.lamp : d.k > .86 ? C.ember : C.moon) });
    fade(g, seg(t, T.dots - .05, T.dots + .1) * (1 - seg(t, T.mask - .2, T.mask - .05)), () => pointer(g, ...hand(t), 1.25));
  }
  // 6 what the window opens onto; the columns then roll away, one up, one down (7)
  function wall(g, t) {
    g.fillStyle = C.ink; g.fillRect(0, 0, W, H); const q = t - T.mask;
    for (let c = 0; c < 3; c++) {
      const go = seg(t, T.type + .07 + [.12, 0, .06][c], T.type + .67 + [.12, 0, .06][c]), dir = c === 1 ? -1 : 1, w = 596, gap = 33, x = gap + c * (w + gap), roll = dir * smooth(go) * 1500, drift = -(q * 34) * (c === 1 ? 1.5 : 1);
      for (let r = -1; r < 4; r++) { const y = r * 459 + (c === 1 ? -130 : -290) + drift + roll + 160; if (y > H || y < -440) continue; const p = tiles[(r + 1 + c * 4) % 12]; g.save(); pill(g, x, y, w, 426, 22); g.clip(); const s = 1.06 + .03 * Math.sin(q + c); g.drawImage(p, x - w * (s - 1) / 2, y - 426 * (s - 1) / 2, w * s, 426 * s); g.restore(); }
    }
  }
  return { fly, page, number, wall, paper, night };
}

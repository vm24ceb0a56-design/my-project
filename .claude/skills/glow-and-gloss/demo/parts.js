// Pictures used by the film: the pale page, the sound card, the phone's screen and the mark. All drawn here, all invented.
import { velvet, seg, smooth, lerp, cl } from '../scripts/glow-and-gloss.js';
export const W = 1920, H = 1080;
export const sheet = (w = W, h = H) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); return [c, c.getContext('2d')]; };
export const wash = (g, w, h, stops, angle = [0, 0, 0, 1]) => { const q = g.createLinearGradient(angle[0] * w, angle[1] * h, angle[2] * w, angle[3] * h); stops.forEach(([o, c]) => q.addColorStop(o, c)); g.fillStyle = q; g.fillRect(0, 0, w, h); };
export function pale(g, blue) { // near-white page that turns to pale blue water (colours measured on frames 397-411)
  g.fillStyle = '#fbfcfd'; g.fillRect(0, 0, W, H); g.save(); g.globalAlpha = blue; wash(g, W, H, [[0, '#c6dbf8'], [.42, '#bed2fb'], [.68, '#dde1f3'], [1, '#d6e9f0']], [0, 0, 1, .8]); g.restore();
}
// The mark: two soft arches leaning on each other, the outline the glow grows from
export function mark(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(-.62, .5); g.lineTo(-.62, -.12); g.arc(-.31, -.12, .31, Math.PI, 0); g.arc(.31, -.12, .31, Math.PI, 0); g.lineTo(.62, .5); g.arc(.42, .5, .2, 0, Math.PI / 2); g.lineTo(-.42, .7); g.arc(-.42, .5, .2, Math.PI / 2, Math.PI); g.closePath(); g.restore(); }
const [ball, bg] = sheet(520, 520);
function woolMoon(g, x, y, r, t, power) { // a furry moon under the same corner light as the card
  velvet(bg, { t: t * .8, x: 230, y: 230, zoom: .62, gap: .13, speed: .3, color: ['#080204', '#1c070b', '#451219', '#7e2a30', '#c4696a', '#f3c9c0'], angle: -.8, gain: 5.5, stretch: [1, 1], scale: 1 });
  g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.drawImage(ball, x - r, y - r, r * 2, r * 2);
  const s = g.createRadialGradient(x - r * .55, y - r * .6, r * .1, x - r * .2, y - r * .25, r * 1.32); [[0, 0], [.42, .12], [.7, .62], [.92, .95], [1, 1]].forEach(([o, a]) => s.addColorStop(o, `rgb(4 1 2 / ${a})`)); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
  g.save(); g.lineCap = 'round'; for (const [w, a] of [[9, .1], [5, .2], [2, .75]]) { const q = g.createConicGradient(Math.PI * .25, x, y); [[0, 0], [.2, 0], [.36, .55], [.5, 1], [.64, .55], [.8, 0], [1, 0]].forEach(([o, v]) => q.addColorStop(o, `rgb(255 ${160 + 80 * v} ${150 + 85 * v} / ${v * a * power})`)); g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.arc(x, y, r - 1, 0, 7); g.stroke(); } g.restore();
}
// Inside of the card, drawn about its own top left corner. open 0..1 brings the lines in one by one.
export function soundCard(g, w, h, t, open, power) {
  const m = 58, a = (i) => smooth(seg(open, .3 + i * .13, .62 + i * .13)), line = (s, i, y, font, c0, c1) => { const k = a(i); if (k <= 0) return; g.save(); g.globalAlpha *= k; g.font = font; const q = g.createLinearGradient(m, 0, w - m * .6, 0); q.addColorStop(0, c0); q.addColorStop(.55, c0); q.addColorStop(1, c1); g.fillStyle = q; if (k < 1) g.filter = `blur(${(1 - k) * 8}px)`; g.fillText(s, m, y + 26 * (1 - k)); g.restore(); };
  const k = a(-.6); if (k > 0) { g.save(); g.globalAlpha *= k; woolMoon(g, w / 2, h * .335 + 30 * (1 - k), 214 * lerp(.9, 1, k), t, power); g.restore(); }
  line('Rain on wool', 0, h - 222, '600 62px Outfit', '#ffffff', 'rgb(255 255 255 / .45)'); line('Forty minutes, no words.', 1, h - 158, '400 29px "Inter Tight"', 'rgb(255 236 232 / .86)', 'rgb(255 236 232 / .4)'); line('Fades itself out.', 2, h - 116, '400 29px "Inter Tight"', 'rgb(255 236 232 / .86)', 'rgb(255 236 232 / .4)');
  const q = a(3); if (q > 0) { g.save(); g.globalAlpha *= q; for (let i = 0; i < 46; i++) { const u = i / 45, v = 3 + 13 * Math.abs(Math.sin(i * 1.7) * Math.sin(i * .61 + 1)) * (.75 + .25 * Math.sin(t * 5 + i)); g.fillStyle = u < .1 + .06 * t ? '#ffb4ac' : 'rgb(255 220 214 / .24)'; g.beginPath(); g.roundRect(m + u * (w - m * 2 - 4), h - 66 - v, 4, v * 2, 2); g.fill(); } g.restore(); }
}
// The phone's screen. wake 0..1: bands of blue and pink slide down over the dark mark; home 0..1: the light home page takes over.
const [glassy, gg] = sheet(684, 1461);
export function screen(t, wake, home) {
  const w = 684, h = 1461; gg.globalAlpha = 1; gg.fillStyle = '#000'; gg.fillRect(0, 0, w, h);
  if (wake > 0 && home < 1) { const s = lerp(-.62, .1, smooth(wake)) * h; const q = gg.createLinearGradient(0, s, 0, s + h * .86); [[0, '#1c4cf0'], [.3, '#2a50ea'], [.4, '#8a42c0'], [.47, '#fb3287'], [.56, '#ea53a8'], [.66, '#a052a4'], [.76, '#3c2a70'], [.88, '#0e0c2a'], [1, '#000003']].forEach(([o, c]) => q.addColorStop(o, c)); gg.fillStyle = q; gg.fillRect(0, 0, w, h);
    for (const [bw, a] of [[26, .1], [14, .2], [5, .6]]) { mark(gg, w / 2, h * .47, 250); gg.strokeStyle = `rgb(255 70 150 / ${a * wake})`; gg.lineWidth = bw; gg.stroke(); } mark(gg, w / 2, h * .47, 250); gg.fillStyle = '#020104'; gg.fill(); }
  if (home > 0) {
    const R = 1250 * smooth(seg(home, 0, .5)); if (R > 1) { const out = R + 170 * Math.min(1, R / 260), l = gg.createRadialGradient(w / 2, h * .47, R * .98, w / 2, h * .47, out); [[0, 1], [.2, .72], [.5, .28], [.8, .06], [1, 0]].forEach(([o, al]) => l.addColorStop(o, `rgb(255 138 200 / ${al})`)); gg.fillStyle = l; gg.fillRect(0, 0, w, h); }
    gg.save(); gg.beginPath(); gg.arc(w / 2, h * .47, R, 0, 7); gg.clip(); gg.fillStyle = '#f8f3ee'; gg.fillRect(0, 0, w, h); // cream page with the glow leaking in round its edge
    gg.save(); gg.filter = 'blur(26px)'; gg.strokeStyle = 'rgb(246 120 196 / .75)'; gg.lineWidth = 46; gg.strokeRect(-8, -8, w + 16, h + 16); gg.restore();
    const ink = gg.createLinearGradient(90, h * .3, w - 90, h * .56); [[0, '#7a4cf0'], [.4, '#f0499c'], [.75, '#f04a26'], [1, '#f07a12']].forEach(([o, c]) => ink.addColorStop(o, c)); gg.textAlign = 'center';
    const m = smooth(seg(home, .25, .7)), n = (i) => smooth(seg(home, .35 + i * .06, .7 + i * .06)); gg.save(); gg.globalAlpha *= m; mark(gg, w / 2, h * .335 + 30 * (1 - m), 128 * lerp(.86, 1, m) * (1 + .012 * Math.sin(t * 2.2))); gg.fillStyle = ink; gg.fill(); gg.restore();
    gg.font = '600 172px Outfit'; gg.letterSpacing = '-5px'; const word = 'lullow', full = gg.measureText(word).width; gg.textAlign = 'left'; [...word].forEach((c, i) => { const k = n(i); if (k <= 0) return; gg.save(); gg.globalAlpha *= k; if (k < 1) gg.filter = `blur(${(1 - k) * 14}px)`; gg.fillStyle = ink; gg.fillText(c, w / 2 - full / 2 + gg.measureText(word.slice(0, i)).width, h * .515 + 46 * (1 - k)); gg.restore(); }); gg.letterSpacing = '0px'; gg.textAlign = 'center';
    gg.globalAlpha = n(5); gg.fillStyle = '#3a2430'; gg.font = '500 41px "Inter Tight"'; gg.fillText('Soft sound for loud days.', w / 2, h * .572);
    const p = n(7), bw = 372, by = h * .8; gg.globalAlpha = p; gg.save(); gg.shadowColor = 'rgb(120 30 80 / .35)'; gg.shadowBlur = 44; gg.shadowOffsetY = 20; gg.fillStyle = '#1a0f18'; gg.beginPath(); gg.roundRect(w / 2 - bw / 2, by, bw, 100, 50); gg.fill(); gg.restore(); gg.strokeStyle = 'rgb(255 255 255 / .22)'; gg.lineWidth = 2; gg.beginPath(); gg.roundRect(w / 2 - bw / 2 + 1, by + 1, bw - 2, 98, 49); gg.stroke();
    gg.fillStyle = '#fff'; gg.font = '500 39px "Inter Tight"'; gg.fillText('Press play', w / 2 + 24, by + 64); gg.beginPath(); gg.moveTo(w / 2 - 114, by + 35); gg.lineTo(w / 2 - 88, by + 50); gg.lineTo(w / 2 - 114, by + 65); gg.closePath(); gg.fill(); gg.restore();
  }
  return glassy;
}
// A flat picture turned about its upright axis, with true perspective. turn in radians; its right side comes nearer.
export function swing(g, src, x, y, w, h, turn, far = 2600) {
  const c = Math.cos(turn), s = Math.sin(turn), place = (v) => v * c * far / (far - v * s), from = Math.floor(x + place(-w / 2)), to = Math.ceil(x + place(w / 2)), back = (px) => { const q = px - x; return cl(q * far / (c * far + q * s), -w / 2, w / 2); };
  g.save(); g.imageSmoothingQuality = 'high'; // one slice for each column of pixels, so slices never overlap and show no seams
  for (let px = from; px < to; px++) { const v0 = back(px), v1 = back(px + 1), k = far / (far - (v0 + v1) / 2 * s); if (v1 - v0 < .01) continue; g.drawImage(src, (v0 / w + .5) * src.width, 0, (v1 - v0) / w * src.width, src.height, px, y - h * k / 2, 1, h * k); }
  g.restore();
}

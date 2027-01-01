// Frames 165-187: a dark pill with a red light at its end opens into a card; the light climbs to the corner and turns white.
import { W, H, S, track, lerp, seg, smooth, layer } from '../kit.js';
import { CORNER } from '../lib/glow/edge-card.js';
import { litEdge } from './title-edge.js';
import { visorSheet } from './title-visor.js';
let visor, ink;
export const loadCard = () => { visor = visorSheet(); ink = layer(); };
// left, top, right, bottom, corner radius
const BOX = [[165, [259, 310, 1037, 403, 46]], [166, [259, 307, 1037, 407, 49]], [167, [259, 303, 1036, 411, 53]], [168, [259, 299, 1035, 416, 57]], [169, [259, 288, 1035, 427, 62]], [170, [261, 272, 1032, 443, 66]], [171, [264, 260, 1030, 454, 66]], [172, [267, 227, 1029, 483, 62]], [173, [270, 197, 1024, 509, 57]], [174, [283, 136, 1013, 571, 48]], [175, [289, 98, 1008, 613, 42]], [176, [291, 83, 1005, 630, 39]], [177, [293, 67, 1004, 650, 37]], [178, [294, 59, 1002, 659, 35]], [179, [294, 51, 1001, 667, 34]], [180, [295, 40, 1000, 677, 33]], [182, [296, 30, 999, 686, 32]], [184, [297, 25, 998, 690, 32]], [188, [297, 21, 997, 694, 32]]];
const CLIMB = [[165, .1], [166, .2], [167, .5], [168, .72], [169, .86], [170, .9], [171, .8], [172, .68], [173, .7], [174, .78], [175, .85], [176, .93], [177, .98], [178, 1], [188, 1]];
const POWER = [[165, .95], [168, 1], [169, .8], [170, .72], [171, .4], [172, .42], [173, .5], [174, .72], [175, .85], [177, .9], [180, 1.05], [184, 1.15], [188, 1.2]];
const HEAD = ['I wore the Halo One all day. It’s the', 'best headset demo ever...'], BODY = ['Feb 7, 2024 ... It appeared with zero latency and was sharp, crisp,', 'and clear. I happily talked to others, walked around the room, and', 'even took notes on my phone while we...'];
const mix = (a, b, k) => a.map((v, i) => Math.round(lerp(v, b[i], k)));
export function drawCard(g, f) {
  g.fillStyle = '#010101'; g.fillRect(0, 0, W, H); const [x0, y0, x1, y1, r] = track(BOX, f), w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, white = smooth(seg(f, 176, 182));
  // red haze that hangs under the box
  g.save(); g.filter = 'blur(26px)'; const haze = g.createLinearGradient(x0, 0, x1, 0); haze.addColorStop(0, 'rgb(150 6 26 / .55)'); haze.addColorStop(.45, 'rgb(110 4 18 / .4)'); haze.addColorStop(1, 'rgb(90 4 16 / .16)'); g.globalAlpha = track([[165, .9], [170, .8], [175, .6], [188, .35]], f); g.fillStyle = haze; g.fillRect(x0 + 20, y1 - 14, w - 40, 38); g.restore();
  const tl = CORNER(w, h, r, 'tl'), bl = CORNER(w, h, r, 'bl'), light = lerp(bl, tl, track(CLIMB, f)), hot = mix([255, 34, 62], [255, 246, 244], white), pow = track(POWER, f);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); litEdge(g, { x: cx * S, y: cy * S, w: w * S, h: h * S, radius: r * S, light, power: pow, color: '#f0082c', hot, fill: '#040303', line: lerp(1.7, 1.9, white), run: track([[165, 105], [168, 150], [172, 170], [175, 250], [180, 330], [188, 380]], f), halo: track([[165, 210], [170, 200], [173, 150], [178, 210], [182, 270], [188, 300]], f), seed: Math.round(f * 2.5) % 64, scale: .8 }); g.restore();
  // faint far rim: lower right corner and the right side
  const far = track([[165, .5], [169, .55], [171, .34], [175, .34], [180, .3], [188, .26]], f), rim = g.createLinearGradient(x1 - Math.min(w * .32, 240), 0, x1, 0); rim.addColorStop(0, 'rgb(214 176 170 / 0)'); rim.addColorStop(.7, `rgb(214 176 170 / ${far})`); rim.addColorStop(1, `rgb(196 160 158 / ${far * .75})`);
  g.save(); const tall = seg(h, 160, 420), side = g.createLinearGradient(0, lerp(y0, y0 + h * .4, tall), 0, y1); side.addColorStop(0, 'rgb(0 0 0 / 0)'); side.addColorStop(.25, '#000'); ink.setTransform(S, 0, 0, S, 0, 0); ink.globalCompositeOperation = 'copy'; ink.strokeStyle = rim; ink.lineWidth = 1.3; ink.beginPath(); ink.roundRect(x0, y0, w, h, r); ink.stroke(); ink.globalCompositeOperation = 'destination-in'; ink.fillStyle = side; ink.fillRect(0, 0, W, H); ink.globalCompositeOperation = 'source-over'; g.drawImage(ink.c, 0, 0, W, H); g.restore();
  // contents stay still while the box opens round them
  g.save(); g.beginPath(); g.roundRect(x0 + 1.5, y0 + 1.5, w - 3, h - 3, r - 1.5); g.clip(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = track([[165, .3], [168, .4], [170, .62], [172, .85], [174, 1]], f); g.drawImage(visor, 400, 20, 470, 350); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const label = seg(f, 173, 174); if (label > 0) { const q = g.createLinearGradient(540, 0, 728, 0); q.addColorStop(0, '#f2f2f2'); q.addColorStop(1, '#9a9a9c'); g.globalAlpha = label; g.strokeStyle = g.fillStyle = q; g.lineWidth = 4.6; g.beginPath(); g.arc(553, 173, 9.6, .5, 5.8); g.stroke(); g.beginPath(); g.arc(562, 173, 3.1, 0, 7); g.fill(); g.font = '600 33px Inter'; g.letterSpacing = '-1.1px'; g.fillText('Halo One', 575, 185); g.globalAlpha = 1; }
  const ask = 1 - smooth(seg(f, 165.6, 168)); if (ask > .01) { g.globalAlpha = ask; const q = g.createLinearGradient(300, 0, 970, 0); q.addColorStop(0, '#777'); q.addColorStop(.6, '#5c5c5c'); q.addColorStop(1, '#3a3a3a'); g.fillStyle = q; g.font = '400 36px Inter'; g.letterSpacing = '-.35px'; g.fillText('Give me a review about the Halo One', 310, 369.5); g.globalAlpha = 1; }
  const bar = track([[165, 11], [168, 5], [173, 1.5], [174, 0]], f); if (bar > .3) { g.fillStyle = '#ff2a4a'; g.shadowColor = '#ff1030'; g.shadowBlur = 12; g.fillRect(289, 359 - bar, 2.2, bar * 2); g.shadowBlur = 0; }
  const words = (text, y, size, weight, sp, a, from, to, x = 333, style = '') => { if (a <= .005) return; const q = g.createLinearGradient(333, 0, 975, 0); q.addColorStop(0, from); q.addColorStop(.45, from); q.addColorStop(1, to); g.globalAlpha = a; g.fillStyle = q; g.font = `${style}${weight} ${size}px Inter`; g.letterSpacing = `${sp}px`; g.fillText(text, x, y); g.globalAlpha = 1; };
  const line = (y) => smooth(seg(y1 - y, 4, 60)) * seg(f, 168.2, 169.2); // text comes out of the dark as the lower edge passes it
  words(HEAD[0], 405.5, 39, 500, -.72, line(392), '#f4f4f4', '#6a6a6a'); words(HEAD[1], 457, 39, 500, -.72, line(436), '#f4f4f4', '#6a6a6a');
  BODY.forEach((t, i) => words(t, 521 + i * 36.6, 21.6, 300, -.38, smooth(seg(y1 - (532 + i * 36.6), 40, 92)) * (i ? 1 : seg(f, 174, 175.4)), '#d6d6d6', '#757575'));
  words('visor notes', 666, 22, 400, -.3, smooth(seg(f, 181.2, 184.6)), '#f0f0f0', '#a0a0a0', 333, 'italic '); g.restore();
}

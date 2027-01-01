// Everything Sovna shows on a screen or prints: icons, app page, search box, ticket, map, toggle, night pass, stamp.
import { at, pill, picture, lerp, mix, rgba, fade, smoothLine, worn, hash } from '../scripts/index.js';
import { C, W, wide, text, type, measure, mark, crescent } from './brand.js';
import { place, glow } from './scenery.js';

const down = (g, y0, y1, ...s) => { const q = g.createLinearGradient(0, y0, 0, y1); s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c)); return q; };
export const lift = (g, blur, y, a = .3) => { g.shadowColor = `rgba(8,18,38,${a})`; g.shadowBlur = blur; g.shadowOffsetY = y; };

// ---- pop-in icons, 200 px boxes round 0,0
export const ICONS = [
  (g) => { g.save(); lift(g, 30, 16, .28); crescent(g, 88); g.fillStyle = down(g, -88, 88, '#ffd58d', C.lamp, '#ee9430'); g.fill(); g.restore(); g.fillStyle = 'rgba(214,122,28,.35)'; [[-46, 22, 13], [-14, 56, 8], [-58, -14, 7]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); },
  (g) => { // pillow
    g.save(); lift(g, 30, 16, .28); g.rotate(-.1); g.beginPath(); g.moveTo(-96, -58); g.quadraticCurveTo(0, -36, 96, -58); g.quadraticCurveTo(84, 0, 96, 60); g.quadraticCurveTo(0, 42, -96, 60); g.quadraticCurveTo(-82, 0, -96, -58); g.closePath(); g.fillStyle = down(g, -58, 60, '#ffffff', '#dbe5ee', C.mist); g.fill(); g.shadowColor = 'transparent';
    g.strokeStyle = C.dusk; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-62, -26); g.quadraticCurveTo(0, -14, 62, -26); g.stroke(); g.fillStyle = rgba(C.dusk, .16); g.beginPath(); g.ellipse(6, 20, 52, 14, -.06, 0, 7); g.fill(); g.restore(); },
  (g) => { // cup
    g.save(); lift(g, 30, 16, .28); g.strokeStyle = '#cf3f20'; g.lineWidth = 15; g.beginPath(); g.arc(66, 8, 30, -1.5, 1.6); g.stroke(); g.beginPath(); g.roundRect(-78, -42, 142, 118, [12, 12, 52, 52]); g.fillStyle = down(g, -42, 76, '#ff7a55', C.ember, '#d83e1d'); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#5a2118'; g.beginPath(); g.ellipse(-7, -40, 68, 13, 0, 0, 7); g.fill();
    g.strokeStyle = C.mist; g.lineWidth = 8; g.lineCap = 'round'; for (const x of [-34, 0, 34]) { g.beginPath(); g.moveTo(x, -64); g.bezierCurveTo(x - 14, -78, x + 14, -86, x, -102); g.stroke(); } g.restore(); },
  (g) => { // window
    g.save(); lift(g, 30, 16, .28); pill(g, -68, -92, 136, 184, 56); g.fillStyle = C.ink; g.fill(); g.shadowColor = 'transparent'; pill(g, -54, -78, 108, 156, 44); g.clip(); g.fillStyle = down(g, -78, 78, C.dusk, '#e8a07a', C.lamp); g.fillRect(-60, -80, 120, 160); g.fillStyle = '#fff1d2'; g.beginPath(); g.arc(16, 12, 19, 0, 7); g.fill(); g.fillStyle = C.night; g.beginPath(); g.moveTo(-60, 40); g.lineTo(-20, 8); g.lineTo(8, 44); g.lineTo(34, 24); g.lineTo(60, 50); g.lineTo(60, 80); g.lineTo(-60, 80); g.fill(); g.restore(); },
];

// ---- app page behind the picture card. count and heart are drawn live
export const heart = (g, s) => { g.beginPath(); g.moveTo(0, s * .82); g.bezierCurveTo(-s * 1.5, -s * .12, -s * .82, -s * 1.12, 0, -s * .44); g.bezierCurveTo(s * .82, -s * 1.12, s * 1.5, -s * .12, 0, s * .82); g.closePath(); };
export function appWords(g, a, x = 0) {
  fade(g, a, () => {
    mark(g, 200 + x, 104, 62, C.ink, C.lamp); type(g, 'Sovna', 238 + x, 119, wide(40, 750), C.ink, 'left', -1); ['Lines', 'Cabins', 'Tickets'].forEach((s, i) => type(g, s, 1360 + i * 150 + x, 116, text(28, 500), i ? '#5b6f8a' : C.ink));
    type(g, 'Night line 04', 1236 + x, 330, wide(68, 750), C.ink, 'left', -2); type(g, 'Over the pass while you sleep.', 1238 + x, 388, text(32, 450), '#4d617d');
    [['Home', '22:04'], ['Sea', '07:31']].forEach(([p, h], i) => { const y = 478 + i * 74; g.fillStyle = i ? C.ember : C.ink; g.beginPath(); g.arc(1250 + x, y - 10, 9, 0, 7); g.fill(); type(g, p, 1284 + x, y, text(34, 600), C.ink); type(g, h, 1660 + x, y, text(34, 500), '#4d617d', 'right'); }); g.fillStyle = C.mist; g.fillRect(1248.5 + x, 482, 3, 48);
  });
}
// ---- search
export const BOX = { x: 330, y: 452, w: 1260, h: 176 }, SEND = [1590 - 88, 540];
export function search(g, { typed, caret, press = 0, a = 1 }) {
  type(g, 'Where do you want to wake up?', W / 2, 352, wide(62, 700), C.moon, 'center', -1.5);
  g.save(); lift(g, 70, 30, .5); pill(g, BOX.x, BOX.y, BOX.w, BOX.h, 46); g.fillStyle = C.white; g.fill(); g.restore();
  type(g, typed || 'Say it any way you like', BOX.x + 58, 562, text(60, 500), typed ? C.ink : '#93a5ba', 'left', -.5);
  if (caret) { g.fillStyle = C.ember; pill(g, BOX.x + 64 + (typed ? measure(g, typed, text(60, 500), -.5) : -12), 506, 5, 70, 2.5); g.fill(); }
  at(g, ...SEND, 1 - .1 * press, 0, () => { g.fillStyle = mix(C.ember, '#c93c1c', press); g.beginPath(); g.arc(0, 0, 56, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 8; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-20, 0); g.lineTo(20, 0); g.moveTo(3, -17); g.lineTo(20, 0); g.lineTo(3, 17); g.stroke(); });
  let x = 372; ['First light on the sea', 'In the snow', 'Old town, early', 'Surprise me'].forEach((s) => { const w = measure(g, s, text(28, 500)) + 56; g.fillStyle = 'rgba(169,188,207,.13)'; pill(g, x, 672, w, 62, 31); g.fill(); type(g, s, x + 28, 713, text(28, 500), C.mist); x += w + 18; });
}
// ---- ticket, 1120 x 680
export const TW = 1120, TH = 680, MAP = { x: 34, y: 34, w: 1052, h: 438 };
const sheet = (paint) => picture(TW, TH, (g) => { pill(g, 0, 0, TW, TH, 44); g.clip(); paint(g); });
export const ticketFront = () => sheet((g) => {
  g.drawImage(place('sea', 1120, 680, 5), 0, 0); const q = g.createLinearGradient(0, 0, 0, TH); q.addColorStop(0, 'rgba(11,21,38,.35)'); q.addColorStop(.4, 'rgba(11,21,38,0)'); q.addColorStop(1, 'rgba(11,21,38,.6)'); g.fillStyle = q; g.fillRect(0, 0, TW, TH);
  mark(g, 82, 92, 70, C.white, C.dusk); type(g, 'Sovna', 126, 108, wide(42, 750), C.white, 'left', -1); type(g, 'Sea', 52, 598, wide(150, 800), C.white, 'left', -5); type(g, 'Arrives 07:31', 1066, 596, text(40, 550), C.white, 'right');
});
// stations and tracks in map pixels
export const ROUTE = smoothLine([[132, 330], [236, 268], [330, 292], [432, 214], [520, 118], [640, 104], [742, 176], [820, 262], [918, 250]]);
const RIVER = smoothLine([[0, 120], [160, 160], [300, 130], [420, 300], [600, 320], [720, 438]]), TOWN = [[236, 268, 'Millbrook', -58, -30], [520, 118, 'High Pass', -128, -22], [820, 262, 'Orla', -22, 46]];
export function map(night) {
  return picture(MAP.w, MAP.h, (g) => {
    const land = night ? '#101e37' : '#dde6ec', park = night ? '#14283f' : '#cbdcd9', wet = night ? '#1b3a63' : '#b4cfe4', road = night ? '#1f3453' : '#f7fafb', name = night ? '#8fa6c2' : '#5b6f8a';
    pill(g, 0, 0, MAP.w, MAP.h, 28); g.clip(); g.fillStyle = land; g.fillRect(0, 0, MAP.w, MAP.h);
    const path = (L, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); L.P.forEach((p) => g.lineTo(...p)); g.stroke(); };
    [[180, 60, 210, 120], [470, 380, 260, 120], [700, 70, 180, 90]].forEach(([x, y, a, b], i) => { g.fillStyle = park; g.beginPath(); g.ellipse(x, y, a, b, i * .4 - .3, 0, 7); g.fill(); });
    const sea = () => { g.fillStyle = wet; g.beginPath(); g.moveTo(MAP.w, 0); g.lineTo(980, 0); g.bezierCurveTo(900, 120, 1010, 180, 948, 262); g.bezierCurveTo(900, 330, 990, 380, 940, MAP.h); g.lineTo(MAP.w, MAP.h); g.fill(); }; path(RIVER, 13, wet);
    for (let i = 0; i < 9; i++) path(smoothLine([[i * 130 - 60, 0], [i * 122 + 20 * hash(i), 210], [i * 134 - 30, MAP.h]]), 4, road); for (let i = 0; i < 4; i++) path(smoothLine([[0, 60 + i * 112], [420, 90 + i * 96], [1060, 40 + i * 108]]), 4, road); sea();
    path(ROUTE, 5, night ? 'rgba(255,182,72,.2)' : 'rgba(47,79,124,.28)');
    if (night) { g.globalCompositeOperation = 'lighter'; ROUTE.P.forEach((p, i) => { if (i % 7 === 0) glow(g, p[0] + (hash(i) - .5) * 120, p[1] + (hash(i + 9) - .5) * 90, 14 + 26 * hash(i * 3), C.lamp, .16 + .2 * hash(i * 5)); }); g.globalCompositeOperation = 'source-over'; }
    TOWN.forEach(([x, y, s, dx, dy]) => { g.fillStyle = land; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); g.strokeStyle = night ? C.mist : C.dusk; g.lineWidth = 4; g.stroke(); type(g, s, x + dx, y + dy, text(25, 500), name); });
    type(g, 'Home', 70, 384, text(28, 650), night ? C.moon : C.ink); type(g, 'Sea', 978, 262, text(28, 650), night ? C.moon : C.ink);
  });
}
export const ticketBack = () => sheet((g) => { g.fillStyle = C.white; g.fillRect(0, 0, TW, TH); });
// ---- toggle on the ticket: options, pill, price
export const TRACK = { x: 48, y: 532, w: 620, h: 92, n: 3 }, STEP = (TRACK.w - 16) / 3;
export const pillAt = (i) => TRACK.x + 8 + STEP * i;
export function toggle(g, where, stretch, price, a = 1, knob = 1) {
  g.fillStyle = '#dde5ec'; pill(g, TRACK.x, TRACK.y, TRACK.w, TRACK.h, 46); g.fill(); const names = ['Seat', 'Cabin', 'Suite'], px = pillAt(where) - stretch / 2, pw = STEP + stretch;
  names.forEach((s, i) => type(g, s, pillAt(i) + STEP / 2, 590, text(34, 600), '#4d617d', 'center'));
  if (knob > 0) { const w = lerp(26, pw, knob), h = lerp(26, 76, knob), cx = px + pw / 2; g.save(); g.fillStyle = C.ink; pill(g, cx - w / 2, 578 - h / 2, w, h, 40); g.fill(); g.clip(); fade(g, knob, () => names.forEach((s, i) => type(g, s, pillAt(i) + STEP / 2, 590, text(34, 600), C.lamp, 'center'))); g.restore(); }
  type(g, `€${Math.round(price)}`, 1072, 600, wide(76, 750), C.ink, 'right', -2); type(g, 'one way', 1072 - measure(g, `€${Math.round(price)}`, wide(76, 750), -2) - 20, 598, text(30, 450), '#5b6f8a', 'right');
}
// ---- night pass, dark brushed metal
export const passCard = () => sheet((g) => {
  g.fillStyle = down(g, 0, TH, '#1b2a45', '#101b30', '#0a1222'); g.fillRect(0, 0, TW, TH); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${hash(i) > .5 ? '190,210,235' : '0,0,0'},${.035 * hash(i * 3)})`; g.fillRect(hash(i * 5) * TW - 200, hash(i * 7) * TH, 200 + 500 * hash(i * 11), 1); }
  glow(g, 930, 40, 620, '#5f83b4', .3); g.save(); g.translate(890, 330); g.globalAlpha = .55; crescent(g, 250); g.fillStyle = down(g, -250, 250, '#2a4167', '#16253f'); g.fill(); g.restore();
  mark(g, 92, 104, 84, C.lamp, C.ink); type(g, 'Sovna', 146, 124, wide(52, 750), C.moon, 'left', -1.5); type(g, 'Night pass', 384, 122, text(36, 500), C.mist);
  type(g, 'Cabin 07', 60, 424, wide(118, 750), C.moon, 'left', -4); type(g, 'Lower bed, sea side', 64, 484, text(38, 450), C.mist);
  g.fillStyle = 'rgba(169,188,207,.25)'; g.fillRect(64, 540, TW - 128, 2); [['Home', '22:04'], ['Sea', '07:31'], ['Breakfast', '07:00']].forEach(([a, b], i) => { type(g, a, 64 + i * 270, 594, text(28, 450), C.mist); type(g, b, 64 + i * 270, 640, text(38, 650), C.moon); });
  g.strokeStyle = 'rgba(200,220,245,.28)'; g.lineWidth = 3; pill(g, 1.5, 1.5, TW - 3, TH - 3, 43); g.stroke();
});
export const stamp = () => worn(picture(820, 330, (g) => {
  g.strokeStyle = g.fillStyle = C.ember; g.lineWidth = 15; pill(g, 14, 14, 792, 302, 40); g.stroke(); g.lineWidth = 5; pill(g, 34, 34, 752, 262, 26); g.stroke(); type(g, 'Aboard', 410, 196, wide(156, 900), C.ember, 'center', -3); type(g, 'Sleep well', 410, 262, wide(42, 700), C.ember, 'center', 0);
}), 4, 1);

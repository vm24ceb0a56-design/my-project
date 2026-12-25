// Frames 228-300: five tiles, then the laptop tile grows to fill the frame.
import { g, W, H, M, RED, PAPER, key, keys, seg, cl, smooth, full, box, group, alpha, at, clip, lin, rad, rr, mix, line, txt, font, plate, poly, fillPoly, curve, stroke, canvas, on, hash } from './kit.js';
import { mark, lockup, markPath, MW } from './brand.js';
import { drawLaptop } from './art_laptop.js';
import { watch, phoneBody, PHONE_AT as P } from './art_things.js';
import { quad } from './warp.js';
import { EXTRAS } from './switch.js';
import { runner, dense, sheen, ember } from './heat.js';
import * as T from './times.js';
const BOX = [[789.5, 40.5, 219, 313.5], [1020, 40.5, 219.5, 313.5], [789.5, 366, 219, 314], [1020, 366, 219.5, 314]];
const tile = (i, a, grow, fn) => alpha(a, () => group(() => { const [x, y, w, h] = BOX[i]; g.translate(x + w / 2, y + h / 2); g.scale(grow, grow); g.translate(-w / 2, -h / 2); clip(() => rr(0, 0, w, h, 26), () => fn(w, h)); }));
function watchPicture() { // 260 x 360, origin at the tile's corner less 20
  box(lin(0, 0, 0, 360, [0, '#090404'], [.24, '#1c0405'], [.36, '#5a0503'], [.52, '#a80602'], [.72, '#cf0803'], [1, '#e00a03']), 0, 0, 260, 360);
  box('#0c0506', 0, 117, 260, 15); box('#2a0808', 0, 131, 260, 2); box(lin(0, 133, 0, 172, [0, '#4d0403'], [1, '#7d0503']), 0, 133, 260, 40); box('#0b0405', 0, 172, 260, 16); box('#3c0a08', 0, 187, 260, 2);
  // sprung arm
  for (let i = 0; i < 17; i++) { const x = 6 + i * 3.7, y = 158 + i * 1.15; g.beginPath(); g.ellipse(x, y, 2.5, 7.6, .32, 0, 7); g.lineWidth = 1.5; g.strokeStyle = lin(0, y - 8, 0, y + 8, [0, '#e8e2e2'], [.5, '#6c6466'], [1, '#2a2224']); g.stroke(); } g.beginPath(); g.arc(74, 179, 9.5, 0, 7); g.fillStyle = rad(71, 175, 13, [0, '#a39c9e'], [.6, '#3a3436'], [1, '#120c0d']); g.fill();
  g.filter = 'blur(7px)'; box('rgb(20 0 0 / .75)', 94, 90, 60, 186); g.filter = 'none'; g.drawImage(watch(), 66, 64, 118, 208.8);
  // screen: 0.76 x 0.94 half sizes at 45.4 units
  group(() => { const x = 125, y = 168.4, a = 33, b = 41.6, c = 10; poly([[x - a + c, y - b], [x + a - c, y - b], [x + a, y - b + c], [x + a, y + b - c], [x + a - c, y + b], [x - a + c, y + b], [x - a, y + b - c], [x - a, y - b + c]]); g.fillStyle = lin(0, y - b, 0, y + b, [0, '#ff0a00'], [.45, '#e00400'], [.8, '#4d0202'], [1, '#190102']); g.fill(); g.clip(); fillPoly([[x - 40, y + 44], [x - 40, y + 20], [x + 4, y + 44]], 'rgb(255 160 150 / .16)'); lockup(x - 26, 53, y + 4.6, '#fff'); });
}
// where a point of the phone's glass (-1..1) lands, in the units of its plate
const glass = (u, v) => { let x = u * P.half[0], y = v * P.half[1], z = P.z; const c = Math.cos(P.turn), s = Math.sin(P.turn); [x, z] = [c * x + s * z, -s * x + c * z]; const d = Math.cos(P.tilt), e = Math.sin(P.tilt); [x, y] = [d * x + e * y, -e * x + d * y]; const k = P.cam / (P.cam - z); return [P.w / 2 + x * k * P.unit, P.h / 2 - y * k * P.unit]; };
// second hand of light: it runs round the edge of the glass over sixty small ticks
function watchLive(f) {
  const cx = 125, cy = 168.4, edge = (n) => { const t = n * Math.PI * 2 - Math.PI / 2, c = Math.cos(t), s = Math.sin(t), r = Math.min(30.4 / Math.abs(c || 1e-6), 39 / Math.abs(s || 1e-6), 61.5 / (Math.abs(c) + Math.abs(s))); return [c * r, s * r]; }, k = smooth(seg(f, 236, 242)), u = (f - 236) / 44;
  if (k <= 0) return; g.save(); g.translate(cx, cy); g.globalAlpha *= k; g.lineCap = 'round';
  for (let i = 0; i < 60; i++) { const [x, y] = edge(i / 60), d = (u - i / 60 + 4) % 1, a = .16 + .84 * Math.exp(-d * 16), m = i % 5 ? .95 : .89; line(x * m, y * m, x, y, `rgb(255 ${170 + 70 * a} ${150 + 70 * a} / ${a})`, .7); }
  const [x, y] = edge(((u % 1) + 1) % 1); line(x * .8, y * .8, x, y, '#fff', 1.3); ember(x, y, 2, .9, .9); g.restore();
}
function phoneScreen(scroll = 0, run = -1) { // 200 x 434
  clip(() => rr(0, 0, 200, 434, 20), () => {
    box('#0a0304', 0, 0, 200, 434); box(lin(0, 0, 200, 300, [0, '#ff0a00'], [.4, '#d00500'], [1, '#3a0202']), 0, 0, 200, 434);
    // an invented profile in shadow, rimmed by the red light
    g.save(); g.translate(0, scroll);
    const P = [[206, 34], [150, 44], [112, 66], [94, 98], [88, 128], [85, 146], [89, 158], [78, 178], [67, 198], [72, 207], [83, 210], [80, 220], [84, 228], [79, 236], [84, 247], [83, 262], [92, 278], [116, 282], [142, 276], [160, 284], [164, 306], [178, 330], [196, 350], [214, 366]];
    curve([...P, [230, 380], [230, 20]]); g.fillStyle = '#080304'; g.fill(); fillPoly([[-4, 300], [40, 308], [96, 344], [118, 372], [112, 392], [210, 400], [210, 440], [-4, 440]], '#0a0304'); fillPoly([[-4, 372], [60, 352], [116, 372], [124, 440], [-4, 440]], '#ee0504'); stroke(P.slice(5), 'rgb(255 40 30 / .35)', 7, 3); stroke(P.slice(3), '#ff3426', 2.4, .5); if (run >= 0) runner(dense(P.slice(3)), run, .3, 3.4, 1, .9); g.restore();
    rr(74, 13, 52, 13, 6.5); g.fillStyle = '#000'; g.fill(); lockup(62, 76, 62, '#fff');
    txt('One line from', 146, 188, font(560, 14.6, 'Outfit'), '#fff', 'center', -.2); txt('idea to done.', 146, 206, font(560, 14.6, 'Outfit'), '#fff', 'center', -.2); mark(166, 412, 30, '#fff');
  });
}
const glassNow = canvas(600, 1302).getContext('2d');
function phonePicture(live = null) { // 260 x 360
  if (!live) { box('#080606', 0, 0, 260, 360); box(rad(150, 300, 230, [0, 'rgb(90 10 8 / .55)'], [1, 'rgb(20 4 4 / 0)']), 0, 0, 260, 360);
  // woven table edge
  group(() => { poly([[0, 118], [130, 230], [178, 360], [0, 360]]); g.clip(); box(lin(0, 130, 150, 340, [0, '#3c414c'], [.6, '#2a2d36'], [1, '#14151a']), 0, 110, 200, 250); for (let i = 0; i < 120; i++) for (let j = 0; j < 62; j++) { const x = -20 + i * 1.9, y = 112 + j * 4 + x * .55, k = hash(i * 7.3 + j * 31.7); line(x, y, x + 1.7, y + (i % 2 ? 2.6 : -2.2), `rgb(${k > .5 ? '178 190 204' : '4 5 8'} / ${.12 + .3 * k})`, 1.2); } box(lin(20, 200, 150, 180, [0, 'rgb(0 0 0 / 0)'], [1, 'rgb(0 0 0 / .75)']), 0, 100, 200, 260); });
  g.filter = 'blur(10px)'; fillPoly([[70, 150], [150, 330], [215, 330], [150, 130]], 'rgb(0 0 0 / .8)'); g.filter = 'none';
  g.drawImage(phoneBody(), 12, 36, 240, 330); }
  const x = 12, y = 36, at2 = (u, v) => { const p = glass(u, v); return [p[0] + x, p[1] + y]; };
  if (live) on(glassNow, () => { g.setTransform(3, 0, 0, 3, 0, 0); g.clearRect(0, 0, 200, 434); phoneScreen(...live); });
  quad(live ? glassNow.canvas : plate('phone-screen', 200, 434, 3, () => phoneScreen()), [at2(-1, 1), at2(1, 1), at2(1, -1), at2(-1, -1)]);
}
// the same letters in the same places, their weight swelling as a wave passes from left to right
function waveText(s, x, y, w, px, c, track, u) {
  g.font = font(w, px, 'Outfit'); g.letterSpacing = `${track}px`; g.textAlign = 'left'; const spot = [...s].map((ch, i) => x + g.measureText(s.slice(0, i + 1)).width - g.measureText(ch).width / 2 - track / 2);
  [...s].forEach((ch, i) => { const d = (spot[i] - 21) / 178 - u, k = Math.exp(-d * d * 26); txt(ch, spot[i], y, font(Math.round(w + (800 - w) * k), px, 'Outfit'), mix(c, RED, k * .85), 'center', 0); });
}
function specimen(w, h, k, u = -1) {
  box(PAPER, 0, 0, w, h); if (k <= 0) return;
  const dy = 6 * (1 - k); alpha(k, () => {
    const put = (s, y, wt, px, c, tr) => (u > -.45 && u < 1.8 ? waveText(s, 21, y, wt, px, c, tr, u - (y > 200 ? (y - 180) / 200 : 0)) : txt(s, 21, y, font(wt, px, 'Outfit'), c, 'left', tr));
    put('Tylga', 52 + dy, 300, 34, '#1c1a18', -.3); put('Rounded', 85 + dy, 300, 34, '#1c1a18', -.3);
    [['Bold', 700, 21], ['Medium', 500, 62], ['Regular', 400, 118], ['Light', 300, 172]].forEach(([s, wt, x]) => txt(s, x, 151 + dy, font(wt, 11.4, 'Outfit'), '#2f2b28'));
    ['ABCDEFGHIJKLM', 'NOPQRSTUVWXYZ', 'abcdefghijklmnopqr', 'stuvwxyz 0123456789'].forEach((s, i) => put(s, 236 + i * 17 + dy, 400, 12.2, '#4a4541', i < 2 ? 2.4 : 1.1));
  });
}
// the laptop's own small life: a breath, cables that swing after the camera, light over the metal, keys lit from the centre outwards
function laptopExtra(f) {
  const pull = smooth(seg(f, 271, 275)), t = f - 275, swing = 11 * pull * (t < 0 ? 1 : Math.exp(-t * .1) * Math.cos(t * .42)), idle = 1.6 * Math.sin(f * .12);
  const wave = T.KEY_WAVE.find(([a, b]) => f > a && f < b);
  return { sway: idle + swing, breath: .5 + .5 * Math.sin((f - 228) * .16), gloss: seg(f, 268, 292), keys: wave && ((k, i) => { if (hash(i * 3.7 + wave[0]) > .2) return 0; const far = Math.hypot((k[0] + k[2] / 2 - 350) / 350, (k[1] + k[3] / 2 - 42) / 110), q = (f - wave[0] - 7 * far - 3.4 * hash(i + 5)) / 3.6; return q > 0 && q < 1 ? Math.sin(Math.PI * q ** .6) : 0; }) };
}
export function laptopTile(f) {
  const [s, cx, top] = keys(f, T.LAPTOP), [x0, y0, x1, y1, r] = keys(f, T.TILE_BOX), put = () => { g.save(); g.translate(cx - 642 * s, top - 130 * s); g.scale(s, s); drawLaptop(EXTRAS ? laptopExtra(f) : null); g.restore(); };
  if (f > 281) put(); else clip(() => rr(x0, y0, x1 - x0, y1 - y0, r), put);
}
export function grid(f) {
  full('#060404'); laptopTile(f); if (f > 275) return;
  const z = key(f, T.TILE_ZOOM), fade = T.TILE_FADE.map(([a, b]) => 1 - smooth(seg(f, a, b))), away = 1 - .06 * smooth(seg(f, 269.5, 275));
  tile(0, fade[0], away, (w, h) => { box(RED, 0, 0, w, h); const dx = key(f, T.TILE_JOIN), k = 121 / MW; alpha(smooth(seg(f, ...T.TILE_MARK_IN)), () => mark(w / 2, h / 2 + 1, 121, '#fff', dx / .829 / k)); if (EXTRAS) group(() => { g.translate(w / 2, h / 2 + 1); g.scale(k, k); markPath(); g.scale(1 / k, 1 / k); g.translate(-w / 2, -h / 2 - 1); g.clip(); const u = seg(f, 248, 260); if (u > 0 && u < 1) { const c = -40 + 300 * u; box(lin(c - 30, 20, c + 30, -20, [0, 'rgb(255 120 40 / 0)'], [.5, 'rgb(255 120 40 / .55)'], [1, 'rgb(255 120 40 / 0)']), 0, 0, w, h); } }); });
  const pic = (id, fn, live) => (w, h) => { g.translate(w / 2, h / 2); g.scale(z, z); g.drawImage(plate(id, 260, 360, 3, () => fn()), -130, -180, 260, 360); if (EXTRAS) { g.translate(-130, -180); live(); } };
  tile(1, fade[1], away, pic('watch-tile', watchPicture, () => watchLive(f))); tile(2, fade[2], away, pic('phone-tile', phonePicture, () => phonePicture([46 * (1 - smooth(seg(f, 238, 250))) ** 2, 1.35 * smooth(seg(f, 246, 266))])));
  tile(3, fade[3], away, (w, h) => specimen(w, h, smooth(seg(f, ...T.TYPE_IN)), EXTRAS ? -.4 + 2.2 * seg(f, ...T.TYPE_WAVE) : -1));
}

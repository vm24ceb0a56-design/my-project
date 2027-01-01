// B. The disc player: state, springs and the picture. Numbers are measured from reference frames 120-172.
import { Spring, canvas, cl, lerp, seg, smooth, group, fixed, soft, rr, lin, rad, txt, font, letters, width, chevron, scaleOf, key, hand, layer, lay } from './kit.js';
import { art, TRACKS } from './discs.js';

export const VIEW = { x: 20, y: 440, w: 712, h: 500 };
export const BAR = { x: 58.5, y: 717, w: 635.5 }, LENGTH = 279, R = 138.5, CX = 515, CY = 656.5;
export const BUTTONS = { prev: [58.5, 765, 99, 99], play: [158, 765, 98.5, 99], next: [257, 765, 99, 99], lyrics: [562.5, 804.5, 131.5, 59.5] };
const DEG = Math.PI / 180, PER_UNIT = 2.03, IDLE = 36;
// Frames since "next" at 30 fps: how far the old disc has rolled off and lifted, and how blurred it is.
const OUT = [[0, 0, 0, 0], [1, -4.8, 0, .8], [2, -14.3, 0, 1], [3, -30, 0, 1.3], [4, -53.4, .5, 2], [5, -86, 7.4, 2.8], [6, -129, 29.5, 4.4], [7, -187, 87, 8], [8, -262, 252, 11], [9, -350, 520, 14]];
const IN_AT = 8.6, IN_FROM = 366, IN_RATE = 13.4;

// The new disc arrives turning and coasts to rest on its own, well after it has stopped rolling: 42 degrees are left when it is in place (n = 15).
const REST = 22.6, coast = (n, dir) => { const k = Math.max(0, (REST - n) / (REST - 15)); return [-42 * dir * k ** 2.5, (42 * 2.5 * dir * k ** 1.5) / (REST - 15)]; };

export function make() {
  return {
    px: 0, py: 0, drag: false, playing: true, time: 31.4, track: 0, was: 0, dir: 1, n: 99, spin: 0, still: false, lyricsOn: false,
    bar: new Spring(130, 13.4, .78), bubble: new Spring(131, 11, .76), tilt: new Spring(0, 9, .8), disc: new Spring(0, 30, .9), enter: new Spring(0, IN_RATE, .94), show: new Spring(0, 18), press: new Spring(0, 40, .8), play: new Spring(1, 24, .8), lyrics: new Spring(0, 16, .9),
  };
}
export const xOf = (t) => BAR.x + (t / LENGTH) * BAR.w;
export const timeAt = (x) => cl((x - BAR.x) / BAR.w) * LENGTH;
export function skip(s, dir) { if (s.n < 14) return; s.was = s.track; s.track = (s.track + dir + TRACKS.length) % TRACKS.length; s.dir = dir; s.n = 0; s.entered = false; }

export function step(s, h) {
  s.n += h * 30;
  if (s.drag) s.time = timeAt(s.px); else if (s.playing && s.n > 9) s.time = (s.time + h) % LENGTH;
  if (s.playing && !s.drag) s.spin += IDLE * h;
  if (s.n > 8 && s.n < 9) { s.time = s.keepTime ?? 0; }
  s.bar.to = xOf(s.time); s.bubble.to = xOf(s.time); s.show.to = s.drag ? 1 : 0; s.play.to = s.playing ? 1 : 0; s.lyrics.to = s.lyricsOn ? 1 : 0;
  s.tilt.to = cl(-s.bar.v * .034, -14, 14); s.disc.to = (s.bar.x - BAR.x) * PER_UNIT + s.spin;
  if (!s.entered && s.n >= IN_AT && s.n < 50) { s.entered = true; s.enter.x = IN_FROM * s.dir; s.enter.v = -IN_RATE * IN_FROM * s.dir; s.enter.to = 0; }
  for (const k of ['bar', 'bubble', 'tilt', 'disc', 'enter', 'show', 'press', 'play', 'lyrics']) s[k].step(h);
  if (s.still) { s.disc.v = 0; if (s.n < 14) { s.n = 99; s.enter.set(0); } }
}

export function ground(g, x0, y0, x1, y1) { g.fillStyle = '#f0eef1'; g.fillRect(x0, y0, x1 - x0, y1 - y0); }

const W = { x: 58.5, y: 477.5, w: 635.5, h: 386.5 }, SHELF = 713.5;
const wall = (g) => { rr(g, W.x, W.y, W.w, W.h, 3); g.clip(); };
// The disc smeared around its own centre: the picture averaged over the angle it turned while the shutter was open.
const smears = new Map();
export const MAX = { samples: 8 };
function smear(track, angle, span, u) {
  const r = Math.ceil((R + 2) * u), id = `${r}`; if (!smears.has(id)) smears.set(id, canvas(r * 2, r * 2).getContext('2d'));
  const c = smears.get(id), src = art(track, u), n = Math.max(1, Math.min(MAX.samples, Math.ceil(Math.abs(span) / .45)));
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, r * 2, r * 2); c.translate(r, r);
  for (let i = 0; i < n; i++) { c.save(); c.rotate((angle - span * (n === 1 ? 0 : i / (n - 1) - .15)) * DEG); c.globalAlpha = 1 / (i + 1); c.drawImage(src, -src.width / 2, -src.height / 2); c.restore(); }
  return c.canvas;
}
function sheen(g) {
  const q = g.createConicGradient(0, 0, 0), L = (a, v) => q.addColorStop(((a % 360) + 360) % 360 / 360, `rgba(255,255,255,${v})`);
  [[0, 0], [6, .05], [17, .46], [28, .04], [60, 0], [118, 0], [150, 0], [186, .03], [208, .3], [232, .03], [262, 0], [292, .02], [313, .34], [334, .03], [359.9, 0]].forEach(([a, v]) => L(a, v)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
  const p = g.createConicGradient(0, 0, 0); [[0, .22], [.12, 0], [.3, .05], [.42, .2], [.52, 0], [.72, .26], [.8, 0], [1, .22]].forEach(([a, v]) => p.addColorStop(a, `rgba(0,0,0,${v})`)); g.fillStyle = p; g.beginPath(); g.arc(0, 0, 52, 0, 7); g.fill();
}
function hub(g) {
  g.beginPath(); g.arc(0, 0, 30.3, 0, Math.PI * 2); g.moveTo(17, 0); g.arc(0, 0, 17, 0, Math.PI * 2, true); g.fillStyle = lin(g, -20, -30, 20, 30, [0, '#d8d8dd'], [.5, '#cccbd1'], [1, '#d6d5da']); g.fill();
  g.beginPath(); g.arc(0, 0, 17, 0, 7); g.fillStyle = rad(g, 0, 1, 17, [0, '#ffffff'], [.7, '#fbfafd'], [1, '#ebe9ef']); g.fill();
  g.beginPath(); g.arc(0, 0, 30.3, 0, 7); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .8; g.stroke();
}
function disc(g, track, x, y, angle, speed, blur) {
  const span = speed * cl((Math.abs(speed) - 3) / 6), u = scaleOf(g), img = smear(track, angle, span, u), k = img.width / u;
  const body = (c) => { c.beginPath(); c.arc(0, 0, R, 0, 7); c.save(); c.clip(); c.drawImage(img, -k / 2, -k / 2, k, k); c.restore(); sheen(c); hub(c); c.beginPath(); c.arc(0, 0, R - .6, 0, 7); c.strokeStyle = 'rgba(255,255,255,.72)'; c.lineWidth = 1.3; c.stroke(); };
  // through the glass shelf: squashed, dimmed, a little out of focus, with coloured edges
  group(g, () => {
    const near = cl(1 - (CY - y) / 62); if (near <= 0) return; blur *= 1.7; g.beginPath(); g.rect(W.x, SHELF + 7, W.w, 200); g.clip(); g.translate(x, y + R - 53); g.scale(.55 + .45 * near, 1); g.globalAlpha = Math.min(1, near * 1.6); const al = g.globalAlpha;
    group(g, () => { g.globalAlpha = .26 * al; g.filter = `blur(${((8 + blur) * u).toFixed(1)}px)`; g.scale(.8, .42); g.translate(4, 16); g.beginPath(); g.arc(0, 0, R, 0, 7); g.fillStyle = '#5b5862'; g.fill(); });
    const glass = layer(g, 'glassdisc', (c) => {
      c.scale(.75, .383); c.beginPath(); c.arc(0, 0, R, 0, 7); c.fillStyle = '#dedce0'; c.fill(); c.save(); c.clip(); c.globalAlpha = .56; c.rotate(Math.PI); c.scale(1.16, 1.5); c.drawImage(img, -k / 2, -k / 2 + 20, k, k); c.restore();
      [['rgba(90,190,255,.7)', -1.6], ['rgba(255,120,120,.55)', 1.6]].forEach(([q, d]) => { c.beginPath(); c.arc(d, d * .6, R, 0, 7); c.strokeStyle = q; c.lineWidth = 1.6; c.stroke(); }); c.beginPath(); c.arc(0, 0, R + .8, 0, 7); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.stroke();
    });
    g.globalAlpha = al; g.filter = `blur(${((.7 + blur) * u).toFixed(2)}px)`; lay(g, glass);
  });
  group(g, () => {
    g.beginPath(); g.rect(W.x - 40, W.y - 40, W.w + 80, SHELF - W.y + 40.5); g.clip();
    group(g, () => { g.translate(x - 8, y + 9); g.filter = `blur(${((13 + blur) * u).toFixed(1)}px)`; g.beginPath(); g.arc(0, 0, R - 5, 0, 7); g.fillStyle = 'rgba(52,46,60,.36)'; g.fill(); });
    g.translate(x, y); if (blur > .1) g.filter = `blur(${(blur * u).toFixed(2)}px)`;
    if (blur > .1) { const l = layer(g, 'disc', (c) => { c.filter = 'none'; body(c); }); lay(g, l); } else body(g);
  });
}

export const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function button(g, k, p) { const [x, y, w, h] = BUTTONS[k]; g.save(); g.shadowColor = 'rgba(70,64,84,.13)'; g.shadowBlur = 11 * scaleOf(g); g.fillStyle = '#fefcff'; g.fillRect(x, y, w, h); g.restore(); if (p) { g.fillStyle = `rgba(60,50,70,${p * .05})`; g.fillRect(x, y, w, h); } }
export function draw(g, s, f) {
  const u = scaleOf(g), n = s.n, T = TRACKS[s.track], O = TRACKS[s.was];
  fixed(g, 'window', (c) => [[34, 70, .24, 26], [6, 14, .1, 4]].forEach(([oy, b, a, inset]) => group(c, () => { const g = c; g.shadowColor = `rgba(70,62,78,${a})`; g.shadowBlur = b * u; g.shadowOffsetY = oy * u; g.fillStyle = '#fff'; g.fillRect(W.x + inset, W.y + inset * 2, W.w - inset * 2, W.h - inset * 2.4); })));
  g.save(); wall(g);
  g.fillStyle = lin(g, 0, W.y, 0, SHELF, [0, '#fefdff'], [.72, '#fefcff'], [.9, '#f6f4f7'], [1, '#e9e7ea']); g.fillRect(W.x, W.y, W.w, SHELF - W.y);
  g.fillStyle = lin(g, 0, SHELF, 0, W.y + W.h, [0, '#f1eff2'], [.4, '#f8f6f9'], [.8, '#fdfbfe'], [1, '#fefcff']); g.fillRect(W.x, SHELF, W.w, 160);
  const a = s.disc.x, v = s.disc.v / 30;
  if (n < 9) { const q = key(n, OUT, 1) * s.dir; disc(g, s.was, CX + q, CY - key(n, OUT, 2), a + q * .43, v + (key(n + .5, OUT, 1) - key(n - .5, OUT, 1)) * .5 * s.dir, key(n, OUT, 3)); }
  // the time line's rewind must not turn the new disc back, so it takes over the shared spring only once it is at rest
  if (n >= IN_AT) { const q = s.enter.x, e = Math.abs(q), [roll, turn] = coast(n, s.dir), dv = Math.abs(s.enter.v) / 30, own = smooth(cl((n - 18) / 9)), rest = (xOf(s.time) - BAR.x) * PER_UNIT + s.spin; if (e < 420) disc(g, s.track, CX + q, CY, lerp(rest, a, own) + roll, v * own + cl(turn, -70, 70), e < 1 ? 0 : cl(dv * .082, 0, 13)); }
  // shelf and time line
  g.fillStyle = '#fdfdfd'; g.fillRect(W.x, SHELF, W.w, 7); g.fillStyle = 'rgba(80,70,90,.07)'; g.fillRect(W.x, SHELF + 7, W.w, 1.2);
  g.fillStyle = lin(g, 0, SHELF, 0, SHELF + 7, [0, '#ee1450'], [1, '#e20b44']); g.fillRect(W.x, SHELF, Math.max(0, s.bar.x - W.x), 7);
  ['#f05864', '#f7c73d', '#3be552'].forEach((c, i) => { g.beginPath(); g.arc(78.2 + i * 20, 499, 6.1, 0, 7); g.fillStyle = c; g.fill(); });
  const tf = font(500, 29.6), ink = '#050406';
  txt(g, 'Now playing', 88, 591, font(500, 17), '#c91c49', 'left', -.35);
  if (n < 9) letters(g, O.title, 88.3, 629, tf, ink, -1.1, (i) => 1 - (n - 2 - i * .45) / 2, 5, -4);
  if (n >= 8) letters(g, T.title, 88.3, 629, tf, ink, -1.1, (i) => (n - 6.8 - i * .45) / 3.6, 5, 5);
  const same = O.artist === T.artist, sw = same ? 1 : smoothstep(n);
  [[O, 1 - sw], [T, sw]].forEach(([t, k]) => soft(g, (1 - k) * 4, k, () => { rr(g, 89.5, 648, 20.5, 20.5, 5); g.fillStyle = lin(g, 90, 648, 110, 668, [0, t.hue[0]], [1, t.hue[1]]); g.fill(); g.beginPath(); g.arc(101.5, 660.5, 5.4, 0, 7); g.fillStyle = t.hue[2]; g.fill(); txt(g, t.artist, 118, 664.8, font(450, 18.6), '#b5b3b7', 'left', -.4); }));
  controls(g, s, u); g.restore(); bubble(g, s, u);
  if (f) hand(g, s.px, s.py, 1);
}
const smoothstep = (n) => { const k = seg(n, 5, 11); return k * k * (3 - 2 * k); };
function controls(g, s, u) {
  button(g, 'next'); button(g, 'prev'); button(g, 'lyrics'); const [x, y, w, h] = BUTTONS.play;
  g.fillStyle = lin(g, 0, y, 0, y + h, [0, '#ee5272'], [.2, '#ea2e58'], [.5, '#e8174b'], [1, '#c60031']); g.fillRect(x, y, w, h); g.fillStyle = lin(g, x, y, x + w * .7, y + h * .6, [0, 'rgba(255,190,200,.28)'], [1, 'rgba(255,190,200,0)']); g.fillRect(x, y, w, h);
  const p = cl(s.play.x), q = 1 - .07 * s.press.x;
  group(g, () => { g.translate(x + w / 2, y + h / 2); g.scale(q, q); g.fillStyle = '#fff'; soft(g, (1 - p) * 3, p, () => { rr(g, -12.7, -15.8, 9.4, 31.6, 2.6); g.fill(); rr(g, 3.3, -15.8, 9.4, 31.6, 2.6); g.fill(); }); soft(g, p * 3, 1 - p, () => { g.beginPath(); g.moveTo(-10, -15); g.lineTo(16, 0); g.lineTo(-10, 15); g.closePath(); g.lineJoin = 'round'; g.fill(); }); });
  g.fillStyle = '#d8d6d9';
  [[108, -1, 'prev'], [306.5, 1, 'next']].forEach(([cx, d]) => { g.beginPath(); g.moveTo(cx - d * 13.7, 802.5); g.lineTo(cx + d * 8.6, 814.5); g.lineTo(cx - d * 13.7, 826.5); g.closePath(); g.fill(); g.fillRect(d > 0 ? cx + 10 : cx - 14, 802.5, 4, 24); });
  txt(g, 'Lyrics', 594, 841.3, font(450, 19.8), '#b2b0b4', 'left', -.3); g.strokeStyle = '#a5a3a8'; g.lineWidth = 1.9; g.lineCap = g.lineJoin = 'round'; group(g, () => { g.translate(663, 834); g.rotate(Math.PI * cl(s.lyrics.x)); chevron(g, 0, 0, 6.6, 'down'); });
  const k = s.lyrics.x; if (k > .01) group(g, () => {
    const hh = 250 * k; g.beginPath(); g.rect(378, 804.5 - hh, 316, hh); g.clip(); g.fillStyle = 'rgba(254,252,255,.95)'; g.fillRect(378, 540, 316, 270);
    const L = TRACKS[s.track].lines, now = Math.floor(s.time / 7) % L.length;
    L.forEach((t, i) => txt(g, t, 402, 600 + i * 34 + (1 - k) * 40, font(i === now ? 600 : 450, 18.6), i === now ? '#17151a' : '#b5b3b7', 'left', -.3));
  });
}
function bubble(g, s, u) {
  const a = cl(s.show.x); if (a < .02) return;
  soft(g, (1 - a) * 4, a, () => {
    g.translate(s.bubble.x, 689 + (1 - a) * 10); g.rotate(s.tilt.x * DEG); g.save(); g.shadowColor = 'rgba(20,16,30,.28)'; g.shadowBlur = 9 * u; g.shadowOffsetY = 4 * u; rr(g, -27.5, -15.5, 55, 31, 14); g.fillStyle = lin(g, 0, -16, 0, 16, [0, '#36343a'], [1, '#211f24']); g.fill(); g.restore();
    rr(g, -27, -15, 54, 30, 13.6); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = .8; g.stroke(); txt(g, clock(timeAt(s.bar.x)), 0, 5.4, font(700, 15.4), '#fff', 'center', -.2);
  });
}

// The film. Shot one drags the line, shot two (a closer cut) presses next.
const TIP = [[110, 129, 708], [116, 131, 708], [117.5, 134, 709], [119, 146, 710], [120, 172, 710.5], [121, 204, 710.5], [122, 238, 710.5], [123, 262.5, 710.5], [124, 278, 711], [125, 288, 711], [126, 298, 711.5], [127, 304.5, 712], [128, 307, 712.5], [130, 309, 712.5], [133, 310, 712.5], [138, 309.5, 712.5], [139, 306.5, 713.5], [140, 301, 714], [141, 295.5, 716], [142, 283.5, 718], [143, 269, 721], [144, 254, 725]];
export const filmStart = (a) => (a < 144 ? 110 : 140);
export function filmMake(a) {
  const s = make(); s.film = a; s.drag = a < 144; s.playing = true; s.show.set(a < 144 ? 1 : 0);
  if (a < 144) { s.bar.set(124); s.bubble.set(124); s.tilt.set(-6); s.time = timeAt(124); s.spin = 206; s.disc.set((124 - BAR.x) * PER_UNIT + 206); } else { s.time = 20; s.keepTime = 0; s.bar.set(xOf(20)); s.spin = 72; s.disc.set((s.bar.x - BAR.x) * PER_UNIT + 72); s.disc.v = IDLE; }
  return s;
}
export function filmStep(s, h, f) {
  if (s.film < 144) { s.px = key(f, TIP, 1); s.py = key(f, TIP, 2); if (f < 138.5) s.spin += h * 22; } else { s.px = 296.3; s.py = 784.5; s.press.to = 0; if (f >= 150 && s.n > 50) skip(s, 1); }
  const keep = s.px; if (s.film < 144) s.px = s.px - 5; step(s, h); s.px = keep;
}

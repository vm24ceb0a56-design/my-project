// IN BETWEEN v3: picture cut to the approved gravity track (138.46 BPM, 26 frames a beat, 104 a bar).
// Drops land at 10.400 s (frame 624) and 27.733 s (frame 1664); one beat of hang before each.
import { shutterSamples } from './motion-kit.mjs';
import { W, C, E, P, buf, rise, probeGlyph, measure } from './lib.js';
import { ctxData, hook, sceneEvery, counter } from './scenes_a.js';
import { smolder, icon, SMOLDER_BLUR, ICON_BLUR } from './scenes_smolder.js';
import { words, WORDS_BLUR } from './scenes_words.js';
import { phone, desktop, PHONE_BLUR, DESKTOP_BLUR } from './scenes_devices.js';
import { BEAT, fallingSquare, impactRing, coinBreak, cogito, engraved, outro } from './scenes_c.js';

const F = (n) => n / 60;
ctxData.footScale = BEAT / 0.25; // hook footage plays at its own speed while the shots stretch to a beat
export const DUR = F(2305); // the track with its tail, 38.42 s

// [global start, global end, draw(ctx, local), local start, speed k, blur list in local time]
const SEGS = [
  [0, F(104), (c, t) => { const s = Math.min(3, Math.floor(t / BEAT)); hook(c, s * 0.25 + (t - s * BEAT) * (0.25 / BEAT)); }, 0, 1, []],
  [F(104), F(208), (c, t) => sceneEvery(c, t), 1.0, 1.85 / F(104), []],
  [F(208), F(598), (c, t) => smolder(c, t), 0, 6 / F(390), SMOLDER_BLUR],
  [F(598), F(624), (c) => { c.fillStyle = C.K; c.fillRect(0, 0, 1920, 1080); }, 0, 1, []], // the hang
  [F(624), F(832), (c, t) => icon(c, t), 0, 4 / F(208), ICON_BLUR],
  [F(832), F(1144), (c, t) => phone(c, t), 0.12, 5.88 / F(312), PHONE_BLUR],
  [F(1144), F(1352), (c, t) => words(c, t), 0, 4 / F(208), WORDS_BLUR],
  [F(1352), F(1456), (c, t) => counter(c, t), 11.6, 3.0 / F(104), []],
  [F(1456), F(1664), (c, t) => coinBreak(c, t), 0, 1, [[0.01, 2.87, 6]]],
  [F(1664), F(1768), (c, t) => cogito(c, t), 0, 1, [[0.1, 1.0, 6]]],
  [F(1768), F(1872), (c, t) => engraved(c, t), 0, 1, []],
  [F(1872), F(2080), (c, t) => desktop(c, t), 0, 4 / F(208), DESKTOP_BLUR],
  [F(2080), DUR + 1, (c, t) => outro(c, t), 0, 1, [[0.02, 2.2, 6]]],
];
const segAt = (t) => SEGS.find((s) => t >= s[0] && t < s[1]) || SEGS[SEGS.length - 1];

function film(ctx, t) {
  const s = segAt(t);
  s[2](ctx, s[3] + (t - s[0]) * s[4]);
  if (t >= F(520) && t < F(624)) fallingSquare(ctx, t - F(520)); // falls on the falling tone, hangs in the silence
  if (t >= F(624) && t < F(624) + 0.6) impactRing(ctx, t - F(624));
}

// ---------- labels: small mono name of each element, top-right on a dark pill ----------
const LABELS = [
  [F(104) + 0.1, 'MASKED RISE'], [3.9, 'SMOLDER'], [F(520), 'FALL + HANG'], [10.45, 'ICON MORPH'], [11.27, 'METAL LIGHT TRACE'],
  [13.9, 'PHONE SHOWCASE'], [14.7, 'BLUE RIPPLE'], [15.8, '3D TURN'], [17.0, 'WATCH JOINS'],
  [19.1, 'SILK'], [19.9, '3D-SHIFTED WORDS'], [22.55, 'COUNTER + GRID SPLIT'], [24.3, 'COIN BOUNCE'], [26.6, 'CIRCULAR TEXT'],
  [27.76, 'COGITO EDITORIAL'], [29.5, 'ENGRAVED LINES'], [31.25, 'FLOATING DESKTOP'], [32.0, 'CURSOR + CLICK'], [32.7, 'WINDOW CUTS'],
];
const QUIET = [F(598), F(1638)];
function hud(ctx, t) {
  if (t >= F(2080)) return;
  for (let i = 0; i < LABELS.length; i++) {
    const [t0, name] = LABELS[i];
    const next = i + 1 < LABELS.length ? LABELS[i + 1][0] : F(2080);
    const quiet = QUIET.find((q) => q > t0) ?? 99;
    const ex = Math.min(t0 + 1.3, next - 0.24, quiet - 0.25); // labels are gone before each silence
    if (t < t0 || t > ex + 0.3) continue;
    const x = W - 96, y = 54 + 30;
    const k = E.o(P(t, t0, 0.3)) * (1 - E.o(P(t, ex, 0.2)));
    ctx.save(); ctx.globalAlpha = 0.85 * k; ctx.fillStyle = C.K;
    const w = measure(ctx, name, 'mono', 20) + 40;
    ctx.beginPath(); ctx.roundRect(x - w + 20, y - 30, w, 72, 12); ctx.fill(); ctx.restore();
    const o = { dur: 0.35, stag: 0.008, align: 'right', exit: ex, exitDur: 0.2, exitStag: 0.003, exitEase: E.o };
    rise(ctx, name, x, y, 20, 'mono', C.W, t, t0, o);
    rise(ctx, String(i + 1).padStart(2, '0'), x, y + 30, 20, 'mono', C.Y, t, t0 + 0.05, o);
  }
}

// ---------- motion blur: 180-degree shutter where the scene asks for it ----------
function samplesAt(t) {
  const s = segAt(t), lt = s[3] + (t - s[0]) * s[4];
  for (const [a, b, n] of s[5]) if (lt >= a && lt < b) return n;
  if (t >= F(520) && t < F(598)) return 6; // the falling square
  return 1;
}
function draw(ctx, t) { film(ctx, t); hud(ctx, t); }

/** Draw frame t into ctx (2D context of a 1920x1080 canvas). */
export function renderFrame(ctx, t) {
  const n = samplesAt(t);
  if (n <= 1) { draw(ctx, t); return; }
  const acc = buf('acc');
  shutterSamples(t, { fps: 60, angle: 180, samples: n }).forEach((ti, i) => {
    const tmp = buf('tmp'); draw(tmp.x, ti);
    acc.x.globalAlpha = 1 / (i + 1); acc.x.drawImage(tmp.c, 0, 0);
  });
  ctx.drawImage(acc.c, 0, 0);
}

// ---------- picture map against the music (the sound is the approved track) ----------
export const CUES = [
  [0, 'intro bar 1', 'hook: CUT / song-finder / U / ninja-card, one shot per beat'],
  [F(104), 'intro bar 2', 'accent square lands, Every frame rises'],
  [F(208), 'build bars 3-6', 'SMOLDER: smoke, arcs strike, chrome word'],
  [F(520), 'fall start', 'blue square falls from the top, accelerating with the falling tone'],
  [F(598), 'silence (1 beat)', 'square hangs dead still in black'],
  [F(624), 'DROP 1 impact', 'square slams, ring bursts, morphs into the app icon'],
  [11.27, 'drop 1', 'metal light trace runs round the icon mark'],
  [F(832), 'drop 1 bar 9', 'icon fills the frame: it is the phone screen, pull back to the phone on the blue ripple'],
  [F(1144), 'drop 1 bar 12', '3D-shifted words "wants to become" on silk'],
  [F(1352), 'drop 1 bar 14', 'counter 2 to 514 with the splitting grid'],
  [F(1456), 'break', 'coin bounces on every bouncing-ball hit (f1456, 1508, 1545, 1572, 1592, 1606, 1616, 1623, 1628)'],
  [26.6, 'break', 'circular text rings the resting coin'],
  [F(1638), 'silence (1 beat)', 'everything freezes, ring text stops'],
  [F(1664), 'DROP 2 impact', 'Cogito editorial on cream: giant type lands, layers drop per eighth note'],
  [F(1768), 'drop 2 bar 18', 'engraved metal lines draw the architecture, light grazes across'],
  [F(1872), 'drop 2 bars 19-20', 'floating desktop on silk, cursor clicks, window cuts, collapses to a coin'],
  [F(2080), 'outro', 'coin drops and bounces on each water drop (f2098, 2137, 2164, 2182, 2194, 2202, 2208, 2212), ripples, end title'],
];

/** Call once fonts are registered: thumbs = 42 loaded images. */
export function setup(thumbs, footage) {
  ctxData.thumbs = thumbs;
  if (footage) ctxData.footage = footage; // (name, frameIndex) => image or null
  ctxData.probes.o = probeGlyph('o', 'display', 400, 0.27, 'stroke');
  ctxData.probes.U = probeGlyph('U', 'display', 560, 0.4, 'counter');
}

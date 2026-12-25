// IN BETWEEN: timeline, motion blur, transition labels, sound-effect cues.
import { shutterSamples } from './motion-kit.mjs';
import { W, H, CX, CY, C, E, P, sp, buf, rise, probeGlyph, clamp, measure } from './lib.js';
import { ctxData, hook, sceneEvery, sceneCarousel, whipPan, sceneBecome, palette, sceneNext, implode, counter, ACC } from './scenes_a.js';
import { wall, mosaicReveal, flip, rippleReveal, glitch, still, rowsScene, endTitle, loop } from './scenes_b.js';

export const DUR = 33.5;

function film(ctx, t) {
  if (t < 1.0) return hook(ctx, t);
  if (t < 3.25) return sceneEvery(ctx, t);
  if (t < 4.75) return sceneCarousel(ctx, t);
  if (t < 5.4) return whipPan(ctx, t);
  if (t < 7.0) return sceneBecome(ctx, t);
  if (t < 9.12) return palette(ctx, t, t < 7.9 ? sceneBecome : sceneNext);
  if (t < 11.15) return sceneNext(ctx, t);
  if (t < 11.6) return implode(ctx, t);
  if (t < 14.65) return counter(ctx, t);
  if (t < 15.45) return mosaicReveal(ctx, t, counter, ACC);
  if (t < 18.6) {
    wall(ctx, t);
    if (t >= 18.2) { const z = 72 * sp('snap', t - 18.2); ctx.fillStyle = C.R; ctx.fillRect(CX - z / 2, CY - z / 2, z, z); }
    return;
  }
  if (t < 21.2) return flip(ctx, t);
  if (t < 22.55) return rippleReveal(ctx, t);
  if (t < 23.45 + 2 / 60) return glitch(ctx, t);
  if (t < 24.8) return still(ctx, t);
  if (t < 27.75) return rowsScene(ctx, t);
  if (t < 31.85) return endTitle(ctx, t);
  return loop(ctx, t);
}

// ---------- transition labels (top-right, inside graphics safe) ----------
const LABELS = [
  [1.35, 'MASKED RISE'], [2.85, 'HEADLINE TO HEADER HAND-OFF'], [3.7, 'WHIP SLIDE + MOTION BLUR'],
  [4.75, 'WHIP PAN'], [6.0, 'CROSS-DISSOLVE + PUNCH-IN'], [7.05, 'DIAGONAL BAND WIPE'], [8.5, 'SLIDE-OFF WIPE'],
  [10.55, 'ZOOM-THROUGH'], [11.15, 'IMPLODE INTO ACCENT'], [11.75, 'COUNTER SWAP + GRID SPLIT'],
  [14.65, 'RIPPLE TO MOSAIC REVEAL'], [15.5, 'STEPPED WALL SCROLL'], [16.4, 'TYPE-ON'], [18.0, 'SCATTER DISSOLVE'],
  [18.97, 'RADIAL FILL + 3D CARD FLIP'], [20.7, 'CARD TO FIELD'],
  [21.3, 'RIPPLE + CIRCLE REVEAL'], [22.55, 'GLITCH SLICE'], [23.45, 'INVERT CUT'], [24.3, 'DEFOCUS + DISSOLVE'],
  [24.95, 'SQUARE MASK REVEAL'], [25.7, 'PARALLAX ROWS'], [27.0, 'PULL-BACK HAND-OFF'], [32.3, 'LOOP MATCH CUT'],
];
const QUIET = [[27.62, 32.3], [33.3, 99]]; // no labels on the end title and the final hold
// ink by what sits under the top-right corner at time t
const INK = [[0, C.W], [4.95, C.K], [7.22, C.K], [8.75, C.W], [11.25, C.K], [15.15, C.W], [18.97, C.K], [21.95, C.W],
  [23.45, C.K], [24.66, C.W], [32.3, C.K]];
const PILL = [[14.95, 18.6], [24.95, 27.7]]; // busy backgrounds: dark pill behind the label
const inkAt = (t) => { let c = C.W; for (const [t0, col] of INK) if (t >= t0) c = col; return c; };
const inWin = (t, wins) => wins.some(([a, b]) => t >= a && t < b);
function hud(ctx, t) {
  for (let i = 0; i < LABELS.length; i++) {
    const [t0, name] = LABELS[i];
    const next = i + 1 < LABELS.length ? LABELS[i + 1][0] : 99;
    const quiet = QUIET.find(([a]) => a > t0)[0];
    const ex = Math.min(t0 + 1.3, next - 0.24, quiet - 0.24);
    if (t < t0 || t > ex + 0.3 || inWin(t, QUIET)) continue;
    const pill = inWin(t0 + 0.01, PILL), ink = pill ? C.W : inkAt(t), x = W - 96, y = 54 + 30;
    if (pill) {
      const k = E.o(P(t, t0, 0.3)) * (1 - E.o(P(t, ex, 0.2)));
      ctx.save(); ctx.globalAlpha = 0.92 * k; ctx.fillStyle = C.K;
      const w = measure(ctx, name, 'mono', 20) + 40;
      ctx.beginPath(); ctx.roundRect(x - w + 20, y - 30, w, 72, 12); ctx.fill(); ctx.restore();
    }
    const o = { dur: 0.35, stag: 0.008, align: 'right', exit: ex, exitDur: 0.2, exitStag: 0.003, exitEase: E.o };
    rise(ctx, name, x, y, 20, 'mono', ink, t, t0, o);
    rise(ctx, String(i + 1).padStart(2, '0'), x, y + 30, 20, 'mono', ink, t, t0 + 0.05, { ...o, alpha: 0.5 });
  }
}

// ---------- motion blur: 180-degree shutter only during fast moves ----------
const BLUR = [[2.85, 3.25, 8], [3.25, 3.62, 10], [3.78, 4.04, 10], [4.24, 4.5, 10], [4.75, 5.2, 12], [7.05, 7.6, 16],
  [8.5, 9.12, 16], [10.7, 11.13, 12], [11.15, 11.57, 10], [15.5, 15.72, 10], [16.0, 16.22, 10], [16.5, 16.72, 10],
  [17.0, 17.22, 10], [17.5, 17.72, 10], [18.05, 18.56, 8], [20.7, 21.2, 10], [27.35, 27.75, 10], [31.95, 32.3, 8], [32.3, 32.85, 12]];
const samplesAt = (t) => { for (const [a, b, n] of BLUR) if (t >= a && t < b) return n; return 1; };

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

// ---------- sound-effect cues (no audio rendered; Meghana supplies sources) ----------
export const CUES = [
  [0.0, 'impact', 'opening hit on CUT (same frame as the last, so it loops)'], [0.25, 'cut hit', 'jump cut'], [0.5, 'cut hit', 'punch-in'], [0.75, 'cut hit', 'pull-out'],
  [1.0, 'pop', 'accent square lands'], [1.5, 'soft riser', 'Every frame rises'], [2.2, 'tick', 'underline'],
  [2.85, 'whoosh short', 'headline flies to header'], [3.25, 'whoosh', 'carousel whips in'], [3.78, 'whoosh short', 'carousel step'],
  [4.24, 'whoosh short', 'carousel step'], [4.75, 'whoosh big', 'whip pan'], [4.98, 'thud', 'pan lands'],
  [6.0, 'snap', 'dissolve to become'], [7.0, 'swish x4', 'colour bands, one per band 70 ms apart'], [7.72, 'ticks', 'labels'],
  [8.5, 'swish x4', 'bands slide off'], [9.0, 'soft riser', 'the next'], [9.25, 'hit', 'one.'],
  [10.55, 'riser to whoosh', 'zoom-through'], [11.13, 'impact', 'red fills frame'], [11.15, 'reverse whoosh', 'implode'],
  [11.57, 'pop', 'accent lands'], [11.75, 'click', 'counter 2'], [12.25, 'click', '4'], [12.75, 'click', '16'], [13.25, 'click', '64'],
  [13.75, 'click', '256'], [14.25, 'click + bass', '514'], [14.65, 'water ripple / shimmer', 'mosaic reveal'],
  [15.5, 'whoosh short', 'wall step'], [16.0, 'whoosh short', 'wall step'], [16.5, 'whoosh short', 'wall step'],
  [17.0, 'whoosh short', 'wall step'], [17.5, 'whoosh short', 'wall step'], [15.78, 'typing', 'caption types on (about 1.8 s)'],
  [18.0, 'scatter / paper flurry', 'tiles fly out'], [18.2, 'pop', 'square'], [18.6, 'swell', 'card grows, white bloom'],
  [19.2, 'card flip', 'flip 1'], [20.15, 'card flip', 'flip 2'], [20.7, 'whoosh', 'card fills frame'],
  [21.15, 'water drop', 'dot drops'], [21.55, 'deep whoosh', 'circle opens'], [21.75, 'hit', 'Nothing'],
  [22.55, 'glitch burst', '0.2 s'], [23.45, 'hard snap', 'invert cut'], [23.48, 'silence', 'still. holds (leave it dry)'],
  [24.3, 'tape stop / low pass', 'defocus'], [24.8, 'whoosh', 'square opens'], [24.95, 'swish x6', 'rows slide in'],
  [27.35, 'reverse whoosh', 'pull-back'], [27.75, 'pop', 'square'], [28.0, 'hit', 'IN'], [28.15, 'shimmer', 'between'],
  [31.1, 'swish', 'title exits'], [31.85, 'riser', 'colour fill'], [32.3, 'reverse whoosh', 'pull-out of the U'], [33.0, 'impact', 'CUT lands, loop'],
].sort((a, b) => a[0] - b[0]);

/** Call once fonts are registered: thumbs = 42 loaded images. */
export function setup(thumbs, footage) {
  ctxData.thumbs = thumbs;
  if (footage) ctxData.footage = footage; // (name, frameIndex) => image or null
  ctxData.probes.o = probeGlyph('o', 'display', 400, 0.27, 'stroke');
  ctxData.probes.U = probeGlyph('U', 'display', 560, 0.4, 'counter');
}

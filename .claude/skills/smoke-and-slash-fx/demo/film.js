// The demo film, one moment at a time: smoke builds, a light circles it, three slashes part it, a word is left standing in the gap.
import { context } from './kit/gl.js';
import { Smoke, camera, maskFrom, blend, PALETTES } from './kit/smoke.js';
import { Slashes, slash, cutOf, glowsOf, PRESETS } from './kit/slash.js';
import { Stage } from './kit/stage.js';
import { outlines, forge, METALS } from './light-trace.js';
const W = 1920, H = 1080, WORD = 'SMOLDER';
export const DUR = 13;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), seg = (t, a, b) => cl((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (k) => k * k * k * (k * (6 * k - 15) + 10);
// a glide through keys that never changes speed suddenly
const key = (t, K) => { let v = K[0][1]; for (let i = 1; i < K.length; i++) v += (K[i][1] - K[i - 1][1]) * smooth(seg(t, K[i - 1][0], K[i][0])); return v; };

// [when, slash]. Each one starts from another side; the third is the widest and opens the space for the word.
const CUTS = [
  [4.3, slash({ colors: 'fire', at: [-.03, .0, .2], radius: .43, tilt: -.86, roll: .32, start: -2.75, sweep: 4.9, width: .15, gap: .05, impact: .5, seed: 3 })],
  [5.75, slash({ colors: 'gold', at: [.05, -.02, .22], radius: .46, tilt: -1.02, roll: -.5, start: 5.7, sweep: -4.7, width: .14, gap: .046, impact: .55, seed: 8 })],
  [7.1, slash({ colors: 'ice', at: [0, .04, .24], radius: .62, oval: .8, tilt: -1.08, roll: .12, start: -3.3, sweep: 4.5, width: .15, gap: .055, impact: .42, seed: 5, swing: .26, linger: .75 })],
];
const REVEAL = 7.55, SIZE = 172, BOX = [0, .005, 1.5, .3];

export async function init(canvas) {
  const font = new FontFace('Syne', 'url(fonts/syne-latin-wght-normal.woff2)', { weight: '400 800' }); document.fonts.add(await font.load());
  const gl = context(canvas), stage = new Stage(gl, W, H), smoke = new Smoke(gl, { width: 864, height: 486, quality: 'normal', seed: 1 }), blades = new Slashes(gl);
  const type = (x, px, cx, cy) => { x.font = `800 ${px}px Syne`; x.letterSpacing = `${px * .05}px`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText(WORD, cx + px * .025, cy + px * .35); };
  smoke.mask(maskFrom((x, w, h) => type(x, SIZE / 1080 * w / BOX[2], w / 2, h / 2), 960, 192), BOX);
  const word = Object.assign(document.createElement('canvas'), { width: W, height: 420 }), g = word.getContext('2d'), paths = outlines((x) => type(x, SIZE, W / 2, 210), W, 420, { round: 3 });

  function drawWord(t) {
    g.clearRect(0, 0, W, 420); const q = seg(t, REVEAL + .25, REVEAL + 3); if (q <= 0) return null;
    forge(g, paths, q, { metal: { ...METALS.gold, lo: [92, 58, 30], mid: [226, 172, 104], hi: [255, 247, 226], glow: [255, 150, 60] }, width: 3.2, light: -2.4 + (t - REVEAL) * .42, stagger: .4, depth: .95 }); return word;
  }

  window.DUR = DUR;
  window.render = (t) => {
    t = cl(t, 0, DUR - 1e-4);
    // each hit nudges the lens; it swings back like a spring
    let kx = 0, ky = 0, kick = 0; for (const [at, s] of CUTS) { const a = t - at - .1; if (a > 0) { const e = Math.exp(-a * 6.5) * (1 - Math.exp(-a * 60)); kx += e * .011 * Math.sin(a * 31) * Math.sign(s.sweep); ky += e * .008 * Math.cos(a * 27 + .8); kick += e; } }
    const cam = camera({ yaw: key(t, [[-1, -.3], [7.4, .2], [11.5, 0], [14, 0]]), pitch: key(t, [[-1, .1], [8, -.05], [11.5, 0]]), zoom: key(t, [[-1, .95], [4.6, 1.06], [7.4, 1.0], [14.5, 1.07]]) * (1 + kick * .022), at: [kx, ky, 0] });
    const live = CUTS.map(([at, s]) => [s, t - at]).filter(([, a]) => a > 0);
    const turn = -150 + 372 * smooth(seg(t, .1, 5.1)) + 16 * (t - 5.1) * smooth(seg(t, 4.6, 6.4)), ang = turn * Math.PI / 180; // the light walks once round the smoke and never stops
    const heat = smooth(seg(t, 4.35, 6)), pal = blend(PALETTES.ash, PALETTES.ember, heat), open = smooth(seg(t, REVEAL, REVEAL + 2)), up = lerp(.35, 1, smooth(seg(t, .1, 2.4)));
    const lit = up * lerp(1, .36, smooth(seg(t, 8.1, 10.8)));
    const out = smoke.render(t + 2, { shape: 'cloud', size: key(t, [[-1.3, .1], [3, 1.12], [7, 1.2], [13.5, 1.4]]), palette: pal, light: turn, front: .38, swirl: key(t, [[0, .55], [3, .3], [7, .34], [13, .5]]), scale: .72, rough: .45, detail: .3, rise: .075, density: 95, camera: cam,
      cuts: live.map(([s, a]) => cutOf(s, a, { hold: .45, close: s === CUTS[2][1] ? 2.6 : 1.1 })).filter(Boolean), glows: live.flatMap(([s, a]) => glowsOf(s, a, 1.25, 3)), reveal: open, revealWidth: .03 + .06 * open });
    const pic = drawWord(t), lampOn = smooth(seg(t, .1, 1)) * (1 - smooth(seg(t, 4.9, 6.6)));
    stage.begin({ low: [.0006, .0005, .0007], high: [lerp(.0022, .006, heat), .0022, lerp(.0036, .0018, heat)], glow: [1, lerp(.72, .34, heat), lerp(.5, .1, heat)], lamp: [Math.sin(ang) * .72, Math.cos(ang) * .415, .3, .09 * lampOn], pic, picPower: 1.9, picBox: [0, BOX[1], 16 / 9, 420 / H] });
    stage.smoke(out, { power: lit }); stage.onto(); for (const [s, a] of live) blades.draw(s, a, { camera: cam, smoke: out });
    stage.embers(t, cam, { amount: .1 + .75 * smooth(seg(t, 4.3, 5.4)), rise: .4, hot: [2.6, 1.15, .25], cool: [1.1, .11, .012] });
    stage.end({ frame: Math.round(t * 60), dim: smooth(seg(t, -.25, .7)), exposure: 1 + .12 * kick });
    gl.finish();
  };
  window.READY = true; return { PRESETS };
}

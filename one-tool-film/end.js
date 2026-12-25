// The last shot: the cube rises, a light passes over it, it turns edge-on and opens again as the studio emblem.
import { key, seg, smooth, out3, alpha, at, shadow, lerp, wide } from './kit.js';
import { word, rise, track } from './type.js';
import { cube, emblem, NAME, STUDIO } from './marks.js';
const TOP = [[881, 545], [882, 446], [883, 402], [884, 370], [885, 343], [886, 320], [887, 299], [888, 279], [889, 260], [890, 243.6], [891, 229.6], [892, 217.6], [893, 207.6], [895, 190.8], [897, 177.4], [899, 167.4], [901, 161.4], [903, 159], [906, 158]];
const THIN = [[902.6, 1], [904, .985], [905, .969], [906, .951], [907, .927], [908, .90], [909, .866], [910, .826], [911, .75], [912, .659], [913, .543], [914, .354], [914.8, .16], [915.3, .02]];
const OPEN = [[915.3, .03], [916, .105], [917, .21], [918, .335], [919, .49], [920, .64], [921, .765], [922, .865], [923, .935], [924, .978], [926, .996], [928, 1]], BOB = [[915.3, 306], [916, 299], [917, 283], [918, 263], [919, 254.6], [920.4, 252], [921.4, 255], [922.4, 264], [923.4, 274], [924.6, 278.6], [926, 276.6], [928, 270.8], [930, 267.6], [933, 269.6], [936, 270.8]], TILT = [[915.3, .34], [918, .30], [920, .19], [921.4, .07], [922.6, -.055], [923.6, -.10], [925, -.075], [927, -.025], [930, 0]];
export function ending(g, f) {
  if (f < 880.6) return;
  if (f < 915.3) { const y = key(f, TOP), s = key(f, THIN), sweep = (f - 890.6) / 7.4; // light from the lower left corner to the upper right
    const box = (c) => { c.beginPath(); c.ellipse(482, y + 190, 74 * s, 7, 0, 0, 7); }; alpha(g, .5 * seg(f, 888, 902), () => shadow(g, box, 26, 0, 'rgba(48,42,62,.30)'));
    cube(g, 482, y + 86, 1, { squeeze: s, sweep, face: '#efedf0' });
    alpha(g, smooth(seg(f, 882, 886)), () => at(g, 481.5, y + 226, s, () => word(g, NAME, -47, 0, 38, { width: 94, ink: '#232227' }), 0, 1)); return; }
  const y = key(f, BOB); emblem(g, 480, y, 1, { squeeze: key(f, OPEN), skew: key(f, TILT), turn: lerp(-1.1, 0, out3(seg(f, 915, 940))) + (f - 940) * .006, moon: lerp(-.9, 3.3, smooth(seg(f, 917, 951))) + .004 * (f - 951) });
  const line = STUDIO.join(' '), tr = track(line, 29.5, 400, 362), t = [921.6, 924, 925.4, 927]; let n = 0; // one evenly spaced line, word by word
  STUDIO.forEach((s, i) => { rise(g, f, t[i], s, 297 + wide(line.slice(0, n), 29.5) + tr * n, 394.6, 29.5, { tr, ink: '#232227' }, 6, 10); n += s.length + 1; });
}

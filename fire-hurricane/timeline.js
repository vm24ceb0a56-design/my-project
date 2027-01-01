// Every beat of the effect, in seconds, measured from the reference. World units: 1 = the height of the frame, floor at y = 0.
export const DUR = 9;
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
export const seg = (t, a, b) => cl((t - a) / (b - a)), ss = (k) => k * k * (3 - 2 * k), out = (k, p = 3) => 1 - (1 - k) ** p;
export const key = (t, K, soft = true) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const k = seg(t, K[i - 1][0], K[i][0]); return lerp(K[i - 1][1], K[i][1], soft ? ss(k) : k); } return K[K.length - 1][1]; };
export const BOOM = 3.41, COLLAPSE = 6.55, PINCH = 6.632;

export const ball = (t) => key(t, [[.85, 0], [.92, .015], [1.6, .019], [1.8, .028], [2.05, .042], [2.14, .062], [2.24, .07], [2.28, .088], [2.33, .08], [2.38, .085], [2.44, .1], [2.48, .128], [2.51, .142], [2.55, .115], [2.6, .055], [2.65, .02], [2.7, 0]]);
export const plasma = (t) => key(t, [[2.6, 0], [2.68, .05], [2.77, .088], [2.86, .09], [2.98, .08], [3.01, .12], [3.04, .1], [3.07, .03], [3.12, 0]]) * (1 + .1 * Math.sin(t * 95)); // half width of the squashed white-hot lens
export const radius = (t) => key(t, [[3.0, 0], [3.015, .036], [3.05, .04], [3.075, .016], [3.1, .01], [3.24, .011], [3.33, .015], [BOOM - .02, .02], [3.42, .045], [3.45, .125], [3.48, .185], [3.52, .185], [3.62, .145], [3.8, .126], [4.3, .122], [6.2, .128], [COLLAPSE, .12], [6.6, .085], [6.64, .05], [6.7, .022], [6.8, .013], [6.88, .005], [7.1, .003], [7.7, .002], [8.0, 0]]);
export const height = (t) => key(t, [[3.0, .03], [3.035, .55], [3.07, .9], [3.1, 1.6]]);
export const topFlare = (t) => key(t, [[BOOM, 0], [3.45, .5], [3.48, 1.9], [3.52, 1.7], [3.6, .6], [4.0, .5], [5.5, .42], [COLLAPSE, .42], [6.66, 0]]);
export const wobble = (t) => key(t, [[BOOM - .02, 0], [3.44, .05], [3.6, .03], [4.2, .04], [5.2, .035], [6.1, .098], [6.5, .085], [6.66, .008], [6.8, 0]]);
// Centre line of the column at height y.
export const axis = (y, t) => { const w = wobble(t), base = .55 + .45 * cl(y * 3.2); return [w * base * Math.sin(y * 5.2 - t * 2.05 + 3.56), w * .5 * base * Math.cos(y * 4.3 - t * 1.7)]; };
export const hot = (t) => key(t, [[3.0, .55], [BOOM, .8], [3.45, .4], [3.52, .42], [3.66, .25], [4.1, .12], [5.9, .1], [6.2, .34], [6.45, .28], [6.6, .1]]);
export const halo = (t) => key(t, [[.88, 0], [1.0, .8], [1.6, .95], [2.3, .8], [2.52, .25], [2.62, .95], [2.72, .6], [3.0, .5], [3.1, .2], [3.33, .32], [3.4, .5], [3.45, 1.7], [3.55, 1.5], [3.7, .95], [5, .85], [6.4, .85], [COLLAPSE, .85], [6.63, 1.25], [6.75, .7], [6.95, .1]]);
export const column = (t) => key(t, [[6.6, 0], [6.75, .35], [6.95, .85], [7.1, 1], [7.5, .92], [8.7, .12], [DUR, .08]]);
export const scorch = (t) => key(t, [[2.58, 0], [2.7, .2], [2.85, .24], [3.3, .22], [3.42, .24], [3.62, .5], [4.6, .56], [6.3, .57], [6.6, .6], [6.64, .38], [7.6, .36], [DUR, .3]]);
export const warm = (t) => key(t, [[BOOM, 0], [3.5, .35], [3.9, .9], [4.4, 1], [6.6, 1], [7.3, .6], [DUR, .12]]);
// How much haze hangs behind the fire and smoke in front of it: this is what separates the three layers.
export const depth = (t) => key(t, [[BOOM, 0], [3.9, .7], [4.6, 1], [6.6, 1], [7.6, .8], [DUR, .45]]);
export const smoke = (t) => key(t, [[4.3, 0], [4.9, .4], [5.8, .75], [6.6, .95], [7.3, 1.15], [DUR, .6]]);
// The blast kicks hard and punches in; the collapse gives a smaller tug.
export const shake = (t) => { const a = t < BOOM ? 0 : .03 * Math.exp(-(t - BOOM) * 5), b = t < PINCH ? 0 : .009 * Math.exp(-(t - PINCH) * 8); return [a * Math.sin(t * 91) + b * Math.sin(t * 83), a * Math.sin(t * 77 + 1) + b * Math.sin(t * 71), 1 + a * 2 + b * 2]; };
// Impact frames, two film frames each: [from, to, 1 = black with white fire, 2 = pale with black fire, height of the hit]. Few and far apart, so the flashing stays gentle.
const IMPACTS = [[2.5, 2.533, 1, .1], [3.4, 3.433, 1, .3], [3.433, 3.466, 2, .3], [6.633, 6.666, 1, .42]];
export const impact = (t) => IMPACTS.find(([a, b]) => t >= a - 1e-4 && t < b - 1e-4);

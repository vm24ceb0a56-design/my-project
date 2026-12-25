// The slow cut: one map from film time to reference frames. Open index.html?slow (without ?slow the film keeps the original speed).
// SPEEDS is the only thing to edit: from this reference frame on, the film runs at this share of the original speed.
export const SPEEDS = [
  [0, 1],       // the zero fills
  [59.5, .36],  // the camera falls into it
  [68, .24],    // the flood closes into the square
  [75.5, .5],   // "Hi" rises
  [97, .2],     // it shrinks into the first line
  [102.5, .74], // the greeting is written and read
  [146, .36],   // the words let go, hard cut
  [151, .66],   // "We design premium stores"
  [180, .3],    // folds into the heading
  [189, .7],    // first client mark
  [214, .35],   // marks 2 to 6, one every 7 or 8 frames
  [253, .22],    // marks 7 to 13, one every 3 or 4 frames
  [284, .36],   // last mark, the square opens as a card
  [292, .74],   // card is read
  [303, .36],   // card closes
  [315, .2],    // light turns to dark
  [322, .5],    // first shop board
  [327, .36],   // boards slide
  [366, .6],    // hold
  [373, .38],   // boards snap past
  [422, .28],   // the last one collapses into the square
  [428, .64],   // "We run the full funnel", the square hops along it
  [471, .3],    // folds into the heading
  [478, .5], [488, .8], // advertise
  [505.5, .18], [511, .5], [517, .8], // folds, retain
  [527.8, .18], [533.3, .5], [539, .8], // folds, rank
  [550.7, .18], [556.2, .5], [562, .8], // folds, manage
  [572.2, .18], [577.7, .5], [583, .8], // folds, grow
  [598, .36],   // the list leaves
  [607, .38],   // the square multiplies, first splits
  [637, .54],    // and the quicker ones
  [672, .9],    // "1,500+" field
  [706, .45], [719, .24], // rings, then the field opens
  [730, .84],   // the wall
  [830.5, .22], // it closes
  [837, .7],    // the name is typed, last lines
  [907, .4],    // text sinks
  [913, .2],    // the square floods the screen, the camera leaves the zero
  [923, .28], [929, .5], [933, .7], // still again
];
const EASE = 4;       // a change of speed is spread over this many reference frames, half before and half after
const FRAMES = 936, STEP = .02;
export const SLOW = new URLSearchParams(location.search).has('slow');
const ease = (k) => k * k * k * (k * (k * 6 - 15) + 10);
export function speedAt(f) { // share of the original speed at reference frame f; continuous, blended in ratios
  if (!SLOW) return 1;
  let v = Math.log(SPEEDS[0][1]);
  for (let i = 1; i < SPEEDS.length; i++) v += Math.log(SPEEDS[i][1] / SPEEDS[i - 1][1]) * ease(Math.max(0, Math.min(1, (f - SPEEDS[i][0]) / EASE + .5)));
  return Math.exp(v);
}
// film time (in 1/30 s) spent up to every step of the reference: always rising, so it can be read backwards
const SPENT = [0];
if (SLOW) { for (let i = 1; i <= FRAMES / STEP; i++) SPENT.push(SPENT[i - 1] + STEP / speedAt((i - .5) * STEP)); }
const total = SLOW ? SPENT[SPENT.length - 1] : FRAMES, whole = Math.round(total * 2) / 2; // a whole number of 60 fps frames
export const DUR = whole / 30;
export function frameAt(t) { // seconds of film to reference frame
  if (!SLOW) return t * 30;
  const u = Math.min(total, t * 30 * total / whole); let lo = 0, hi = SPENT.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (SPENT[m] <= u) lo = m; else hi = m; }
  return (lo + (u - SPENT[lo]) / (SPENT[hi] - SPENT[lo])) * STEP;
}
export const timeOf = (f) => { if (!SLOW) return f / 30; const i = Math.min(SPENT.length - 2, Math.floor(f / STEP)); return (SPENT[i] + (SPENT[i + 1] - SPENT[i]) * (f / STEP - i)) / 30 * whole / total; }; // the other way round

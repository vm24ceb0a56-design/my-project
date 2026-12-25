// The cut list: which scene draws which frames, and how many moments are averaged per output frame.
import { opening, dive } from './s_open.js';
import { split } from './s_split.js';
import { sweep, cover, bandsIn, bandsOut } from './s_words.js';
import { grid } from './s_tiles.js';
import { toHall, hallScene, toHead, headScene, toEnd } from './s_hall.js';
import { endCard } from './s_end.js';
const CRISP = [[140.8, 152], [186, 195], [222, 236], [293.8, 302], [309, 320], [332.8, 338]];
export const shutter = (f) => (CRISP.some(([a, b]) => f > a && f < b) ? .06 : .1); // share of a 1/30 s frame: edges stay readable as in the reference, yet no hard steps
export const SCENES = [['opening', 104, opening], ['zoom', 119.5, dive], ['split', 141, split], ['sweep', 152, sweep], ['cover', 186, cover], ['bands in', 212, bandsIn], ['bands out', 236, bandsOut], ['tiles', 293.9, grid],
  ['to the hall', 301.6, toHall], ['hall', 309.1, hallScene], ['to the head', 320, toHead], ['head', 333, headScene], ['to the end', 338, toEnd], ['end', 370, endCard]];
// [first, last, moments]: enough that neighbouring copies of an edge lie within about 4 pixels
const MOVING = [[62.8, 68.4, 40], [68.5, 76, 24], [83.5, 103, 10], [105.5, 112, 12], [112.1, 119.6, 28], [140.8, 143.9, 24], [144, 151.2, 30], [151.3, 158, 10], [186.1, 194.6, 30], [199, 206, 4], [223.4, 228.1, 12], [228.2, 236, 30], [236.1, 242, 10], [269.9, 281, 14], [293.8, 302.1, 30], [309, 312.9, 24], [313, 320.1, 30], [332.8, 338.2, 30], [338.3, 356, 12]];
export const samples = (f) => { const m = MOVING.find(([a, b]) => f >= a && f <= b); return m ? m[2] : 1; };

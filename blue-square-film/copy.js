// All the words of the film, set once after the fonts are loaded, and the square's path fitted to them.
import { PATH } from './data.js';
import { key, BLUE } from './kit.js';
import { set } from './type.js';
import { createSquare, dotOfI } from './square.js';
import { speedAt } from './time.js';
export const NAME = 'Parapet', URL = 'parapet.example', WHAT = 'Premium'; // WHAT needs an i: the square is its dot
const dotless = (s) => s.replaceAll('i', 'ı');
export const T = {};
export let square = null;

export function setCopy() {
  const s119 = (text, x0, x1) => set(text, { size: 119, x0, x1 });
  T.hi = s119('Hı, we’re', 87, 492); T.name = s119(NAME, 87, 470); T.agency = s119('Agency', 81, 465);
  T.we = s119('We', 80, 246); T.design = s119('desıgn', 271, 598); T.what = s119(dotless(WHAT), 85.5); T.stores = s119('stores', 83, 389);
  T.whatDots = s119(WHAT, 85.5); // same line with its own dots, for the small headings
  T.weDesign = set('We design', { size: 20.9, weight: 500, x0: 80, x1: 171 });
  T.weBuild = set('We build', { size: 32, weight: 500, x0: 80, x1: 194 });
  T.build = set(WHAT + ' stores', { size: 79, x0: 83.5 });
  T.runSmall = set('We run the full', { size: 30, weight: 500, x0: 79, x1: 261 });
  T.funnel = set('funnel', { size: 119, x0: 79, x1: 388 });
  T.runHead = set('We run the', { size: 20.9, weight: 500, x0: 79, x1: 174 });
  T.fullFunnel = set('full funnel', { size: 48, x0: 79, x1: 275 });
  T.funnelHead = set('funnel', { size: 48, x0: 149, x1: 275 });
  const big = (t, x0, x1) => set(t, { size: 133, x0, track: set(t.slice(0, -1), { size: 133, x0, x1 }).ls / 133 }), small = (t, x0, x1) => set(t, { size: 48, x0, x1 });
  T.list = [['advertise.', 84, 613, 80, 277], ['retain.', 86, 410, 81, 204], ['rank.', 86, 340, 81, 178], ['manage.', 86, 554, 81, 255], ['grow.', 83, 376, 81]].map(([t, x, r, a, b]) => ({
    big: big(t, x, r), small: small(t, a, b) }));
  T.wall1 = set('1,500+ stores desıgned.', { size: 54, x0: 81, x1: 627 }); T.wall2 = set('The next one ıs yours', { size: 54, x0: 81, x1: 565 });
  T.end = set(NAME, { size: 147, x0: 88.5, x1: 568 });
  T.url = set(URL, { size: 29, weight: 600, x0: 82, x1: 283 });
  T.tag = ['Design', 'Development', 'Growth'].map((t, i) => set(t, { size: 30, weight: 500, x0: [83, 204, 405][i], x1: [169, 372, 497][i] }));
  T.boxName = set(NAME, { size: 56, x0: -91, x1: 91 });

  // Where our words are wider or narrower than the reference's, the path is shifted by the difference, blended in and out.
  const HEAD = 48 / 119, i = WHAT.indexOf('i'), dot = dotOfI(T.what, i, 616, 17.6).x - 356.8;
  T.headStores = 82 + (T.what.x1 - T.what.x0) * HEAD + 12;                       // where "stores" stands in the small heading
  const head = T.headStores + 306 * HEAD - 371, build = T.build.x1 - 558;
  const DX = [[161, 0], [164, dot], [167, dot], [171, 0], [185, 0], [187.5, head], [190, head], [192.5, 0], [321, 0], [326, build], [422.4, build], [424.6, 0]];
  // the name is typed at the end: the full stop follows our letters instead of the reference's
  const REF = [99.8, 178.5, 220.3, 304.7, 379.6, 455.6, 536.4, 582.4], gap = 582.4 - 568, own = [99.8, ...T.end.L.map((l) => l.r + gap)];
  const warp = own.map((v, k) => [REF[k], v]);
  const offset = (f) => {
    if (f < 330 || f < 426) return [f < 160 ? 0 : key(f, DX), 0];
    if (f > 840 && f < 908) { const x = key(f, PATH, 1); return [x > 582.4 ? 0 : key(x, warp) - x, 0]; }
    return [0, 0];
  };
  square = createSquare({ keys: PATH, color: BLUE, offset, lag: (f) => 3 * Math.sqrt(speedAt(f)) });
}

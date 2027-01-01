// The film: 936 reference frames at 30 fps, drawn at 60 fps. render(t) gives the same picture for the same t.
import { canvas, use, SCALE, W, H, g } from './kit.js';
import { shutter } from './square.js';
import { load } from './fonts.js';
import { setCopy } from './copy.js';
import { setIntro, numberScene, words } from './intro.js';
import { setClients, clients } from './clients.js';
import { drawStores } from './stores.js';
import { carousel, flip } from './carousel.js';
import { funnel } from './funnel.js';
import { setGrid, grid } from './grid.js';
import { wall } from './wall.js';
import { outro } from './outro.js';
import { DUR, frameAt, speedAt, timeOf } from './time.js';
const FRAMES = 936, SAMPLES = 20, OPEN = .55;
const BUSY = [[98.5, 101.5], [216, 217.3], [230.6, 232.3], [243.2, 244.8], [253.6, 255.3], [268.7, 270.3], [316, 321.5], [327, 366], [423, 428], [915, 926]]; // long smears need more drawings
const PLAN = [[68.4, numberScene], [193.5, words], [316.6, clients], [320.7, (f) => flip(f, clients)], [428, carousel], [600.15, funnel], [731, grid], [834.6, wall], [917.7, outro], [Infinity, numberScene]];
const paint = (f) => { const x = ((f % FRAMES) + FRAMES) % FRAMES; g.save(); g.setTransform(SCALE, 0, 0, SCALE, 0, 0); g.globalAlpha = 1; PLAN.find(([end]) => x < end)[1](x); g.restore(); };
const view = document.getElementById('c'), w = W * SCALE, h = H * SCALE; view.width = w; view.height = h;
const src = canvas(w, h).getContext('2d', { willReadFrequently: true }), dst = view.getContext('2d'), expose = shutter(src, dst, w, h);
window.DUR = DUR; window.timeOf = timeOf; // timeOf(reference frame) gives seconds in this cut
window.render = (t) => { const f = frameAt(t), v = speedAt(f); expose(f, v > .6 && BUSY.some(([a, b]) => f > a && f < b) ? 44 : SAMPLES, paint, 0, OPEN * v); };
await load(); use(src); setCopy(); setIntro(); setClients(); setGrid(); drawStores(src);
window.READY = true;
if (!navigator.webdriver) { const t0 = performance.now(), tick = () => { window.render(((performance.now() - t0) / 1000) % window.DUR); requestAnimationFrame(tick); }; tick(); }

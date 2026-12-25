// 36 cursor effects. No dependencies.
//   import { cursor } from './cursors.js';
//   const stop = cursor(document.querySelector('.buy'), 'magnetic', { color: '#fb4f1e' });   // stop() removes every trace
//   import { film } from './cursors.js';
//   const fx = film('magnetic', { w, h, path: (t) => ({ x, y, down }), targets: [{ x, y, w, h, r }] }); fx.draw(ctx, t);
import * as trails from './trails.js';
import * as follow from './follow.js';
import * as lens from './lens.js';
import * as aims from './targets.js';
import * as fields from './fields.js';
import { Run } from './engine.js';
import { Live } from './dom.js';
export { idle, moves } from './paths.js';
export { arrow } from './engine.js';
export { tilted } from './tilt.js';

const all = { ...trails, ...follow, ...lens, ...aims, ...fields };
// In the order of the specimen sheet. [name, label]
export const LIST = [
  ['dotTrail', 'Dot trail'], ['lineTrail', 'Line trail'], ['ghostCopies', 'Ghost copies'], ['lagRing', 'Lag ring'], ['dotRing', 'Dot and ring'], ['elasticBlob', 'Elastic blob'],
  ['gooeyFollow', 'Gooey follow'], ['cometTail', 'Comet tail'], ['followChain', 'Follow chain'], ['wordTrail', 'Word trail'], ['sparkles', 'Sparkles'], ['confetti', 'Confetti'],
  ['inkBrush', 'Ink brush'], ['pixelTrail', 'Pixel trail'], ['orbitDots', 'Orbit dots'], ['headingArrow', 'Heading arrow'], ['crosshair', 'Crosshair'], ['spotlight', 'Spotlight'],
  ['invertCircle', 'Invert circle'], ['magnifier', 'Magnifier'], ['hoverGrow', 'Hover grow'], ['magnetic', 'Magnetic'], ['snapToButton', 'Snap to button'], ['viewLabel', 'View label'],
  ['tooltip', 'Tooltip'], ['textRing', 'Text ring'], ['clickRipple', 'Click ripple'], ['clickBurst', 'Click burst'], ['holdToFill', 'Hold to fill'], ['dragSelect', 'Drag select'],
  ['textSelect', 'Text select'], ['repelDots', 'Repel dots'], ['gridBulge', 'Grid bulge'], ['compassField', 'Compass field'], ['tiltCard', 'Tilt card'], ['rubberBand', 'Rubber band'],
];
function pick(name) {
  const effect = LIST.some(([n]) => n === name) && all[name];
  if (!effect) throw new Error(`No cursor effect "${name}". Choose one of: ${LIST.map(([n]) => n).join(', ')}`);
  return effect;
}

// On a page. Options for all: color, ink, paper, size (1 = made for a normal pointer), font, target (selector or elements),
// idle (path played while nobody touches it), motion ('auto' | 'full' | 'calm'), bleed, zIndex, layer.
export function cursor(element, name, options = {}) {
  const effect = pick(name);
  if (typeof element === 'string') element = document.querySelector(element);
  if (!(element instanceof Element)) throw new Error('cursor(element, name): the element was not found.');
  let live = new Live(element, name, effect, options), over = false;
  const redo = () => { if (over || !element.isConnected) return; live.destroy(); live = new Live(element, name, effect, options); };
  live.quiet.addEventListener('change', redo);                       // the visitor can switch reduced motion on at any time
  const quiet = live.quiet;
  return () => { over = true; quiet.removeEventListener('change', redo); live.destroy(); };
}

// In a film. The same effect, driven by a path instead of a hand; the same t always gives the same picture.
// Draw order: fx.at(t), your own button from fx.targets (tx, ty, s, rot, rx, ry, hot, sel), then fx.draw(ctx, t).
export function film(name, { path, w = 1920, h = 1080, size = 1, color = '#fb4f1e', ink = '#14130f', paper = '#f1efe2', font = 'sans-serif', targets = [], letters, pointer = false, ...o }) {
  const env = { w, h, k: size, color, ink, paper, font, o, left: 0, top: 0, right: w, targets: targets.map((q) => ({ ...q })), pointer, letters: typeof letters === 'function' ? letters : () => letters || [] };
  const run = new Run(pick(name), env, (t) => path(t, env));
  return { env, targets: env.targets, at: (t) => run.at(t), hides: () => run.hides(), draw(g, t) { if (t !== undefined) run.at(t); run.draw(g); return run; } };
}

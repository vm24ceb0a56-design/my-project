// Lines of text that rise out of an invisible edge, and small labels.
import { clamp, settle } from './carry.js';
export const INK = '#f5f4f7', GREY = '#89888f';

/** Plain text. o: x, y (baseline), size, weight, track (letter-spacing in em), align, mono */
export function text(g, s, { x, y, size, weight = 600, track = 0, align = 'left', mono = false, color }) {
  g.font = `${weight} ${size}px ${mono ? '"Geist Mono"' : '"Instrument Sans"'}`;
  g.letterSpacing = `${track * size}px`; g.textAlign = align; g.textBaseline = 'alphabetic';
  if (color) g.fillStyle = color;
  g.fillText(s, x + (align === 'center' ? track * size / 2 : align === 'right' ? track * size : 0), y);
}

/** One line: in at frame `a` (21 frames, fades in over 4), out at frame `b` (6.3 frames, drifting up 12). */
export function rise(g, f, l) {
  if (f <= l.a || (l.b && f >= l.b + 6.4)) return;
  const y = l.size * 1.05 * (1 - settle(clamp((f - l.a) / 21))), out = l.b ? clamp((f - l.b) / 6.3) : 0;
  g.save(); g.beginPath(); g.rect(0, 0, 720, l.y + l.size * (l.edge || .2)); g.clip();
  g.globalAlpha *= clamp((f - l.a) / 4.1) * (1 - out);
  text(g, l.s, { ...l, y: l.y + y - 12 * out ** 3, color: l.color || INK });
  g.restore();
}
const big = { size: 75.6, track: -.043, y: 318.9 }, mid = { size: 64.7, track: -.043, x: 104.4 }, step = { size: 59.9, x: 105 }, end = { size: 62.3, align: 'center', x: 360 };
export const LINES = [
  { s: 'Tap.', x: 104, a: -30, b: 79.95, ...big }, { s: 'Cut.', x: 256.2, a: 24.2, b: 79.95, ...big }, { s: 'Lost.', x: 412.6, a: 36.8, b: 79.95, ...big },
  { s: 'Don’t cut.', y: 261, a: 87, b: 284.45, ...mid }, { s: 'Carry.', y: 330, a: 195.7, b: 285.75, ...mid },
  { s: '1.', y: 257.1, track: -.03, color: GREY, a: 293, b: 383, ...step }, { s: 'The card', y: 257.1, track: -.054, a: 293.7, b: 383, ...step, x: 153.3 },
  { s: 'becomes the page.', y: 323.4, track: -.0456, a: 296.2, b: 384.3, ...step },
  { s: '2.', y: 323.4, track: -.03, color: GREY, a: 391.4, b: 491.5, ...step }, { s: 'Back goes back.', y: 323.4, track: -.049, a: 392.8, b: 491.5, ...step, x: 163 },
  { s: '3.', y: 257.1, track: -.03, color: GREY, a: 500.3, b: 597.2, ...step }, { s: 'Menus start', y: 257.1, track: -.0539, a: 501.3, b: 597.2, ...step, x: 163.5 },
  { s: 'at their button.', y: 323.4, track: -.049, a: 503.1, b: 598.6, ...step },
  { s: 'A site with', y: 257.1, track: -.051, a: 606.1, b: 767.2, ...step }, { s: 'a sense of place.', y: 323.4, track: -.046, a: 608, b: 768.6, ...step },
  { s: 'Send it to', y: 306.6, track: -.049, a: 781.5, ...end }, { s: 'your designer.', y: 375.3, track: -.045, a: 784.1, ...end },
];

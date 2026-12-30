// Opening, frames 0-123: floor, cross, colour bar, burst, collapse, fan.
import { track } from './kit.js';
import { drawFloor } from './ripple.js';
import { drawBar, phase } from './bar.js';
import { drawBeam, drawBeamNotes } from './beam.js';
import { drawBurst, drawBurstBack, drawCross } from './burst.js';
export const FROM = 0, TO = 124;
export function draw(g, f) {
  drawFloor(g, f);
  // the last blue of the bar becomes the dark core of the fan
  const turnover = f < 88 ? 1e9 : phase(f) + 951 * (f < 89.5 ? .98 : 1) + track([[88, 650], [90, 600], [92, 560], [94, 505], [98, 480]], f);
  if (f < 88) { drawBurstBack(g, f); if (f >= 1.5) drawBar(g, f); drawBurst(g, f); drawCross(g, f); return; }
  if (turnover > -90) drawBar(g, f);
  drawBeam(g, f, Math.max(-100, turnover)); drawBeamNotes(g, f);
}

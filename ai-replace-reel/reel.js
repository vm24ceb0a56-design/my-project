// Timeline: the cut times were measured from the reference with ffmpeg scene detection.
import { drawIntro } from './intro.js';
import { blue, red, green, plan, LW, LH } from './shots-a.js';
import { phone, words, trade, clips } from './shots-b.js';
import { makeCanvas, seg, expoOut, lerp } from './glass.js';

export const W = 1080, H = 1920, DUR = 11.88;
const SHOTS = [
  [4.0, blue], [5.04, red], [6.0, green], [7.0, plan],
  [7.96, phone], [8.92, words], [9.88, trade], [10.88, clips],
];
let bgc = null;

export function draw(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  if (t < SHOTS[0][0]) return drawIntro(ctx, t);
  let i = SHOTS.length - 1;
  while (SHOTS[i][0] > t) i--;
  const [start, shot] = SHOTS[i];
  const u = t - start; // seconds into the shot
  bgc ||= makeCanvas(LW, LH);
  const g = bgc.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  shot.bg(g, u);
  // each cut lands with a small punch-in
  const punch = lerp(1.05, 1, expoOut(seg(u, 0, 0.18)));
  ctx.save();
  ctx.translate(W, 0);
  ctx.rotate(Math.PI / 2); // landscape content, turned 90° clockwise like the reference
  ctx.translate(LW / 2, LH / 2); ctx.scale(punch, punch); ctx.translate(-LW / 2, -LH / 2);
  ctx.drawImage(bgc, 0, 0);
  shot.fg(ctx, u, bgc);
  ctx.restore();
}

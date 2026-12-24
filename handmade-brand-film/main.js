// render(t): average sub-frames for motion blur, then grade.
import { W, H, canvas, key } from './kit.js';
import { START, DUR, MOVING, SHUTTER, EXPO } from './timing.js';
import { draw } from './film.js';
import { grade } from './grade.js';
const out = document.getElementById('c').getContext('2d'), work = canvas().getContext('2d'), acc = canvas().getContext('2d', { colorType: 'float16', willReadFrequently: true });
const NONE = [0, 0, 1], range = (f) => MOVING.reduce((m, r) => (f >= r[0] - .5 && f <= r[1] + .5 && r[2] > m[2] ? r : m), NONE);
window.DUR = DUR;
window.render = (t) => {
  const f = START + t * 30, [, , n, open = SHUTTER] = range(f);
  const shut = Array.isArray(open) ? key(f, open) : open;
  for (let i = 0; i < n; i++) {
    work.setTransform(1, 0, 0, 1, 0, 0); work.globalAlpha = 1; work.globalCompositeOperation = 'source-over'; work.filter = 'none'; work.fillStyle = '#0b0b0c'; work.fillRect(0, 0, W, H);
    work.save(); draw(work, f + ((i + .5) / n - .5) * shut); work.restore();
    acc.globalAlpha = 1 / (i + 1); acc.drawImage(work.canvas, 0, 0);
  }
  grade(acc, out, key(f, EXPO), Math.round(t * 60));
};

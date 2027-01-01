// The film: render(t). Open the page with ?live to let it run, react to the pointer and respect reduced motion.
import { createAscii } from './ascii.js';
import { lake } from './lake.js';
const W = 1920, H = 1080, DUR = 13, out = document.getElementById('c'), o = out.getContext('2d'), live = new URLSearchParams(location.search).has('live');
const seg = (t, a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * x * (x * (6 * x - 15) + 10); }, mix = (a, b, k) => a + (b - a) * k;
const scene = document.createElement('canvas'); scene.width = 960; scene.height = 540; const s = scene.getContext('2d', { willReadFrequently: true });
const view = document.createElement('canvas'); view.width = 960; view.height = 540; const v = view.getContext('2d');
const ascii = await createAscii({ width: W, height: H, family: 'Mono, monospace' });

function render(t, pointer = null) {
  const season = seg(t, 3.4, 5.4) + seg(t, 6.6, 8.6), night = seg(t, 9.0, 10.8), near = 1 - seg(t, .5, 3.6), z = mix(1.02, 3.1, near) + .05 * seg(t, 3, DUR); // starts so close that the letters can be read
  lake(s, 960, 540, t + 2, { season, night });
  v.drawImage(scene, -mix(480, 452, near) * (z - 1), -mix(250, 318, near) * (z - 1), 960 * z, 540 * z);
  const word = seg(t, 10.2, 11.4); // the name is part of the picture, so it turns into characters too
  if (word) { v.fillStyle = `rgba(4,8,22,${.45 * word})`; v.fillRect(0, 0, 960, 540); v.fillStyle = `rgba(255,214,140,${word})`; v.font = '700 118px Mono, monospace'; v.textAlign = 'center'; v.textBaseline = 'middle'; v.fillText('slow lake', 480, 262); }
  ascii.draw(view, { cell: Math.round(mix(12, 34, near ** 1.6)), reveal: seg(t, 0, 1.1), lift: mix(1, .74, night), glow: mix(1.75, 2, night), pointer, push: 60 });
  o.drawImage(ascii.canvas, 0, 0);
}
Object.assign(window, { DUR, render, READY: true });
if (live) {
  let pointer = null; const still = matchMedia('(prefers-reduced-motion: reduce)').matches, start = performance.now();
  out.addEventListener('pointermove', (e) => { const r = out.getBoundingClientRect(), k = Math.max(r.width / W, r.height / H); pointer = [(e.clientX - r.width / 2) / k + W / 2, (e.clientY - r.height / 2) / k + H / 2, 190]; }); out.addEventListener('pointerleave', () => { pointer = null; });
  const loop = (now) => { render(Math.min(9, (now - start) / 1000 % 18), pointer); if (!still) requestAnimationFrame(loop); }; still ? render(3.2) : requestAnimationFrame(loop);
}

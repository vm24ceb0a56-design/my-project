// Every transition in turn, on plain test pages, then the two type effects. ?t=2.5 holds one moment.
import { W, H, TRANSITIONS, WALL, play, blurred, wall, riseWords, jumble } from '../scripts/transitions.js';
const HOLD = 14, NAMES = Object.keys(TRANSITIONS), COLORS = [['#f2ede2', '#2a2620'], ['#ee5a22', '#fff6e8'], ['#16233a', '#f3b04e'], ['#d9a92e', '#241f16'], ['#33524a', '#eef3e6']];
const page = (label, i) => { // one flat page with big type and a ring, so direction, scale and blur are easy to judge
  const c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d'), [bg, ink] = COLORS[i % COLORS.length];
  x.fillStyle = bg; x.fillRect(0, 0, W, H); x.strokeStyle = ink; x.lineWidth = 26; x.beginPath(); x.arc(1440, 540, 230, 0, 7); x.stroke(); x.fillStyle = ink; x.fillRect(120, 760, 620, 14); x.font = '600 150px system-ui, sans-serif'; x.fillText(label, 110, 600); return c; };
const pages = ['Start', ...NAMES].map(page); let at = 0;
const steps = NAMES.map((n, i) => { const start = at + HOLD; at = start + TRANSITIONS[n].len; return { start, t: TRANSITIONS[n], a: pages[i], b: pages[i + 1] }; });
const ZOOM = at + HOLD - WALL.from, end = page('Wall zoom', 2), TYPE = ZOOM + WALL.len + HOLD, FONT = '400 126px system-ui, sans-serif', g = document.getElementById('c').getContext('2d');
window.DUR = (TYPE + 56) / 30;
window.render = (t) => {
  const f = t * 30; if (f >= TYPE) { const q = f - TYPE; g.fillStyle = '#5d6569'; g.fillRect(0, 0, W, H); riseWords(g, 'Bring us the daily', 124, 502, q, { font: FONT }); g.font = FONT; jumble(g, 'chaos.', 124 + g.measureText('Bring us the daily ').width, 502, q - 4.6, 30, { font: FONT }); riseWords(g, 'We hand back rhythm.', 124, 662, q - 16, { font: FONT, color: '#f9b23c' }); return; }
  if (f >= ZOOM + WALL.from) return blurred(g, (x, q) => wall(x, pages, end, q), Math.min(f - ZOOM, WALL.len), WALL.blur * Math.max(0, Math.min(1, f - ZOOM, WALL.len - f + ZOOM)));
  const s = steps.findLast((v) => f >= v.start - HOLD) || steps[0]; play(g, s.t, s.a, s.b, f - s.start);
};
window.READY = true; const hold = new URLSearchParams(location.search).get('t');
if (hold !== null) window.render(+hold); else if (!navigator.webdriver) { const t0 = performance.now(), loop = (n) => { window.render(((n - t0) / 1000) % window.DUR); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }

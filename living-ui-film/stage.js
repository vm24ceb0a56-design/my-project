// A stage: one canvas, one piece, and real controls laid over the picture. It sleeps while it is off the screen.
import { STEP } from './kit.js';
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
let stopped = false; export const stopAll = () => { stopped = true; };
export const say = (t) => { document.getElementById('say').textContent = t; };

export function stage(id, piece, state, { before = () => {}, view = piece.VIEW } = {}) {
  const el = document.getElementById(id), canvas = document.createElement('canvas'), g = canvas.getContext('2d'); canvas.setAttribute('aria-hidden', 'true'); el.prepend(canvas); el.style.aspectRatio = `${view.w} / ${view.h}`;
  let last = 0, left = 0, seen = false, ticking = false;
  const size = () => { const r = el.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } return w / view.w; };
  const paint = () => { const k = size(); g.setTransform(k, 0, 0, k, -view.x * k, -view.y * k); piece.ground(g, view.x, view.y, view.x + view.w, view.y + view.h); piece.draw(g, state); };
  const tick = (now) => {
    if (!seen || stopped || document.hidden) { ticking = false; return; }
    left += Math.min(.05, (now - last) / 1000); last = now; before(state); while (left >= STEP) { piece.step(state, STEP); left -= STEP; } paint(); requestAnimationFrame(tick);
  };
  const wake = () => { if (ticking || !seen || stopped || document.hidden) return; ticking = true; last = performance.now(); requestAnimationFrame(tick); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }, { rootMargin: '80px' }).observe(el); document.addEventListener('visibilitychange', wake);
  const setCalm = () => { state.still = calm.matches; }; setCalm(); calm.addEventListener('change', setCalm);
  return { el, canvas, state, at: (e) => { const r = el.getBoundingClientRect(); return [view.x + ((e.clientX - r.left) / r.width) * view.w, view.y + ((e.clientY - r.top) / r.height) * view.h]; }, control: (tag, label, box, cls = '') => control(el, view, tag, label, box, cls) };
}
// A real control over a drawn one. `box` is [x, y, w, h] in the picture's own units.
function control(el, view, tag, label, [x, y, w, h], cls) {
  const c = document.createElement(tag); if (tag === 'button') { c.type = 'button'; c.textContent = label; } c.setAttribute('aria-label', label); c.className = `hit ${cls}`.trim();
  Object.assign(c.style, { left: `${((x - view.x) / view.w) * 100}%`, top: `${((y - view.y) / view.h) * 100}%`, width: `${(w / view.w) * 100}%`, height: `${(h / view.h) * 100}%` }); el.append(c); return c;
}

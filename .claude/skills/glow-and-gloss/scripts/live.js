// Runs a drawing on a live web page: only while it is visible, at a size the machine can hold, and as one still picture for people who ask for less motion.
// draw(g, t, k): k is the quality to pass on as `scale`. still: the moment shown when motion is reduced. Returns stop().
export function live(canvas, draw, { still = 1.5, maxPixels = 1.6e6, fps = 60 } = {}) {
  const g = canvas.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)'); let id = 0, from = null, seen = false, k = 1, slow = 0, last = 0, dead = false;
  const size = () => { const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), q = Math.min(1, Math.sqrt(maxPixels / Math.max(1, r.width * r.height * d * d))); canvas.width = Math.max(1, Math.round(r.width * d * q)); canvas.height = Math.max(1, Math.round(r.height * d * q)); };
  const paint = (t) => { try { g.clearRect(0, 0, canvas.width, canvas.height); draw(g, t, k); return true; } catch (e) { console.error('glow-and-gloss: drawing stopped, the page background stays visible.', e); stop(); return false; } };
  const tick = (now) => { if (!seen || calm.matches || dead) { id = 0; return; } id = requestAnimationFrame(tick); if (now - last < 1000 / fps - 2) return; const gap = now - last; last = now; from ??= now; if (!paint((now - from) / 1000)) return; slow = gap > 28 && gap < 400 ? slow + 1 : Math.max(0, slow - 1); if (slow > 20 && k > .4) { k = Math.max(.4, k * .8); slow = 0; } };
  const wake = () => { if (dead) return; if (calm.matches) { cancelAnimationFrame(id); id = 0; paint(still); } else if (seen && !id) { last = 0; id = requestAnimationFrame(tick); } };
  const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }), box = new ResizeObserver(() => { size(); wake(); });
  function stop() { dead = true; cancelAnimationFrame(id); eye.disconnect(); box.disconnect(); calm.removeEventListener('change', wake); }
  size(); eye.observe(canvas); box.observe(canvas); calm.addEventListener('change', wake); return stop;
}

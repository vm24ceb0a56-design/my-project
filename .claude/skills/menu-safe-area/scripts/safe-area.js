// Menu safe area: "five points" (pointer + the submenu's 4 corners) and a 50 ms rest.
// Usage: const guard = safeArea(); in the menu's pointermove call guard.move(x, y, submenuEl.getBoundingClientRect()):
//   true  -> the pointer is heading for the submenu: keep it open, ignore hover on other items
//   false -> it is not: let the item under the pointer take over now (no delay)
// and when the pointer rests for REST_MS, guard.onRest(cb) fires so the item under it can wake up.
export const REST_MS = 50;

const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

// Monotone-chain convex hull, counter-clockwise (y down = clockwise on screen; the sign test below is consistent either way).
function hull(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (pts) => pts.reduce((h, q) => {
    while (h.length >= 2 && cross(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop();
    return [...h, q];
  }, []);
  const lower = half(p), upper = half([...p].reverse());
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

export function inSafeArea(from, to, r) {
  const h = hull([from, [r.left, r.top], [r.right, r.top], [r.right, r.bottom], [r.left, r.bottom]]);
  return h.every((a, i) => cross(a, h[(i + 1) % h.length], to) >= 0);
}

export function safeArea() {
  let last = null, timer = 0, restCb = () => {};
  return {
    onRest(cb) { restCb = cb; },
    move(x, y, rect) {
      clearTimeout(timer);
      timer = setTimeout(() => restCb(x, y), REST_MS);
      const ok = last !== null && inSafeArea(last, [x, y], rect);
      last = [x, y];
      return ok;
    },
    reset() { clearTimeout(timer); last = null; },
  };
}

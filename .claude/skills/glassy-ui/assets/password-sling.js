// Password sling: the field "throws out" weak passwords (from a reel, read at 4 fps).
// Weak submit: the underline bends into a slingshot, the bullets slide into the sag, then it snaps
// and flings them off the screen. Strong submit: the bullets gather into a spinner ring, the ring
// closes into a check, and the circle grows into a portal onto the next screen.

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const COMMON = ['password', '123456', 'qwerty', 'letmein', 'welcome', 'iloveyou', 'admin', 'monkey', 'dragon', 'football'];

export function strength(pw) {
  const words = pw.trim().split(/[\s\-_.]+/).filter(w => w.length > 1).length;
  if (!pw) return { level: 'empty', hint: '15+ characters, like 3 words.' };
  if (COMMON.some(c => pw.toLowerCase().includes(c)) || /^(.)\1+$/.test(pw) || /^\d+$/.test(pw))
    return { level: 'weak', hint: 'Common pattern. Length beats symbols.' };
  if (pw.length >= 15 || words >= 3) return { level: 'strong', hint: 'Strong. Long beats clever.' };
  const need = Math.max(1, 3 - words);
  return { level: 'weak', hint: `Weak. Add ${need} more word${need > 1 ? 's' : ''}.` };
}

const svgNS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}) => { const n = document.createElementNS(svgNS, tag); Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v)); return n; };
const frame = () => new Promise(r => requestAnimationFrame(r));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const qpoint = (t, x0, y0, cx, cy, x1, y1) => [
  (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1,
  (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1,
];

// A full-viewport SVG overlay, positioned over the field.
function overlay() {
  const svg = el('svg', { width: innerWidth, height: innerHeight });
  Object.assign(svg.style, { position: 'fixed', inset: '0', pointerEvents: 'none', zIndex: 50, overflow: 'visible' });
  document.body.append(svg);
  return svg;
}

function bullets(svg, count, color) {
  return Array.from({ length: Math.min(count, 18) }, () => { const c = el('circle', { r: 3.4, fill: color }); svg.append(c); return c; });
}

/** Weak password: bend, sag, snap, fling. Resolves when the dots have left. */
export async function throwOut(input, { color = '#ff5a5f' } = {}) {
  const r = input.getBoundingClientRect();
  const count = input.value.length;
  input.value = '';
  if (reduced()) return;
  const svg = overlay();
  const x0 = r.left + 4, x1 = r.right - 4, y = r.bottom - 2;
  const line = el('path', { fill: 'none', stroke: color, 'stroke-width': 2, 'stroke-linecap': 'round' });
  svg.append(line);
  const dots = bullets(svg, count, '#fff');
  const draw = (sag, slide) => {
    const cx = (x0 + x1) / 2, cy = y + sag;
    line.setAttribute('d', `M${x0} ${y} Q${cx} ${cy} ${x1} ${y}`);
    dots.forEach((d, i) => {
      const t0 = 0.08 + (i / Math.max(dots.length, 1)) * 0.45;          // where it sat in the field
      const t = t0 + (0.5 - 0.22 + i * 0.026 - t0) * slide;               // where it slides to: the sag
      const [px, py] = qpoint(t, x0, y, cx, cy, x1, y);
      d.setAttribute('cx', px); d.setAttribute('cy', py - 9 * (1 - slide) - 3);
    });
  };
  // 1. bend and slide (pull the slingshot back): ~420 ms
  for (let s = performance.now(); ;) {
    const p = Math.min(1, (performance.now() - s) / 420), e = 1 - (1 - p) ** 3;
    draw(46 * e, e); if (p === 1) break; await frame();
  }
  await sleep(90);
  // 2. snap and fling: the line overshoots up, the dots get velocity up and out
  const state = dots.map((d, i) => ({
    d, x: +d.getAttribute('cx'), y: +d.getAttribute('cy'),
    vx: (i - dots.length / 2) * (0.9 + Math.random() * 0.8) + (Math.random() - 0.5) * 3,
    vy: -(14 + Math.random() * 8),
  }));
  for (let s = performance.now(); ;) {
    const t = (performance.now() - s) / 1000;
    const sag = 46 * Math.cos(t * 28) * Math.exp(-t * 9);                // damped spring back to flat
    line.setAttribute('d', `M${x0} ${y} Q${(x0 + x1) / 2} ${y + sag} ${x1} ${y}`);
    state.forEach(o => { o.vy += 0.55; o.x += o.vx; o.y += o.vy; o.d.setAttribute('cx', o.x); o.d.setAttribute('cy', o.y); });
    if (t > 1.4) break; await frame();
  }
  svg.remove();
}

/** Strong password: dots gather into a ring, spin, close into a check, then portal into `next`. */
export async function launch(input, card, next, { color = '#22d36b' } = {}) {
  const r = input.getBoundingClientRect();
  const count = Math.max(10, input.value.length);
  if (reduced()) { card.hidden = true; next.hidden = false; return; }
  const svg = overlay();
  const dots = bullets(svg, count, '#fff');
  const c = card.getBoundingClientRect();
  const cx = c.left + c.width / 2, cy = c.top + c.height * 0.42, R = 34;
  // start positions: along the field
  const from = dots.map((_, i) => [r.left + 14 + i * 9, r.top + r.height / 2]);
  card.animate([{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(8px)' }], { duration: 380, fill: 'forwards' });
  // 1. gather onto a smile curve, then wrap into a ring, then spin: ~1.3 s
  for (let s = performance.now(); ;) {
    const t = (performance.now() - s) / 1000;
    const g = Math.min(1, t / 0.55), e = 1 - (1 - g) ** 3;
    const w = Math.min(1, Math.max(0, (t - 0.45) / 0.45)), ew = w * w * (3 - 2 * w);
    dots.forEach((d, i) => {
      const k = i / dots.length;
      const smile = [cx - 90 + k * 180, cy + 10 + Math.sin(k * Math.PI) * 28];          // the green curve
      const a = -Math.PI / 2 + k * Math.PI * 1.75 + Math.max(0, t - 0.9) * 7;         // ring, open, spinning
      const ring = [cx + R * Math.cos(a), cy + R * Math.sin(a)];
      const p = [from[i][0] + (smile[0] - from[i][0]) * e, from[i][1] + (smile[1] - from[i][1]) * e];
      d.setAttribute('cx', p[0] + (ring[0] - p[0]) * ew); d.setAttribute('cy', p[1] + (ring[1] - p[1]) * ew);
    });
    if (t > 1.5) break; await frame();
  }
  // 2. close into a solid ring and draw the tick
  const ring = el('circle', { cx, cy, r: R, fill: 'none', stroke: color, 'stroke-width': 4, pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1, transform: `rotate(-90 ${cx} ${cy})` });
  const tick = el('path', { d: `M${cx - 14} ${cy + 1} l9 10 l20 -22`, fill: 'none', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 });
  svg.append(ring, tick);
  ring.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 380, fill: 'forwards', easing: 'cubic-bezier(.22,1,.36,1)' });
  dots.forEach(d => d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }));
  await sleep(300);
  await tick.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 340, fill: 'forwards', easing: 'cubic-bezier(.22,1,.36,1)' }).finished;
  await sleep(380);
  // 3. portal: the ring grows and the next screen shows through it
  next.hidden = false;
  const far = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
  tick.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' });
  ring.animate([{ r: R }, { r: far }], { duration: 750, fill: 'forwards', easing: 'cubic-bezier(.7,0,.2,1)' });
  await next.animate([{ clipPath: `circle(${R}px at ${cx}px ${cy}px)` }, { clipPath: `circle(${far}px at ${cx}px ${cy}px)` }],
    { duration: 750, easing: 'cubic-bezier(.7,0,.2,1)' }).finished;
  svg.remove();
}

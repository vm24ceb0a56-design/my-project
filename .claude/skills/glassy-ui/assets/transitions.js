// glassy-ui: ten high-craft transitions (from a reel, "AI won't do unless you ask", read at 1 fps).
// Each export is self-contained, works on plain DOM, and does nothing fancy under reduced motion.

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = 'cubic-bezier(.22,1,.36,1)';
const SPRING = 'cubic-bezier(.34,1.56,.64,1)'; // small overshoot

// 1. Dark-mode wipe: the new theme spreads from the toggle like ink (organic blot, not a circle).
const INK = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><path d="M100 18c18 0 22 14 36 16s30-6 38 8-6 26 0 40 22 20 12 36-28 6-34 20 4 34-14 40-26-12-40-10-26 22-40 12 2-28-10-38-34-4-36-22 18-22 18-38-20-26-8-38 28 4 40-6 20-14 38-14z" fill="#000"/><circle cx="28" cy="40" r="7"/><circle cx="176" cy="150" r="6"/><circle cx="40" cy="176" r="5"/><circle cx="170" cy="30" r="4"/></svg>');
export function inkWipe(toggle, apply) {
  if (!document.startViewTransition || reduced()) { apply(); return; }
  const r = toggle.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const size = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 3.2;
  const t = document.startViewTransition(apply);
  t.ready.then(() => {
    document.documentElement.animate({
      maskImage: [`url("${INK}")`, `url("${INK}")`],
      maskRepeat: ['no-repeat', 'no-repeat'],
      maskSize: ['0px 0px', `${size}px ${size}px`],
      maskPosition: [`${x}px ${y}px`, `${x - size / 2}px ${y - size / 2}px`],
    }, { duration: 900, easing: 'cubic-bezier(.5,0,.2,1)', pseudoElement: '::view-transition-new(root)' });
  });
}

// 2. Number odometer: every digit is a 0-9 strip that rolls to its value; never a swap.
export function odometer(el, value) {
  const text = Number(value).toLocaleString('en-US');
  if (reduced()) { el.textContent = text; return; }
  el.classList.add('odo');
  const old = [...el.querySelectorAll('.odo-col')];
  el.replaceChildren(...[...text].map((ch, i) => {
    if (!/\d/.test(ch)) { const s = document.createElement('span'); s.textContent = ch; return s; }
    const col = document.createElement('span'); col.className = 'odo-col';
    const strip = document.createElement('span'); strip.className = 'odo-strip';
    strip.textContent = '0123456789';
    const prev = old[i]?.dataset.d ?? '0';
    strip.style.transform = `translateY(${-prev}em)`;
    col.dataset.d = ch; col.append(strip);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      strip.style.transition = `transform ${700 + i * 70}ms ${SPRING}, filter 400ms`;
      strip.style.transform = `translateY(${-ch}em)`;
    }));
    return col;
  }));
}

// 3. Text decode: glyphs scramble, then resolve left to right into the line.
const GLYPHS = 'ABCDEFGHJKMNPQRSTUVWXYZ0123456789!?*+#%&/\\<>';
export function decode(el, finalText, { duration = 1100 } = {}) {
  if (reduced()) { el.textContent = finalText; return; }
  const start = performance.now();
  const frame = now => {
    const p = Math.min(1, (now - start) / duration);
    const settled = Math.floor(p * finalText.length);
    el.replaceChildren(...[...finalText].map((ch, i) => {
      const s = document.createElement('span');
      if (i < settled || ch === ' ' || ch === '\n') { s.textContent = ch; return s; }
      s.className = 'scramble';
      s.textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0];
      return s;
    }));
    if (p < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// FLIP helper: animate siblings from where they were to where they are now.
function flip(items, mutate, ms = 320) {
  const before = new Map(items.map(n => [n, n.getBoundingClientRect().top]));
  mutate();
  items.forEach(n => {
    const dy = before.get(n) - n.getBoundingClientRect().top;
    if (!dy || reduced()) return;
    n.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: ms, easing: EASE });
  });
}

// 4. Drag lift: the card lifts (scale, tilt, bigger shadow), the list parts around it.
export function dragList(list) {
  const LIFT = 'scale(1.03) rotate(-1.2deg)';
  list.addEventListener('pointerdown', e => {
    const card = e.target.closest('[data-drag]');
    if (!card) return;
    e.preventDefault();
    card.setPointerCapture(e.pointerId);
    card.classList.add('is-lifted');
    // Keep the card under the pointer: visual top = where it started + pointer travel.
    const grabTop = card.offsetTop, startY = e.clientY;
    const place = y => { card.style.transform = `translateY(${grabTop + (y - startY) - card.offsetTop}px) ${LIFT}`; };
    place(e.clientY);
    const move = ev => {
      place(ev.clientY);
      const mid = grabTop + (ev.clientY - startY) + card.offsetHeight / 2;
      const siblings = [...list.children].filter(n => n !== card);
      const target = siblings.find(n => mid < n.offsetTop + n.offsetHeight / 2) ?? null;
      if (target === card.nextElementSibling) return;
      flip(siblings, () => list.insertBefore(card, target));
      place(ev.clientY);
    };
    const up = () => {
      card.removeEventListener('pointermove', move);
      card.classList.remove('is-lifted');
      card.style.transition = `transform 300ms ${SPRING}, box-shadow 300ms`;
      card.style.transform = '';
      setTimeout(() => { card.style.transition = ''; }, 320);
    };
    card.addEventListener('pointermove', move);
    card.addEventListener('pointerup', up, { once: true });
  });
}

// 5. Avatar fan-out is pure CSS (.avatars:hover). 6. Toast stack is pure CSS (.toast-stack:hover).
export function pushToast(stack, { title, sub, color = '#16a37a' }, max = 3) {
  const t = document.createElement('div'); t.className = 'stack-toast';
  const dot = document.createElement('span'); dot.className = 'tdot'; dot.style.background = color;
  const body = document.createElement('div');
  const b = document.createElement('b'); b.textContent = title;
  const s = document.createElement('small'); s.textContent = sub;
  body.append(b, s); t.append(dot, body);
  stack.prepend(t);
  [...stack.children].slice(max).forEach(n => n.remove());
  [...stack.children].forEach((n, i) => n.style.setProperty('--n', i));
}

// 7. Swipe actions: the row slides, the actions stretch in behind it.
export function swipeRow(row, { onArchive, onDelete } = {}) {
  const face = row.querySelector('.swipe-face');
  const actions = row.querySelector('.swipe-actions');
  let x0 = 0, dx = 0, open = false;
  const set = (v, anim) => {
    face.style.transition = anim ? `transform 380ms ${SPRING}` : 'none';
    actions.style.transition = anim ? `width 380ms ${SPRING}` : 'none';
    face.style.transform = `translateX(${v}px)`;
    actions.style.width = `${Math.max(0, -v)}px`;
  };
  face.addEventListener('pointerdown', e => { x0 = e.clientX - (open ? -140 : 0); face.setPointerCapture(e.pointerId); });
  face.addEventListener('pointermove', e => { if (!e.buttons) return; dx = Math.min(0, e.clientX - x0); set(dx > -200 ? dx : -200 + (dx + 200) * 0.25, false); });
  face.addEventListener('pointerup', () => { open = dx < -60; set(open ? -140 : 0, true); });
  actions.querySelector('[data-archive]')?.addEventListener('click', () => { onArchive?.(row); });
  actions.querySelector('[data-delete]')?.addEventListener('click', () => { onDelete?.(row); });
  return { open: () => { open = true; set(-140, true); }, close: () => { open = false; set(0, true); } };
}

// 8. Checkmark draw: the circle closes, then the tick draws itself.
export function drawCheck(svg) {
  const [ring, tick] = svg.querySelectorAll('circle, path');
  [ring, tick].forEach(p => { p.style.transition = 'none'; p.style.strokeDashoffset = '1'; });
  if (reduced()) { ring.style.strokeDashoffset = tick.style.strokeDashoffset = '0'; return; }
  requestAnimationFrame(() => requestAnimationFrame(() => {
    ring.style.transition = `stroke-dashoffset 600ms ${EASE}`;
    tick.style.transition = `stroke-dashoffset 380ms ${EASE} 520ms`;
    ring.style.strokeDashoffset = '0'; tick.style.strokeDashoffset = '0';
    svg.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 300, delay: 880, easing: EASE });
  }));
}

// 9. Carousel depth: side cards shrink and blur, the centre stays sharp.
export function depthCarousel(track) {
  const cards = [...track.children];
  let i = Math.floor(cards.length / 2);
  const render = () => cards.forEach((c, k) => {
    const d = k - i, a = Math.abs(d);
    c.style.transform = `translateX(${d * 62}%) scale(${1 - Math.min(a, 2) * 0.14})`;
    c.style.filter = a ? `blur(${a * 2.5}px) saturate(${1 - a * 0.2})` : 'none';
    c.style.opacity = a > 2 ? 0 : 1 - a * 0.3;
    c.style.zIndex = 10 - a;
  });
  cards.forEach((c, k) => c.addEventListener('click', () => { i = k; render(); }));
  render();
  return { next: () => { i = (i + 1) % cards.length; render(); }, prev: () => { i = (i - 1 + cards.length) % cards.length; render(); } };
}

// 10. Delete collapse: the row flushes red and slides, then folds, and the list closes the gap.
export async function deleteCollapse(row) {
  if (reduced()) { row.remove(); return; }
  await row.animate([{ background: 'transparent' }, { background: 'rgba(224,71,76,.14)' }], { duration: 160, fill: 'forwards' }).finished;
  await row.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(-12px)', opacity: 0, filter: 'blur(4px)' }], { duration: 220, easing: EASE, fill: 'forwards' }).finished;
  const h = row.offsetHeight;
  await row.animate([{ height: `${h}px`, marginBottom: getComputedStyle(row).marginBottom }, { height: '0px', marginBottom: '0px', paddingTop: '0px', paddingBottom: '0px' }], { duration: 260, easing: EASE, fill: 'forwards' }).finished;
  row.remove();
}

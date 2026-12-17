// glassy-ui motion: the five moves that make the look (from the reference reels, read at 1 and 6 fps).
//   1. slidePill      active nav pill glides and stretches to the new item (~450 ms)
//   2. swapView       page change: old view blurs out top-down (~280 ms), new view's children rise
//                     from blur one by one (~45-80 ms apart, ~700 ms in all)
//   3. countUp        numbers count to their value after the card lands (~900 ms, ease-out)
//   4. growData       bars grow from zero in a left-to-right wave; a donut arc draws
//   5. revealTheme    theme switch: a circle grows out of the toggle and uncovers the new theme
// Everything respects prefers-reduced-motion: values are set at once, no transitions.

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const easeOut = t => 1 - Math.pow(1 - t, 3);

export function slidePill(track, item) {
  const pill = track.querySelector('.pill');
  if (!pill || !item) return;
  const t = track.getBoundingClientRect();
  const r = item.getBoundingClientRect();
  pill.style.width = `${r.width}px`;
  pill.style.height = `${r.height}px`;
  pill.style.transform = `translate(${r.left - t.left}px, ${r.top - t.top}px)`;
}

export function countUp(root = document) {
  root.querySelectorAll('[data-count]').forEach(el => {
    const target = Number(el.dataset.count);
    const decimals = Number(el.dataset.decimals || 0);
    const format = v => (el.dataset.prefix || '') +
      v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) +
      (el.dataset.suffix || '');
    if (reduced() || !Number.isFinite(target)) { el.textContent = format(target || 0); el.dataset.shown = target || 0; return; }
    // start near the value, not at zero (reads as a live update); on a re-count (a metric tab
    // switch) start from the value already on screen, so £152,889 rolls on to £227,573
    const from = Number(el.dataset.from ?? el.dataset.shown ?? target * 0.82);
    el.dataset.shown = target;
    const start = performance.now() + 120;
    const dur = 900;
    const tick = now => {
      const p = Math.min(1, Math.max(0, (now - start) / dur));
      el.textContent = format(from + (target - from) * easeOut(p));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

export function growData(root = document) {
  root.querySelectorAll('.bars').forEach(bars => {
    [...bars.children].forEach((bar, i) => {
      bar.style.setProperty('--b', i);
      bar.style.animation = 'none';
      void bar.offsetWidth; // restart the CSS animation
      bar.style.animation = '';
    });
  });
  root.querySelectorAll('.donut-arc').forEach(arc => {
    const value = arc.dataset.value || 0;
    arc.style.strokeDasharray = '0 100';
    requestAnimationFrame(() => requestAnimationFrame(() => { arc.style.strokeDasharray = `${value} ${100 - value}`; }));
  });
}

export function enterView(view) {
  [...view.children].forEach((child, i) => child.style.setProperty('--i', i));
  view.classList.remove('is-entering');
  void view.offsetWidth;
  view.classList.add('is-entering');
  countUp(view);
  growData(view);
}

export async function swapView(view, render) {
  if (!reduced()) {
    view.classList.add('is-leaving');
    await new Promise(r => setTimeout(r, 280));
  }
  render(view);
  view.classList.remove('is-leaving');
  enterView(view);
}

export function revealTheme(button, apply) {
  if (!document.startViewTransition || reduced()) { apply(); return; }
  const r = button.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const root = document.documentElement.style;
  root.setProperty('--vx', `${x}px`);
  root.setProperty('--vy', `${y}px`);
  root.setProperty('--vr', `${radius}px`);
  document.startViewTransition(apply);
}

export function toast(message, { undo, ms = 4000 } = {}) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  const text = document.createElement('span');
  text.textContent = message; // text only: never innerHTML
  el.append(text);
  if (undo) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'Undo';
    b.addEventListener('click', () => { undo(); el.remove(); });
    el.append(b);
  }
  document.body.append(el);
  setTimeout(() => el.remove(), ms);
  return el;
}

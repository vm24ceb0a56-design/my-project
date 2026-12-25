// Runs an effect on a live page: listens to the real pointer, finger and keyboard, and turns the numbers into CSS.
// Everything it draws sits in its own layer on top of the page, so the site's own markup and overflow are left alone.
import { Run, TICK, mid, smooth } from './engine.js';
import { rowsOf } from './targets.js';

const CSS = `[data-cursor-off],[data-cursor-off] *{cursor:none!important}
[data-cursor-off] :is(input,textarea,select,[contenteditable]){cursor:auto!important}
[data-cursor-pick]::selection,[data-cursor-pick] *::selection{background:transparent}
[data-cursor-calm]:is(:hover,:focus-visible){outline:2px solid var(--cursor-color);outline-offset:4px}
[data-cursor-tilt]::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:var(--cursor-hot,0);
background:radial-gradient(circle at calc(var(--cursor-x,.5)*100%) calc(var(--cursor-y,.5)*100%),rgba(255,255,255,.34),rgba(255,255,255,0) 58%)}`;
const FIELDS = 'input,textarea,select,[contenteditable]';
const LINKS = 'a[href],button,[role=button],summary';

// One set of listeners and one animation loop for the whole page, however many effects run.
const ptr = { x: 0, y: 0, down: false, type: 'mouse', on: false, target: null };
const live = new Set();
let raf = 0, last = 0;
function wake() { if (!raf && live.size) { last = 0; raf = requestAnimationFrame(frame); } }
function frame(now) {
  const dt = last ? Math.min(.1, (now - last) / 1000) : 1 / 60; last = now;
  const busy = [...live].filter((i) => i.guard(() => i.read()));     // measure everything first, then write: no layout thrash
  for (const i of busy) i.guard(() => i.write(dt));
  if (ptr.quick) { ptr.quick = false; if (ptr.lift) lift(); }
  raf = busy.length ? requestAnimationFrame(frame) : 0;
}
// A tap can begin and end between two frames: keep it down until one frame has seen it.
function lift() { ptr.lift = false; ptr.down = false; if (ptr.type === 'touch') ptr.on = false; }
let listening = false;
function listen() {
  if (listening) return; listening = true;
  const o = { capture: true, passive: true };
  const see = (e) => { Object.assign(ptr, { x: e.clientX, y: e.clientY, type: e.pointerType || 'mouse', on: true, target: e.composedPath?.()[0] || e.target }); for (const i of live) i.key = e.type === 'pointermove' && ptr.type === 'mouse' ? null : i.key; wake(); };
  addEventListener('pointermove', see, o);
  addEventListener('pointerdown', (e) => { if (e.button) return; see(e); ptr.down = ptr.quick = true; ptr.lift = false; for (const i of live) { i.key = null; i.grab(); } }, o);
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { if (ptr.quick) ptr.lift = true; else lift(); wake(); }, o);
  document.documentElement.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') { ptr.on = false; wake(); } });
  addEventListener('blur', () => { ptr.down = false; for (const i of live) i.keyDown = false; });
  for (const n of ['scroll', 'resize']) addEventListener(n, () => { for (const i of live) i.dirty = true; wake(); }, o);
  addEventListener('focusin', (e) => { for (const i of live) i.focus(e.target); wake(); }, o);
  addEventListener('focusout', () => { for (const i of live) { i.key = null; i.keyDown = false; } wake(); }, o);
  addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') for (const i of live) if (i.key) { i.keyDown = true; wake(); } }, o);
  addEventListener('keyup', () => { for (const i of live) i.keyDown = false; wake(); }, o);
  addEventListener('visibilitychange', () => { last = 0; wake(); });
  const style = document.createElement('style'); style.dataset.cursorEffects = ''; style.textContent = CSS; document.head.append(style);
}

const pen = () => (pen.g ||= document.createElement('canvas').getContext('2d', { willReadFrequently: true }));
// Any CSS colour to '#rrggbb'.
export function hex(c, fallback = '#000000') {
  const g = pen(); g.clearRect(0, 0, 1, 1); g.fillStyle = fallback; g.fillStyle = c; g.fillRect(0, 0, 1, 1);
  const [r, gr, b, a] = g.getImageData(0, 0, 1, 1).data; return a < 8 ? fallback : '#' + [r, gr, b].map((v) => v.toString(16).padStart(2, '0')).join('');
}
function paperOf(el) {
  for (let n = el; n; n = n.parentElement) { const c = getComputedStyle(n).backgroundColor; if (!/, 0\)|transparent/.test(c)) return hex(c, '#ffffff'); }
  return '#ffffff';
}

export class Live {
  constructor(element, name, effect, o) {
    listen();
    const css = getComputedStyle(element), quiet = matchMedia('(prefers-reduced-motion: reduce)');
    Object.assign(this, { element, name, effect, o, quiet, whole: element === document.body || element === document.documentElement, dirty: true, idleT: 0, undo: [] });
    this.calm = o.motion === 'calm' || (o.motion !== 'full' && quiet.matches);
    const paper = hex(o.paper || paperOf(element), '#ffffff');
    this.env = { live: true, still: this.calm, k: o.size || 1, w: 1, h: 1, color: hex(o.color || '#fb4f1e'), ink: hex(o.ink || css.color, '#14130f'), paper, font: o.font || css.fontFamily, o, left: 0, top: 0, right: 0, targets: [], letters: () => this.letters, picked: () => this.picked(), emit: (type, d) => this.emit(type, d) };
    this.env.targets = this.find().map((el) => ({ el, label: el.dataset.tip || el.getAttribute('aria-label') || el.title || '', tx: 0, ty: 0, s: 1, rot: 0, rx: 0, ry: 0, hot: 0 }));
    this.off = this.calm && !effect.calm;
    if (this.off && !o.idle) this.calmTargets(); else this.build();
    this.seen = new IntersectionObserver(([q]) => { this.visible = q.isIntersecting; this.dirty = true; wake(); }); this.seen.observe(element);
    this.sized = new ResizeObserver(() => { this.dirty = true; this.still = false; wake(); }); this.sized.observe(element);
    live.add(this); wake();
  }
  find() {
    const { target } = this.o, el = this.element;
    if (target) return typeof target === 'string' ? [...el.querySelectorAll(target)] : target.nodeType ? [target] : [...target];
    if (this.effect.aims && !this.whole && (el.matches(LINKS) || !el.querySelector(LINKS))) return [el];
    return [...el.querySelectorAll(LINKS)];
  }
  calmTargets() { for (const { el } of this.env.targets) { el.dataset.cursorCalm = ''; el.style.setProperty('--cursor-color', this.env.color); this.undo.push(() => { delete el.dataset.cursorCalm; el.style.removeProperty('--cursor-color'); }); } }
  build() {
    const { o, effect, env } = this;
    this.canvas = document.createElement('canvas'); this.canvas.setAttribute('aria-hidden', 'true'); this.canvas.dataset.cursorLayer = ''; this.g = this.canvas.getContext('2d');
    Object.assign(this.canvas.style, { position: this.whole ? 'fixed' : 'absolute', left: 0, top: 0, pointerEvents: 'none', zIndex: o.zIndex ?? 9000, mixBlendMode: effect.blend || 'normal' });
    (this.layer = o.layer || document.body).append(this.canvas); this.undo.push(() => this.canvas.remove());
    this.bleed = o.bleed ?? (effect.aims && !this.whole ? 90 * env.k : 0);
    this.run = new Run(effect, env);
    if (this.name === 'magnifier') this.lens();
    if (this.name === 'dragSelect') { const no = (e) => e.preventDefault(); this.element.addEventListener('selectstart', no); this.undo.push(() => this.element.removeEventListener('selectstart', no)); }
    for (const { el } of env.targets) {
      if (this.name === 'textSelect') { el.dataset.cursorPick = ''; this.undo.push(() => delete el.dataset.cursorPick); }
      if (this.name === 'tiltCard') { el.dataset.cursorTilt = ''; this.undo.push(() => delete el.dataset.cursorTilt); }
      if (effect.moves || this.name === 'dragSelect') { const was = el.getAttribute('style'); this.undo.push(() => { was === null ? el.removeAttribute('style') : el.setAttribute('style', was); el.removeAttribute('data-selected'); }); }
    }
  }
  // The magnifying glass: a copy of the element, enlarged, seen through a round hole.
  lens() {
    const w = this.glass = document.createElement('div'); w.setAttribute('aria-hidden', 'true'); w.inert = true;
    Object.assign(w.style, { position: 'absolute', left: 0, top: 0, overflow: 'hidden', borderRadius: '50%', pointerEvents: 'none', zIndex: 8999, background: this.env.paper, margin: 0, padding: 0, display: 'none' });
    this.copy = () => {
      const c = this.element.cloneNode(true); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
      const mine = '[data-cursor-layer]', from = this.element.querySelectorAll(`canvas:not(${mine})`); c.querySelectorAll(mine).forEach((n) => n.remove()); c.querySelectorAll('canvas').forEach((n, i) => { try { n.getContext('2d').drawImage(from[i], 0, 0); } catch { /* a WebGL or tainted canvas stays empty under the glass */ } });
      Object.assign(c.style, { position: 'absolute', margin: 0, left: 0, top: 0, width: this.env.w + 'px', height: this.env.h + 'px', maxWidth: 'none', transformOrigin: '0 0', visibility: 'visible' });
      w.replaceChildren(c); this.clone = c;
    };
    (this.element.parentElement || document.body).append(w); this.undo.push(() => w.remove());
  }
  letterBoxes() {
    const out = [], r = document.createRange();
    for (const { el } of this.env.targets) { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while (w.nextNode()) for (let i = 0; i < w.currentNode.length; i++) { r.setStart(w.currentNode, i); r.setEnd(w.currentNode, i + 1); const b = r.getBoundingClientRect(); if (b.width) out.push({ x: b.left - this.rect.left, y: b.top - this.rect.top, w: b.width, h: b.height }); } }
    return out;
  }
  picked() {
    if (this.source !== 'mouse') return null;
    const s = getSelection(); if (!s.rangeCount || s.isCollapsed || !this.env.targets.some(({ el }) => s.containsNode(el, true))) return null;
    return rowsOf([...s.getRangeAt(0).getClientRects()].filter((b) => b.width).map((b) => ({ x: b.left - this.rect.left, y: b.top - this.rect.top, w: b.width, h: b.height })));
  }
  grab() { this.held = this.owns(); }
  owns() { return ptr.on && ptr.target instanceof Node && this.element.contains(ptr.target) && !ptr.target.closest?.(FIELDS); }
  focus(el) { if (this.effect.aims && el.matches?.(':focus-visible')) this.key = this.env.targets.find((q) => q.el === el || q.el.contains(el)) || null; }
  emit(type, d) { if (this.source !== 'idle') (d.target?.el || this.element).dispatchEvent(new CustomEvent(type, { bubbles: true, detail: { target: d.target?.el, targets: d.targets?.map((q) => q.el) } })); }

  // Phase one: where is everything, and is there work to do?
  read() {
    if (!this.element.isConnected) { this.destroy(); return false; }
    if (!this.canvas || (this.visible === false && !this.whole)) return false;
    const r = this.rect = this.whole ? { left: 0, top: 0, width: innerWidth, height: innerHeight, right: innerWidth, bottom: innerHeight } : this.element.getBoundingClientRect(), e = this.env;
    const self = e.targets.length === 1 && e.targets[0].el === this.element ? e.targets[0] : null;
    if (self) { const w = this.element.offsetWidth || r.width, h = this.element.offsetHeight || r.height, cx = r.left + r.width / 2 - self.tx, cy = r.top + r.height / 2 - self.ty; this.rect = { left: cx - w / 2, top: cy - h / 2, width: w, height: h, right: cx + w / 2, bottom: cy + h / 2 }; }
    e.w = this.rect.width; e.h = this.rect.height;
    if (this.dirty || (this.age = (this.age || 0) + 1) % 40 === 0) this.measure();
    const reach = self ? (this.effect.reach || 0) * e.k : 0, near = reach && ptr.on && ptr.x > this.rect.left - reach && ptr.x < this.rect.right + reach && ptr.y > this.rect.top - reach && ptr.y < this.rect.bottom + reach;
    const touch = ptr.type === 'touch' || (ptr.type === 'pen' && !ptr.down);
    const real = (touch ? ptr.down && (this.effect.touch || this.effect.calm) && this.owns() : near || this.owns()) || (this.held && ptr.down && !touch);
    const was = this.source; this.source = this.key ? 'key' : real ? (touch ? 'touch' : 'mouse') : this.o.idle && !this.calm ? 'idle' : null;
    this.swapped = this.source !== was && this.source && (this.source !== 'idle' || !was) && (was === 'idle' || (this.run.s.on || 0) < .05);
    if (this.source === 'idle' && was !== 'idle') { this.from = was && this.run.p ? [this.run.p.x, this.run.p.y] : null; this.fromT = 0; }
    if (!ptr.down) this.held = false;
    this.rest = this.source ? 0 : (this.rest || 0) + 1;
    if (this.calm && this.o.idle && !this.source) return !this.still;
    return this.rest < 260 || (this.effect.field && !this.painted);
  }
  measure() {
    const { env: e, rect: r } = this; this.dirty = false; this.painted = false;
    for (const q of e.targets) { const b = q.el.getBoundingClientRect(), w = q.el.offsetWidth || b.width, h = q.el.offsetHeight || b.height; q.w = w; q.h = h; q.x = b.left + b.width / 2 - q.tx - w / 2 - r.left; q.y = b.top + b.height / 2 - q.ty - h / 2 - r.top; q.r = parseFloat(getComputedStyle(q.el).borderTopLeftRadius) || 0; }
    const root = document.documentElement, b = this.bleed;
    const L = Math.max(-b, this.whole ? 0 : -r.left - scrollX), T = Math.max(-b, this.whole ? 0 : -r.top - scrollY), R = Math.min(e.w + b, this.whole ? e.w : root.clientWidth - r.left), B = this.whole || b === 0 ? e.h : Math.min(e.h + b, Math.max(root.clientHeight, document.body.getBoundingClientRect().bottom) - r.top);
    Object.assign(this, { L, T, W: Math.max(1, R - L), H: Math.max(1, B - T) }); e.left = L; e.top = T; e.right = R;
    this.z = Math.min(Math.min(2, devicePixelRatio || 1), Math.sqrt(6e6 / (this.W * this.H)));
    const w = Math.ceil(this.W * this.z), h = Math.ceil(this.H * this.z); if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; Object.assign(this.canvas.style, { width: this.W + 'px', height: this.H + 'px' }); }
    if (!b && !this.whole) this.canvas.style.borderRadius = getComputedStyle(this.element).borderRadius;
    if (this.name === 'textSelect') this.letters = this.letterBoxes();
    if (this.glass) this.copy();
  }
  raw(dt) {
    const r = this.rect;
    if (this.source === 'key') { const [x, y] = mid(this.key); return { x, y, down: this.keyDown, key: true }; }
    if (this.source === 'idle') {
      this.idleT += dt; const q = this.o.idle(this.idleT, this.env); this.fromT += dt;
      if (this.from) { const u = 1 - smooth(this.fromT / 1.1); return { ...q, x: q.x + (this.from[0] - this.o.idle(this.idleT - this.fromT, this.env).x) * u, y: q.y + (this.from[1] - this.o.idle(this.idleT - this.fromT, this.env).y) * u, down: q.down && u < .02 }; }
      return q;
    }
    if (this.source) return { x: ptr.x - r.left, y: ptr.y - r.top, down: ptr.down };
    const p = this.run.p; return p ? { x: p.x, y: p.y, inside: false } : { x: -999, y: -999, inside: false };
  }
  // Phase two: run the clock, draw, move things.
  write(dt) {
    const { run, env: e, g, z } = this;
    if (this.calm && this.o.idle && !this.source) { run.path = (t) => this.o.idle(t, e); run.env.still = false; run.at(this.o.poster ?? 2); run.env.still = true; run.path = null; this.still = true; this.source = 'idle'; } else {
      const to = this.raw(dt), p = run.p, from = p && !this.swapped ? { x: p.x, y: p.y } : to; this.bank = (this.bank || 0) + dt;
      const n = Math.max(1, Math.floor(this.bank / TICK)); this.bank = Math.max(0, this.bank - n * TICK);
      for (let i = 1; i <= n; i++) run.tick({ ...to, x: from.x + (to.x - from.x) * i / n, y: from.y + (to.y - from.y) * i / n, jump: (this.swapped && i === 1) || !p && i === 1 });
    }
    e.pointer = this.source === 'idle';
    const b = this.whole ? { left: 0, top: 0 } : this.origin(this.canvas); this.canvas.style.transform = `translate(${this.rect.left + this.L - b.left}px,${this.rect.top + this.T - b.top}px)`;
    g.setTransform(z, 0, 0, z, -this.L * z, -this.T * z); g.clearRect(this.L, this.T, this.W, this.H); run.draw(g); this.painted = true;
    this.hide(this.source === 'mouse' && run.hides() > .5); this.move();
    if (this.source === 'idle' && this.calm) this.source = null;
  }
  origin(node) { const q = node.offsetParent; if (!q || (q === document.body && getComputedStyle(q).position === 'static')) return { left: -scrollX, top: -scrollY }; const b = q.getBoundingClientRect(); return { left: b.left + q.clientLeft - q.scrollLeft, top: b.top + q.clientTop - q.scrollTop }; }
  // The real pointer goes only after its replacement is on screen, and comes straight back if anything fails.
  hide(yes) { if (yes === this.hidden) return; this.hidden = yes; this.element.toggleAttribute('data-cursor-off', yes); }
  move() {
    const f = (v, n = 2) => +v.toFixed(n);
    if (this.effect.moves) for (const q of this.env.targets) {
      const s = q.el.style; s.translate = `${f(q.tx)}px ${f(q.ty)}px`; s.scale = f(q.s, 4); if (q.rot || s.rotate) s.rotate = `${f(q.rot, 4)}rad`;
      if (this.name === 'tiltCard') { s.transform = `perspective(${Math.round(Math.max(q.w, q.h) * 3.2)}px) rotateX(${f(q.rx, 4)}rad) rotateY(${f(q.ry, 4)}rad)`; s.setProperty('--cursor-x', f(q.gx ?? .5, 3)); s.setProperty('--cursor-y', f(q.gy ?? .5, 3)); }
      s.setProperty('--cursor-hot', f(q.hot, 3));
    }
    if (this.name === 'dragSelect') for (const q of this.env.targets) { q.el.toggleAttribute('data-selected', !!q.sel); q.el.style.scale = f(q.s, 3); }
    if (this.glass && this.run.s.lens) {
      const [x, y, r, zoom] = this.run.s.lens, s = this.glass.style; s.display = r > 1 ? 'block' : 'none'; if (r <= 1) return;
      const b = this.origin(this.glass); s.width = s.height = r * 2 + 'px'; s.transform = `translate(${this.rect.left + x - r - b.left}px,${this.rect.top + y - r - b.top}px)`;
      this.clone.style.transform = `translate(${r - x * zoom}px,${r - y * zoom}px) scale(${zoom})`;
    }
  }
  guard(fn) { try { return fn(); } catch (err) { console.error(`cursor effect "${this.name}" stopped:`, err); this.destroy(); return false; } }
  destroy() { live.delete(this); this.hide(false); this.seen?.disconnect(); this.sized?.disconnect(); for (const fn of this.undo.splice(0).reverse()) fn(); }
}

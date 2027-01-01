// The live page: pointer, touch and keyboard drive the same four pieces that the film uses.
import * as wallet from './wallet.js';
import * as player from './player.js';
import * as ink from './ink.js';
import * as shop from './shop.js';
import { LEATHERS } from './leather.js';
import { TRACKS } from './discs.js';
import { P } from './ropes.js';
import { renderFilm, DUR } from './film.js';
import { stage, say, stopAll } from './stage.js';

const byKey = (e) => e.detail === 0; // a click made with the keyboard or a screen reader

function liveWallet() {
  const { el, state: s, at, control } = stage('wallet', wallet, wallet.make());
  const swatches = LEATHERS.map(([name], i) => { const b = control('button', `${name} leather`, [wallet.SWATCHES[i] - 36, wallet.SW_Y - 36, 72, 72], 'round'); b.onclick = () => pick(i); return b; });
  const hit = control('button', 'Open wallet', [160, 330, 407, 326]); hit.id = 'wallet-hit'; el.insertBefore(hit, swatches[0]);
  const pick = (i) => { wallet.pickLeather(s, i); swatches.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); say(`${LEATHERS[i][0]} leather`); }; swatches.forEach((b, j) => b.setAttribute('aria-pressed', j === s.leather));
  const flip = () => { wallet.toggle(s); hit.setAttribute('aria-expanded', s.open); hit.setAttribute('aria-label', s.open ? 'Close wallet' : 'Open wallet'); };
  const follow = (e) => { [s.px, s.py] = at(e); s.hover = s.py > 320 && s.py < 690 && s.px > 30 && s.px < 700; }; hit.setAttribute('aria-expanded', 'false');
  const leave = () => { s.hover = false; s.press = false; if (s.open) { s.px = 495; s.py = 581; } };
  el.addEventListener('pointermove', follow); el.addEventListener('pointerleave', leave); el.addEventListener('pointercancel', leave);
  el.addEventListener('pointerdown', (e) => { follow(e); s.press = s.hover; }); el.addEventListener('pointerup', () => { s.press = false; });
  hit.addEventListener('focus', () => { if (hit.matches(':focus-visible')) { s.hover = true; s.px = 495; s.py = 581; } }); hit.addEventListener('blur', () => { s.hover = false; });
  el.addEventListener('click', (e) => {
    if (e.target.closest('.round')) return; if (e.target === hit && byKey(e)) return flip(); [s.px, s.py] = at(e); const over = wallet.overCard(s);
    if (over === 'white') pick((s.leather + 1) % LEATHERS.length); else if (e.target === hit || over) flip();
  });
}

function livePlayer() {
  const { state: s, at, control } = stage('player', player, player.make(), { before: sync }), B = player.BAR; let held = -1;
  const seek = control('input', 'Position in the song', [B.x, B.y - 22, B.w, 44]), ring = document.createElement('span'); ring.className = 'ring'; seek.after(ring); Object.assign(ring.style, { left: `${((B.x - player.VIEW.x) / player.VIEW.w) * 100}%`, width: `${(B.w / player.VIEW.w) * 100}%`, top: `${((B.y - 6 - player.VIEW.y) / player.VIEW.h) * 100}%`, height: `${(16 / player.VIEW.h) * 100}%` }); Object.assign(seek, { type: 'range', min: 0, max: player.LENGTH, step: 1, id: 'seek' });
  const keys = { prev: ['Previous track', () => go(-1)], play: ['Pause', () => { s.playing = !s.playing; play.setAttribute('aria-label', s.playing ? 'Pause' : 'Play'); }], next: ['Next track', () => go(1)], lyrics: ['Lyrics', () => { s.lyricsOn = !s.lyricsOn; ring.style.width = `${((s.lyricsOn ? 374 - B.x : B.w) / player.VIEW.w) * 100}%`; made.lyrics.setAttribute('aria-expanded', s.lyricsOn); }] }, made = {};
  for (const [k, [label, fn]] of Object.entries(keys)) { made[k] = control('button', label, player.BUTTONS[k]); made[k].style.borderRadius = '4px'; made[k].onclick = fn; } const play = made.play; made.lyrics.setAttribute('aria-expanded', 'false');
  function go(d) { player.skip(s, d); const t = TRACKS[s.track]; say(`${t.title ?? t.name}, ${t.artist ?? t.by}`); }
  function sync() { if (held >= 0) return; const v = Math.round(s.time); if (+seek.value !== v && !s.drag) { seek.value = v; seek.setAttribute('aria-valuetext', `${player.clock(v)} of ${player.clock(player.LENGTH)}`); } }
  const drag = (e) => { if (held !== e.pointerId) return; e.preventDefault(); s.px = at(e)[0]; s.time = player.timeAt(s.px); s.drag = true; }, drop = (e) => { if (held === e.pointerId) { held = -1; s.drag = false; } };
  seek.addEventListener('pointerdown', (e) => { held = e.pointerId; seek.setPointerCapture(held); drag(e); seek.focus({ preventScroll: true }); }); seek.addEventListener('pointermove', drag); seek.addEventListener('pointerup', drop); seek.addEventListener('pointercancel', drop);
  let off = 0; seek.addEventListener('input', () => { if (held >= 0) return; s.px = player.xOf(+seek.value); s.drag = true; clearTimeout(off); off = setTimeout(() => { s.drag = false; }, 650); });
}

function liveInk() {
  let tour = -1, lastX = 0, lastY = 0; const { el, state: s, at, control } = stage('ink', ink, Object.assign(ink.make(), { quality: 1.15 }), { before: guide });
  const hit = control('button', ink.LABEL, [P.x, P.y, P.w, P.h]); hit.style.borderRadius = '999px';
  // With the keyboard, the hand makes a round trip of its own while the button has focus.
  function guide() { const now = performance.now(), dt = Math.max(.004, (now - (guide.t ?? now - 16)) / 1000); guide.t = now; if (tour >= 0 && !s.still) { tour += dt; const a = tour * 1.5 + 2.2, r = 1 + .32 * Math.sin(tour * .9); s.px = 363 + Math.cos(a) * 230 * r; s.py = 641 + Math.sin(a) * 118 * r; } s.vx += ((s.px - lastX) / dt - s.vx) * .3; s.vy += ((s.py - lastY) / dt - s.vy) * .3; lastX = s.px; lastY = s.py; }
  const move = (e) => { const [x, y] = at(e); if (!s.on) { lastX = x; lastY = y; } tour = -1; s.px = x; s.py = y; s.on = true; }, leave = () => { if (tour < 0) s.on = false; s.press.to = 0; };
  el.addEventListener('pointermove', move); el.addEventListener('pointerdown', (e) => { move(e); s.press.to = 1; }); el.addEventListener('pointerup', (e) => { s.press.to = 0; if (e.pointerType === 'touch') leave(); }); el.addEventListener('pointerleave', leave); el.addEventListener('pointercancel', leave);
  hit.addEventListener('click', () => { ink.letGo(s); say('All strands let go'); }); hit.addEventListener('focus', () => { if (hit.matches(':focus-visible')) { tour = 0; s.on = true; } }); hit.addEventListener('blur', () => { if (tour >= 0) { tour = -1; s.on = false; } });
}

function liveShop() {
  const { el, state: s, at, control } = stage('shop', shop, shop.make()), G = shop.GOODS, box = (k, r) => [359.5 - 195 * k + r.x * k, 341.7 - (k - .6974) * 588 + r.y * k, r.w * k, r.h * k], list = [], page = [];
  const onList = (label, r, cls) => { const b = control('button', label, box(shop.FAR, r), cls); list.push(b); return b; }, onPage = (tag, label, r, cls) => { const b = control(tag, label, box(shop.NEAR, r), cls); page.push(b); b.hidden = true; return b; };
  const cards = G.map((p, i) => { const b = onList(`${p.name}, ${p.price}${p.sold ? ', sold out' : ''}`, p); b.addEventListener('pointerdown', () => { s.press = i; }); b.onclick = () => enter(i); return b; });
  G.forEach((p, i) => { if (i === 2) return; const b = onList(`Like ${p.name}`, { x: p.x + p.w - 39, y: p.y + p.h - 39, w: 30, h: 30 }, 'round'); b.setAttribute('aria-pressed', 'false'); b.onclick = () => { s.liked.has(i) ? s.liked.delete(i) : s.liked.add(i); b.setAttribute('aria-pressed', s.liked.has(i)); }; });
  addEventListener('pointerup', () => { if (typeof s.press === 'number') s.press = null; }); addEventListener('pointercancel', () => { s.press = null; });
  const back = onPage('button', 'Back to all shoes', shop.RECTS.back, 'round'), turn = onPage('button', 'Turn the shoe over', { ...shop.PAGE, h: shop.PAGE.h - 34 });
  const looks = shop.THUMBS.map((x, i) => { const b = onPage('button', '', { x, y: shop.THUMB_Y, w: shop.THUMB, h: shop.THUMB }); b.onclick = () => { if (G[s.sel].model === 'court') shop.pickColor(s, i); else shop.pickView(s, i); mark(); }; return b; });
  const size = onPage('select', 'Size', shop.RECTS.size), add = onPage('button', 'Add to bag', shop.RECTS.add); shop.SIZES.forEach((t, i) => size.add(new Option(t, i, i === 2, i === 2))); size.onchange = () => { s.fit = +size.value; };
  const mark = () => { const court = G[s.sel].model === 'court'; looks.forEach((b, i) => { b.setAttribute('aria-label', court ? `Colour ${shop.COLOR_NAMES[i]}` : `View ${i + 1}`); b.setAttribute('aria-pressed', (court ? s.color : s.view) === i); }); };
  const show = (open) => { list.forEach((b) => { b.hidden = open; }); page.forEach((b) => { b.hidden = !open; }); };
  function enter(i) { s.press = null; s.added = 0; shop.open(s, i); show(true); mark(); add.disabled = !!G[i].sold; add.setAttribute('aria-label', G[i].sold ? 'Sold out' : 'Add to bag'); back.focus({ preventScroll: true }); say(`${G[i].name}, ${G[i].price}`); }
  back.onclick = () => { const i = s.sel; shop.close(s); show(false); cards[i].focus({ preventScroll: true }); };
  add.addEventListener('pointerdown', () => { s.press = 'add'; }); addEventListener('pointerup', () => { if (s.press === 'add') s.press = null; }); add.onclick = () => { s.added++; s.pop.set(0); say(`${s.added} in your bag`); };
  // Drag the shoe up or down to turn it; let go and it settles on the nearest side.
  let from = null, moved = 0; turn.style.touchAction = 'none';
  turn.addEventListener('pointerdown', (e) => { from = at(e)[1]; moved = 0; turn.setPointerCapture(e.pointerId); }); turn.addEventListener('pointermove', (e) => { if (from === null) return; const y = at(e)[1]; s.spin.to -= (y - from) * 1.6; moved += Math.abs(y - from); from = y; });
  const drop = () => { if (from === null) return; from = null; if (moved > 4) s.spin.to = Math.round(s.spin.to / 360) * 360; }; turn.addEventListener('pointerup', drop); turn.addEventListener('pointercancel', drop); turn.onclick = (e) => { if (byKey(e) || moved <= 4) s.spin.to += 360; };
  el.addEventListener('keydown', (e) => { if (e.key === 'Escape' && s.open) back.click(); });
}

await Promise.all(['500 20px Inter', 'italic 800 20px Inter', '500 20px "DM Sans"'].map((f) => document.fonts.load(f)));
liveWallet(); livePlayer(); liveInk(); liveShop();
window.DUR = DUR; window.render = (t) => { stopAll(); renderFilm(document.getElementById('c'), t); }; window.READY = true;

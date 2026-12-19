// Reelglass page motion. Plain JS, no dependencies.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// zero velocity, acceleration, jerk and snap at both ends (same curve as the reel)
const smooth9 = (x) => x ** 5 * (126 - 420 * x + 540 * x ** 2 - 315 * x ** 3 + 70 * x ** 4);

/** Count an element up to its data-count value. */
function countUp(el, duration = 1600) {
  const target = Number(el.dataset.count);
  const suffix = el.dataset.suffix || '';
  const format = (n) => Math.round(n).toLocaleString('en-US') + suffix;
  if (reduceMotion) { el.textContent = format(target); return; }
  const t0 = performance.now();
  const tick = (now) => {
    const k = Math.min(1, (now - t0) / duration);
    el.textContent = format(target * smooth9(k));
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// Reveal on scroll; start any counters inside the revealed element.
const seen = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('in');
    entry.target.querySelectorAll('[data-count]').forEach((el) => countUp(el));
    seen.unobserve(entry.target);
  }
}, { threshold: 0.2 });
document.querySelectorAll('.reveal').forEach((el) => seen.observe(el));
document.querySelectorAll('.hero [data-count]').forEach((el) => countUp(el, 2000));

// Transitional CTA: replay the example from the start and bring it into view.
document.getElementById('watch')?.addEventListener('click', () => {
  const v = document.querySelector('.phone video');
  if (!v) return;
  v.currentTime = 0;
  v.play().catch(() => {});
  document.getElementById('example')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
});

// Free-trial signup. Reelglass is a concept, so nothing is sent anywhere:
// validate inline, then say so plainly.
const form = document.getElementById('signup');
const msg = document.getElementById('formMsg');
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const input = form.elements.email;
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
  input.setAttribute('aria-invalid', String(!ok));
  if (!ok) {
    msg.textContent = 'Enter an email like you@yourapp.com.';
    input.focus();
    return;
  }
  msg.textContent = 'Reelglass is a concept, so there is no account to create yet. Nothing was sent. Thanks for trying it.';
  form.reset();
});

// Phone tilts toward the pointer.
const wrap = document.querySelector('[data-tilt]');
const phone = wrap?.querySelector('.phone');
if (phone && !reduceMotion) {
  window.addEventListener('pointermove', (e) => {
    const x = e.clientX / window.innerWidth - 0.5;
    const y = e.clientY / window.innerHeight - 0.5;
    phone.style.setProperty('--ry', `${-10 + x * 16}deg`);
    phone.style.setProperty('--rx', `${4 - y * 10}deg`);
  }, { passive: true });
}

// Spotlight that follows the pointer across feature cards.
document.querySelectorAll('.card').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
});

// Timeline playhead follows the hero reel's real playback position.
const video = document.querySelector('.phone video');
const playhead = document.getElementById('playhead');
if (video && playhead) {
  const follow = () => {
    if (video.duration) playhead.style.setProperty('--play', String(video.currentTime / video.duration));
    requestAnimationFrame(follow);
  };
  requestAnimationFrame(follow);
}

// Monthly / yearly pricing.
const toggle = document.querySelector('.toggle');
toggle?.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const period = btn.dataset.period;
  toggle.querySelectorAll('button').forEach((b) => {
    const on = b === btn;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
  });
  document.querySelectorAll('.price span').forEach((el) => {
    el.textContent = `$${period === 'year' ? el.dataset.y : el.dataset.m}`;
  });
});

// ── Hero orbit: one dot traces the ring, then ONE shockwave when it closes ──
// Speed curve from the Orbit logo reveal: starts at rest, eases near two
// thirds, then rushes into the start point. Fraction drawn = its normalized integral.
(function orbitReveal() {
  const cv = document.getElementById('orbit');
  if (!cv) return;
  const css = getComputedStyle(document.documentElement);
  const P4 = css.getPropertyValue('--p-4').trim();
  const P5 = css.getPropertyValue('--p-5').trim();
  const P6 = css.getPropertyValue('--p-6').trim();
  const ctx = cv.getContext('2d');
  const TRACE = 2.2; // seconds for the dot to close the ring
  const CUT = 4.0; // the example reel's first cut: the shockwave lands on it
  const WAVE = 1.2; // shockwave life
  let fired = false;
  const TILT = 0.36; // ellipse height / width: the ring lies back in 3D
  const ROT = -0.32; // ring rotation
  const ENTRY = -0.6 * Math.PI; // start on the upper left, nearest the light
  const N = 400;
  const cum = [0];
  for (let i = 1; i <= N; i++) {
    const u = i / N;
    cum.push(cum[i - 1] + 0.9 * Math.sin(1.5 * Math.PI * u) ** 2 + 2.2 * u ** 6);
  }
  const drawn = (u) => cum[Math.round(Math.min(1, Math.max(0, u)) * N)] / cum[N];
  const outCubic = (k) => 1 - (1 - k) ** 3;
  const wrap = cv.parentElement;
  let W = 0, H = 0, R = 0, t0 = 0;
  const reel = document.querySelector('.phone video');
  let clock = !reel; // fall back to a timer if the reel cannot drive the trace
  const now2t = (now) => {
    if (!clock && reel.currentTime > 0 && !reel.paused) return reel.currentTime - (CUT - TRACE);
    if (!clock) return -1; // waiting for the reel to start
    return (now - t0) / 1000;
  };

  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    R = Math.min(330, window.innerWidth * 0.44);
  };

  const ring = (r, from, to) => {
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * TILT, 0, from, to);
  };

  const frame = (now) => {
    const t = now2t(now);
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(ROT);
    const f = drawn(t / TRACE);
    ctx.lineCap = 'round';
    // thin trail
    ctx.strokeStyle = P5; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.5;
    ring(R, ENTRY, ENTRY + Math.PI * 2 * f); ctx.stroke();
    ctx.globalAlpha = 1;
    if (f < 1) {
      // the dot: paper core, soft glow, faint four-point glare
      const a = ENTRY + Math.PI * 2 * f;
      const x = Math.cos(a) * R, y = Math.sin(a) * R * TILT;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 34);
      g.addColorStop(0, P6); g.addColorStop(0.25, P4); g.addColorStop(1, 'transparent');
      ctx.fillStyle = g; ctx.fillRect(x - 34, y - 34, 68, 68);
      ctx.strokeStyle = P6; ctx.globalAlpha = 0.5; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x - 26, y); ctx.lineTo(x + 26, y); ctx.moveTo(x, y - 26); ctx.lineTo(x, y + 26); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = P6; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill();
    } else {
      const k = Math.min(1, (t - TRACE) / WAVE);
      if (!fired) { fired = true; document.dispatchEvent(new CustomEvent('reel:cut')); } // interference ripples land on the same cut
      if (k < 1) {
        // shockwave in the ring's own plane: bright 5 px lead + soft trailing band, and a fainter lagging ring
        for (const [lag, amp] of [[0, 1], [0.12, 0.45]]) {
          const kk = Math.max(0, k - lag);
          const r = R + 520 * outCubic(kk);
          const alpha = amp * (1 - kk) ** 1.4;
          ctx.save();
          ctx.scale(1, TILT);
          const band = ctx.createRadialGradient(0, 0, Math.max(0, r - 90), 0, 0, r);
          band.addColorStop(0, 'transparent');
          band.addColorStop(1, P4);
          ctx.globalAlpha = alpha * 0.35;
          ctx.fillStyle = band;
          ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.arc(0, 0, Math.max(0, r - 90), 0, Math.PI * 2, true); ctx.fill();
          ctx.restore();
          ctx.globalAlpha = alpha; ctx.strokeStyle = P6; ctx.lineWidth = 5 * (1 - kk) + 0.5;
          ring(r, 0, Math.PI * 2); ctx.stroke();
        }
        // brief flare where the ends met
        const fl = Math.max(0, 1 - (t - TRACE) / 0.35);
        if (fl > 0) {
          const x = Math.cos(ENTRY) * R, y = Math.sin(ENTRY) * R * TILT;
          const g = ctx.createRadialGradient(x, y, 0, x, y, 90);
          g.addColorStop(0, P6); g.addColorStop(0.3, P4); g.addColorStop(1, 'transparent');
          ctx.globalAlpha = fl; ctx.fillStyle = g; ctx.fillRect(x - 90, y - 90, 180, 180);
        }
        // small camera nudge on the phone, decaying
        const nudge = 5 * Math.exp(-k * 6) * Math.sin(k * 40);
        wrap.style.transform = `translateY(${nudge.toFixed(2)}px) scale(${1 + 0.01 * Math.exp(-k * 8)})`;
        ctx.globalAlpha = 1;
      } else {
        wrap.style.transform = '';
      }
    }
    ctx.restore();
    if (t < TRACE + WAVE + 0.1) requestAnimationFrame(frame);
  };

  resize();
  window.addEventListener('resize', () => { resize(); if (reduceMotion) { clock = true; t0 = performance.now() - (TRACE + WAVE + 1) * 1000; frame(performance.now()); } });
  if (reduceMotion) { clock = true; t0 = performance.now() - (TRACE + WAVE + 1) * 1000; frame(performance.now()); return; }
  // if autoplay is blocked, run on a timer instead (same timing as the reel)
  setTimeout(() => { if (!clock && reel.currentTime === 0) { clock = true; t0 = performance.now() + (CUT - TRACE - 1.5) * 1000; } }, 1500);
  requestAnimationFrame(frame);
})();

// The prism lens redraws the headline as a still. Redraw it once the words have risen into place.
window.addEventListener('load', () => {
  const lens = window.LiquidGlass;
  if (!lens) return;
  setTimeout(() => lens.instances.forEach((g) => g.refresh().catch(() => {})), 1500);
});

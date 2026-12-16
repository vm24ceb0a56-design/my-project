// The method diagram's one motion moment: a pulse runs the pipeline, takes the "No, tune" loop once, then ships.
// Website rules (gstack design-motion): the diagram is complete without this script; the story starts when 30% is
// visible, pauses off screen, and never runs under reduced motion. ?still = design only; ?capture = recorder clock.
const svg = document.querySelector('#method .dg');
const params = new URLSearchParams(location.search);
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

const io = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // --ease-in-out, never past 1
const SPEED = 420;          // px/s along the wires
const MIN_LEG = 0.35;       // s; website durations stay 50-700 ms per leg
const START = 0.3;          // s of rest before the pulse sets off
const REST = 2.4;           // s of rest after "Ship the clip"

// Node centres in viewBox units. A step may light a node, or switch the dashed "tune" wire on/off.
const STEPS = [
  [120, 112, 'ref'], [312, 112, 'measure'], [504, 112, 'model'], [696, 112, 'code'], [888, 112, 'render'],
  [888, 238, 'match'], [832, 236, null, 'tune-on'], [504, 236], [504, 112, 'model', 'tune-off'],
  [696, 112, 'code'], [888, 112, 'render'], [888, 238, 'match'], [888, 350, 'ship'],
];

// Precompute when the pulse reaches each step.
const times = [START];
for (let i = 1; i < STEPS.length; i++) {
  const [x0, y0] = STEPS[i - 1], [x1, y1] = STEPS[i];
  times.push(times[i - 1] + Math.max(MIN_LEG, Math.hypot(x1 - x0, y1 - y0) / SPEED));
}
const END = times[times.length - 1];
export const CYCLE = END + REST;

function lightLevel(dt, hold) {     // 120 ms up, hold, 500 ms down
  if (dt < 0) return 0;
  if (dt < 0.12) return dt / 0.12;
  if (dt < hold) return 1;
  return Math.max(0, 1 - (dt - hold) / 0.5);
}

export function frame(t) {          // pure: the state of every helper at loop time t
  const lit = {}, out = { lit, pulse: null, tune: 0 };
  STEPS.forEach(([, , node], i) => {
    if (!node) return;
    const v = lightLevel(t - times[i], node === 'ship' ? 1.4 : 0.42);
    lit[node] = Math.max(lit[node] ?? 0, v);
  });
  const on = times[STEPS.findIndex((s) => s[3] === 'tune-on')], off = times[STEPS.findIndex((s) => s[3] === 'tune-off')];
  out.tune = t < on ? 0 : t < off ? Math.min(1, (t - on) / 0.12) : Math.max(0, 1 - (t - off) / 0.5);
  if (t >= START && t < END) {
    const i = times.findIndex((ti) => ti > t);
    const k = io((t - times[i - 1]) / (times[i] - times[i - 1]));
    const [x0, y0] = STEPS[i - 1], [x1, y1] = STEPS[i];
    out.pulse = [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
  }
  return out;
}

function mount() {
  const fx = Object.fromEntries([...svg.querySelectorAll('[data-fx]')].map((el) => [el.dataset.fx, el]));
  const pulse = svg.querySelector('.pulse');
  const set = (el, v) => { el.style.opacity = v > 0 ? String(v) : ''; };   // '' at rest: back to the stylesheet
  function draw(t) {
    const f = frame(t);
    for (const [name, el] of Object.entries(fx)) set(el, name === 'tune' ? f.tune : f.lit[name] ?? 0);
    if (f.pulse) { pulse.style.transform = `translate(${f.pulse[0]}px, ${f.pulse[1]}px)`; pulse.style.opacity = '1'; }
    else { pulse.style.transform = ''; pulse.style.opacity = ''; }
  }

  let t = 0;
  if (params.has('capture')) {      // gstack capture contract: the recorder owns the clock
    window.__start = () => { t = 0; window.__mark = performance.now(); };
    window.__tick = (dt) => { t += dt; draw(t % CYCLE); window.__lt = t; };
    return;
  }

  let visible = false, last = 0, raf = 0;
  const loop = (now) => {
    t = (t + Math.min(0.05, (now - last) / 1000)) % CYCLE; last = now;
    draw(t);
    raf = requestAnimationFrame(loop);
  };
  const run = () => {
    cancelAnimationFrame(raf);
    if (visible && !reduce.matches && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); }
    else draw(-1);                  // paused: back to the design at rest
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }, { threshold: 0.3 }).observe(svg);
  document.addEventListener('visibilitychange', run);
  reduce.addEventListener('change', run);
}

if (svg && !params.has('still')) mount();

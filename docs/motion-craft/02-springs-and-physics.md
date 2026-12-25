# 02 · Springs and physics

Easing curves have a fixed duration. Springs have a *feel* instead: you set stiffness and damping and the
duration falls out. They are the quickest way to get overshoot, settle and follow-through that look
physical. Code: `motion-kit.mjs` (`spring`, `dampingRatio`, `overshoot`, `settleTime`, `SPRINGS`).

Further reading: *The Animator's Survival Kit* (Richard Williams) for weight and follow-through,
*Designing Interface Animation* (Val Head) for springs in interfaces.

## 1. The model

A mass on a spring with a damper, pulled from 0 towards 1:

```
m·x'' + c·x' + k·x = 0       (x = distance still to go)
ω0 = √(k/m)                   natural frequency (rad/s)
ζ  = c / (2·√(k·m))           damping ratio
```

- **ζ = 1, critically damped:** fastest arrival with no overshoot. Feels decisive.
- **ζ < 1, underdamped:** overshoots and rings. Peak overshoot = `exp(-ζπ / √(1 − ζ²))`.
- **ζ > 1, overdamped:** creeps in slowly, never overshoots. Feels heavy or soft.

`spring()` in the kit uses the exact closed-form solution, not a frame-by-frame simulation. That matters for
us: the value at time `t` is identical whether you render at 24, 30 or 60 fps, and you can jump to any frame
(parallel render workers) without replaying history.

## 2. Presets and what they feel like

Mass 1; stiffness and damping as published by react-spring (MIT). Overshoot and settle time are computed by
the kit (settle = stays within 0.1 % of the target).

| Preset | Stiffness | Damping | ζ | Overshoot | Settles in | Feel |
|---|---|---|---|---|---|---|
| default | 170 | 26 | 1.00 | 0 % | 0.70 s | Crisp, no bounce |
| stiff | 210 | 20 | 0.69 | 5.0 % | 0.71 s | Snappy with a hint of give |
| gentle | 120 | 14 | 0.64 | 7.4 % | 0.94 s | Soft, friendly |
| wobbly | 180 | 12 | 0.45 | 20.8 % | 1.13 s | Playful, cartoony |
| slow | 280 | 60 | 1.79 | 0 % | 1.37 s | Heavy, deliberate |

Picking by intent:

- Text and UI landing: ζ 0.75 to 1. A little overshoot (1 to 3 %) makes type feel placed, more reads as cheap.
- Icons, stickers, logos popping in: ζ 0.45 to 0.65, scale from about 0.6.
- Big panels and camera: ζ ≥ 1, lower stiffness (80 to 140), so the frame does not wobble.

Tuning by numbers instead of feel: choose the overshoot you want, then

```
ζ = −ln(OS) / √(π² + ln(OS)²)        e.g. OS 5 % → ζ ≈ 0.69, OS 10 % → ζ ≈ 0.59
c = 2ζ·√(k·m)
```

Stiffness mostly controls speed: doubling `k` makes the motion about √2 times faster at the same ζ.

## 3. Using a spring in a scene

```js
import { spring, SPRINGS, lerp } from './motion-kit.mjs';
const pop = spring({ stiffness: 260, damping: 18 });   // ζ ≈ 0.56, about 12 % overshoot
const k = pop(t - t0);                                   // t0 = when the pop starts
const s = lerp(0.6, 1, k);                               // scale 0.6 → 1, overshoots past 1 and settles
```

Follow-through with springs: give trailing parts a softer spring than the leading part, or start them
2 to 4 frames later. A title that lands with `default` and an underline that follows with `gentle` 0.06 s
later reads as one object with weight.

Starting with velocity (for example, carrying a swipe into a settle): pass `velocity` in units of the
whole move per second. `spring({ ...SPRINGS.gentle, velocity: 4 })` starts fast and overshoots more.

## 4. Other cheap physics

- **Gravity and bounce:** `y = y0 + v0·t + ½·g·t²`. On contact, flip velocity and multiply by a
  restitution of 0.4 to 0.7. Each bounce takes about `restitution` times the previous duration.
- **Drag / inertia after a throw:** `v(t) = v0·e^(−t/τ)`, `x(t) = x0 + v0·τ·(1 − e^(−t/τ))` with τ around
  0.3 to 0.6 s. Closed form, so render-safe.
- **Lag / follow:** a value that chases another with smoothing. Frame-rate independent form:
  `y += (target − y) · (1 − exp(−dt / τ))`. Note that this needs state; to keep frames independent, use the
  windowed average helper in `fx-elements/lib.js` (Hann-weighted mean over the last span) instead.
- **Noise drift for moving holds:** sum two or three sines with unrelated periods (for example 3.1 s,
  4.7 s, 7.3 s) and small amplitudes. Deterministic and never visibly loops in a short clip.

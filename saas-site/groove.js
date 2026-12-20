// Reelglass hero backdrop, "Groove": powder-violet record grooves turning behind the headline (Paper Shaders' swirl,
// vendored under kit/vendor/paper-shaders, Apache-2.0). It runs on the reel's clock: on every cut in the
// element reel (hero.js sends "reel:cut") the grooves surge, as the headline thumps, then ease back.
// It drifts a little toward the pointer, holds still for reduced motion, and pauses off screen (ShaderMount does).
import { ShaderMount } from './kit/vendor/paper-shaders/dist/shader-mount.js';
import { getShaderColorFromString as rgba } from './kit/vendor/paper-shaders/dist/get-shader-color-from-string.js';
import { ShaderFitOptions } from './kit/vendor/paper-shaders/dist/shader-sizing.js';
import { swirlFragmentShader } from './kit/vendor/paper-shaders/dist/shaders/swirl.js';

const hero = document.querySelector('[data-hero]');
const host = hero && hero.querySelector('[data-shader]');
if (host) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Event Horizon (palette.css): mist, powder, page ground, powder violet; the ground behind them is --bg
  const BG = '#F0F0F5';
  const COLORS = ['#ECECF2', '#D4CCFA', BG, '#A48DFF'];
  const BASE_SPEED = 0.18;   // the grooves' resting turn
  const SURGE = 1.6;         // extra speed at the instant of a cut
  const SURGE_DECAY = 3.2;   // per second: the surge is mostly gone in half a second
  const OFFSET = { x: 0.28, y: 0.05 }; // the grooves' centre sits behind the right-hand column
  const DRIFT = 0.08;        // how far the centre follows the pointer, in shader units

  const uniforms = {
    u_colorBack: rgba(BG),
    u_colors: COLORS.map(rgba),
    u_colorsCount: COLORS.length,
    u_bandCount: 5, u_twist: 0.32, u_center: 0.12, u_proportion: 0.5, u_softness: 0.65,
    u_noise: 0.18, u_noiseFrequency: 0.35,
    u_fit: ShaderFitOptions.cover, u_scale: 1.25, u_rotation: 0,
    u_offsetX: OFFSET.x, u_offsetY: OFFSET.y, u_originX: 0.5, u_originY: 0.5, u_worldWidth: 0, u_worldHeight: 0,
  };

  let mount = null;
  try {
    mount = new ShaderMount(host, swirlFragmentShader, uniforms, undefined, reducedMotion ? 0 : BASE_SPEED, 0, 1.5);
  } catch {
    hero.classList.add('no-shader'); // no WebGL2: the CSS fallback gradient shows instead
  }

  if (mount && !reducedMotion) {
    const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    let surge = 0, last = performance.now();
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      pointer.x = (e.clientX - r.left) / r.width - 0.5;
      pointer.y = (e.clientY - r.top) / r.height - 0.5;
    });
    hero.addEventListener('pointerleave', () => { pointer.x = 0; pointer.y = 0; });
    document.addEventListener('reel:cut', () => { surge = 1; });

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      surge *= Math.exp(-SURGE_DECAY * dt);
      pointer.sx += (pointer.x - pointer.sx) * 0.05;
      pointer.sy += (pointer.y - pointer.sy) * 0.05;
      if (mount.isInViewport) {
        mount.setSpeed(BASE_SPEED + SURGE * surge);
        mount.setUniforms({ u_offsetX: OFFSET.x - pointer.sx * DRIFT, u_offsetY: OFFSET.y + pointer.sy * DRIFT });
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

// Reelglass: the logo mark in Paper's liquid metal (the shader liquid.paper.design runs), for the final call.
// Bundled to saas-site/liquid.js by `npm run site-liquid`. Runs only while on screen; still frame under reduced motion.
import { ShaderMount, getShaderColorFromString as rgba, ShaderFitOptions, liquidMetalFragmentShader,
  toProcessedLiquidMetal, LiquidMetalShapes } from '@paper-design/shaders';

const MARK = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill-rule="evenodd" ' +
  'd="M28 6H72A22 22 0 0 1 94 28V72A22 22 0 0 1 72 94H28A22 22 0 0 1 6 72V28A22 22 0 0 1 28 6ZM40 30L72 50L40 70Z"/></svg>');
const SPEED = 1;

const host = document.querySelector('[data-liquid-mark]');
if (host) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let mount = null, image = null;
  const loadImage = (src) => new Promise((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = src; });
  const start = async () => {
    if (mount) return;
    if (!image) image = await loadImage(URL.createObjectURL((await toProcessedLiquidMetal(MARK)).pngBlob));
    mount = new ShaderMount(host, liquidMetalFragmentShader, {
      u_colorBack: rgba('#00000000'), u_colorTint: rgba('#A48DFF'), u_image: image, u_isImage: true,
      u_contour: 0.4, u_distortion: 0.07, u_softness: 0.1, u_repetition: 2, u_shiftRed: 0.15, u_shiftBlue: 0.15,
      u_angle: 70, u_shape: LiquidMetalShapes.none,
      u_fit: ShaderFitOptions.contain, u_scale: 0.8, u_rotation: 0, u_offsetX: 0, u_offsetY: 0,
      u_originX: 0.5, u_originY: 0.5, u_worldWidth: 0, u_worldHeight: 0,
    }, undefined, reduced ? 0 : SPEED, 0, 2, undefined, ['u_image']);
    host.classList.add('on');
  };
  const stop = () => { mount?.dispose(); mount = null; host.classList.remove('on'); };
  new IntersectionObserver(([e]) => (e.isIntersecting ? start().catch(() => {}) : stop()), { rootMargin: '120px' }).observe(host);
}

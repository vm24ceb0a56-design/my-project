// Interference glow: spectral light (coral → amethyst → ice) flowing along the inside or outside edge of a
// rounded panel, with interference fringes in the light and ripple rings on the beat. Original WebGL code.
// Mark an element with data-interference="inner" (glow hugs the inside of its edge, dark centre) or "outer"
// (glow flows round the outside of the element it wraps). Ripples fire on the 'reel:cut' event.
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RIPPLE_LIFE = 1.6; // seconds a ripple takes to fade
  const MAX_DPR = 1.5;     // the glow is soft: no need to shade every retina pixel

  const VERT = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;
  const FRAG = `
precision highp float;
uniform vec2 res;       // canvas size, px
uniform vec2 box;       // panel half-size, px
uniform float radius;   // panel corner radius, px
uniform float t;        // seconds
uniform float outer;    // 0 = inner glow, 1 = outer flow
uniform float ripple;   // seconds since the last cut (large = none)
uniform vec3 c0, c1, c2, c3, c4;

float sdBox(vec2 q, vec2 b, float r) { vec2 d = abs(q) - b + r; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
float hash(vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 q) {
  vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 q) { float a = 0.5, s = 0.0; for (int k = 0; k < 4; k++) { s += a * noise(q); q *= 2.03; a *= 0.5; } return s; }
vec3 spectrum(float h) {           // a loop through the five hues
  h = fract(h) * 5.0;
  if (h < 1.0) return mix(c0, c1, h);
  if (h < 2.0) return mix(c1, c2, h - 1.0);
  if (h < 3.0) return mix(c2, c3, h - 2.0);
  if (h < 4.0) return mix(c3, c4, h - 3.0);
  return mix(c4, c0, h - 4.0);
}
void main() {
  vec2 q = gl_FragCoord.xy - res * 0.5;
  float d = sdBox(q, box, radius);                    // < 0 inside the panel
  float ang = atan(q.y, q.x);
  vec2 flow = vec2(cos(ang), sin(ang)) * 1.6;
  float n = fbm(flow + vec2(t * 0.07, -t * 0.05));
  float n2 = fbm(q * 0.004 + vec2(-t * 0.04, t * 0.06));
  float depth = outer > 0.5 ? max(d, 0.0) : max(-d, 0.0);
  float reach = mix(0.10, 0.34, n) * min(box.x, box.y) * (outer > 0.5 ? 0.55 : 1.0);
  float glow = exp(-depth / reach);
  if (outer > 0.5 && d < 0.0) glow = 0.0;              // the panel itself stays clear
  float fringe = 0.78 + 0.22 * sin(depth * 0.09 - t * 1.4 + n * 6.0);  // interference bands in the light
  vec3 col = spectrum(ang / 6.2832 + n * 0.55 + n2 * 0.35 + depth * 0.0016 + t * 0.018);
  float a = glow * fringe;

  // ripple rings from the centre on the cut: a bright lead and two lagging echoes, fading as (1 - k)^1.4
  float dist = length(q / box) * min(box.x, box.y);
  for (int j = 0; j < 3; j++) {
    float k = clamp((ripple - float(j) * 0.16) / ${RIPPLE_LIFE.toFixed(1)}, 0.0, 1.0);
    if (k <= 0.0 || k >= 1.0) continue;
    float r = (1.0 - pow(1.0 - k, 3.0)) * length(box) * 1.15;
    float ring = exp(-pow((dist - r) / (6.0 + 22.0 * k), 2.0)) * pow(1.0 - k, 1.4) * (1.0 - float(j) * 0.3);
    a += ring * 0.85;
    col = mix(col, spectrum(r * 0.002 + t * 0.05 + float(j) * 0.2), ring * 0.6);
  }
  vec2 e = res * 0.5 - abs(q);                         // fade to nothing before the canvas edge: no visible box
  a *= smoothstep(0.0, min(res.x, res.y) * 0.14, min(e.x, e.y));
  a = clamp(a, 0.0, 1.0);
  gl_FragColor = vec4(col * a, a);
}`;

  const hex = (v) => {
    const h = v.trim().replace('#', '');
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  };

  function attach(host) {
    const outer = host.dataset.interference === 'outer';
    const canvas = document.createElement('canvas');
    canvas.className = 'interference';
    canvas.setAttribute('aria-hidden', 'true');
    host.prepend(canvas);
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false });
    if (!gl) { canvas.remove(); return; }

    const sh = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
      return s;
    };
    const prog = gl.createProgram();
    try {
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
    } catch (err) { canvas.remove(); console.error('interference:', err); return; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (name) => gl.getUniformLocation(prog, name);

    const css = getComputedStyle(document.documentElement);
    ['--spark', '--p-4', '--p-5', '--ice', '--p-3'].forEach((v, i) => gl.uniform3fv(u('c' + i), hex(css.getPropertyValue(v))));
    gl.uniform1f(u('outer'), outer ? 1 : 0);

    const target = outer ? host.querySelector('[data-interference-target]') || host : host;
    let dpr = 1;
    const size = () => {
      dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
      const c = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(c.width * dpr));
      canvas.height = Math.max(1, Math.round(c.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u('res'), canvas.width, canvas.height);
      const r = parseFloat(getComputedStyle(target).borderTopLeftRadius) || 24;
      gl.uniform2f(u('box'), (target.offsetWidth / 2) * dpr, (target.offsetHeight / 2) * dpr);
      gl.uniform1f(u('radius'), r * dpr);
    };
    size();
    new ResizeObserver(size).observe(host);

    let cutAt = -1e3, visible = false, raf = 0;
    const start = performance.now();
    const draw = (now) => {
      const s = (now - start) / 1000;
      gl.uniform1f(u('t'), reduceMotion ? 12 : s);
      gl.uniform1f(u('ripple'), s - cutAt);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = visible && !reduceMotion ? requestAnimationFrame(draw) : 0;
    };
    document.addEventListener('reel:cut', () => { cutAt = (performance.now() - start) / 1000; });
    // only spend frames while the panel is on screen; reduced motion gets one still frame
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(draw);
    }).observe(host);
  }

  document.querySelectorAll('[data-interference]').forEach(attach);
})();

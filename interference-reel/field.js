// The light field: one WebGL fragment shader for every glow in the reel (flowing fill, inner glow, outer flow,
// echo rings, ripple, the before→after sweep band and a bloom). Rendered at half size: the light is soft.
// Coordinates in uniforms are reel pixels (1080×1920, y down).
export const W = 1080, H = 1920, SCALE = 0.5;

const FRAG = `
precision highp float;
uniform float uReach, uT, uFill, uInner, uOuter, uRings, uRip, uSweep, uHue, uBloom, uBright;
uniform vec4 uPanel;      // cx, cy, half w, half h
uniform float uRad;
uniform vec2 uBloomC;
uniform vec3 c0, c1, c2, c3, c4;

float sdBox(vec2 q, vec2 b, float r) { vec2 d = abs(q) - b + r; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
float hash(vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 q) {
  vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 q) { float a = 0.5, s = 0.0; for (int k = 0; k < 4; k++) { s += a * noise(q); q *= 2.03; a *= 0.5; } return s; }
vec3 spectrum(float h) {
  h = fract(h) * 5.0;
  if (h < 1.0) return mix(c0, c1, h);
  if (h < 2.0) return mix(c1, c2, h - 1.0);
  if (h < 3.0) return mix(c2, c3, h - 2.0);
  if (h < 4.0) return mix(c3, c4, h - 3.0);
  return mix(c4, c0, h - 4.0);
}
void add(inout vec4 acc, vec3 col, float a) { a = clamp(a, 0.0, 1.0); acc.rgb = acc.rgb * (1.0 - a) + col * a; acc.a = acc.a * (1.0 - a) + a; }

void main() {
  vec2 p = vec2(gl_FragCoord.x, ${(H * SCALE).toFixed(1)} - gl_FragCoord.y) / ${SCALE.toFixed(2)};
  vec2 c = uPanel.xy, b = uPanel.zw;
  float d = sdBox(p - c, b, uRad);
  float inside = smoothstep(2.0, -2.0, d);
  float ang = atan(p.y - c.y, p.x - c.x);
  float m = min(b.x, b.y);
  vec4 acc = vec4(0.0);

  if (uFill > 0.0) {            // flowing gradient: vertical sheets of coral, violet and ice, domain-warped
    vec2 q = p / 760.0;
    q += 0.45 * vec2(fbm(q * 1.2 + vec2(uT * 0.06, 0.0)), fbm(q * 1.2 + vec2(7.0, uT * 0.05)));
    float h = q.x * 0.62 - q.y * 0.18 + fbm(q * 0.9 - uT * 0.035) * 0.55;
    vec3 col = spectrum(h + uHue);
    col = mix(col, vec3(1.0, 0.93, 0.88), pow(fbm(q * 1.7 + 3.0), 2.5) * 0.45 * uBright);
    add(acc, col, uFill * inside);
  }
  if (uInner > 0.0) {           // light hugging the inside of the edge, dark centre, interference bands in it
    float n = fbm(vec2(cos(ang), sin(ang)) * 1.6 + vec2(uT * 0.08, -uT * 0.06));
    float depth = max(-d, 0.0);
    float reach = mix(0.10, 0.42, n) * m * uReach;
    float fr = 0.88 + 0.12 * sin(depth * 0.03 - uT * 1.2 + n * 6.0);
    float a = exp(-depth / reach) * fr * inside;
    if (uSweep > -0.5) a *= smoothstep(uSweep - 10.0, uSweep + 90.0, p.y);
    add(acc, spectrum(ang / 6.2832 + n * 0.6 + uT * 0.02 + uHue), a * uInner);
  }
  if (uOuter > 0.0) {           // light flowing round the outside
    float n = fbm(vec2(cos(ang), sin(ang)) * 1.4 + vec2(-uT * 0.07, uT * 0.05));
    float depth = max(d, 0.0);
    float a = exp(-depth / (mix(0.06, 0.30, n) * m * uReach)) * (1.0 - inside);
    add(acc, spectrum(ang / 6.2832 + n * 0.5 - uT * 0.02 + uHue), a * uOuter);
  }
  if (uRings > 0.0) {           // echoes: organic concentric rings drifting outward, dark core
    vec2 q = (p - c) / vec2(1.0, 1.18);
    float r = length(q) + 90.0 * fbm(vec2(cos(ang), sin(ang)) * 1.3 + uT * 0.05);
    float band = pow(0.5 + 0.5 * sin(r * 0.03 - uT * 1.5), 3.0);
    float a = band * smoothstep(80.0, 340.0, r) * uRings * 0.95;
    add(acc, spectrum(r * 0.0009 + ang / 6.2832 * 0.5 + uHue), a);
  }
  if (uSweep > -0.5) {          // the wave front between before and after
    float wob = 46.0 * sin(p.x * 0.007 + uT * 2.2) + 60.0 * (fbm(vec2(p.x * 0.004, uT * 0.4)) - 0.5);
    float y = p.y - (uSweep + wob);
    float a = exp(-pow(y / 70.0, 2.0)) + 0.45 * exp(-max(-y, 0.0) / 160.0) * step(y, 0.0) * 0.6;
    add(acc, spectrum(p.x / 1400.0 + uT * 0.05 + uHue), a * inside);
  }
  if (uRip >= 0.0) {            // ripple rings out of the panel centre: a lead and two echoes, fading as (1 - k)^1.4
    float dist = length((p - c) / vec2(1.0, 1.25));
    for (int j = 0; j < 3; j++) {
      float k = clamp((uRip - float(j) * 0.14) / 1.4, 0.0, 1.0);
      if (k <= 0.0 || k >= 1.0) continue;
      float r = (1.0 - pow(1.0 - k, 3.0)) * 1100.0;
      float ring = exp(-pow((dist - r) / (30.0 + 160.0 * k), 2.0)) * pow(1.0 - k, 1.4) * (1.0 - float(j) * 0.3);
      add(acc, spectrum(r * 0.0012 + ang / 6.2832 + uHue), ring);
    }
  }
  if (uBloom > 0.0) {           // a spectral bloom growing from a point
    float l = length(p - uBloomC) / uBloom;
    float a = exp(-l * l * 1.4);
    float h = ang / 6.2832 + l * 0.5 + fbm((p - uBloomC) / 300.0 + uT * 0.1) * 0.5;
    add(acc, spectrum(h + uHue), a);
  }
  gl_FragColor = vec4(acc.rgb * acc.a, acc.a);
}`;

export function createField(cols) {
  const cv = document.createElement('canvas');
  cv.width = W * SCALE; cv.height = H * SCALE;
  const gl = cv.getContext('webgl', { preserveDrawingBuffer: true, premultipliedAlpha: true });
  const sh = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }'));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = {};
  const loc = (n) => (u[n] ??= gl.getUniformLocation(prog, n));
  cols.forEach((c, i) => gl.uniform3fv(loc('c' + i), c));
  gl.viewport(0, 0, cv.width, cv.height);

  const DEFAULTS = { reach: 1, fill: 0, inner: 0, outer: 0, rings: 0, rip: -1, sweep: -1, hue: 0, bloom: 0, bright: 1,
    panel: [540, 960, 540, 960], rad: 0, bloomC: [540, 960] };
  return {
    canvas: cv,
    // s: the scene's field settings; returns false when nothing is lit, so the frame can skip the draw
    draw(t, s) {
      const f = { ...DEFAULTS, ...s };
      if (!f.fill && !f.inner && !f.outer && !f.rings && f.rip < 0 && f.sweep < 0 && !f.bloom) return false;
      gl.uniform1f(loc('uT'), t);
      for (const [k, n] of [['reach', 'uReach'], ['fill', 'uFill'], ['inner', 'uInner'], ['outer', 'uOuter'], ['rings', 'uRings'], ['rip', 'uRip'],
        ['sweep', 'uSweep'], ['hue', 'uHue'], ['bloom', 'uBloom'], ['bright', 'uBright'], ['rad', 'uRad']]) gl.uniform1f(loc(n), f[k]);
      gl.uniform4fv(loc('uPanel'), f.panel);
      gl.uniform2fv(loc('uBloomC'), f.bloomC);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return true;
    },
  };
}

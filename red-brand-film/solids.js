// Solid objects: each is a distance field, ray-marched once in WebGL into a transparent picture and then used like any other plate.
import { canvas } from './kit.js';
const HEADER = `#version 300 es
precision highp float; out vec4 o; uniform vec2 size; uniform float px; uniform vec2 shift;
float h1(vec3 p){ p = fract(p * .3183 + vec3(.71, .113, .419)); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + 1.), f.x), f.y), f.z); }
float fbm(vec3 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float smin(float a, float b, float k){ float h = clamp(.5 + .5 * (b - a) / k, 0., 1.); return mix(b, a, h) - k * h * (1. - h); }
float smax(float a, float b, float k){ return -smin(-a, -b, k); }
float ell(vec3 p, vec3 r){ float k0 = length(p / r), k1 = length(p / (r * r)); return k0 * (k0 - 1.) / k1; }
float cap(vec3 p, vec3 a, vec3 b, float r, float s){ vec3 q = p - a, d = b - a; float h = clamp(dot(q, d) / dot(d, d), 0., 1.); return length(q - d * h) - mix(r, s, h); }
float rbox(vec3 p, vec3 b, float r){ vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
float cyl(vec3 p, float r, float h, float e){ vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(r, h) + e; return min(max(d.x, d.y), 0.) + length(max(d, 0.)) - e; }
float torus(vec3 p, float R, float r){ return length(vec2(length(p.xz) - R, p.y)) - r; }
`;
// The object supplies: const float CAM (camera distance), FAR_, STEP; float map(vec3); vec3 shade(vec3 p, vec3 n, vec3 view).
const FOOTER = `
vec3 normal(vec3 p){ vec2 e = vec2(.0015, -.0015); return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx)); }
void main(){
  vec2 q = (gl_FragCoord.xy / px - size * .5 + shift); vec3 ro = vec3(0., 0., CAM), rd = normalize(vec3(q / UNIT, -CAM));
  float t = CAM - NEAR_; bool hit = false;
  for (int i = 0; i < 150; i++) { float d = map(ro + rd * t); if (d < .0009) { hit = true; break; } t += d * STEP; if (t > CAM + FAR_) break; }
  if (!hit) { o = vec4(0.); return; }
  vec3 p = ro + rd * t, n = normal(p), c = clamp(shade(p, n, -rd), 0., 1.); o = vec4(pow(c, vec3(1. / 2.2)), 1.);
}`;
// soft shadow and hollow darkening, for objects that ask for them
export const LIGHT = `
float shadow(vec3 p, vec3 l, float k){ float r = 1., t = .03; for (int i = 0; i < 40; i++) { float h = map(p + l * t); r = min(r, k * h / t); t += clamp(h, .02, .2); if (r < .01 || t > 4.) break; } return clamp(r, 0., 1.); }
float hollow(vec3 p, vec3 n){ float s = 0., a = 1.; for (int i = 1; i <= 5; i++) { float h = .035 * float(i * i); s += (h - map(p + n * h)) * a; a *= .6; } return clamp(1. - 1.6 * s, 0., 1.); }
float spec(vec3 n, vec3 l, vec3 v, float e){ return pow(max(dot(n, normalize(l + v)), 0.), e); }
`;
const store = new Map(); let gl = null, view = null;
const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
// w, h in units; k pixels per unit; two by two samples per pixel
export function solid(id, w, h, k, body, shift = [0, 0]) {
  if (store.has(id)) return store.get(id);
  if (!gl) { view = canvas(8, 8); gl = view.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }); if (!gl) throw new Error('WebGL2 is needed for the solid objects'); }
  const px = k * 2; view.width = Math.ceil(w * px); view.height = Math.ceil(h * px); gl.viewport(0, 0, view.width, view.height);
  const pr = gl.createProgram(); gl.attachShader(pr, compile(gl.VERTEX_SHADER, `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`)); gl.attachShader(pr, compile(gl.FRAGMENT_SHADER, HEADER + body + FOOTER)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.uniform2f(gl.getUniformLocation(pr, 'size'), w, h); gl.uniform1f(gl.getUniformLocation(pr, 'px'), px); gl.uniform2f(gl.getUniformLocation(pr, 'shift'), ...shift);
  gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();
  const c = canvas(w * k, h * k), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(view, 0, 0, c.width, c.height); store.set(id, c); return c;
}

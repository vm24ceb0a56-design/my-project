// Product shots for the sites, ray-marched in one shader: 1 rings, 2 watch case, 3 perfume bottle, 4 burger. Units are 100 px of the 1600x900 page, origin at its centre.
// Used once by wall-art.js to make the pictures in img/; the film only loads those.
import * as THREE from '../vendor/three.module.js';
const FRAG = /* glsl */`precision highp float; out vec4 o; uniform vec2 uOrg, uJit; uniform float uK, uZoom, uOpen; uniform vec2 uCen; uniform sampler2D uBack;
float hash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + 1.), f.x), f.y), f.z); }
float fbm(vec3 p) { return .5 * noise(p) + .25 * noise(p * 2.03) + .125 * noise(p * 4.1) + .0625 * noise(p * 8.2); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float box(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
float box2(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float tile(vec3 d, vec3 c, vec3 u, vec2 s, float soft) { float k = dot(d, c); if (k < .05) return 0.; vec3 v = cross(c, u), p = d / k; vec2 q = abs(vec2(dot(p, u), dot(p, v))) - s; return smoothstep(soft, -soft, max(q.x, q.y)); }
#if SCENE == 1
  #define MATS 2
  vec3 front(vec3 p) { p -= vec3(mix(.60, -1.75, uOpen), mix(-2.10, -2.75, uOpen), 0.); p.xz = rot(.62 * uOpen) * p.xz; p.yz = rot(mix(.34, 1.30, uOpen)) * p.yz; p.xy = rot(.04) * p.xy; return p * mix(1., .84, uOpen); }
  vec3 back(vec3 p) { p -= mix(vec3(-1.12, -.02, -1.5), vec3(1.25, -1.75, .3), uOpen); p.xz = rot(mix(-1.06, -.75, uOpen)) * p.xz; p.yz = rot(1.42) * p.yz; return p; }
  vec2 map(vec3 p) { vec3 a = front(p), b = back(p); float ra = length(a.xz) - 2.86, rb = length(b.xz) - 2.12;
    float da = box2(vec2(ra + .20 * a.y * a.y, a.y), vec2(.17, .78), .09), db = box2(vec2(rb, b.y), vec2(.14, .42), .06);
    float g = atan(b.z, b.x) * 30. / 6.2831853, gi = floor(g) + .5, ga = gi * 6.2831853 / 30.; vec3 c = b - vec3(cos(ga) * 2.27, 0., sin(ga) * 2.27); c.xz = rot(ga) * c.xz; float gem = (dot(abs(c), vec3(.7, .62, .62)) - .17);
    db = max(db, -box2(vec2(rb - .16, b.y), vec2(.06, .27), .02)); da /= mix(1., .84, uOpen); float k = min(da, db); return gem < k ? vec2(gem, 1.) : vec2(k, 0.); }
  vec3 env(vec3 d) { float l = 1.5 * tile(d, normalize(vec3(-.5, .75, .5)), normalize(vec3(.8, .5, 0.)), vec2(.85, .22), .10) + 1.15 * tile(d, normalize(vec3(.9, .15, .55)), vec3(0, 1, 0), vec2(.9, .16), .08) + .8 * tile(d, normalize(vec3(-.95, -.1, .35)), vec3(0, 1, 0), vec2(.7, .10), .08)
      + .55 * tile(d, normalize(vec3(.1, .2, 1.)), vec3(1, 0, 0), vec2(.16, .5), .06) + 1.0 * tile(d, normalize(vec3(-.45, -.28, .85)), vec3(0, 1, 0), vec2(.75, .30), .16) + .75 * tile(d, normalize(vec3(.62, -.25, .8)), vec3(0, 1, 0), vec2(.5, .10), .06) + .30 * tile(d, normalize(vec3(.1, -.55, .8)), vec3(1, 0, 0), vec2(1.2, .30), .3) + .75 * tile(d, normalize(vec3(.35, .55, .6)), vec3(0, 1, 0), vec2(.45, .22), .08) + .7 * tile(d, normalize(vec3(.2, 1., -.55)), vec3(1, 0, 0), vec2(1.2, .2), .15); return vec3(l) * vec3(1.5, 1.38, 1.15) + vec3(.050, .030, .016) + vec3(.16, .11, .06) * smoothstep(-.2, -.9, d.y) + vec3(.20, .13, .07) * smoothstep(-.3, .9, sin(d.x * 7. + d.y * 4.)) * smoothstep(.1, .9, d.z); }
#elif SCENE == 2
  vec2 map(vec3 p) { vec3 q = p - vec3(-.04, .02, 0.); float r = length(q.xy), d = box2(vec2(r - 2.345, q.z), vec2(.205, .24), .05);
    d = max(d, dot(vec2(r - 2.345 - .12, q.z - .16), normalize(vec2(1., 1.)))); d = max(d, dot(vec2(2.345 - .13 - r, q.z - .19), normalize(vec2(1.2, 1.))));
    float rim = box2(vec2(r - 2.14, q.z - .12), vec2(.025, .10), .02); d = min(d, rim); d = min(d, box2(vec2(r - 2.52, q.z + .02), vec2(.05, .16), .045));
    vec3 l = q; l.x = abs(l.x) - 1.105; l.y = abs(l.y) - 2.72; l.yz = rot(q.y > 0. ? -.22 : .22) * l.yz; float lug = box(l - vec3(0., q.y > 0. ? 0. : -.20, 0.), vec3(.195, q.y > 0. ? .50 : .56, .20), .055); d = min(d, max(lug, 2.3 - r));
    vec3 c = q - vec3(2.80, 0., 0.); float a = atan(c.z, c.y); float cr = length(c.yz) - .27 - .014 * cos(a * 26.); d = min(d, max(cr, abs(c.x) - .24) ); d = min(d, max(length(c.yz) - .16, abs(c.x + .2) - .2));
    vec3 s = q - vec3(.04, -1.12, .05); float sr = length(s.xy); d = min(d, box2(vec2(sr - .70, s.z), vec2(.045, .06), .03)); d = min(d, box2(vec2(sr - .56, s.z + .03), vec2(.035, .03), .02)); return vec2(d, 0.); }
  vec3 env(vec3 d) { return vec3(.95) * tile(d, normalize(vec3(-.35, .85, .75)), vec3(1, 0, 0), vec2(1.3, .30), .22) * 1.5 + .60 * tile(d, normalize(vec3(.75, -.35, .9)), vec3(0, 1, 0), vec2(.8, .35), .4) + .55 * tile(d, normalize(vec3(-.9, .0, .6)), vec3(0, 1, 0), vec2(1., .2), .2) + .9 * tile(d, normalize(vec3(.55, .6, .55)), vec3(0, 1, 0), vec2(.35, .12), .12) + .15 + .30 * max(d.y, 0.) + .16 * max(d.z, 0.); }
#elif SCENE == 3
  vec3 loc(vec3 p) { p.xz = rot(-.055) * p.xz; return p; }
  float outer(vec3 p) { p = loc(p); float d = box(p - vec3(.0, -1.38, 0.), vec3(2.49, 2.90, .85), .14); return min(d, max(length(p.xz) - .72, abs(p.y - 1.6) - .14)); }
  float inner(vec3 p) { p = loc(p); return box(p - vec3(.03, -1.10, .02), vec3(1.95, 2.22, .46), .20); }
  vec2 map(vec3 p) { p = loc(p); float cap = box(p - vec3(.05, 3.10, 0.), vec3(1.20, .93, 1.0), .035), col = max(length(p.xz - vec2(-.05, 0.)) - .87 + .02 * smoothstep(.12, .2, abs(p.y - 1.92)), abs(p.y - 1.92) - .20); return cap < col ? vec2(cap, 1.) : vec2(col, 0.); }
  vec3 env(vec3 d) { return vec3(1., .97, .92) * (1.9 * tile(d, normalize(vec3(-1., .15, .25)), vec3(0, 1, 0), vec2(.95, .17), .05) + 1.9 * tile(d, normalize(vec3(1., .1, .1)), vec3(0, 1, 0), vec2(.95, .15), .05) + .8 * tile(d, normalize(vec3(.0, 1., .2)), vec3(1, 0, 0), vec2(1.2, .2), .08) + .5 * tile(d, normalize(vec3(.0, -1., .1)), vec3(1, 0, 0), vec2(1.2, .14), .05)) + vec3(.09, .038, .009) * (1. + d.y); }
#else
  vec2 pick(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
  vec2 map(vec3 p) { p -= vec3(2.42, -.62, 0.); p.yz = rot(.16) * p.yz; float e = uOpen, r = length(p.xz), a = atan(p.z, p.x);
    vec3 t = p - vec3(0., .42 + 2.0 * e, 0.); float top = max(length(vec3(t.x, t.y * 1.95 + .10, t.z)) - 1.98, -t.y - .02) * .62 - .03 + .010 * fbm(p * 5.);
    vec3 q = p - vec3(0., -.82 - 2.2 * e, 0.); float bot = box2(vec2(r, q.y), vec2(1.94, .30), .26) + .010 * fbm(p * 5.);
    q = p - vec3(0., .04 + .1 * e, 0.); float pat = box2(vec2(r + .05 * noise(vec3(a * 4., 1., 2.)), q.y), vec2(1.90, .20), .16) + .07 * fbm(p * 6.);
    q = p - vec3(0., .30 + 1.05 * e, 0.); float oni = box2(vec2(r, q.y + .03 * sin(a * 7.)), vec2(1.92, .06), .05) * .8; q = p - vec3(0., .20 + .55 * e, 0.); float tom = box2(vec2(r, q.y), vec2(1.90, .10), .08);
    q = p - vec3(0., -.22 - .55 * e, 0.); float che = box2(vec2(r + .10 * sin(a * 4.), q.y + .06 * smoothstep(1.5, 2., r)), vec2(1.98, .06), .04) * .8, let = box2(vec2(r, q.y + .22 + .75 * e + .07 * sin(a * 17.) * smoothstep(1., 2., r)), vec2(1.98, .05), .04) * .6;
    return pick(pick(pick(vec2(top, 0.), vec2(bot, 1.)), pick(vec2(pat, 2.), vec2(oni, 3.))), pick(vec2(tom, 4.), pick(vec2(che, 5.), vec2(let, 6.)))); }
  vec3 env(vec3 d) { return vec3(.3) + .8 * tile(d, normalize(vec3(-.4, 1., .5)), vec3(1, 0, 0), vec2(.8, .5), .3); }
#endif
vec3 norm(vec3 p) { vec2 e = vec2(.0012, -.0012); return normalize(e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x + e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x); }
float march(vec3 ro, vec3 rd, float far, out float mat) { float t = .01; for (int i = 0; i < 170; i++) { vec2 h = map(ro + rd * t); if (h.x < .0009) { mat = h.y; return t; } t += h.x * .82; if (t > far) break; } mat = -1.; return -1.; }
float occ(vec3 p, vec3 n) { float s = 0., k = 1.; for (int i = 1; i < 6; i++) { float h = .07 * float(i * i) * .6; s += (h - map(p + n * h).x) * k; k *= .7; } return clamp(1. - 1.6 * s, 0., 1.); }
#if SCENE == 1 || SCENE == 2
vec4 shade(vec3 ro, vec3 rd) { vec3 col = vec3(0), w = vec3(1); float m, t = march(ro, rd, 60., m); if (t < 0.) return vec4(0); 
  for (int b = 0; b < 5; b++) { vec3 p = ro + rd * t, n = norm(p);
#if SCENE == 1
    vec3 f0 = vec3(1., .60, .16); if (m > .5) { n = normalize(n + .5 * (vec3(hash(floor(p * 22.)), hash(floor(p * 14. + 7.)), hash(floor(p * 14. + 13.))) - .5)); f0 = vec3(.95, .93, .9); col += w * .20; } else n = normalize(n + .012 * (vec3(noise(p * 3.), noise(p * 3. + 9.), noise(p * 3. + 17.)) - .5));
#else
    vec3 f0 = vec3(1., .72, .31); vec2 c = p.xy + vec2(.04, -.02); float r = length(c), g = noise(vec3(r * 90., atan(c.y, c.x) * 2., 1.)) - .5; n = normalize(n + vec3(c / r, 0.) * g * .045); if (abs(p.y) > 2.3 && abs(p.x) < 1.6) f0 = vec3(.93, .80, .56);
#endif
    float fr = pow(1. - max(dot(-rd, n), 0.), 5.); w *= mix(f0, vec3(1), fr); rd = reflect(rd, n); ro = p + n * .004;
#if SCENE == 2
    vec3 blur = vec3(0); for (int j = 0; j < 6; j++) blur += env(normalize(rd + .13 * (vec3(hash(p * 91. + float(j)), hash(p * 77. + float(j) * 3.), hash(p * 57. + float(j) * 5.)) - .5))); if (p.y < -2.3 && abs(p.x) < 1.6) w *= vec3(.62, .47, .30); col += w * blur / 6. * mix(.35, 1., occ(p, n)); return vec4(col, 1.);
#endif
    t = march(ro, rd, 14., m); if (t < 0.) { col += w * env(rd); break; } }
  return vec4(col, 1.); }
#elif SCENE == 4
vec4 shade(vec3 ro, vec3 rd) { float m, t = march(ro, rd, 60., m); if (t < 0.) return vec4(0); vec3 p = ro + rd * t, n = norm(p), L = normalize(vec3(-.45, .9, .65)); float f = fbm(p * 3.), g = fbm(p * 14.);
  vec3 q = p - vec3(2.42, -.62, 0.); vec3 c = m < .5 ? mix(vec3(.80, .40, .10), vec3(.56, .20, .035), smoothstep(.35, .62, f) * .7 + smoothstep(.5, 1.4, q.y - 2. * uOpen) * .35) : m < 1.5 ? mix(vec3(.86, .56, .24), vec3(.66, .32, .09), f) : m < 2.5 ? mix(vec3(.17, .06, .022), vec3(.05, .018, .01), smoothstep(.3, .6, g)) : m < 3.5 ? vec3(.86, .72, .74) : m < 4.5 ? mix(vec3(.75, .06, .035), vec3(.85, .22, .10), g) : m < 5.5 ? vec3(.95, .55, .06) : mix(vec3(.18, .42, .05), vec3(.42, .62, .14), g);
  if (m < .5 && q.y - 2. * uOpen < .46) c = vec3(.90, .66, .34); float sh; float s = march(p + n * .02, L, 9., sh) < 0. ? 1. : .18, a = occ(p, n); vec3 r = reflect(rd, n);
  vec3 col = c * (1.25 * s * max(dot(n, L), 0.) + a * (.34 + .22 * n.y) + .35 * pow(1. - max(dot(n, -rd), 0.), 2.) * a) + (m < .5 ? .10 : m > 1.5 && m < 2.5 ? .10 : .05) * s * pow(max(dot(r, L), 0.), m < .5 ? 9. : 26.); return vec4(col, 1.); }
#else
vec3 page(vec2 p) { vec2 uv = p / vec2(16., 9.) + .5; return pow(textureLod(uBack, clamp(uv, .002, .998), 0.).rgb, vec3(2.2)); }
vec3 nrm(vec3 p, bool inn) { vec2 e = vec2(.001, 0.); return inn ? normalize(vec3(inner(p + e.xyy) - inner(p - e.xyy), inner(p + e.yxy) - inner(p - e.yxy), inner(p + e.yyx) - inner(p - e.yyx))) : normalize(vec3(outer(p + e.xyy) - outer(p - e.xyy), outer(p + e.yxy) - outer(p - e.yxy), outer(p + e.yyx) - outer(p - e.yyx))); }
vec4 shade(vec3 ro, vec3 rd) { float m, t = march(ro, rd, 40., m), g = 0.; bool hit = false; vec3 p; for (int i = 0; i < 150; i++) { float h = outer(ro + rd * g); if (h < .0008) { hit = true; break; } g += h * .9; if (g > 40.) break; }
  if (t > 0. && (!hit || t < g)) { p = ro + rd * t; vec3 n = norm(p), r = reflect(rd, n); float fr = pow(1. - max(dot(-rd, n), 0.), 5.); vec3 q = loc(p);
    if (m > .5) return vec4(vec3(.0022, .0014, .001) + (.012 + .9 * fr) * env(r) * .7 + vec3(.012, .007, .004) * smoothstep(1., 4., q.y) * step(.9, n.z) * .1 + step(n.x, -.7) * vec3(.035, .018, .008), 1.); return vec4(vec3(.95, .66, .30) * (env(r) + .12 + .75 * smoothstep(.32, .0, abs(n.x + .35)) + .30 * smoothstep(.2, .0, abs(n.x - .55))), 1.); }
  if (!hit) return vec4(0);
  vec3 col = vec3(0), w = vec3(1); p = ro + rd * g; int med = 0; 
  for (int k = 0; k < 14; k++) { bool inn = abs(inner(p)) < abs(outer(p)); vec3 n = nrm(p, inn); if (dot(n, rd) > 0.) n = -n;
    int to = med == 0 ? 1 : med == 2 ? 1 : inn ? 2 : 0; float a = med == 0 ? 1. : med == 1 ? 1.5 : 1.36, b = to == 0 ? 1. : to == 1 ? 1.5 : 1.36, eta = a / b, F0 = pow((a - b) / (a + b), 2.), ci = -dot(n, rd); vec3 r = refract(rd, n, eta);
    if (dot(r, r) < .01) { rd = reflect(rd, n); w *= .97; } else { float F = F0 + (1. - F0) * pow(1. - ci, 5.); vec3 e = env(reflect(rd, n)); col += w * F * e * (k == 0 ? 1.6 : .7); w *= 1. - F; rd = r; med = to; }
    p += rd * .006; if (med == 0) break; float s = 0.; for (int i = 0; i < 90; i++) { float h = med == 1 ? min(-outer(p + rd * s), inner(p + rd * s)) : -inner(p + rd * s); if (h < .0008) break; s += max(h, .0008) * .95; } p += rd * s; 
    if (med == 2 && loc(p).y < .60) w *= exp(-s * vec3(.03, .22, 1.75)); else w *= exp(-s * vec3(.012, .016, .022)); }
  vec3 back = env(rd); if (rd.z < -.05) { float s = (-3.2 - p.z) / rd.z; vec2 q = ((p + rd * s).xy * (30. / 33.2) - uCen) * uZoom; float inb = smoothstep(8.6, 7.6, abs(q.x)) * smoothstep(5.6, 4.6, abs(q.y)); back = mix(back * .5, page(q), inb); }
  return vec4(col + w * back, 1.); }
#endif
void main() { vec2 px = (uOrg + gl_FragCoord.xy + uJit - .5) / uK; vec3 to = vec3((px.x - 800.) / 100., (px.y - 450.) / 100., 0.); 
  vec3 ro = vec3(0., SCENE == 3 ? .0 : 0., 30.); to.xy = to.xy / uZoom + uCen; vec4 c = shade(ro, normalize(to - ro)); o = vec4(max(c.rgb, 0.), c.a); }`;

// Returns a 1600x900 canvas (straight alpha). back = canvas behind the glass, samples = side of the sample grid
export function shoot(scene, { back = null, open = 0, zoom = 1, cen = [0, 0], side = 3, gain = 1 } = {}) {
  const cv = document.createElement('canvas'), gl = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: false, preserveDrawingBuffer: true }), T = 200, W = 1600, H = 900; gl.setPixelRatio(1); gl.setSize(T, T, false); gl.outputColorSpace = THREE.LinearSRGBColorSpace;
  const rt = new THREE.WebGLRenderTarget(T, T, { type: THREE.FloatType, depthBuffer: false }), tex = back ? new THREE.CanvasTexture(back) : null; if (tex) tex.colorSpace = THREE.NoColorSpace;
  const u = { uOrg: { value: new THREE.Vector2() }, uJit: { value: new THREE.Vector2() }, uK: { value: 1 }, uBack: { value: tex }, uOpen: { value: open }, uZoom: { value: zoom }, uCen: { value: new THREE.Vector2(...cen) } }, s = new THREE.Scene(), cam = new THREE.Camera();
  const mat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'in vec3 position; void main() { gl_Position = vec4(position, 1.); }', fragmentShader: FRAG.replace(/SCENE/g, String(scene)), uniforms: u, depthTest: false }), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false; s.add(quad);
  const out = document.createElement('canvas'); out.width = W; out.height = H; const g = out.getContext('2d'), img = g.createImageData(W, H), sum = new Float32Array(T * T * 4), buf = new Float32Array(T * T * 4), curve = (x) => 255 * Math.min(1, x < .6 ? x : .6 + .4 * (1 - Math.exp(-(x - .6) / .4))) ** (1 / 2.2);
  for (let ty = 0; ty < H; ty += T) for (let tx = 0; tx < W; tx += T) { sum.fill(0); u.uOrg.value.set(tx, ty);
    for (let i = 0; i < side * side; i++) { u.uJit.value.set((i % side + .5) / side, (Math.floor(i / side) + .5) / side); gl.setRenderTarget(rt); gl.render(s, cam); gl.readRenderTargetPixels(rt, 0, 0, T, T, buf); if (i === 0 && buf.every((v) => v === 0)) break; for (let k = 0; k < sum.length; k++) sum[k] += Math.min(buf[k], 1.6); }
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const X = tx + x, Y = H - 1 - (ty + y); if (X >= W || Y < 0) continue; const k = (y * T + x) * 4, a = sum[k + 3]; if (!a) continue; const j = (Y * W + X) * 4; for (let c = 0; c < 3; c++) img.data[j + c] = curve(sum[k + c] / a * gain); img.data[j + 3] = 255 * a / (side * side); } }
  g.putImageData(img, 0, 0); gl.dispose(); return out;
}

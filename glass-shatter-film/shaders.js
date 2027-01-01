export const GLASS_VERT = /* glsl */`
attribute vec2 aUV; attribute vec4 aA, aB; attribute vec2 aK;
varying vec2 vUV; varying vec4 vA, vB; varying vec2 vK;
void main() { vUV = aUV; vA = aA; vB = aB; vK = aK; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`;

// Panel lights: two strips and one round light, in the plane of the mirror image. Shard light: a ramp with a plateau.
export const GLASS_FRAG = /* glsl */`
precision highp float;
uniform float L[19]; uniform float uMask;
varying vec2 vUV; varying vec4 vA, vB; varying vec2 vK;
float soft(float x) { return 1. / (1. + exp(-clamp(x, -20., 20.) * 4.)); }
float panel(vec2 p) {
  float s = dot(p, vec2(cos(L[0]), sin(L[0]))) - L[1] * 100.;
  float a = L[5] * soft(s / (L[3] * 10.)) * soft((L[2] * 50. - s) / (L[4] * 30.));
  s = dot(p, vec2(cos(L[6]), sin(L[6]))) - L[7] * 100.;
  float b = L[11] * soft(-s / (L[9] * 10.)) * exp(-pow(max(-s, 1e-4) / (L[8] * 60.), 2. * L[10]));
  float r = length((p - L_C) / L_R) + 1e-3;
  return a + b + L[16] * exp(-pow(r, 2. * L[17])) + L[18];
}
void main() {
  float lum, alpha = vK.y;
  if (vK.x > 1.5) lum = panel(vUV);
  else if (vK.x > .5) {
    float r = dot(vUV, vec2(cos(vA.x), sin(vA.x))) / 50. - vA.y;
    lum = vB.y + (vB.z - vB.y) * smoothstep(0., 1., r / vA.z) + (vB.w - vB.z) * smoothstep(0., 1., (r - vA.z - vA.w) / vB.x);
    float q = clamp(lum, 0., 1.) * 7.; lum = mix(lum, (floor(q) + smoothstep(.2, .8, fract(q))) / 7., .85 * smoothstep(.12, .32, lum)); // light falls in bands
    alpha = clamp(.72 + lum * .5, 0., 1.);
  } else {
    lum = vA.x; float x = gl_FragCoord.x * .5;
    if (vA.y > .5 && uMask < .5 && (x < 77. || x > 642.)) discard;
    lum *= alpha;
  }
  gl_FragColor = uMask > .5 ? vec4(1.) : vec4(vec3(clamp(lum, 0., 1.)), alpha);
}`.replace('L_C', 'vec2(L[12], L[13]) * 100.').replace('L_R', '(vec2(L[14], L[15]) * 100.)');

export const FULL_VERT = 'varying vec2 vP; void main() { vP = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';

export const BRIGHT_FRAG = /* glsl */`
precision highp float; uniform sampler2D map; uniform float uRight; varying vec2 vP;
void main() { float s = 0.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) s += smoothstep(.72, .98, texture2D(map, vP + vec2(float(i), float(j)) * 2. / vec2(1440., 1800.)).r);
  gl_FragColor = vec4(s / 9. * (1. + uRight * smoothstep(.55, .75, vP.x)) / 2.7); }`;

export const BLUR_FRAG = /* glsl */`
precision highp float; uniform sampler2D map; uniform vec2 step1; uniform float sigma; varying vec2 vP;
void main() { float s = 0., w = 0.; for (int i = -30; i <= 30; i++) { float x = float(i) / 30. * 2.6, g = exp(-.5 * x * x); s += g * texture2D(map, vP + step1 * x * sigma).r; w += g; }
  gl_FragColor = vec4(s / w); }`;

// Wall (lit from the top left), shadow of the glass, glass, glow, grain, then the title.
export const FINAL_FRAG = /* glsl */`
precision highp float; uniform sampler2D glass, shadow, glow, wide, title; uniform float uGlow, uWide, uHaze; varying vec2 vP;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float grain(vec2 p) { return 1.6 * hash(p) - .4 * (hash(p + vec2(1., 0.)) + hash(p - vec2(1., 0.)) + hash(p + vec2(0., 1.)) + hash(p - vec2(0., 1.))); }
void main() {
  float X = vP.x * 2. - 1., Y = 1. - vP.y * 2.;
  float wall = exp(3.6026 - .3172 * X - .7995 * Y - .0192 * X * X + .0955 * X * Y - .2014 * Y * Y - .0088 * X * X * Y - .0397 * X * Y * Y + .1205 * Y * Y * Y + .0767 * X * X * X) / 255.;
  vec2 big = (vP * vec2(720., 900.) + vec2(240., 240. + 8.5)) / vec2(1200., 1380.);
  float sh = min(1., 2.96 * texture2D(shadow, big).r);
  vec4 g = texture2D(glass, vP);
  float lum = wall * (1. - sh) * (1. - g.a) + g.r;
  lum += (texture2D(glow, vP).r * 2.7 * uGlow + texture2D(wide, vP).r * uWide) * (1. - .8 * g.a) * (1. - lum);
  vec2 h = vec2(vP.x * 720. - 460., (1. - vP.y) * 900. - 250.) / vec2(170., 190.); lum += uHaze * exp(-.5 * dot(h, h)) * (1. - g.a) * (1. - lum);
  float l = clamp(lum, 0., 1.);
  vec2 px = gl_FragCoord.xy; float n = .7 * grain(floor(px * .5)) + .3 * grain(px + 91.);
  l += n * (.62 * l * (1. - l) * (1. - l) + .012);
  vec4 t = texture2D(title, vP);
  gl_FragColor = vec4(vec3(l) * (1. - t.a) + t.rgb, 1.);
}`;

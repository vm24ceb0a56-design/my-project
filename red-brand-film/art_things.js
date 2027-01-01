// Smaller solid objects: a watch on a stand, a phone in a hand.
import { solid, LIGHT } from './solids.js';
const METAL = `
vec3 studio(vec3 r){ // what polished metal sees: a tall soft box left and right, a dark room, a red floor
  float a = smoothstep(.25, .75, r.x) * smoothstep(1.0, .8, r.x), b = smoothstep(-.35, -.7, r.x) * smoothstep(-1.02, -.85, r.x);
  return vec3(.012) + vec3(.62, .6, .62) * b * smoothstep(-.5, .3, r.y) + vec3(.34, .32, .33) * a * smoothstep(-.5, .3, r.y) + vec3(.35, .004, .004) * smoothstep(-.1, -.8, r.y) + vec3(.3) * smoothstep(.75, .95, r.y); }
`;
const WATCH = `
const float CAM = 14., NEAR_ = 1.4, FAR_ = 1.4, STEP = .85, UNIT = 50.;
vec2 m2(vec2 a, vec2 b){ return a.x < b.x ? a : b; }
vec2 scene(vec3 p){
  float oct = (abs(p.x) + abs(p.y)) * .7071; float c = smax(rbox(p, vec3(.94, 1.12, .3), .16), oct - 1.235, .05); c = smax(c, p.z - .27, .06); vec2 r = vec2(c, 1.);
  float ring = smax(smax(rbox(p - vec3(0., 0., .24), vec3(.87, 1.05, .1), .1), oct - 1.14, .03), -smax(rbox(p - vec3(0., 0., .3), vec3(.76, .94, .3), .06), oct - 1.02, .03), .02); r = m2(r, vec2(ring, 2.));
  r = m2(r, vec2(rbox(p - vec3(0., 0., .2), vec3(.8, 1., .1), .22), 3.));
  float bend = .22 * p.y * p.y * .22; vec3 s = p + vec3(0., 0., .1 + bend); float st = rbox(vec3(s.x, abs(s.y) - 1.55, s.z), vec3(.62, .52, .07), .05); st += .012 * sin(p.y * 70.) * step(0., p.y); r = m2(r, vec2(st, p.y > 0. ? 4. : 5.));
  r = m2(r, vec2(rbox(vec3(p.x, abs(p.y) - 1.12, p.z + .06), vec3(.68, .12, .12), .05), 1.));
  r = m2(r, vec2(rbox(p - vec3(1., .0, 0.), vec3(.07, .2, .1), .05), 2.));
  return r; }
float map(vec3 p){ return scene(p).x; }
${LIGHT}${METAL}
vec3 shade(vec3 p, vec3 n, vec3 v){ float id = scene(p).y, occ = hollow(p, n); vec3 r = reflect(-v, n); r.xy += .35 * p.xy;
  if (id < 1.5) return (vec3(.035, .034, .036) + studio(r) * .5) * mix(.3, 1., occ);
  if (id < 2.5) return vec3(.09, .088, .09) + studio(r) * .75;
  if (id < 3.5) return vec3(.0015) + vec3(0.);
  if (id < 4.5) return (vec3(.05, .052, .056) * (.6 + .8 * noise(p * vec3(60., 14., 20.))) + .05 * max(n.y, 0.)) * mix(.3, 1., occ);
  return (vec3(.006, .005, .005) + vec3(.05) * spec(n, normalize(vec3(-.5, .4, .8)), v, 12.)) * mix(.3, 1., occ); }`;
export const watch = () => solid('watch', 130, 230, 3, WATCH);

// phone body held by an invented hand; the screen picture is laid on top afterwards
const PHONE = `
const float CAM = 14., NEAR_ = 2.2, FAR_ = 2.6, STEP = .85, UNIT = 74.;
vec2 m2(vec2 a, vec2 b){ return a.x < b.x ? a : b; }
vec3 lay(vec3 p){ p.xy = rot(.44) * p.xy; p.xz = rot(-.3) * p.xz; return p; }
vec2 scene(vec3 w){
  vec3 p = lay(w); float b = rbox(p, vec3(.72, 1.5, .1), .1); vec2 r = vec2(b, 1.);
  r = m2(r, vec2(rbox(p - vec3(0., 0., .06), vec3(.685, 1.465, .05), .05), 2.));
  r = m2(r, vec2(rbox(p - vec3(-.73, .62, 0.), vec3(.02, .16, .035), .015), 1.));
  // the hand: three finger tips over the left edge, palm and thumb to the right, wrist leaving the picture
  float h = cap(w, vec3(1.02, -.72, -.5), vec3(1.5, -1.25, -.55), .5, .56); h = smin(h, cap(w, vec3(1.45, -1.15, -.55), vec3(2.6, -3.1, -.5), .52, .5), .25);
  h = smin(h, cap(w, vec3(1.42, -.62, -.32), vec3(1.02, .10, .0), .27, .19), .2); float th = cap(w, vec3(1.02, .10, .0), vec3(.66, .56, .14), .18, .13); h = smin(h, th, .06);
  for (int i = 0; i < 3; i++) { float k = float(i); vec3 a = vec3(-.78 + .3 * k, -.5 - .47 * k, -.12), b = vec3(-.50 + .3 * k, -.44 - .47 * k, .13); float f = cap(w, a - vec3(-.3, .1, .32), a, .16, .155); f = smin(f, cap(w, a, b, .15, .118), .05); h = min(h, f); }
  r = m2(r, vec2(h + .006 * (fbm(w * 9.) - .5), 5.));
  return r; }
float map(vec3 p){ return scene(p).x; }
${LIGHT}${METAL}
vec3 shade(vec3 p, vec3 n, vec3 v){ float id = scene(p).y, occ = hollow(p, n); vec3 r = reflect(-v, n), l = normalize(vec3(.65, .55, .6)); float k = max(dot(n, l), 0.) * shadow(p + n * .02, l, 9.);
  if (id < 1.5) return vec3(.02) + studio(r) * .75;
  if (id < 2.5) return vec3(.002);
  if (id < 3.5) return (vec3(.016) + vec3(.15, .14, .14) * k + vec3(.25) * spec(n, l, v, 30.) * .5) * mix(.25, 1., occ);
  // skin in a dark room: warm side light, everything else falls away
  vec3 sl = normalize(vec3(.55, .62, .55)); float s1 = max(dot(n, sl), 0.) * shadow(p + n * .02, sl, 7.);
  vec3 skin = vec3(.62, .30, .18) * (.7 + .6 * fbm(p * 14.)); float left = step(p.x, .4);
  vec3 c = skin * (pow(s1, 1.2) * mix(1.15, .6, left) + .012) * mix(.2, 1., occ) + vec3(.22, .15, .11) * spec(n, sl, v, 16.) * s1 * .35;
  if (left > .5) c += skin * .55 * pow(max(dot(n, normalize(vec3(-.5, .3, .8))), 0.), 1.5) * mix(.2, 1., occ);
  // creases over the joints, and the nail of the thumb
  vec3 tip = vec3(.66, .56, .14), joint = vec3(1.02, .10, .0), e1 = normalize(tip - joint), nn = normalize(vec3(.30, .30, .90)); nn = normalize(nn - e1 * dot(nn, e1)); vec3 e2 = cross(nn, e1); float s = dot(p - joint, e1) + .10 * pow(dot(p - joint, e2), 2.) * 9.;
  if (left < .5 && p.y > -.35) { float cr = exp(-pow((s + .02) / .011, 2.)) + .8 * exp(-pow((s - .045) / .009, 2.)) + .6 * exp(-pow((s + .08) / .010, 2.)); c *= 1. - .5 * cr * smoothstep(.22, .05, abs(dot(p - joint, e2)));
    vec3 q = p - tip - nn * .13 + e1 * .005; float nail = length(vec2(dot(q, e1) / .115, dot(q, e2) / .082)); float on = smoothstep(1.02, .92, nail) * step(0., dot(n, nn)); c = mix(c, c * 1.25 + vec3(.05, .035, .03) + vec3(.30, .26, .24) * spec(n, sl, v, 24.), on); c *= 1. - .5 * exp(-pow((nail - 1.03) / .07, 2.)); }
  if (left > .5) for (int i = 0; i < 3; i++) { float k = float(i); vec3 a = vec3(-.78 + .3 * k, -.5 - .47 * k, -.12); float d = p.x - a.x + .3 * (p.y - a.y); c *= 1. - .4 * exp(-pow((d - .03) / .010, 2.)) * smoothstep(.2, .12, abs(p.y - a.y)); }
  return c * smoothstep(-2.5, -.4, p.y - .35 * abs(p.x - .9) + .2); }`;
export const phoneBody = () => solid('phone', 240, 330, 2.5, PHONE);
export const PHONE_AT = { unit: 74, cam: 14, half: [.665, 1.445], z: .112, tilt: -.44, turn: -.3, w: 240, h: 330 };

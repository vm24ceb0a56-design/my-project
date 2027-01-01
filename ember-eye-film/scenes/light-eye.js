// The burning eye (frames 0-55) as one fragment shader: lids, iris, pupil, turning light line. Transparent nowhere: it paints the black too.
import { S, clamp, lerp, hash, track } from '../kit.js';
import { LAYOUT } from './light-data.js';
import { glCanvas, program, texture, quad, bakeRow } from './light-gl.js';

// Colour of fire by brightness (sum of r, g, b), read from the iris.
const RAMP = [[0, 0, 0, 0], [45, 38, 5, 2], [75, 64, 9, 3], [105, 86, 15, 4], [135, 105, 24, 6], [165, 122, 34, 8], [195, 139, 44, 11], [225, 155, 54, 15], [255, 169, 65, 20], [285, 182, 76, 26], [315, 195, 87, 33], [345, 207, 99, 39], [375, 216, 112, 47], [405, 223, 125, 56], [435, 228, 139, 67], [465, 232, 153, 79], [495, 236, 166, 92], [525, 240, 178, 106], [555, 243, 190, 121], [585, 247, 202, 135], [615, 250, 215, 150], [645, 252, 228, 165], [675, 253, 240, 182], [705, 254, 249, 202], [735, 255, 253, 212], [765, 255, 255, 222]];
// Light of the lid line by distance from it.
const LINE = [[0, 254, 252, 206], [1, 254, 248, 200], [2, 252, 228, 172], [3, 236, 185, 124], [4, 211, 137, 78], [5, 189, 101, 48], [6, 168, 78, 32], [8, 133, 53, 20], [10, 108, 40, 15], [12, 91, 32, 11], [15, 74, 24, 7], [20, 55, 16, 6], [25, 43, 11, 5], [30, 36, 8, 4], [40, 25, 6, 3], [50, 19, 3, 3], [60, 15.6, 2, 3], [80, 7.8, .8, 2.6], [100, 5, .7, 1.9], [130, 3, 0, 1], [160, 1, 0, .2], [200, 0, 0, 0]];

const LID = [[0, [.1, 460, .2, 1.6]], [4, [.0966, 460, .2, 1.6]], [8, [.0887, 476, .2, 1.6]], [10, [.0832, 485, .2, 1.5]], [11, [.0799, 490, .5, 1.3]], [12, [.0773, 492, 3.2, 1.2]], [13, [.0738, 496, 8.1, 1]], [14, [.0704, 510, 15.9, .96]], [15, [.0668, 509, 25.4, .94]], [16, [.063, 494, 35.7, .95]], [17, [.0592, 463, 49.5, .89]], [18, [.0553, 429, 67.8, .82]], [19, [.0514, 397, 89, .77]], [20, [.0477, 369, 111.7, .72]], [21, [.0431, 348, 134.2, .67]], [22, [.0383, 331, 155.2, .63]], [23, [.0335, 313, 174.1, .61]], [24, [.0276, 297, 194.5, .58]], [25, [.0209, 282, 215.6, .55]], [26, [.0156, 273, 235.8, .53]], [27, [.0085, 269, 254, .51]], [28, [0, 271, 267, .5]], [30, [0, 276, 278, .5]], [33, [0, 280, 286, .5]], [36, [0, 280, 287, .5]], [39, [0, 276, 284, .5]], [42, [0, 273, 278, .5]], [45, [0, 272, 274, .5]], [46, [0, 276, 278, .5]], [47, [0, 286.5, 288, .5]], [48, [0, 303.5, 305, .5]], [49, [0, 326, 328, .5]], [50, [0, 354, 356, .5]], [51, [0, 397, 399, .5]], [52, [0, 490, 492, .5]], [53, [0, 628, 630, .5]], [54, [0, 850, 852, .5]], [55, [0, 1300, 1300, .5]]];
const PUPIL = [[16, 39.5], [20, 42.5], [21, 47.5], [22, 58.5], [23, 73.5], [24, 91.5], [25, 107.5], [26, 123.5], [27, 133.5], [28, 138.5], [29, 139], [30, 138], [31, 134.5], [32, 129.5], [33, 124], [34, 117.5], [35, 111.5], [36, 105.5], [37, 100], [38, 96], [39, 93], [40, 92], [41, 92], [42, 93], [43, 95], [44, 97.5], [45, 100], [46, 105.5], [47, 115.5], [48, 131.5], [49, 152], [50, 177.5], [51, 210], [52, 269.5], [53, 364.5], [54, 498.5], [55, 801.5]];
const IRIS = [[16, 190], [20, 215], [22, 235], [24, 250], [26, 268], [27, 272], [28, 272], [30, 281], [32, 288], [34, 291], [36, 291], [38, 288], [40, 287], [42, 281], [44, 277], [45, 277], [46, 280], [47, 290], [48, 308], [49, 330], [50, 358], [51, 401], [52, 494], [53, 632], [54, 855], [55, 1300]];
// How far the texture is turned at the pupil and at the rim, in degrees: the swirl that straightens, then twists the other way.
const TWIST = [[17, [-32, 1]], [20, [-23, 6]], [22, [-16.8, 8.4]], [24, [-8.6, 11.3]], [26, [-2.4, 12.9]], [27, [-.4, 13.4]], [28, [.8, 13]], [30, [1.8, 12.6]], [32, [2.4, 11.9]], [34, [2.8, 11]], [36, [3.4, 9.8]], [38, [4, 8.2]], [40, [3, 5]], [42, [0, 0]], [44, [-4.4, -6.2]], [46, [-9.4, -13.2]], [48, [-15.2, -20.6]], [50, [-21.2, -28]], [52, [-26.4, -34]], [54, [-31, -39.5]]];
const FIRE = [[14, 0], [15, .015], [16, .035], [17, .08], [18, .12], [19, .18], [20, .25], [21, .32], [22, .4], [23, .5], [24, .62], [25, .66], [26, .64], [27, 1.2], [28, 1.13], [29, 1.07], [30, 1.0], [31, .94], [32, .89], [33, .83], [34, .77], [35, .74], [36, .71], [37, .69], [38, .67], [39, .65], [40, 1.1], [41, 1.05], [42, 1], [43, .94], [44, .87], [45, .88], [46, 1], [47, 1.13], [48, 1.13], [49, 1.17], [50, 1.22], [51, 1.32], [52, 1.52], [54, 2]];
const HALF = [[0, 330], [4, 372], [8, 398], [12, 408], [17, 408], [19, 420], [21, 470], [23, 700]];
const THIN = [[0, 1], [11, 1], [12, 1.25], [13, 1.6], [16, 1.6], [20, 1.4], [40, 1.35], [55, 1.35]], RIM = [[0, 1], [11, 1], [13, .95], [17, .9], [22, .85], [26, .84], [27, .92], [39, .95], [40, 1], [47, 1], [50, .94], [55, .94]];
// wide faint red light round the iris while it rushes at the camera
const WIDE = [[47, 0], [48, .25], [49, .4], [50, .52], [51, .7], [52, 1.05], [53, 1.75], [54, 1.75], [55, 0]];
const LINE_ANGLE = [[0, .1], [4, .0966], [8, .0887], [12, .0773], [16, .063], [20, .0477], [24, .0276], [27, .0085], [28, .0005], [30, -.0163], [33, -.0463], [36, -.08], [39, -.135], [40, -.169], [42, -.26], [45, -.434], [48, -.63], [51, -.82], [54, -1]];
const LINE_LIGHT = [[0, 1], [4, .9], [8, .5], [12, .3], [16, .16], [20, .09], [24, .06], [26, .06], [27, 1.35], [28, 1.1], [30, .76], [33, .4], [36, .24], [39, .13], [40, 1.4], [42, .88], [45, .52], [48, .31], [51, .16], [54, 0]];

const FRAG = `#version 300 es
precision highp float; out vec4 o; const int M=18;
uniform sampler2D ramp,line,iris; uniform int n; uniform vec3 lid[M]; uniform vec2 ir[M]; uniform float tilt,power,fire,halfW,sweep,sweepLight,early; uniform vec2 twist; uniform float time,wide,edge,seed,thin,rim;
const float TAU=6.2831853;
vec3 lit(float d){return texture(line,vec2(min(abs(d),199.)/200.,.5)).rgb;}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){
  vec2 q=vec2(gl_FragCoord.x,1080.-gl_FragCoord.y)/${S.toFixed(8)}-vec2(638.,359.);
  float ct=cos(tilt),st=sin(tilt); vec2 u=vec2(q.x*ct+q.y*st,-q.x*st+q.y*ct); vec3 sum=vec3(0.);
  float r=length(q),a=atan(q.y,q.x);
  for(int i=0;i<n;i++){
    float w=lid[i].x,h=lid[i].y,e=1./power,ay=abs(u.y)/h,x=u.x/w;
    float F=pow(ay+1e-6,e)+x*x-1.; vec2 g=vec2(2.*x/w,e*pow(ay+1e-6,e-1.)/h);
    float d=F/max(length(g),1e-5); 
    if(h<9.){float yc=h*pow(max(0.,1.-x*x),power);d=(abs(u.y)-yc);}
    float amp=early*(1.-smoothstep(halfW-85.,halfW+95.,abs(u.x)))+(1.-early);
    vec3 c=vec3(0.); float inside=smoothstep(.8,-.8,d);
    if(inside>0.&&fire>0.){
      float p=ir[i].x,R=ir[i].y,v=(r-p)/(R-p),tw=mix(twist.x,twist.y,clamp((v-.05)/.8,-.1,3.));
      float soft=smoothstep(-1.,3.5,r-p);
      float E=textureLod(iris,vec2(a/TAU+.5-tw/360.,clamp(v,0.,2.55)/2.6),0.).r; E=pow(E,mix(.68,1.,smoothstep(.2,1.,fire)));
      c=texture(ramp,vec2(1.-exp(-E*fire),.5)).rgb*soft;
      c*=mix(vec3(1.),vec3(1.09,.95,.66),smoothstep(.8,.95,v)); c+=vec3(.36,.27,.19)*exp(-pow((r-p+1.5)/2.4,2.))*(1.-smoothstep(.3,1.1,fire))*smoothstep(.05,.2,fire);
      float k=max(0.,p-r); c+=(vec3(.5,.31,.17)*exp(-k/3.)+vec3(.23,.08,.035)*exp(-k/14.))*(1.-soft*.9)*min(1.,.45+fire*.55)*smoothstep(0.,.14,fire);
      c*=inside;
    }
    vec3 L=lit(d*thin)*amp*rim*vec3(1.,mix(.8,1.,amp),mix(.7,1.,amp))*mix(vec3(1.),vec3(1.,.87,.8),smoothstep(16.,19.,time)*(1.-smoothstep(25.,28.,time))); sum+=c+L*(1.-c*.92);
  }
  sum=min(sum/float(n)*(n>6?1.07:1.),1.);
  if(wide>0.){float e=max(0.,r-edge);sum+=wide*smoothstep(-2.,14.,r-edge)*(1.-smoothstep(130.,290.,e))*vec3(.094*exp(-e/165.),.031*exp(-e/50.)+.004,.001);}
  vec2 s=vec2(cos(sweep),sin(sweep)); float across=abs(-q.x*s.y+q.y*s.x),along=abs(dot(q,s));
  sum+=vec3(.25,.175,.105)*sweepLight*exp(-across*across/mix(5.,2.8,early))*mix(1.,.42,smoothstep(80.,500.,along)*(1.-early))*mix(1.,.97,early)+vec3(.03,.008,.003)*sweepLight*exp(-across/5.)*(1.-early);
  sum+=(h21(gl_FragCoord.xy+seed)-.5)/255.;
  o=vec4(sum,1.);
}`;

// One polar picture of the iris at rest: measured bright and dark areas, fibres from layered noise along the angle.
function irisTexture(W, H) {
  const noise1 = (x, n, s) => { const i = Math.floor(x), k = x - i, u = k * k * (3 - 2 * k), m = (j) => ((j % n) + n) % n; return lerp(hash(m(i), s), hash(m(i + 1), s), u) * 2 - 1; };
  const noise2 = (x, n, y, s) => { const j = Math.floor(y), k = y - j; return lerp(noise1(x, n, s + j * 7.3), noise1(x, n, s + (j + 1) * 7.3), k * k * (3 - 2 * k)); };
  const flat = (v) => () => v, dig = Object.entries(LAYOUT).map(([v, r]) => [+v, (t) => { const x = t * 90 - .5, i = Math.floor(x), k = x - i, at = (j) => parseInt(r[((j % 90) + 90) % 90], 36) / 35; return lerp(at(i), at(i + 1), k * k * (3 - 2 * k)); }]);
  const rows = [[0, flat(.86)], [.045, flat(.9)], ...dig, [.85, flat(.17)], [.95, flat(.42)], [1, flat(.44)], [1.15, flat(.24)], [2.6, flat(.2)]];
  const base = (t, v) => { const i = Math.min(rows.length - 2, Math.max(0, rows.findIndex((r) => r[0] > v) - 1)), a = rows[i], b = rows[i + 1], k = clamp((v - a[0]) / (b[0] - a[0])); return lerp(a[1](t), b[1](t), k * k * (3 - 2 * k)); };
  const out = new Float32Array(W * H);
  for (let x = 0; x < W; x++) { const t = x / W, jag = .08 * noise1(t * 150, 150, 3) + .06 * noise1(t * 380, 380, 5);
    for (let y = 0; y < H; y++) { const v = y / H * 2.6, mid = clamp((v - .22) / .16) * clamp((.78 - v) / .16), b = base(t, v + jag * mid), s = clamp(b + (b - .42) * .55 * mid, .05, .975);
      const m = noise2(t * 120, 120, v * 1.5, 11) * .55 + noise2(t * 270, 270, v * 2, 47) * .95 + noise2(t * 520, 520, v * 2.4, 83) * .95, n = Math.sign(m) * Math.abs(m) ** .75;
      const k = lerp(.4, 1.18, clamp((v - .03) / .16)) * lerp(1, .45, clamp((v - .76) / .14));
      out[y * W + x] = -Math.log(1 - s) * Math.exp(k * n - k * k * .16); } }
  return out;
}

export function loadEye() {
  const gl = glCanvas(), pr = program(gl, FRAG), row = (keys, max) => bakeRow(keys, max, 512);
  const tex = [texture(gl, 512, 1, row(RAMP, 765)), texture(gl, 512, 1, row(LINE, 200)), texture(gl, 2048, 416, irisTexture(2048, 416), 1, true)];
  return function drawEye(f) {
    const n = f < 46 ? 1 : f < 49 ? 6 : 18, span = f < 46 ? 0 : track([[46, .03], [49, .06], [50, .12], [51, .2], [52, .24], [53, .3], [54, .36]], f), lid = [], ir = [], u = pr.u; let l;
    for (let i = 0; i < 18; i++) { const at = Math.min(54.9, f + (n > 1 ? ((i % n) / (n - 1) - .5) * span : 0)); l = track(LID, at); lid.push(l[1], l[2], l[3]); ir.push(track(PUPIL, at), track(IRIS, at)); }
    l = track(LID, f); gl.useProgram(pr.p); tex.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u(['ramp', 'line', 'iris'][i]), i); });
    gl.uniform1i(u('n'), n); gl.uniform3fv(u('lid'), lid); gl.uniform2fv(u('ir'), ir); gl.uniform2fv(u('twist'), track(TWIST, f));
    for (const [k, v] of Object.entries({ time: f, wide: f > 47 ? track(WIDE, f) : 0, edge: track(IRIS, f), tilt: l[0], power: l[3], fire: track(FIRE, f), halfW: track(HALF, f), early: f < 23 ? 1 : f > 24 ? 0 : 24 - f, sweep: track(LINE_ANGLE, f), sweepLight: track(LINE_LIGHT, f), thin: track(THIN, f), rim: track(RIM, f), seed: (f * 13.7) % 97 })) gl.uniform1f(u(k), v);
    quad(gl); return gl.canvas;
  };
}

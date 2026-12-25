// Bands of glow that breathe behind an object, following any outline: a drawn shape, a letter or a transparent logo.
import { pass, data, ramp, lay, cl, smooth } from './gl.js';
const FRAG = `
uniform sampler2D fieldA,fieldB,bands; uniform float t,blend,open,shut,breath,sway,amount,reach,scale,grain,clear; uniform vec2 mid,frame; uniform vec3 pulse;
float field(sampler2D s,vec2 u){ // bicubic, so the shape has no creases between its samples
  vec2 n=vec2(textureSize(s,0)),p=u*n-.5,f=fract(p),w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f); p-=f; vec2 w=w1+w2,o=w2/w; float v=0.,k=0.;
  vec2 a=(p-.5)/n,b=(p+.5+o)/n,c=(p+2.5)/n; vec3 X=vec3(a.x,b.x,c.x),Y=vec3(a.y,b.y,c.y),WX=vec3(w0.x,w.x,w3.x),WY=vec3(w0.y,w.y,w3.y);
  for(int j=0;j<3;j++)for(int i=0;i<3;i++){ float m=WX[i]*WY[j]; v+=m*texture(s,vec2(X[i],Y[j])).r; k+=m; } return v/k;
}
void main(){
  vec2 q=(at()-mid)/scale; float a=atan(q.y,q.x),r=length(q);
  q*=1.+sway*(.6*sin(a*2.+t*.7)+.4*sin(a*3.-t*.53+1.7))*smoothstep(0.,.3,r); // the outline sways slowly, never by the same amount all round
  vec2 u=q/frame+.5, far=max(abs(u-.5)-.5,0.)*frame; u=clamp(u,0.,1.); float d=mix(field(fieldA,u),field(fieldB,u),blend)+length(far);
  d+=(1.-open)*shut; d+=breath*(sin(t*1.25-clamp(d,-1.,1.)*3.)*.6+sin(t*.77+2.)*.4); // the breath runs outward, so inner bands move first
  d-=pulse.z*exp(-pow((d-pulse.x)/pulse.y,2.));
  float s=(reach-d)/(reach+clear); float full=smoothstep(.15,.85,open), hue=mix(.7+.06*s,s,full); // it starts as an ember of the core colour; the outer bands unfold after
  vec3 c=texture(bands,vec2(clamp(hue,0.,1.),.5)).rgb; c*=smoothstep(0.,mix(.62,.05,full*full*full),s)*amount;
  float g=(h21(gl_FragCoord.xy+seed*31.7)+h21(gl_FragCoord.xy+seed*19.3+57.)-1.); c+=g*(grain*sqrt(c)+1.3/255.*step(.0008,c.r+c.g+c.b)); o=vec4(max(c,0.),clamp(max(c.r,max(c.g,c.b)),0.,1.));
}`;
// measured from outside to core: black, navy, blue, violet, pink, rose, red, orange
export const SUNSET = [[0, '#000000'], [.09, '#01152c'], [.2, '#0a3d92'], [.3, '#3469ea'], [.38, '#a86aea'], [.45, '#f064cc'], [.55, '#ea4a9c'], [.66, '#e3304f'], [.78, '#e42a1c'], [.9, '#e24608'], [1, '#e4720a']];
export const LAGOON = [[0, '#000000'], [.12, '#021a2c'], [.28, '#0650a8'], [.42, '#18a4e8'], [.56, '#5ce4e0'], [.7, '#a8f0b0'], [.86, '#e4f27a'], [1, '#ffe9a0']];
export const DUSK = [[0, '#000000'], [.15, '#120a34'], [.32, '#3a22a8'], [.48, '#8a4cf0'], [.62, '#f07ac8'], [.8, '#ffb088'], [1, '#ffe2b0']];
// Ready outlines, drawn about (0, 0) in units where 1 is the size you ask for later.
export const SHAPES = {
  heart: (g) => { g.moveTo(0, .44); g.bezierCurveTo(-.2, .26, -.62, .06, -.58, -.2); g.bezierCurveTo(-.54, -.46, -.16, -.5, 0, -.2); g.bezierCurveTo(.16, -.5, .54, -.46, .58, -.2); g.bezierCurveTo(.62, .06, .2, .26, 0, .44); },
  arch: (g) => { g.moveTo(-.42, .9); g.lineTo(-.42, -.02); g.arc(0, -.02, .42, Math.PI, 0); g.lineTo(.42, .9); },
  twin: (g) => { g.moveTo(-.62, .9); g.lineTo(-.62, -.1); g.arc(-.31, -.1, .31, Math.PI, 0); g.arc(.31, -.1, .31, Math.PI, 0); g.lineTo(.62, .9); }, // two arches side by side
  circle: (g) => g.arc(0, 0, .5, 0, 7), rounded: (g) => g.roundRect(-.62, -.42, 1.24, .84, .2), phone: (g) => g.roundRect(-.24, -.5, .48, 1, .08),
};
// Distance to the outline (minus inside), worked out once per shape and softened so inner bands stay round.
const INF = 1e12, FW = 384, FH = 256, FRAME = [3, 2];
function distance(on) { // exact squared distance, columns then rows
  const f = Float64Array.from(on, (v) => (v ? 0 : INF)), line = (n, get, put) => { const v = new Int32Array(n), z = new Float64Array(n + 1), a = new Float64Array(n); for (let i = 0; i < n; i++) a[i] = get(i); let k = 0; z[0] = -INF; z[1] = INF; for (let q = 1; q < n; q++) { let s; do { const p = v[k]; s = (a[q] + q * q - a[p] - p * p) / (2 * q - 2 * p); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; put(q, (q - v[k]) ** 2 + a[v[k]]); } };
  for (let x = 0; x < FW; x++) line(FH, (y) => f[y * FW + x], (y, v) => { f[y * FW + x] = v; }); for (let y = 0; y < FH; y++) line(FW, (x) => f[y * FW + x], (x, v) => { f[y * FW + x] = v; });
  return f.map(Math.sqrt);
}
const blur = (a, s) => { const R = Math.ceil(s * 2.6), k = Array.from({ length: R * 2 + 1 }, (_, i) => Math.exp(-.5 * ((i - R) / s) ** 2)), sum = k.reduce((p, q) => p + q), run = (src, step, n, m, other) => { const out = new Float32Array(src.length); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { let v = 0; for (let q = -R; q <= R; q++) v += k[q + R] * src[j * other + cl(i + q, 0, n - 1) * step]; out[j * other + i * step] = v / sum; } return out; }; return run(run(a, 1, FW, FH, FW), FW, FH, FW, 1); };
const fieldOf = (name, draw, soft) => data(`field:${name}:${soft}`, () => {
  const c = Object.assign(document.createElement('canvas'), { width: FW, height: FH }), x = c.getContext('2d', { willReadFrequently: true }), k = FH / FRAME[1]; x.setTransform(k, 0, 0, k, FW / 2, FH / 2); x.beginPath(); draw(x); x.fill();
  const px = x.getImageData(0, 0, FW, FH).data, on = Array.from({ length: FW * FH }, (_, i) => px[i * 4 + 3] > 127); if (!on.includes(true)) throw new Error(`aura shape "${name}" is empty`);
  const out = distance(on), ins = distance(on.map((v) => !v)), d = Float32Array.from(out, (v, i) => (v - ins[i]) / k), near = blur(d, soft * k), far = blur(d, soft * 2.4 * k);
  return { w: FW, h: FH, floats: near.map((v, i) => { const m = cl(.5 - v / .5); return v * (1 - m) + far[i] * m; }) };
});
// Turn a transparent logo or any picture into an outline: aura(g, { shape: 'mine', draw: fromPicture(img) })
export const fromPicture = (img) => (g) => { const w = img.naturalWidth || img.videoWidth || img.width, h = img.naturalHeight || img.videoHeight || img.height, k = 1 / Math.max(w, h); g.drawImage(img, -w * k / 2, -h * k / 2, w * k, h * k); };
// size: height of a shape of size 1, in pixels. grow: 0..1 opens it from nothing. reach / clear: how far the bands run outside and inside.
// shape: a name from SHAPES, or your own name plus `draw`. to + blend: melt into a second named shape.
export function aura(g, { t = 0, x = g.canvas.width / 2, y = g.canvas.height / 2, size = 800, shape = 'heart', draw = SHAPES[shape], to = shape, drawTo = SHAPES[to] || draw, blend = 0, grow = 1, stops = SUNSET, reach = .34, clear = .36, soft = .07, breath = .018, sway = .02, amount = 1, grain = .012, pulse = null, scale = .5, mode = 'screen', seed = 0 } = {}) {
  if (grow <= .002 || amount <= .003) return; if (!draw) throw new Error(`aura: no outline called "${shape}"; pass draw(g)`);
  const W = g.canvas.width * scale, H = g.canvas.height * scale, open = cl(grow);
  lay(g, pass('aura', FRAG, W, H, { fieldA: fieldOf(shape, draw, soft), fieldB: fieldOf(to, drawTo, soft), bands: ramp(stops, { soft: .022 }), t, blend, open, shut: reach + clear * .45, breath, sway, amount: amount * smooth(cl(grow * 3)), reach, clear, scale: size * scale, frame: FRAME, mid: [x * scale, y * scale], grain, seed, pulse: pulse || [0, 1, 0] }), { mode });
}

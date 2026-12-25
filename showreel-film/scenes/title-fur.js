// The olive velvet of frames 123-164. The fur is drawn strand by strand; where the folds lie,
// and how bright they are, comes from the coarse measurements in title-relief-data.js.
import { RELIEF } from './title-relief-data.js';
import { pass, data, hash, rgb } from '../lib/glow/gl.js';
const FRAG = `
uniform sampler2D now,next,flow,strands; uniform float go,mixing,furSize,furLength,gain,relief,flat_,streak; uniform vec2 comb; uniform vec3 cam,light,tones[7];
float cubic(sampler2D s,vec2 u){ // bicubic, so the coarse measurements read as cloth and not as squares
  vec2 n=vec2(textureSize(s,0)),p=u*n-.5,f=fract(p); p-=f; vec2 a=f*f,b=a*f,w0=(1.-3.*f+3.*a-b)/6.,w1=(4.-6.*a+3.*b)/6.,w2=(1.+3.*f+3.*a-3.*b)/6.,w3=b/6.,g0=w0+w1,g1=w2+w3,h0=p-.5+w1/g0,h1=p+1.5+w3/g1; h0=(h0+0.)/n; h1=(h1+0.)/n;
  return g0.y*(g0.x*texture(s,vec2(h0.x,h0.y)).r+g1.x*texture(s,vec2(h1.x,h0.y)).r)+g1.y*(g0.x*texture(s,vec2(h0.x,h1.y)).r+g1.x*texture(s,vec2(h1.x,h1.y)).r);
}
float ground(vec2 u){ // how lit the cloth is; both measurements are carried along the folds' own movement before they are mixed
  vec2 d=texture(flow,u*vec2(7.,4.)/vec2(8.,5.)+.5/vec2(8.,5.)).rg/vec2(64.,36.); return mix(cubic(now,u+d*go),cubic(next,u-d*(1.-go)),mixing); }
vec3 tone(float v){ v=clamp(v,0.,1.)*6.; int i=int(min(v,5.)); return mix(tones[i],tones[i+1],v-float(i)); }
void main(){
  vec2 px=at()/size*vec2(1280.,720.),c=(px-cam.xy)/cam.z,p=c/720.,u=px/vec2(1280.,720.),e=vec2(8./1280.,8./720.);
  vec2 rough=vec2(vn(p*26.),vn(p*26.+40.))-.5; u+=rough*.0032*cam.z; // ragged edges on every fold
  float h=max(ground(u),0.); vec2 g=vec2(ground(u+vec2(e.x,0))-h,ground(u+vec2(0,e.y))-h)*relief;
  float turn=(vn(p*6.5)-.5)*1.5+(vn(p*21.)-.5)*1.2; vec2 dir=normalize(comb-g*4.); dir*=mat2(cos(turn),-sin(turn),sin(turn),cos(turn)); vec2 lie=dir*furLength;
  vec2 k=normalize(comb),b=p+.022*vec2(vn(p*9.)+.4*vn(p*23.),vn(p*9.+50.)); float tuft=vn(vec2(b.x*-k.y+b.y*k.x,dot(b,k)*.2)*230.+7.),lock=vn(vec2(b.x*-k.y+b.y*k.x,dot(b,k)*.27)*88.+31.); // long streaks along the pile
  float base=h*(1.+streak*(1.24*tuft+1.08*lock-1.16));
  vec2 q=(p+g*.01)/furSize; float left=1.,sum=0.; const int N=20;
  for(int i=0;i<N;i++){ float z=1.-(float(i)+.5)/float(N); vec4 s=texture(strands,(q-lie*z*z/furSize)/256.); float a=smoothstep(z-.06,z+.1,s.r)*left; if(a<=0.) continue;
    vec3 T=normalize(vec3(lie/length(lie)*(.35+1.5*z)+(s.ba-.5)*1.5,1.05-.6*z)); float s1=dot(T,light),shine=pow(max(1.-s1*s1,0.),5.);
    sum+=a*((.1+.95*z*z)*(.62+.7*s.g)+shine*z*z*(.2+1.1*s.b*s.b)); left-=a; if(left<.02) break; }
  float v=base*mix(sum*gain,1.,flat_); o=vec4(tone(v/.62)+dith(1.4),1.);
}`;
const makeStrands = () => { // 256 x 256 cones: height, brightness, lean
  const C = 256, S = 4, W = C * S, bytes = new Uint8Array(W * W * 4);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    let best = 0, id = 0; const cx = Math.floor(x / S), cy = Math.floor(y / S);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const gx = (cx + i + C) % C, gy = (cy + j + C) % C, k = gx * 1.37 + gy * 311.7, px = (cx + i + .15 + .7 * hash(k)) * S, py = (cy + j + .15 + .7 * hash(k + 5.3)) * S, d = Math.hypot(x + .5 - px, y + .5 - py) / S, v = (.45 + .55 * hash(k + 9.1)) * (1 - d / .82); if (v > best) { best = v; id = k; } }
    const o = (y * W + x) * 4; bytes[o] = best * 255; bytes[o + 1] = hash(id + 2.2) * 255; bytes[o + 2] = hash(id + 7.7) * 255; bytes[o + 3] = hash(id + 3.9) * 255;
  }
  return { w: W, h: W, bytes };
};
// colours of the original by brightness, in steps of .62 / 6
const TONES = ['#000402', '#121f0e', '#2b361c', '#47512c', '#646c3a', '#7c8449', '#a0a669'].flatMap(rgb);
const LETTERS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
const map = (i) => data(`relief${i}`, () => { // sharpened first, because the smooth sampling in the shader rounds the crests off
  const real = Float32Array.from(RELIEF[i][1], (c) => (LETTERS.indexOf(c) / 63) ** 2 * .667); let out = real.slice(); const at = (a, x, y) => a[Math.min(35, Math.max(0, y)) * 64 + Math.min(63, Math.max(0, x))];
  for (let n = 0; n < 5; n++) { const a = out; out = a.map((v, q) => { const x = q % 64, y = (q - x) / 64; let s = 0; for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) s += at(a, x + k, y + j) * (j ? 1 : 4) * (k ? 1 : 4) / 36; return v + real[q] - s; }); }
  return { w: 64, h: 36, floats: out }; });
const arrows = (i) => data(`flow${i}`, () => { const d = RELIEF[i][2], floats = new Float32Array(160); for (let n = 0; n < 40; n++) { floats[n * 4] = d[n]; floats[n * 4 + 1] = d[n + 40]; } return { w: 8, h: 5, floats }; });
// f: frame. cam: [x offset, y offset, zoom] of the picture in 1280x720 units
export function fur(f, cam, close, seed = 0) {
  const height = .72, angle = -.42, l = Math.hypot(1, height), from = close ? 5 : 0, last = close ? RELIEF.length - 2 : 3; let i = from; while (i < last && f >= RELIEF[i + 1][0]) i++;
  const go = (f - RELIEF[i][0]) / (RELIEF[i + 1][0] - RELIEF[i][0]), scale = close ? .8 : .85;
  return pass('title-fur', FRAG, 1920 * scale, 1080 * scale, { now: map(i), next: map(i + 1), flow: arrows(i), go, mixing: Math.min(1, go), furSize: close ? .0021 : .0033, furLength: close ? .012 : .024, gain: close ? 5.4 : 4.4, streak: close ? .15 : .3, relief: 3, flat_: close ? .86 : .7, comb: [.3, -1], cam, light: [Math.sin(angle) / l, -Math.cos(angle) / l, height / l], tones: TONES, seed, strands: data('title-strands', makeStrands, { repeat: true, mip: true }) });
}

// Short fur or velvet with waves travelling through it. The strands stand still; the ground under them moves, bends them and lights them.
import { HEAD, pass, data, hash, rgb, lay, cl } from './gl.js';
const FRAG = `
uniform float t,zoom,gap,speed,spiral,wobble,furSize,furLength,gain,relief,rings; uniform vec2 mid,aspect,comb; uniform vec3 light,tones[6]; uniform sampler2D strands;
float ground(vec2 p){ // height of the cloth, 0..1
  vec2 w=vec2(vn(p*1.15+vec2(3.1,t*.05)),vn(p*1.15+vec2(17.7,-t*.06)))-.5; p+=w*wobble;
  vec2 q=p*aspect; float r=length(q),a=atan(q.y,q.x);
  float f=r/gap*2.*PI-t*speed*2.*PI+spiral*a+1.1*sin(a*2.+r*3.); f+=.55*sin(f);
  float k=(.62+.38*vn(p*1.4+9.))*smoothstep(0.,gap*.55,r); return mix(.42,.5+.5*sin(f),k*rings);
}
vec3 tone(float v){ v=clamp(v,0.,1.)*5.; int i=int(min(v,4.)); return mix(tones[i],tones[i+1],v-float(i)); }
void main(){
  vec2 c=at(), p=(c-mid)/size.y*zoom; float e=.006,h=ground(p); vec2 g=vec2(ground(p+vec2(e,0))-h,ground(p+vec2(0,e))-h)/e*relief;
  vec3 n=normalize(vec3(-g,1.)); float lit=max(dot(n,light),0.), hill=smoothstep(.12,.98,h);
  float base=pow(lit,1.5)*(.2+1.25*pow(hill,1.7))+.05*hill;
  float key=smoothstep(1.5,-.5,dot(c/size.y-vec2(size.x/size.y*.36,.36),vec2(.8,.62)))*.95+.18, patchy=.55+.75*vn(p*1.9+vec2(4.,t*.04)); base=base*key*patchy+.034*(.5+hill); // one key light, upper left; crests catch the light, valleys keep almost none
  // comb: which way the pile lies here. Waves push it over, so every ridge shows strands from the side.
  float turn=(vn(p*5.5)-.5)*1.5+(vn(p*17.)-.5)*1.1; vec2 lie=normalize(comb-g*.16)*mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*furLength;
  vec2 q=(p+g*.004)/furSize; float left=1.,sum=0.; const int N=22;
  for(int i=0;i<N;i++){ // shells from the tips down to the roots
    float z=1.-(float(i)+.5)/float(N); vec4 s=texture(strands,(q-lie*z*z/furSize)/256.); // strands curve over: more lean near the tip
    float a=smoothstep(z-.06,z+.1,s.r)*left; if(a<=0.) continue;
    vec3 T=normalize(vec3(lie/length(lie)*(.35+1.5*z)+(s.ba-.5)*1.5,1.05-.6*z)); float s1=dot(T,light), shine=pow(max(1.-s1*s1,0.),5.);
    sum+=a*((.1+.95*z*z)*(.62+.7*s.g)*(base+.012)+shine*z*z*base*(.2+1.1*s.b*s.b)); left-=a; if(left<.02) break;
  }
  sum=mix(sum,base*.52,.3); // a little haze between the strands, as a lens sees it
  float v=1.-exp(-sum*gain); vec3 col=tone(v); col=mix(col,col*vec3(.78,.93,.86)+vec3(.0,.008,.005)*hill,smoothstep(.75,.25,key)); /* the far side turns cooler */
  col+=dith(1.2); o=vec4(col,1.);
}`;
// 256 x 256 strands, each a small cone: height in red, its own brightness in green, its own lean in blue and alpha
const makeStrands = () => {
  const C = 256, S = 4, W = C * S, bytes = new Uint8Array(W * W * 4);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    let best = 0, id = 0; const cx = Math.floor(x / S), cy = Math.floor(y / S);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const gx = (cx + i + C) % C, gy = (cy + j + C) % C, k = gx * 1.37 + gy * 311.7, px = (cx + i + .15 + .7 * hash(k)) * S, py = (cy + j + .15 + .7 * hash(k + 5.3)) * S, d = Math.hypot(x + .5 - px, y + .5 - py) / S, v = (.45 + .55 * hash(k + 9.1)) * (1 - d / .82); if (v > best) { best = v; id = k; } }
    const o = (y * W + x) * 4; bytes[o] = best * 255; bytes[o + 1] = hash(id + 2.2) * 255; bytes[o + 2] = hash(id + 7.7) * 255; bytes[o + 3] = hash(id + 3.9) * 255;
  }
  return { w: W, h: W, bytes };
};
export const OLIVE = ['#010802', '#0a1408', '#202a14', '#454c27', '#747842', '#a3a566']; // measured, shadow to tip
// Any colour: a full set of tones from one middle colour. The shadow keeps a trace of the hue, the tips go paler.
export function tonesFrom(color) { const c = rgb(color).map((v) => v * 255), L = Math.max(...c, 1), n = c.map((v) => v / L); return [[7, .9], [21, .95], [46, 1], [84, 1], [132, .96], [178, .86]].map(([v, s]) => n.map((k) => cl(v * (1 - s + s * k), 0, 255))); }
// g: a 2D context. t: seconds. x, y: centre of the waves in pixels of g. colour: '#rrggbb' or six tones from dark to light.
export function velvet(g, { t = 0, x = g.canvas.width / 2, y = g.canvas.height / 2, color = OLIVE, zoom = 1, gap = .165, speed = .22, spiral = 1, rings = 1, wobble = .34, fur = 1, length = 1, angle = -.5, height = .72, gain = 4.5, relief = .06, stretch = [.84, 1], comb = [.3, -1], scale = 1, amount = 1, mode = 'source-over', seed = 0 } = {}) {
  if (amount <= .003) return; const W = g.canvas.width * scale, H = g.canvas.height * scale, tones = (Array.isArray(color) ? color : tonesFrom(color)).flatMap(rgb), l = Math.hypot(1, height);
  lay(g, pass('velvet', FRAG, W, H, { t, zoom, gap, speed, spiral, rings, wobble, furSize: .0031 * fur, furLength: .021 * length, gain, relief, mid: [x * scale, y * scale], aspect: stretch, comb, light: [Math.sin(angle) / l, -Math.cos(angle) / l, height / l], tones, seed, strands: data('strands', makeStrands, { repeat: true, mip: true }) }), { amount, mode });
}

// Rings of liquid glass that run outward and bend whatever lies under them: a page, a photo, a video frame, live text.
import { pass, picture, lay, rgb, smooth } from './gl.js';
const FRAG = `
uniform sampler2D under,next; uniform float bend,wide,split,gloss,wob,open; uniform int count,two,dark; uniform vec4 drops[6]; uniform vec3 hi,lo;
float height(float d){ return d<0.?0.:sin(d*2.*PI/(1.+.12*d))*smoothstep(0.,.55,d)*exp(-d*.36); } // a train of soft swells behind the front, each wider and lower than the one before
void main(){
  vec2 p=at(),u=vec2(p.x,p.y),sh=vec2(0); float light=0.,inside=0.;
  for(int i=0;i<count;i++){ vec4 q=drops[i]; vec2 v=p-q.xy; float r=length(v)+.001,a=atan(v.y,v.x); vec2 n=v/r;
    float R=q.z*(1.+wob*(sin(a*2.+q.x)+.6*sin(a*3.+1.3+q.y)+.35*sin(a*5.+q.z*.004))), d=(R-r)/wide, e=.05, fade=smoothstep(.0,.6,r/wide)*q.w;
    float s=(height(d+e)-height(d-e))/(4.*PI*e)*fade; sh+=n*s; light+=dot(n,normalize(vec2(.82,.36)))*s*2.+height(d)*fade*.75; if(i==0) inside=smoothstep(-.02,.02,(R-r-wide*.72)/wide*open); }
  vec2 off=sh*bend; vec2 A=(u+off*(1.-split))/size,B=(u+off)/size,C=(u+off*(1.+split))/size;
  #define TEX(s,k) vec3(texture(s,vec2(A.x,A.y)).r,texture(s,vec2(B.x,B.y)).g,texture(s,vec2(C.x,C.y)).b)
  vec3 c=TEX(under,0); light*=gloss; if(dark==1) c*=clamp(1.+light*1.1,.35,2.); else c=light>0.?mix(c,hi,clamp(light,0.,.92)):mix(c,lo,clamp(-light,0.,.85));
  if(two==1) c=mix(c,TEX(next,0)*clamp(1.+light*1.1,.35,2.),inside); // the new page keeps its own colour: swells only brighten and shade it
  c+=dith(1.); o=vec4(c,1.);
}`;
// drops: [{ x, y, at, power }]: where and when each drop lands (seconds). t: now. speed: pixels a second at the start; rings slow down like real ones.
// dark: use it over dark or glowing pictures; the swells then brighten and shade what is there instead of laying pale light on top.
// next: a second picture that appears inside the first ring, so the ring carries the page over to the next one.
export const ringAt = (age, speed) => (age <= 0 ? 0 : speed * age * (1 - .5 * age / (age + 2.2)));
export function ripple(g, under, { t = 0, drops = [], speed = 620, wide = 105, bend = 26, split = .07, gloss = .55, wobble = .012, hi = '#f1f0fb', lo = '#a9c2fb', next = null, life = 3.2, dark = false, scale = 1, amount = 1 } = {}) {
  const W = g.canvas.width * scale, H = g.canvas.height * scale, live = drops.filter((d) => t > d.at).slice(0, 6), list = new Float32Array(24);
  live.forEach((d, i) => { const age = t - d.at, fade = smooth(age / .25) * (1 - smooth((age - life * .45) / (life * .55))) * (d.power ?? 1); list.set([d.x * scale, d.y * scale, ringAt(age, d.speed || speed) * scale, fade], i * 4); });
  if (!live.length && !next) { lay(g, under, { amount }); return; }
  lay(g, pass('ripple', FRAG, W, H, { under: picture('under', under), next: picture('next', next || under), two: next ? 1 : 0, dark: dark ? 1 : 0, open: 1, count: live.length, drops: list, bend: bend * scale * amount, wide: wide * scale, split, gloss: gloss * amount, wob: wobble, hi: rgb(hi), lo: rgb(lo) }));
}

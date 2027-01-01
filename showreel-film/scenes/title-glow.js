// The heart-shaped glow behind the hand, which blurs into a wide arch and sinks (frames 234-257). Outline and colours: title-glow-data.js.
import { track, W, H } from '../kit.js';
import { pass, lay } from '../lib/glow/gl.js';
import { GLOW } from './title-glow-data.js';
const FRAG = `
uniform float p[17]; uniform vec3 top[15],low[15]; uniform float amount,k;
float lobe(vec2 q,float X,float Y,float a,float b,float up,float down,float taper,float e){ // two rounded lobes side by side, mirrored about the middle, tapering downward
  float l=X*exp(-taper*max(q.y-Y,0.)/300.),u=sqrt(q.x*q.x+400.)-l,v=q.y-Y;
  float w=mix(b,a,.5+.5*tanh(u/40.)),h=mix(up,down,.5+.5*tanh(v/50.));
  return pow(pow(abs(u/w),e)+pow(abs(v/h),e),1./e);
}
void main(){
  vec2 q=at()/k; float y=q.y; q.x-=p[0];
  float a=lobe(q,p[1],p[2],p[3],p[4],p[5],p[6],p[7],p[8]),b=lobe(q,p[9],p[10],p[11],p[12],p[13],p[14],p[15],p[16]);
  float s=mix(a,b,smoothstep(.3,1.7,.5*(a+b))),x=clamp(s/2.4*14.,0.,13.999); int i=int(x);
  vec3 c=mix(mix(top[i],top[i+1],fract(x)),mix(low[i],low[i+1],fract(x)),clamp((y-150.)/500.,0.,1.))*amount;
  o=vec4(max(c+dith(1.6)*step(.004,c.r+c.g+c.b),0.),1.);
}`;
const colours = (s) => s.match(/../g).map((v) => parseInt(v, 16) / 255);
const PARTS = GLOW.map(([f, p]) => [f, p]), TOP = GLOW.map(([f, , a]) => [f, colours(a)]), LOW = GLOW.map(([f, , , b]) => [f, colours(b)]);
export function heartGlow(g, f) {
  const amount = track([[234, 0], [235, 1], [256, 1], [257, 0]], f); if (amount < .004) return;
  lay(g, pass('title-heart', FRAG, 960, 540, { p: track(PARTS, f), top: track(TOP, f), low: track(LOW, f), amount, k: .75, seed: Math.round(f * 2.5) % 64 }), { w: W, h: H, mode: 'screen' });
}

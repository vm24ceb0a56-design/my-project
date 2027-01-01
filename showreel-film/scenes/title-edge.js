// The border light of frames 165-187: one lamp on the border, a thin hot line, red spill outside and a fainter spill inside. No star.
import { pass, lay, rgb } from '../lib/glow/gl.js';
import { borderPoint } from '../lib/glow/edge-card.js';
const FRAG = `
uniform vec2 mid,half2,lamp; uniform float r,run,line,power,halo; uniform vec3 hot,color,fill;
void main(){
  vec2 p=at()-mid; float d=rbox(p,half2,r),near=length(p-lamp); vec3 c=vec3(0);
  float along=exp(-pow(near/run,1.35)), hotk=exp(-pow(near/(run*.36),1.5)); vec3 tint=mix(color,hot,hotk);
  float fat=line*(1.+1.7*hotk), core=exp(-pow(d/fat,2.)), soft=exp(-abs(d)/(line*3.4)), wide=exp(-abs(d)/(line*(d>0.?20.:11.)));
  c+=(tint*core*1.35+tint*soft*.55*(d>0.?1.:.6)+color*wide*(d>0.?.34:.24))*along+hot*core*hotk*1.1;
  float g=near/halo; c+=(hot*.6/(1.+pow(g*5.8,2.4))+color*.2/(1.+pow(g*2.1,2.4)))*exp(-g*g*.9)*(d>0.?1.:.34);
  c*=power; c=1.-exp(-c*1.5); float in1=smoothstep(.7,-.7,d); c+=dith(1.6)*step(.002,c.r+c.g+c.b); o=vec4(max(fill*in1+c,0.),clamp(max(in1,max(c.r,max(c.g,c.b))),0.,1.));
}`;
export function litEdge(g, { x, y, w, h, radius, light, power, color, hot, fill, line, run, halo, scale = 1, seed = 0 }) {
  const s = scale, r = Math.min(radius, w / 2, h / 2), lamp = borderPoint(w, h, r, light);
  lay(g, pass('title-edge', FRAG, g.canvas.width * s, g.canvas.height * s, { mid: [x * s, y * s], half2: [w / 2 * s, h / 2 * s], r: r * s, lamp: lamp.map((v) => v * s), run: run * s * 1.15, line: line * s, power, halo: halo * s, hot: rgb(hot), color: rgb(color), fill: rgb(fill), seed }));
}

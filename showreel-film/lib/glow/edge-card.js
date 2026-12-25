// A dark card whose border lights up from one place: white-hot at the light, then the colour, then nothing. Dim echo on the far side.
import { pass, lay, rgb } from './gl.js';
const FRAG = `
uniform vec2 mid,half2,lamp; uniform float r,run,line,power,halo,echo,ang; uniform vec3 hot,color,fill;
void main(){
  vec2 p=at()-mid; float d=rbox(p,half2,r),near=length(p-lamp),far=length(p+lamp),k=min(half2.x,half2.y)/300.; vec3 c=vec3(0);
  float along=exp(-pow(near/run,1.35)), hotk=exp(-pow(near/(run*.36),1.5)), back=exp(-pow(far/(run*.8),1.5))*echo;
  float core=exp(-pow(d/line,2.)), soft=exp(-abs(d)/(line*3.2)), wide=exp(-abs(d)/(line*(d>0.?15.:8.)));
  vec3 tint=mix(color,hot,hotk); float out1=d>0.?1.:.5;
  c+=(tint*core*1.25+tint*soft*.5*out1+color*wide*.3*out1)*along; c+=hot*core*hotk*1.2;
  c+=(mix(color,hot,.55)*core*.42+color*wide*.16)*back;
  float g=near/(halo*k); c+=(hot*.62/(1.+pow(g*5.4,2.5))+color*.3/(1.+pow(g*1.9,2.4)))*exp(-g*g*.8)*(d>0.?1.:.3); // light in the air around the lamp
  vec2 s=mat2(cos(ang),sin(ang),-sin(ang),cos(ang))*(p-lamp); c+=hot*.5*(exp(-abs(s.y)/(line*.7))*exp(-abs(s.x)/(halo*k*.42))+exp(-abs(s.x)/(line*.7))*exp(-abs(s.y)/(halo*k*.3)))*hotk;
  c*=power; c=1.-exp(-c*1.5); float in1=smoothstep(.7,-.7,d); vec3 body=fill*in1; c+=dith(1.6)*step(.002,c.r+c.g+c.b); o=vec4(max(body+c,0.),clamp(max(in1,max(c.r,max(c.g,c.b))),0.,1.));
}`;
// Where the light sits: u runs 0..1 clockwise round the border, starting at the middle of the top edge. Corners are followed exactly.
export function borderPoint(w, h, r, u) {
  const a = w / 2 - r, b = h / 2 - r, q = Math.PI * r / 2, L = 4 * a + 4 * b + 4 * q; let s = (((u % 1) + 1) % 1) * L; const arc = (cx, cy, from) => { const k = from + s / r; return [cx + r * Math.cos(k), cy + r * Math.sin(k)]; }, P = Math.PI;
  for (const [len, f] of [[a, () => [s, -h / 2]], [q, () => arc(a, -b, -P / 2)], [2 * b, () => [w / 2, -b + s]], [q, () => arc(a, b, 0)], [2 * a, () => [a - s, h / 2]], [q, () => arc(-a, b, P / 2)], [2 * b, () => [-w / 2, b - s]], [q, () => arc(-a, -b, P)], [a + 1, () => [-a + s, -h / 2]]]) { if (s <= len) return f(); s -= len; } return [0, -h / 2];
}
export const CORNER = (w, h, r, which = 'tl') => { const q = Math.PI * r / 2, a = w / 2 - r, b = h / 2 - r, L = 4 * (a + b + q); return { tr: a + q / 2, br: a + q * 1.5 + 2 * b, bl: 3 * a + 2.5 * q + 2 * b, tl: 3 * a + 3.5 * q + 4 * b }[which] / L; };
// x, y: centre. light: 'tl' | 'tr' | 'br' | 'bl' or a number 0..1 round the border. power 0..1 brings it up. Draw your content on top afterwards.
export function edgeCard(g, { x = g.canvas.width / 2, y = g.canvas.height / 2, w = 1040, h = 900, radius = 56, light = 'tl', power = 1, color = '#ff1226', hot = '#fff1ee', fill = '#050304', line = 2, run = 430, halo = 330, echo = .5, star = .1, scale = 1, seed = 0, amount = 1 } = {}) {
  if (amount <= .003) return; const s = scale, r = Math.min(radius, w / 2, h / 2), u = typeof light === 'number' ? light : CORNER(w, h, r, light), lamp = borderPoint(w, h, r, u);
  lay(g, pass('edge', FRAG, g.canvas.width * s, g.canvas.height * s, { mid: [x * s, y * s], half2: [w / 2 * s, h / 2 * s], r: r * s, lamp: lamp.map((v) => v * s), run: run * s, line: line * s, power, halo: halo * s, echo, ang: star, hot: rgb(hot), color: rgb(color), fill: rgb(fill), seed }), { amount });
  return { x: x + lamp[0], y: y + lamp[1] };
}

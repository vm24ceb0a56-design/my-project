// Frosted glass over whatever is already drawn: blurred, tinted, bending the picture at its rounded edge, with light held in the rim.
import { layer } from '../kit.js';
import { pass, picture } from '../lib/glow/gl.js';
const FRAG = `
uniform sampler2D soft,sharp; uniform vec4 box; uniform float rad,rimw,bend,glow,line,k,lit,grey; uniform vec3 mul,add;
void main(){
  vec2 p=at()/k,c=box.xy+box.zw*.5,q=p-c; float d=rbox(q,box.zw*.5,rad); float a=clamp(.5-d*k,0.,1.); if(a<=0.){ o=vec4(0); return; }
  vec2 e=vec2(.6,0); vec2 n=normalize(vec2(rbox(q+e.xy,box.zw*.5,rad)-rbox(q-e.xy,box.zw*.5,rad),rbox(q+e.yx,box.zw*.5,rad)-rbox(q-e.yx,box.zw*.5,rad))+1e-5);
  float t=clamp(1.+d/rimw,0.,1.), lens=t*t*t; vec2 u=(p-n*lens*bend)*k/size;
  vec3 s=texture(soft,u).rgb, h=vec3(texture(sharp,u-n*.0025).r,texture(sharp,u).g,texture(sharp,u+n*.0025).b); s=mix(s,h,.45*smoothstep(.55,1.,t));
  s=mix(s,vec3(dot(s,vec3(.3,.59,.11))),grey)*mul+add;
  float dirl=.62+.38*dot(n,normalize(vec2(.35,.94))); // the thick lower edge holds more light
  float inner=exp(d/(rimw*.42))*glow*mix(1.,dirl,.55), hair=smoothstep(2.4,.4,abs(d+1.1))*line*(.55+.45*abs(dot(n,normalize(vec2(.5,-.87)))));
  s=mix(s,vec3(.93,.94,.92)*lit,clamp(inner+hair,0.,.92)); o=vec4(s+dith(.8),1.)*a;
}`;
let A = null, B = null;
export function glass(g, x, y, w, h, r, { blur = 16, mul = [.7, .71, .7], add = [0, 0, 0], rim = 24, bend = 30, glow = .5, line = .5, lit = 1, grey = .4, amount = 1 } = {}) {
  const m = g.getTransform(), k = m.a, pad = 30, W = Math.ceil((w + pad * 2) * k), H = Math.ceil((h + pad * 2) * k), X = Math.round((x - pad) * k + m.e), Y = Math.round((y - pad) * k + m.f), sw = Math.ceil(W / 3), sh = Math.ceil(H / 3);
  A ||= layer(8, 8); B ||= layer(8, 8); for (const [t, tw, th] of [[A, sw, sh], [B, W, H]]) { if (t.c.width !== tw || t.c.height !== th) { t.c.width = tw; t.c.height = th; } t.imageSmoothingQuality = 'high'; }
  B.drawImage(g.canvas, X, Y, W, H, 0, 0, W, H); const e = Math.ceil(blur * k); // the blur also looks past the edges of the piece
  A.filter = `blur(${blur * k / 3}px)`; A.drawImage(g.canvas, X - e, Y - e, W + 2 * e, H + 2 * e, -e / 3, -e / 3, (W + 2 * e) / 3, (H + 2 * e) / 3); A.filter = 'none';
  const out = pass('warm-glass', FRAG, W, H, { soft: picture('glass-soft', A.c), sharp: picture('glass-sharp', B.c), box: [(m.e - X) / k + x, (m.f - Y) / k + y, w, h], rad: Math.min(r, h / 2, w / 2) - .01, rimw: rim, bend, glow, line, k, lit, grey, mul, add });
  g.save(); g.globalAlpha *= amount; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(out, X, Y); g.restore();
}

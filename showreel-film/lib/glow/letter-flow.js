// Big letters with bands of colour running through them, which melt at the foot: they sag, blur and thin out into the page.
import { pass, picture, ramp, lay } from './gl.js';
const FRAG = `
uniform sampler2D ink,bands; uniform float shift,period,slant,foot,fall,melt,edge,sag,t,rimk;
void main(){
  vec2 p=at(); float m=smoothstep(foot,foot+fall,p.y)*melt, side=abs(p.x/size.x-.5)*2.;
  float drip=(vn(vec2(p.x*.011*1080./size.y,t*.25))*.65+vn(vec2(p.x*.031*1080./size.y,t*.4+7.))*.35); // each column sags by its own amount
  vec2 q=p; q.y-=sag*m*m*(.35+1.3*drip); q.x+=sin(p.y*.012+t*1.1)*6.*m*m;
  if(textureLod(ink,q/size,7.).a+textureLod(ink,p/size,7.).a<.0004){ o=vec4(0); return; } // nothing near: skip the costly part
  float R=edge+m*(.045+.02*drip)*size.y+edge*3.*pow(side,3.)*step(.001,melt), a=0.,w=0.,turn=h21(gl_FragCoord.xy+seed)*6.283; const int N=28;
  float lod=log2(max(R*.34,1.));
  for(int i=0;i<N;i++){ float k=(float(i)+.5)/float(N),r=sqrt(k)*R,g=float(i)*2.39996+turn*step(6.,R); float z=exp(-k*1.6); a+=z*textureLod(ink,(q+r*vec2(cos(g),sin(g)))/size,lod).a; w+=z; } a/=w;
  a*=1.-pow(m,1.25)*.96; float s=(p.y+slant*(p.x-size.x*.5)+(vn(p/size.y*2.6+t*.12)-.5)*size.y*.05)/period+shift; vec3 c=texture(bands,vec2(s,.5)).rgb;
  c=mix(c,vec3(1),rimk*(1.-smoothstep(.0,.5,abs(a-.5)))*.35); c+=dith(1.4); o=vec4(clamp(c,0.,1.)*a,a);
}`;
// measured on the giant letters, top to bottom, one full turn
export const MEADOW = [[0, '#c8ee44'], [.08, '#beeb3b'], [.2, '#9ce261'], [.29, '#95df7c'], [.4, '#b2e6b6'], [.5, '#7ed870'], [.6, '#47cc2c'], [.7, '#5bce92'], [.8, '#72d0cc'], [.88, '#a4deaa'], [.94, '#d7ee63'], [1, '#c8ee44']];
export const LAKE = [[0, '#4ebac4'], [.35, '#57bdc7'], [.5, '#61cb96'], [.65, '#57bdc7'], [1, '#4ebac4']];
export const EMBER = [[0, '#ff5a2a'], [.25, '#ff8fb0'], [.45, '#ffd9c4'], [.62, '#e4225a'], [.8, '#7a3cf0'], [1, '#ff5a2a']];
let sheet = null;
// draw(g2) paints the letters (or a logo) in any solid colour on a clear sheet as large as g; or pass text, font, x, y.
// flow: how far the bands have run, in whole turns (use t * .24 for the measured pace). foot, fall: where melting starts and how long it takes. melt 0..1.
export function letterFlow(g, { text = '', font = '600 700px sans-serif', x = g.canvas.width / 2, y = g.canvas.height * .75, space = 0, draw = null, t = 0, flow = t * .24, stops = MEADOW, period = 1020, slant = .06, foot = g.canvas.height * .62, fall = g.canvas.height * .36, melt = 1, sag = 120, edge = 1.4, sheen = 0, scale = 1, amount = 1, mode = 'source-over', seed = 0 } = {}) {
  if (amount <= .003) return; const W = Math.round(g.canvas.width * scale), H = Math.round(g.canvas.height * scale); sheet ||= document.createElement('canvas'); if (sheet.width !== W || sheet.height !== H) { sheet.width = W; sheet.height = H; }
  const s = sheet.getContext('2d'); s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, W, H); s.scale(scale, scale); s.fillStyle = '#fff';
  if (draw) { s.save(); draw(s); s.restore(); } else { s.font = font; s.textAlign = 'center'; s.letterSpacing = `${space}px`; s.fillText(text, x + space / 2, y); }
  lay(g, pass('letters', FRAG, W, H, { ink: picture('ink', sheet, { mip: true }), bands: ramp(stops, { soft: .012, loop: true }), shift: flow, period: period * scale, slant, foot: foot * scale, fall: fall * scale, melt, edge: Math.max(.35, edge * scale), sag: sag * scale, t, rimk: sheen, seed }), { amount, mode });
}

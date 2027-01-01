// Frames 110-122: "From [folder] an idea" bursts into a page of swirling turquoise water with floating cards.
import { W, H, S, track, lerp, seg, smooth, out3, rr } from '../kit.js';
import { pass, lay } from '../lib/glow/gl.js';
import { folderSheet, coverSheet, card } from './title-papers.js';
const FRAG = `
uniform float t,dots,holes,page,far,full,round1; uniform vec2 small,core; uniform vec4 box;
float fbm(vec2 p){ float v=0.,a=.5; for(int i=0;i<4;i++){ v+=a*vn(p); p=p*2.03+vec2(17.1,9.2); a*=.5; } return v; }
vec2 pond(vec2 p){ vec2 q=p/vec2(1.,.52); float r=length(q),a=.5*sin(r*.082-t*.55)*exp(-r/560.)*smoothstep(0.,30.,r); q=mat2(cos(a),-sin(a),sin(a),cos(a))*q; return q*vec2(1.,.52); }
void main(){
  vec2 P=at()/1.5, c=vec2(636.,353.), p=P-c; vec2 cell=vec2(7.2,4.6), id=floor(p/cell); vec2 off=(fract(p/cell)-.5); if(mod(id.y,2.)>.5){ id.x=floor(p.x/cell.x+.5); off.x=fract(p.x/cell.x+.5)-.5; }
  vec2 s=mix(p,(id+.5-vec2(mod(id.y,2.)*.5,0.))*cell,dots), q=pond(s);
  float r=length(s/vec2(1.,.52)), near=exp(-r*r/(285.*285.));
  float n=fbm(q*vec2(.0075,.026)+vec2(3.,t*.02)), m=fbm(q*vec2(.02,.075)+11.);
  float line=abs(fract(n*5.+m*1.2)-.5)*2.;
  float v=(n-.5)*1.9+(m-.5)*.7; // light on the swell
  vec3 deep=vec3(.247,.62,.67), mid=vec3(.29,.70,.75), pale=vec3(.45,.835,.85), hot=vec3(.66,1.,.985);
  float up=smoothstep(60.,-170.,p.y), side=smoothstep(140.,380.,p.x)*smoothstep(20.,150.,p.y);
  vec3 col=mix(mid,pale,clamp(up*1.15+side*.95+v*1.3,0.,1.)); col=mix(col,deep,smoothstep(.55,.95,line)*(.6*up+.45*side+.14)*(1.-near));
  vec3 swirl=mix(deep,mid,smoothstep(-.2,.05,v)); swirl=mix(swirl,pale,smoothstep(.02,.07,v)*.7); swirl=mix(swirl,hot,smoothstep(.09,.13,v-.12*(.5-near)));
  col=mix(col,swirl,smoothstep(.18,.5,near)); col+=.035*(vn(P*vec2(.5,.9))-.5);
  // first the small swirl, whose outline is itself bent by the pond; then the torn page round it
  float d1=length(max(abs(q)-small,0.))-6., d0=(length(s/core)-1.)*core.y, a1=smoothstep(1.5,-1.5,min(d1,d0)+5.*(vn(P*.16)-.5)); float ring=.5+.5*sin(length(q/vec2(1.,.52))*.075-1.4), gap=smoothstep(.12,.3,ring+(m-.5)*.8); a1*=mix(gap,1.,full); a1*=mix(1.,step(h21(id+floor(t*.5)),1.),dots); 
  float dot1=smoothstep(.56,.4,length(off*vec2(1.,.92)))*step(.62-.5*holes,h21(id+3.)); a1*=mix(1.,dot1,dots);
  vec2 bc=vec2(box.x+box.z,box.y+box.w)*.5, bh=vec2(box.z-box.x,box.w-box.y)*.5; float rag=(vn(P*.085)-.5)*9.+(vn(P*.2+7.)-.5)*5.;
  float d2=rbox(P-bc,bh,round1)+rag, bulge=length((P-vec2(box.z-6.,408.))/vec2(1.,1.5))-24.*far; d2=min(d2,bulge+rag*.4); float a2=smoothstep(2.6,-2.6,d2)*smoothstep(0.,.12,page);
  float hole=vn(P*vec2(.055,.075)+31.)*.62+vn(P*vec2(.12,.14)+5.)*.38, edge=smoothstep(.2,1.05,length((P-bc)/bh)); a2*=smoothstep(0.,.05,hole-(1.-page)*(.2+.22*edge));
  float a=max(a1,a2); o=vec4(clamp(col,0.,1.)*a,a);
}`;
let folder, cover;
export const loadWater = () => { folder = folderSheet(); cover = coverSheet(); };
const SMALL = [[110, [66, 8]], [111, [92, 11]], [113, [178, 24]], [115, [236, 38]], [116.2, [240, 40]], [117, [270, 40]], [119, [300, 50]], [123, [320, 55]]];
const CORE = [[110, [112, 42]], [111, [128, 50]], [113, [165, 66]], [115, [205, 84]], [117, [270, 110]], [123, [280, 120]]];
const PAGE = [[116, [372, 170, 910, 545]], [117, [336, 143, 957, 578]], [118, [330, 141, 962, 580]], [118.6, [290, 122, 995, 598]], [119, [268, 114, 1011, 606]], [120.4, [262, 112, 1016, 608]], [121, [235, 99, 1046, 622]], [123, [233, 98, 1049, 624]]];
const PALE = 'rgb(206 232 236 / .75)';
function fins(g, f) { // big pale splashes of water flying past outside the page
  const a = seg(f, 114, 115.2); if (a <= 0) return; g.save(); g.filter = 'blur(2.4px)'; g.globalAlpha = a;
  const shape = (x, y, k, pts, hot) => { g.save(); g.translate(x, y); g.scale(k, k); const q = g.createLinearGradient(0, -100, 40, 220); q.addColorStop(0, hot); q.addColorStop(.6, PALE); q.addColorStop(1, 'rgb(224 250 252 / .85)'); g.fillStyle = q; g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i += 2) g.quadraticCurveTo(...pts[i], ...pts[i + 1]); g.closePath(); g.fill(); g.restore(); };
  const [x, y, k] = track([[114.5, [1130, 145, .8]], [115, [1132, 146, .84]], [117, [1078, 100, 1.15]], [119, [1022, 66, 1.42]], [121, [1062, 40, 1.35]], [122.9, [1108, 10, 1.35]]], f), up = seg(f, 119.8, 121);
  shape(x, y, k, [[0, 0], [38, 28], [72, 32], [78, 8], [66, -14], [120, 30], [158, 100], [190, 160], [150, 196], [128, 214], [92, 212], [116, 170], [106, 118], [84, 50], [0, 0]].map(([u, v]) => [u, v * (1 - .45 * up)]), 'rgb(222 246 250 / .7)');
  const b = track([[116, [8, 160, .5]], [117, [46, 150, .7]], [119, [-40, 190, 1.35]], [121, [-108, 170, 1.2]], [122.6, [-190, 150, 1.2]]], f), left = seg(f, 116, 117); g.globalAlpha = left;
  shape(b[0], b[1], b[2], [[0, 60], [20, -30], [118, -88], [92, -40], [60, 0], [40, 40], [-20, 90], [-10, 76], [0, 60]], 'rgb(220 240 246 / .75)'); g.restore();
  const d = track([[116, [980, 420, .3]], [117, [998, 432, 1]], [119, [1082, 470, .42]], [121, [1090, 477, .27]], [123, [1094, 480, .2]]], f), s = seg(f, 116, 117); if (s > 0) { g.save(); g.globalAlpha = s; g.filter = 'blur(1.2px)'; g.translate(d[0], d[1]); g.scale(d[2] * 20, d[2] * 33); g.fillStyle = '#3f9aa8'; g.beginPath(); g.moveTo(.35, -1); g.bezierCurveTo(1.1, -.2, .8, 1, 0, 1); g.bezierCurveTo(-1, 1, -.7, .1, .35, -1); g.fill(); g.restore(); }
}
function page(g, f) { // what is written on the water
  const a = smooth(seg(f, 112.2, 113.2)); if (a <= 0) return; g.save(); g.globalAlpha = a; g.textBaseline = 'alphabetic';
  g.fillStyle = '#e6f6b9'; rr(g, 495, 91, 28, 25, 5); g.fill(); rr(g, 530, 91, 256, 25, 3); g.fill();
  g.strokeStyle = '#6d7848'; g.lineWidth = 4.4; g.beginPath(); g.arc(510.5, 103.5, 6.4, 0, 7); g.setLineDash([3.6, 1.42]); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#69704f'; g.font = '400 9.4px Inter'; g.letterSpacing = '-.25px'; for (const [t, x] of [['Meditating', 545], ['Breathing', 610], ['About Us', 669], ['Community', 724]]) g.fillText(t, x, 107);
  g.save(); g.fillStyle = g.strokeStyle = '#e8f7bd'; g.lineWidth = 1.5; g.font = '400 100px Caveat'; g.textAlign = 'center'; g.letterSpacing = '1px'; g.transform(1, 0, -.12, 1, 28, 0); for (const [t, y, w] of [['Good morning', 224, 404], ['Mira', 286, 132]]) { g.save(); g.translate(644 + (y - 224) * .1, y); g.scale(w / g.measureText(t).width, .92); g.fillText(t, 0, 0); g.strokeText(t, 0, 0); g.restore(); } g.restore();
  g.fillStyle = 'rgb(214 236 238 / .72)'; rr(g, 566, 359, 74, 36, 8); g.fill(); g.fillStyle = '#e6f6b9'; rr(g, 633, 359, 83, 36, 9); g.fill(); g.font = '400 13px Inter'; g.letterSpacing = '-.35px'; g.fillStyle = '#5c7274'; g.fillText('Register', 580, 382); g.fillStyle = '#5c6440'; g.fillText('Get Started', 648, 382); g.restore();
}
const CARDS = [[0, 106, 151, [662, 92], [716, 94]], [1, 100, 143, [764, 207], [781, 259]], [2, 95, 136, [724, 434], [679, 465]], [3, 136, 136, [376, 461], [332, 428]]];
export function drawWater(g, at) {
  const f = track([[110, 110], [111, 111], [115, 115], [116, 116], [116.6, 116.15], [117, 117], [118, 117.15], [119, 119], [123, 123]], at); // the original stands still for a frame here
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); const gone = seg(f, 116.4, 118);
  if (gone < 1) {
    g.fillStyle = '#58595b'; g.font = '500 38.5px Inter'; g.letterSpacing = '-1.7px'; g.fillText('From', 365, 375); g.fillText('an idea', 792.5, 375); g.letterSpacing = '0px';
    g.drawImage(folder, 480, 180, 320, 360); const drop = out3(seg(f, 112, 113)); if (drop > 0) { g.save(); g.globalAlpha = Math.min(1, drop * 2); g.translate(640, 360); g.rotate(-.16 * (1 - drop)); g.scale(1.12 - .12 * drop, 1.12 - .12 * drop); g.translate(-640, -360); g.drawImage(cover, 440, 200, 400, 320); g.restore(); }
  }
  fins(g, f); const dots = 1 - smooth(seg(f, 113.6, 115)), full = smooth(seg(f, 116.3, 119));
  lay(g, pass('pond', FRAG, 1920, 1080, { t: f - 110, dots, holes: seg(f, 109, 113.2), full, core: track(CORE, f), round1: lerp(120, 44, seg(f, 116.5, 119)), page: full, far: smooth(seg(f, 117.6, 119)) * (1 - .55 * seg(f, 120, 121)), small: track(SMALL, f), box: track(PAGE, f) }), { w: W, h: H });
  page(g, f); const inn = seg(f, 120.25, 121); if (inn > 0) for (const [kind, w, h, a, b] of CARDS) { const k = f - 121, e = k < 0 ? k * 1.6 : k; g.save(); g.globalAlpha = inn; card(g, lerp(a[0], b[0], e), lerp(a[1], b[1], e), w, h, kind); g.restore(); }
}

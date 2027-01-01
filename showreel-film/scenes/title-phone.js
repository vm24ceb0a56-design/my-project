// Frames 205-220: the metal side of a phone, close up; light runs along it and the screen behind the edge wakes up blue.
import { W, H, track, lerp, seg, smooth } from '../kit.js';
import { pass, lay } from '../lib/glow/gl.js';
// all places in 960x540 units, read from frames 205 to 220
const FRAG = `
uniform float power,cool,start,blue,turn; uniform vec4 left; uniform float foot;
float E(float x){ return x<226.?42.+(x-72.)*.625:x<375.?138.+(x-226.)*.652:235.+(x-375.)*.628; }
float B(float x){ return x<175.?128.+foot+(x-44.)*.845:239.+foot*.8+(x-175.)*(.872-foot*.0007); }
float smin(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
void main(){
  vec2 p=at()/2.; float e=E(p.x)+turn*(1.-smoothstep(60.,330.,p.x)), b=B(p.x), far=smoothstep(120.,760.,p.x), soft=.9+6.*far*far+9.*pow(far,8.);
  float dE=(p.y-e)*.846, dB=(b-p.y)*.755, dL=dot(p-left.xy,normalize(vec2(left.w-left.y,-(left.z-left.x))));
  float d=smin(smin(dE,dL,20.),smin(dB,dL,24.),2.), body=smoothstep(-soft,soft,d-soft*.2);
  float t=clamp((p.y-e)/(b-e),0.,1.), top=mix(.1,.36,smoothstep(80.,400.,p.x))+.05*smoothstep(400.,760.,p.x);
  float v=mix(.78,.335,smoothstep(70.,260.,p.x)); // the turned edge, in shade
  v=mix(v,1.,smoothstep(top*.42,top*1.02,t)); v*=1.-.27*smoothstep(top,1.02,t); v*=mix(.84,1.,smoothstep(60.,300.,p.x)); v*=1.-.12*smoothstep(560.,800.,p.x);
  float rimLight=exp(-pow((dE-2.2)/1.5,2.))*smoothstep(300.,120.,p.x)*.5; float black=smoothstep(6.5,3.,dE)*.92;
  float hot=exp(-pow((t-top)/.16,2.))*smoothstep(60.,220.,p.x);
  vec3 metal=vec3(v*power)*mix(vec3(1.),vec3(.955,.985,1.03),cool*smoothstep(.12,.4,t)*(1.-.5*smoothstep(.75,1.,t)))+hot*.05*cool; metal*=1.-black*smoothstep(40.,130.,p.x)*(1.-.6*far); metal+=rimLight*.25*(1.-black);
  metal=mix(metal,metal*vec3(.82,.84,1.02)+vec3(0,0,.04),cool*.55*smoothstep(260.,90.,p.x)*smoothstep(.1,.3,t)); metal=min(metal,vec3(.985,.985,1.));
  // light of the screen, seen past the edge
  float u=(e-p.y)*.846*1.333, len=smoothstep(start-30.,start+150.,p.x)*(1.-smoothstep(640.,860.,p.x)), up=max(u,0.);
  float w=mix(22.,42.,smoothstep(150.,650.,p.x)); vec3 g=vec3(.62,.78,.92)*exp(-pow(up/(w*.55),1.8))*.42+vec3(.33,.42,.92)*exp(-pow(up/(w*1.25),1.35))*.82; g*=len*smoothstep(70.,115.,p.x);
  float lid=smoothstep(-4.,70.,p.y-(50.+(p.x-105.)*.24)); // the top edge of the glass ends the light
  float wide=smoothstep(start-60.,start+330.,p.x); g+=vec3(.20,.23,.53)*exp(-pow(up/mix(95.,215.,far),1.35))*wide*mix(.95,1.1,far)*lid; g+=vec3(.05,.06,.18)*exp(-up/90.)*wide*lid;
  vec3 col=g*blue*smoothstep(-3.,5.,u+soft*2.); col+=vec3(.036)*smoothstep(350.,440.,p.x)*exp(-pow((p.y-(300.+(p.x-560.)*.17+18.*sin((p.x-520.)*.009)))/34.,2.))*.5*smoothstep(0.,20.,u);
  float line=p.y-(p.x<560.?300.-(560.-p.x)*.5+pow((560.-p.x)/160.,2.)*8.:300.+(p.x-560.)*.12+pow((p.x-560.)/400.,2.)*26.); col+=vec3(.05,.055,.075)*exp(-abs(line)/2.2)*smoothstep(400.,520.,p.x)*(1.-.5*smoothstep(800.,960.,p.x))*(.6+.6*blue)*smoothstep(0.,30.,u);
  float isl=length(vec2(max(abs(dot(p-vec2(404.,115.),vec2(.973,.23)))-78.,0.),dot(p-vec2(404.,115.),vec2(-.23,.973))*2.2)); col*=1.-.75*smoothstep(9.,4.,isl)*smoothstep(150.,60.,start);
  col=mix(col,metal,body); o=vec4(col+dith(1.3),1.);
}`;
const mixPt = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
// the three keys as [top start, top end, right, bottom end, bottom start] at frames 205 and 220
const KEYS = [
  [[[100, 119], [116, 125], [124, 146], [119, 163], [105, 160]], [[133, 129], [150, 135], [158, 157], [152, 174], [139, 170]]],
  [[[147, 154], [183, 174], [195, 199], [190, 218], [150, 196]], [[182, 164], [215, 187], [227, 212], [221, 235], [184, 212]]],
  [[[217, 204], [260, 236], [276, 262], [270, 282], [214, 247]], [[245, 217], [287, 250], [304, 278], [298, 302], [246, 266]]],
];
export function drawGlare(g, f) {
  const k = track([[205, 0], [208, .04], [210, .14], [212, .26], [214, .43], [216, .56], [218, .78], [220, 1], [221, 1.1]], f), power = track([[205, .69], [206, .72], [207, .77], [208, .82], [210, .89], [212, .94], [215, .97], [217, 1.03], [218, 1.04], [220, .98], [221, .95]], f), cool = smooth(seg(f, 205.5, 211));
  const L = [lerp(49, 87, k), lerp(42, 46, k), lerp(30, 71, k), lerp(104, 122, k)];
  lay(g, pass('title-glare', FRAG, 1920, 1080, { power, cool, start: track([[205, 760], [206, 690], [207, 610], [208, 540], [210, 400], [212, 285], [214, 200], [216, 140], [218, 85], [221, 60]], f), blue: track([[205, 0], [206, .42], [207, .66], [208, .82], [210, .97], [212, 1], [221, 1]], f), turn: lerp(0, -5, k), left: L, foot: lerp(0, -9, k), seed: Math.round(f * 2.5) % 64 }), { w: W, h: H });
  g.save(); g.scale(4 / 3, 4 / 3); g.lineJoin = 'round';
  const v = Math.round(255 * Math.min(1, power)), rim = Math.round(v * lerp(.42, .36, cool));
  // camera bump under the body
  const bump = (dx, dy) => { g.beginPath(); const p = [[78, 160], [74, 168], [92, 181], [128, 209], [156, 230], [176, 241]].map(([x, y]) => [x + dx * (1 - (x - 74) / 160), y + dy * (1 - (x - 74) / 160)]); g.moveTo(...p[0]); for (let i = 1; i < 6; i++) g.lineTo(...p[i]); g.closePath(); };
  g.save(); g.filter = 'blur(1px)'; bump(lerp(0, 30, k), lerp(0, 8, k)); g.fillStyle = `rgb(${v * .6} ${v * .6} ${v * .62})`; g.globalCompositeOperation = 'lighten'; g.fill(); g.strokeStyle = `rgb(${v * .8} ${v * .8} ${v * .82})`; g.lineWidth = 1.2; g.stroke(); g.restore();
  // insulating line near the end
  const top = mixPt([70, 53], [106, 62], k), low = mixPt([44, 122], [82, 139], k); g.save(); g.lineWidth = 3; g.strokeStyle = cool > .5 ? `rgb(${lerp(205, 150, k)} ${lerp(208, 156, k)} 238 / ${lerp(.4, .85, k)})` : 'rgb(215 215 215 / .35)'; g.filter = 'blur(.6px)'; g.beginPath(); g.moveTo(top[0] + 3, top[1]); g.quadraticCurveTo(top[0] - 9, top[1] + 8, top[0] - 13, top[1] + 24); g.lineTo(...low); g.stroke(); g.restore();
  KEYS.forEach(([a, b], n) => {
    const [p, q, r, s, u] = a.map((v0, i) => mixPt(v0, b[i], k)), path = (o) => { g.beginPath(); g.moveTo(p[0], p[1] + o); g.lineTo(q[0] - 8, q[1] - 5 + o); g.quadraticCurveTo(q[0] + 4, q[1] + 3 + o, r[0], r[1] - 8 + o); g.quadraticCurveTo(r[0] + 2, r[1] + 4 + o, s[0] + 2, s[1] - 4 + o); g.quadraticCurveTo(s[0] - 4, s[1] + 3 + o, s[0] - 14, s[1] - 7 + o); g.lineTo(u[0], u[1] + o); };
    g.save(); g.filter = `blur(${.5 + n * .15}px)`; path(0); g.save(); g.clip(); const face = g.createLinearGradient(p[0], p[1], r[0], r[1]); face.addColorStop(0, `rgb(255 255 255 / 0)`); face.addColorStop(1, `rgb(255 255 255 / ${lerp(.05, .32, cool)})`); g.fillStyle = face; g.fillRect(p[0] - 20, p[1] - 20, 140, 140); g.restore();
    const line = g.createLinearGradient(p[0], 0, r[0], 0); line.addColorStop(0, `rgb(${rim} ${rim} ${rim + 8} / 0)`); line.addColorStop(.35, `rgb(${rim} ${rim} ${rim + 8} / .8)`); line.addColorStop(.8, `rgb(${rim * .8} ${rim * .8} ${rim * .82} / 1)`); g.strokeStyle = line; g.lineWidth = lerp(1.7, 3.6, cool); g.stroke();
    path(0); g.translate(1.6, 1.4); g.strokeStyle = `rgb(255 255 255 / ${lerp(.12, .3, cool)})`; g.lineWidth = .8; g.stroke(); g.restore();
  });
  g.restore();
}

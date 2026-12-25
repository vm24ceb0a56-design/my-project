// 397-432: liquid rings run out from the text cursor. Each ring is a bend in the surface: it shows the pale gradient from somewhere else.
import { track, clamp, layer } from '../kit.js';
import { pass, picture } from '../lib/glow/gl.js';
import { css, hex } from './warm-ui.js';
import { wash } from './warm-tones.js';
const GRID = ['c5ddf7 c5daf5 c5daf5 c5daf5 ccdcf6 d4dff5 d9e0f3 dbe4f5 dbe4f5', 'c5ddf7 c5ddf7 c5daf5 c5daf5 ccdcf6 d6def5 dde0f3 dee1f2 dbe4f5', 'c6dcf7 c4dcf6 c4daf6 c3d9f6 c9d8f7 d6def5 e0e1f4 e0e1f3 dbe4f3', 'c1d9f5 c2daf6 c2d8f7 c2d7f6 c8d5f6 d6e1f5 e0e1f3 dfe2f3 dbe4f3', 'bcd2f7 bdd4f8 bfd6f6 bfd6f7 c2d6f7 d3dff6 dbe4f3 dce6f2 dae6f2', 'b9d0f9 b4cbf5 b8cff9 b7cef8 bcd2f7 d2dff6 d9e7f3 daebf3 daebf3', 'b9d0f9 b6cdf7 b8cffb b8cff9 c3d8f7 d1e0f5 d7e8f3 d9ecf3 d9ecf3'];
let base = null; const ground = () => (base ||= wash(GRID.flatMap((r, j) => r.split(' ').map((c, i) => [i * 160, j * 120, c])), 1280, 720, 128, 72, 70));
const FRAG = `
uniform sampler2D under; uniform float k; uniform vec4 rings[8]; uniform vec4 drops[8]; uniform vec2 mid; uniform float still;
float bump(float x){ return exp(-x*x); }
void main(){
  vec2 p=at()/k, v=p-mid; float r=length(v)+.001,a=atan(v.y,v.x); vec2 n=v/r,off=vec2(0); float sh=0.;
  float q=r*(1.+.015*sin(a*2.+.7)+.013*sin(a*3.-1.1)+.004*sin(a*7.+2.)); float side=.62+.38*dot(n,normalize(vec2(.95,.3)));
  for(int i=0;i<8;i++){ vec4 R=rings[i]; if(R.w==0.) continue; float b=bump((q-R.x-1.2*sin(a*5.+R.x*.02))/(R.y*(q>R.x?.72:.95))); off+=n*b*R.z*R.w; sh+=b*sign(R.z)*R.w*(i==0?smoothstep(.3,.8,side):1.); }
  off-=n*still*min(r,150.)*(1.-smoothstep(120.,230.,q));
  for(int i=0;i<8;i++){ vec4 D=drops[i]; if(D.w<=0.) continue; vec2 u=p-D.xy; float d=length(u)+.001; vec2 m=u/d; d*=1.+.05*sin(atan(u.y,u.x)*3.+D.x); float c=bump((d-D.z)/13.),t=bump((d-D.z*.62)/16.); off+=m*(c*210.-t*170.)*D.w; sh+=(c*max(0.,dot(m,vec2(.85,.5)))-.8*t)*D.w*.9; }
  float disc=still*(1.-smoothstep(150.,205.,q))*1.5; sh-=disc*.55;
  vec3 c=texture(under,clamp((p+off)/vec2(1280.,720.),.002,.998)).rgb;
  c=mix(c,sh>0.?mix(vec3(.80,.87,.965),vec3(.89,.90,.955),smoothstep(.25,.9,side)):vec3(.715,.80,.975),clamp(abs(sh)*(sh>0.?.72:.78),0.,.88));
  o=vec4(c+dith(.8),1.);
}`;
// radius over time, strength over time, width, and how far (in pixels) the surface borrows its colour; plus = from outside
const RINGS = [
  { r: [[397, 58], [400, 132], [402, 200], [404, 277], [406, 350], [408, 398], [410, 446], [412, 490], [414, 528], [418, 575], [420, 606], [426, 648], [433, 690]], a: [[397, .8], [400, 1], [410, .85], [420, .6], [428, .35], [433, .1]], w: [[397, 22], [404, 34], [412, 30], [433, 40]], d: 270 },
  { r: [[397, 95], [400, 190], [404, 345], [408, 440], [412, 550], [414, 592], [418, 640], [420, 684], [426, 733], [433, 775]], a: [[399, 0], [404, .3], [408, .55], [411, 1], [422, .9], [428, .6], [433, .15]], w: [[400, 20], [412, 28], [433, 34]], d: -260 },
  { r: [[397, 24], [400, 88], [402, 150], [404, 224], [406, 284], [408, 328], [410, 392], [412, 440], [416, 476], [420, 520], [426, 556], [433, 588]], a: [[397, .5], [400, .8], [404, 1], [420, .9], [427, .5], [433, .1]], w: [[397, 16], [404, 30], [412, 32], [433, 38]], d: -230 },
  { r: [[400, 50], [402, 112], [404, 180], [406, 204], [408, 220], [412, 230], [416, 216], [420, 200], [433, 190]], a: [[400, 0], [402, .6], [404, 1], [414, .95], [420, .6], [426, .15], [429, 0]], w: [[400, 16], [404, 22], [412, 30], [433, 34]], d: 300 },
  { r: [[404, 128], [408, 180], [412, 186], [416, 168], [433, 150]], a: [[403, 0], [405, .55], [414, .6], [421, .3], [426, 0]], w: [[404, 14], [433, 18]], d: -150 },
  { r: [[400, 160], [404, 306], [408, 356], [412, 392], [416, 424], [420, 462], [433, 530]], a: [[401, 0], [404, .4], [412, .6], [420, .5], [428, 0]], w: [[400, 14], [433, 26]], d: -120 },
  { r: [[406, 250], [408, 272], [412, 335], [416, 370], [420, 410], [433, 470]], a: [[405, 0], [408, .3], [412, .5], [420, .45], [428, .15], [433, 0]], w: [[406, 22], [420, 34], [433, 40]], d: 170 },
];
const CUR = [[397, 404], [410, 404], [412, 464], [414, 522], [416, 610], [418, 666], [420, 748], [422, 794], [424, 858], [426, 893], [428, 910], [430, 886], [432, 915], [433, 926]], TOP = [[397, 315], [400, 309], [404, 302], [408, 299], [433, 299]], END = [[397, 389], [400, 394], [404, 396], [408, 399], [433, 399]];
const LEFT = [[411, 426], [412, 423], [416, 413], [420, 397], [422, 378], [424, 349], [426, 323], [428, 250], [430, 163], [432, 99], [433, 66]], TYPED = [[411, 0], [412, 1], [414, 3], [416, 6], [418, 8], [420, 10], [422, 12], [424, 14], [426, 16], [428, 19], [430, 20], [432, 23], [433, 23]];
const INK = [[411, '#d6c2da'], [412, '#b3a3c2'], [414, '#8b869c'], [416, '#57525f'], [418, '#2b2a34'], [420, '#08080b'], [433, '#050507']].map(([f, c]) => [f, hex(c)]), TEXT = 'I need a website for my';
let line = null;
export function drawRings(g, f) {
  const k = .5, rings = new Float32Array(32), drops = new Float32Array(32);
  RINGS.forEach((v, i) => rings.set([track(v.r, f), track(v.w, f), v.d, track(v.a, f)], i * 4));
  let n = 0; for (let b = 411; b < 432; b += 3.2) { const age = f - b; if (age <= 0 || age > 18 || n > 7) continue; drops.set([track(CUR, b) + 14, 362, 34 + 66 * (1 - Math.exp(-age / 2.6)), clamp(age / 1) * clamp((18 - age) / 9)], n++ * 4); }
  const out = pass('rings-b', FRAG, 1920 * k, 1080 * k, { under: picture('rings-ground', ground()), k: 1.5 * k, rings, drops, mid: [405, 356], still: track([[398, 0], [403, .5], [418, .5], [427, 0]], f) });
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(out, 0, 0, 1920, 1080); g.restore();
  const ghost = clamp((f - 401.5) / 2) * clamp((411 - f) / 3); if (ghost > 0) { g.fillStyle = `rgba(232,176,216,${.4 * ghost})`; g.font = '600 78px Inter'; g.textAlign = 'left'; g.fillText('w', 432, 392); }
  drawLine(g, f); g.fillStyle = '#050508'; const y = track(TOP, f); g.fillRect(track(CUR, f) - 1.6, y, 3.4, track(END, f) - y);
}
// The typed line, tightly set; its first letters go soft and fade at the end.
function drawLine(g, f) {
  const n = track(TYPED, f), x = track(LEFT, f), away = clamp((f - 426) / 6); if (n <= 0) return; const t = line ||= layer(1920, 1080), letters = Math.floor(n + 1e-6); if (!letters) return;
  t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, 1920, 1080); t.setTransform(1.5, 0, 0, 1.5, 0, 0); t.font = '400 85px Inter'; t.letterSpacing = '-6.4px'; t.fillStyle = css(track(INK, f)); t.fillText(TEXT.slice(0, letters), x - 7, 392); t.letterSpacing = '0px';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if (away <= 0) { g.drawImage(t.c, 0, 0); g.restore(); return; }
  const band = 90 + 190 * away; for (let i = 0; i < 12; i++) { const a = x - 20 + band * i / 12, b = i === 11 ? 1280 : x - 20 + band * (i + 1) / 12, q = (i + .5) / 12; g.save(); g.beginPath(); g.rect(a * 1.5, 0, (b - a) * 1.5, 1080); g.clip(); g.globalAlpha = i === 11 ? 1 : 1 - (1 - q) * .72 * Math.min(1, away * 2); const s = i === 11 ? 0 : (1 - q) * 7 * away; g.filter = s > .4 ? `blur(${s}px)` : 'none'; g.drawImage(t.c, 0, 0); g.restore(); }
  g.restore();
}

// One full-screen shader for the prompt scene: ring, haze, box, border light, cursor, content, button light, portal.
import { track } from '../kit.js';
import { RING_LUT, LIGHT_R } from './prompt-data.js';
const VERT = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }`;
const FRAG = `#version 300 es
precision highp float; out vec4 o;
uniform mat3 uM[14]; uniform mat3 uInv; uniform int uN; uniform vec4 uA,uB; uniform sampler2D uTa,uTb,uLut; uniform vec3 uRing; uniform float uRingOn,uBox,uBeam,uBeamOn,uHalo,uFlash,uSeed;
uniform vec4 uCur; uniform vec3 uBand; uniform float uGlow,uRim; uniform float uPor[5]; uniform float uLight[39]; uniform float uLr[13];
float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+uSeed)*43758.5453); }
vec2 plane(mat3 m,vec2 s){ vec3 v=vec3(s-vec2(638,359),1)*m; return v.z>0.?v.xy/v.z:vec2(1e5); }
float rbox(vec2 p,vec2 h,float r){ vec2 q=abs(p)-h+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
vec4 tap(sampler2D t,vec4 a,vec2 q){ vec2 u=(q-a.xy)/a.zw; return all(greaterThan(u,vec2(0)))&&all(lessThan(u,vec2(1)))?texture(t,u):vec4(0); }
vec3 light(float r){ for(int i=0;i<12;i++) if(r<uLr[i+1]){ float k=(r-uLr[i])/(uLr[i+1]-uLr[i]); int j=i*3; return mix(vec3(uLight[j],uLight[j+1],uLight[j+2]),vec3(uLight[j+3],uLight[j+4],uLight[j+5]),k); } return vec3(uLight[36],uLight[37],uLight[38]); }
float sweep(float a){ a=degrees(a); return .86+.12*sin(radians(a+165.))-.24*exp(-pow((a+106.)/7.,2.))-.1*exp(-pow((a+150.)/14.,2.)); }
void main(){
  vec2 s=vec2(gl_FragCoord.x,1080.-gl_FragCoord.y)*(1276./1920.); vec2 d=s-uRing.xy; float rd=length(d)-uRing.z;
  vec3 c=texture(uLut,vec2((rd+260.)/640.,.5)).rgb*uRingOn*clamp(sweep(atan(d.y,d.x)),0.,1.02);
  vec2 q=plane(uInv,s);
  float cover=0.,line=0.,sd=0.; vec4 ta=vec4(0),tb=vec4(0); float fw=max(fwidth(q.y),.02);
  if(uBox>0.||uCur.y>0.){ for(int i=0;i<uN;i++){ vec2 p=plane(uM[i],s); float e=rbox(p,vec2(526.7,107.7),36.); sd+=e; cover+=clamp(.5-e/fw,0.,1.); line+=clamp((.62+fw*.5-abs(e))/fw,0.,1.)*min(1.,1.24/fw+.25);
      vec4 a=tap(uTa,uA,p); ta+=a; tb+=tap(uTb,uB,p); } float n=float(uN); cover/=n; line/=n; sd/=n; ta/=n; tb/=n; }
  c=mix(c,vec3(17.6,15.6,20.8)/255.,cover*uBox);
  float ang=degrees(atan(q.x,-q.y))-uBeam; ang=abs(mod(ang+90.,180.)-90.); float beam=exp(-pow(ang/30.,2.));
  float hx=abs(sd); float halo=exp(-hx/12.)*.55+exp(-hx*hx/190.)*.4; halo*=smoothstep(46.,14.,hx);
  c+=vec3(124,92,58)/255.*halo*beam*uBeamOn*uHalo*step(.01,uBox)*(sd>0.?1.:.8);
  vec3 rim=mix(vec3(80,62,57)/255.,vec3(246,216,168)/255.,clamp(beam*uBeamOn*1.05,0.,1.)); 
  vec2 cd=q-vec2(uCur.x,-46.); float cw=1.47; float cr=length(cd/vec2(45.,69.));
  vec3 glow=cr<.1?mix(vec3(122,78,32),vec3(109,65,27),cr*10.):cr<.3?mix(vec3(109,65,27),vec3(74,41,14),(cr-.1)*5.):cr<.5?mix(vec3(74,41,14),vec3(42,18,4),(cr-.3)*5.):cr<.8?mix(vec3(42,18,4),vec3(15,4,0),(cr-.5)/.3):mix(vec3(15,4,0),vec3(0),min(1.,(cr-.8)/.24));
  glow=glow/255.+vec3(18,14,7)/255.*exp(-cr*cr*160.);
  if(uCur.z>0.){ float r=length(cd/vec2(31.,41.)); vec3 first=r<.1?mix(vec3(142,94,44),vec3(126,78,32),r*10.):r<.18?mix(vec3(132,82,34),vec3(98,56,22),(r-.1)/.08):r<.29?mix(vec3(98,56,22),vec3(68,36,11),(r-.18)/.11):r<.57?mix(vec3(68,36,11),vec3(37,15,3),(r-.29)/.28):mix(vec3(37,15,3),vec3(0),min(1.,(r-.57)/.43)); glow=mix(glow,first/255.,uCur.z); }
  if(uCur.y>0.) c+=glow*uCur.y*uCur.w*1.;
  c=mix(c,rim,line*uBox*uRim*.92);
  vec3 L=light(length(s-vec2(uPor[0],uPor[1]))); if(uFlash>0.) c=c*(1.-L.r*vec3(.85,.35,.35))+L; else c+=L;
  c=c*(1.-ta.a)+ta.rgb; c=c*(1.-tb.a)+tb.rgb;
  float cs=rbox(cd,vec2(cw,22.4),1.6); if(uCur.y>0.){ float k=clamp(.5-cs/fw,0.,1.); if(uCur.z>0.) k=mix(k,(1.-pow(min(1.,abs(cd.x)/3.),1.6))*smoothstep(22.9,22.2,abs(cd.y)),uCur.z); c=mix(c,vec3(251,189,93)/255.,k*uCur.y); }
  float al=1.;
  if(uFlash>0.){ float r=length(s-vec2(638,359)),R=uPor[2],w=uPor[3]; float x=r-R; vec3 band=uBand;
    float inner=R-w; c=mix(c,vec3(.9,.5,.13)*(uGlow),.62*exp(-max(x,0.)/22.)*step(0.,x+2.));
    float hole=smoothstep(inner-2.,inner+3.,r); float gi=exp(-max(inner-r,0.)/19.)*smoothstep(75.,35.,inner-r); vec4 in4=vec4(vec3(.70,.385,.10)*gi,.86*gi);
    float b=smoothstep(inner-3.,inner+w*.22,r)*(1.-smoothstep(-w*.3,4.,x)); vec4 outc=vec4(c,1.); vec4 v=mix(in4,outc,smoothstep(-w*.5,0.,x)); v=mix(v,vec4(band,1.),b); c=v.rgb; al=v.a; }
  c+=(hash(gl_FragCoord.xy)-.5)/255.*1.3*al; o=vec4(clamp(c,0.,1.)*1.,al); }`;

export function painter() {
  const canvas = document.createElement('canvas'); canvas.width = 1920; canvas.height = 1080;
  const g = canvas.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }), prog = g.createProgram();
  for (const [type, src] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]]) { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s)); g.attachShader(prog, s); }
  g.linkProgram(prog); if (!g.getProgramParameter(prog, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(prog)); g.useProgram(prog); g.bindVertexArray(g.createVertexArray()); g.viewport(0, 0, 1920, 1080);
  const at = (n) => g.getUniformLocation(prog, n), texture = (unit) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, t); for (const [p, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, p, v); return t; };
  [0, 1, 2].forEach(texture); ['uTa', 'uTb', 'uLut'].forEach((n, i) => g.uniform1i(at(n), i));
  const lut = new Uint8Array(1280 * 4); for (let i = 0; i < 1280; i++) { const v = track(RING_LUT, -260 + (i + .5) / 2); lut.set([...v.map(Math.round), 255], i * 4); }
  g.activeTexture(g.TEXTURE2); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1280, 1, 0, g.RGBA, g.UNSIGNED_BYTE, lut); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.uniform1fv(at('uLr'), LIGHT_R);
  return { canvas, draw(v) {
    v.canvases.forEach((c, i) => { g.activeTexture(g.TEXTURE0 + i); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); });
    const m = v.mats.flat(); g.uniformMatrix3fv(at('uM'), false, m); g.uniformMatrix3fv(at('uInv'), false, v.inv); g.uniform1i(at('uN'), v.mats.length); v.areas.forEach((a, i) => g.uniform4f(at(i ? 'uB' : 'uA'), a.x, a.y, a.w, a.h));
    g.uniform3fv(at('uRing'), v.ring); g.uniform4fv(at('uCur'), v.cursor); g.uniform1fv(at('uLight'), v.light.map((x) => x / 255)); g.uniform1fv(at('uPor'), [...v.button, ...v.portal.slice(0, 2), 0]); g.uniform3fv(at('uBand'), v.portal.slice(2).map((x) => x / 255));
    for (const [n, x] of [['uRingOn', v.ringOn], ['uBox', v.box], ['uBeam', v.beam], ['uBeamOn', v.beamOn], ['uHalo', v.halo], ['uFlash', v.flash ? 1 : 0], ['uSeed', v.f * .37 % 7], ['uGlow', v.glow], ['uRim', v.rim]]) g.uniform1f(at(n), x);
    g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 3); } };
}

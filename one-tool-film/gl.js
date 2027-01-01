// WebGL2 helper: the pearly light behind everything, and flat sheets placed in space by a 3x3 matrix (sharp text, soft depth blur).
import { canvas } from './kit.js';
const C = canvas(1920, 1080), G = C.getContext('webgl2', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
const compile = (vs, fs) => {
  const p = G.createProgram();
  for (const [t, s] of [[G.VERTEX_SHADER, vs], [G.FRAGMENT_SHADER, fs]]) { const o = G.createShader(t); G.shaderSource(o, '#version 300 es\nprecision highp float;\n' + s); G.compileShader(o); if (!G.getShaderParameter(o, G.COMPILE_STATUS)) throw new Error(G.getShaderInfoLog(o)); G.attachShader(p, o); }
  G.linkProgram(p); const u = {}; for (let i = 0, n = G.getProgramParameter(p, G.ACTIVE_UNIFORMS); i < n; i++) { const a = G.getActiveUniform(p, i); u[a.name] = G.getUniformLocation(p, a.name); }
  return { p, u };
};
const buf = G.createBuffer(); G.bindBuffer(G.ARRAY_BUFFER, buf); G.bufferData(G.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), G.STATIC_DRAW);
G.enableVertexAttribArray(0); G.vertexAttribPointer(0, 2, G.FLOAT, false, 0, 0);
const VS_FULL = 'layout(location=0) in vec2 a; out vec2 p; void main(){ p=vec2(a.x*960.,(1.-a.y)*540.); gl_Position=vec4(a*2.-1.,0,1); }';
// blobs: x, y, radius x, radius y / strength, turn. Each blob is a soft bell; a slow warp keeps their edges from looking like circles.
const LIGHT = compile(VS_FULL, `in vec2 p; out vec4 o; uniform vec4 B[8]; uniform vec2 S[8]; uniform float base,time,dark,seed;
float h(vec2 q){ return fract(sin(dot(q,vec2(12.9898,78.233))+seed)*43758.5453); }
void main(){ vec2 q=p+vec2(26.*sin(p.y*.011+time*.7)+12.*sin(p.y*.027-time*.5),20.*sin(p.x*.009-time*.6)+9.*sin(p.x*.023+time*.4)); float v=base;
 for(int i=0;i<8;i++){ vec2 d=q-B[i].xy; float c=cos(S[i].y),s=sin(S[i].y); d=vec2(c*d.x+s*d.y,-s*d.x+c*d.y)/B[i].zw; v+=S[i].x*exp(-dot(d,d)); }
 vec2 e=(p-vec2(480,270))/vec2(480,270); v-=mix(7.,9.,dark)*pow(dot(e,e)*.5,2.);
 v=mix(248.-log(1.+exp((248.-v)/5.))*5., v, dark); // highlights roll off instead of clipping
 vec3 cool=mix(vec3(-.2,-1.3,1.7),vec3(.2,-2.2,1.4),dark), warm=vec3(1.4,.9,-.6);
 vec3 c=vec3(v)+mix(cool,warm,smoothstep(205.,240.,v)*(1.-dark)); float n=h(p*2.)+h(p*2.+17.3)-1.;
 o=vec4((c+n*mix(.9,1.1,dark))/255.,1.); }`);
const VS_WARP = 'layout(location=0) in vec2 a; uniform mat3 M; uniform vec4 R,U; out vec2 q,t; void main(){ q=R.xy+a*R.zw; t=U.xy+a*U.zw; vec3 p=M*vec3(q,1.); gl_Position=vec4(p.x/480.-p.z,p.z-p.y/270.,0.,p.z); }';
const WARP = compile(VS_WARP, `in vec2 q,t; out vec4 o; uniform sampler2D T; uniform vec4 R,K,F; uniform float useT,alpha,rad,soft,bias,biasY;
void main(){ vec4 c=K; if(useT>.5) c=texture(T,t,bias+biasY*(q.y-R.y)/R.w);
 vec2 e=R.zw*.5, d=abs(q-R.xy-e)-e+rad; float s=length(max(d,0.))+min(max(d.x,d.y),0.)-rad, w=max(fwidth(s),1e-5)*(1.+soft+max(0.,biasY*(q.y-R.y)/R.w)*2.);
 float m=clamp(.5-s/w,0.,1.); // F: fade in at the top and out at the bottom / right of the sheet, in sheet units
 if(F.x>0.) m*=smoothstep(0.,F.x,q.y-R.y); if(F.y>0.) m*=smoothstep(0.,F.y,R.y+R.w-q.y); if(F.z>0.) m*=smoothstep(0.,F.z,R.x+R.z-q.x); if(F.w>0.) m*=smoothstep(0.,F.w,q.x-R.x);
 o=c*m*alpha; }`);
const aniso = G.getExtension('EXT_texture_filter_anisotropic'), TEX = new Map();
export function texture(name, source, version = 0) { // uploads only when the version changes
  let e = TEX.get(name); if (e && e.version === version) return e;
  if (!e) { e = { t: G.createTexture() }; TEX.set(name, e); }
  e.version = version; G.bindTexture(G.TEXTURE_2D, e.t); G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  G.texImage2D(G.TEXTURE_2D, 0, G.RGBA8, G.RGBA, G.UNSIGNED_BYTE, source); G.generateMipmap(G.TEXTURE_2D);
  for (const [k, v] of [[G.TEXTURE_MIN_FILTER, G.LINEAR_MIPMAP_LINEAR], [G.TEXTURE_MAG_FILTER, G.LINEAR], [G.TEXTURE_WRAP_S, G.CLAMP_TO_EDGE], [G.TEXTURE_WRAP_T, G.CLAMP_TO_EDGE]]) G.texParameteri(G.TEXTURE_2D, k, v);
  if (aniso) G.texParameterf(G.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  return e;
}
export function light(g, { base, blobs, time, dark = 0, seed = 0 }) {
  const { p, u } = LIGHT; G.useProgram(p); G.disable(G.BLEND); const B = new Float32Array(32), S = new Float32Array(16);
  blobs.forEach((b, i) => { B.set([b[0], b[1], b[2], b[3]], i * 4); S.set([b[4], b[5] || 0], i * 2); }); for (let i = blobs.length; i < 8; i++) B.set([0, 0, 1, 1], i * 4);
  G.uniform4fv(u['B[0]'], B); G.uniform2fv(u['S[0]'], S); G.uniform1f(u.base, base); G.uniform1f(u.time, time); G.uniform1f(u.dark, dark); G.uniform1f(u.seed, seed);
  G.drawArrays(G.TRIANGLE_STRIP, 0, 4); g.drawImage(C, 0, 0, 960, 540);
}
export function sheets(g, list) { // each: { m, rect, tex | color, uv, alpha, radius, fade: [top, bottom, right, left], bias, biasY, soft }
  const { p, u } = WARP; G.useProgram(p); G.enable(G.BLEND); G.blendFunc(G.ONE, G.ONE_MINUS_SRC_ALPHA); G.clearColor(0, 0, 0, 0); G.clear(G.COLOR_BUFFER_BIT);
  for (const s of list) {
    if (s.alpha !== undefined && s.alpha <= .003) continue; const m = s.m;
    G.uniformMatrix3fv(u.M, true, new Float32Array(m)); G.uniform4fv(u.R, s.rect); G.uniform4fv(u.U, s.uv || [0, 0, 1, 1]); G.uniform4fv(u.F, s.fade || [0, 0, 0, 0]);
    const a = s.color ? s.color[3] ?? 1 : 1; G.uniform4fv(u.K, s.color ? [s.color[0] / 255 * a, s.color[1] / 255 * a, s.color[2] / 255 * a, a] : [0, 0, 0, 0]);
    G.uniform1f(u.useT, s.tex ? 1 : 0); if (s.tex) G.bindTexture(G.TEXTURE_2D, s.tex.t);
    G.uniform1f(u.alpha, s.alpha ?? 1); G.uniform1f(u.rad, s.radius || 0); G.uniform1f(u.soft, s.soft || 0); G.uniform1f(u.bias, s.bias || 0); G.uniform1f(u.biasY, s.biasY || 0);
    G.drawArrays(G.TRIANGLE_STRIP, 0, 4);
  }
  g.drawImage(C, 0, 0, 960, 540);
}
// matrix (row by row) that takes a w x h sheet to four measured corners: top left, top right, bottom right, bottom left
export function corners(w, h, [[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, q = dx1 * dy2 - dx2 * dy1;
  const a = (sx * dy2 - dx2 * sy) / q, b = (dx1 * sy - sx * dy1) / q;
  return [(x1 - x0 + a * x1) / w, (x3 - x0 + b * x3) / h, x0, (y1 - y0 + a * y1) / w, (y3 - y0 + b * y3) / h, y0, a / w, b / h, 1];
}
export const place = (m, x, y) => { const z = m[6] * x + m[7] * y + m[8]; return [(m[0] * x + m[1] * y + m[2]) / z, (m[3] * x + m[4] * y + m[5]) / z]; };
export function outline(g, m, [x, y, w, h], r) { // a rounded rectangle of the sheet as a path on the page
  const P = []; for (const [cx, cy, a] of [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, Math.PI / 2], [x + r, y + r, Math.PI]]) for (let i = 0; i <= 8; i++) P.push(place(m, cx + r * Math.cos(a + i * Math.PI / 16), cy + r * Math.sin(a + i * Math.PI / 16)));
  g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath();
}

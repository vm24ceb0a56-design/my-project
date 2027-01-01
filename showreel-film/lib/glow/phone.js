// A near-black phone in a dark studio. One long strip light hangs beside it; the lit part slides along the strip, and the metal, keys and glass
// show it by true reflection, so the glare runs along the edge the way it does on a real product.
import { HEAD, begin, context, program, setAll, picture, lay, rgb } from './gl.js';
import { BODY, KEYS, buildPhone } from './phone-mesh.js';
const VERT = `#version 300 es
layout(location=0) in vec3 pos; layout(location=1) in vec3 nor; layout(location=2) in float part; uniform mat4 view,model; out vec3 P,N,L,LN; flat out float K;
void main(){ vec4 w=model*vec4(pos,1.); P=w.xyz; N=mat3(model)*nor; L=pos; LN=nor; K=part; gl_Position=view*w; }`;
const FRAG = HEAD + `
in vec3 P,N,L,LN; flat in float K; uniform vec3 eye,metal,tint,stripAt[4],stripDir,stripFace[4],fillAt,body4; uniform vec4 keys[4]; uniform float widthS,place[4],span[4],rest,strip,wall,fill,rough,wake,glass,hole,haze,floorK; uniform sampler2D screen;
// Light seen in direction R from P: a long soft-edged bar in space, two per side of the phone: one for the turned edge, one for the wall. Only the part near place is fully lit.
float bar(vec3 p,vec3 R,float s,float wide,int i){ vec3 A=stripAt[i],F=stripFace[i]; float d=dot(R,F); if(d>-.02) return 0.; float k=dot(A-p,F)/d; if(k<0.) return 0.; vec3 h=p+R*k-A, across=cross(F,stripDir); float u=dot(h,stripDir),v=abs(dot(h,across)),w=widthS*wide,soft=w*.7+s*k*.8;
  float a=1.-smoothstep(w-soft*.6,w+soft,v), x=(u-place[i])/(span[i]*(1.+s*.9)), lit=exp(-x*x)*(1.+.35*exp(-x*x*9.)); return a*(lit+rest)/(1.+s*.8); }
float box(vec3 p,vec3 R,float s){ vec3 d=normalize(fillAt-p); float c=max(dot(R,d),0.); return pow(c,mix(26.,3.2,clamp(s*2.2,0.,1.))); }
void main(){
  int si=LN.x>0.||(abs(LN.x)<.02&&L.x>0.)?1:0; vec3 img=vec3(0); vec3 V=normalize(eye-P),n=normalize(N); if(dot(n,V)<0.) n=-n; float nv=max(dot(n,V),0.); vec3 c=vec3(0); float grit=h21(floor(L.yz*2600.)+floor(L.x*2600.))-.5;
  vec2 inn=body4.xy-vec2(body4.z);
  if(K<.5||K>2.5&&K<3.5||K>1.5&&K<2.5){ // metal, keys, back
    float s=rough*1.1*(K>1.5&&K<2.5?1.8:1.); vec3 nn=normalize(n+vec3(grit)*.012*(1.+s)); vec3 R=reflect(-V,nn); float f=mix(.62,1.,pow(1.-nv,4.));
    float polish=K<.5?smoothstep(.12,.4,abs(LN.z)):0.; s*=1.-.86*polish; // the turned edge is polished, the side is satin
    float l=bar(P,R,s,1.+3.6*polish,si)*strip*(1.+.9*polish)+bar(P,R,s,2.2,si+2)*wall*(1.-polish*.6)+box(P,R,s)*fill; c=metal*(.02+.03*max(nn.y,0.))+mix(metal*3.2,vec3(1),.62+.38*polish)*tint*l*f;
    if(K<.5&&abs(LN.z)<.6){ for(int i=0;i<4;i++){ vec4 k=keys[i]; if(LN.x*k.x<.5) continue; vec2 q=vec2(L.y-k.y,L.z); q.x=max(abs(q.x)-k.z+.0163,0.); float d=length(q)-.0165; c*=mix(.03,1.,smoothstep(.0012,.0045,d)); c*=mix(.6,1.,smoothstep(.0,.018,d)); } // dark gap round every key
      float seam=min(abs(abs(L.y)-.80),abs(abs(L.x)-.33)+step(.2,abs(LN.x))); c*=1.-.45*(1.-smoothstep(.004,.0062,seam)); } // two plain insulating lines
  } else if(K<1.5){ // front glass over the picture
    vec3 R=reflect(-V,n); float fr=.035+.965*pow(1.-nv,5.); vec2 p=L.xy; float r0=.165-body4.z,d=rbox(p,inn,r0),aa=fwidth(d)+1e-5; vec2 uv=vec2(p.x/inn.x*.5+.5,.5-p.y/inn.y*.5);
    img=texture(screen,uv).rgb; float on=smoothstep(aa,-aa,d), eyeh=smoothstep(.019-aa,.019+aa,length(p-vec2(0.,inn.y-.052)))*hole+1.-hole; 
    c=vec3(.0035)+tint*(bar(P,R,.03,2.,si)*strip*.9+box(P,R,.1)*fill*.12)*fr*glass; float lip=smoothstep(-.0065,0.,rbox(p,body4.xy-.017,.148)); c+=tint*bar(P,R,.1,3.,si)*lip*.4*strip;
    img=(img+vec3(.35,.5,1.)*haze*pow(1.-nv,2.5)*(.25+dot(img,vec3(.4))))*on*eyeh*wake;
  } else { vec3 R=reflect(-V,n); c=vec3(.004)+tint*(bar(P,R,.05,2.,si)*strip+box(P,R,.1)*fill)*.25+vec3(.02,.03,.08)*pow(1.-length(fract(L.xy*9.)-.5),3.); }
  c*=mix(1.,smoothstep(-1.15,-.1,L.y),floorK); c=1.-exp(-c*1.5); c+=img*mix(1.,smoothstep(-1.15,-.1,L.y),floorK); c+=dith(1.5)*step(.001,c.g); o=vec4(clamp(c,0.,1.),1.);
}`;
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const mul = (a, b) => Array.from({ length: 16 }, (_, i) => { const c = i >> 2, r = i & 3; return a[r] * b[c * 4] + a[r + 4] * b[c * 4 + 1] + a[r + 8] * b[c * 4 + 2] + a[r + 12] * b[c * 4 + 3]; });
const turn = ([x, y, z], [px, py, pz], k) => { const [a, b] = [Math.cos(x), Math.sin(x)], [c, d] = [Math.cos(y), Math.sin(y)], [e, f] = [Math.cos(z), Math.sin(z)]; const X = [1, 0, 0, 0, 0, a, b, 0, 0, -b, a, 0, 0, 0, 0, 1], Y = [c, 0, -d, 0, 0, 1, 0, 0, d, 0, c, 0, 0, 0, 0, 1], Z = [e, f, 0, 0, -f, e, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; const m = mul(Z, mul(X, Y)).map((v, i) => (i % 4 < 3 && i < 12 ? v * k : v)); m[12] = px; m[13] = py; m[14] = pz; return m; };
function camera(eye, look, roll, fov, aspect) { const f = unit(sub(look, eye)), up0 = [Math.sin(roll), Math.cos(roll), 0], s = unit(cross(f, up0)), u = cross(s, f), k = 1 / Math.tan(fov / 2), n = .05, z = 60; return mul([k / aspect, 0, 0, 0, 0, k, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0], [s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -dot(s, eye), -dot(u, eye), dot(f, eye), 1]); }
let mesh = null, owner = null, blank = null;
function load(gl) { if (mesh && owner === gl) return mesh; const { vertices, indices } = buildPhone(), vao = gl.createVertexArray(), keep = gl.getParameter(gl.VERTEX_ARRAY_BINDING); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 1, 24]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, o); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW); gl.bindVertexArray(keep); owner = gl; return (mesh = { vao, n: indices.length }); }
// The phone is 2 units tall and stands at the origin. tilt: [x, y, z] turns in radians; y = 0 faces you, y > 0 shows its left side with the volume keys.
// screen: canvas, picture or playing video (shape about 0.456 wide to 0.974 tall). wake 0..1 lights it.
// light: where the glare sits on the phone, -1 (foot) to 1 (top); past either end it has left. span: its length. rest: glow of the unlit strip.
// The lamps are hung for you: `aim` 0..1 turns the thin line from the side towards the front. strip, wall, fill: strength of that line, of the satin side wall, of the soft light.
export function phoneEdge(g, { tilt = [0, 0, 0], at = [0, 0, 0], size = 1, eye = [0, 0, 7], look = [0, 0, 0], roll = 0, fov = .38, screen = null, wake = 1, light = 0, span = .45, rest = .1, strip = 1, aim = .5, wall = .8, distance = 2.4, stripWidth = .34, fill = .12, fillAt = [-3, 1.5, 3], metal = '#23252b', tint = '#eaf0ff', rough = .2, glass = 1, hole = 1, haze = 0, fade = 0, scale = 1.5, amount = 1, mode = 'source-over', bloom = 0, seed = 0 } = {}) {
  if (amount <= .003) return; const W = g.canvas.width * scale, H = g.canvas.height * scale, shared = begin(W, H), gl = context(), p = program('phone', VERT, FRAG), m = load(gl), model = turn(tilt, at, size);
  if (!screen) { blank ||= Object.assign(document.createElement('canvas'), { width: 2, height: 2 }); screen = blank; } const tex = picture('screen', screen, { mip: true }), spin = (v) => [0, 1, 2].map((i) => (model[i] * v[0] + model[i + 4] * v[1] + model[i + 8] * v[2]) / size), axis = spin([0, 1, 0]);
  const lamps = [[-1, aim], [1, aim], [-1, .04], [1, .04]].map(([s, aim]) => { // follow the view from the eye to the edge and hang the lamp where its reflection points
    const n = spin(unit([s * (1 - aim * .5), 0, aim])), edge = spin([s * BODY.hw * size, 0, 0]).map((v, i) => v + at[i]), back = sub(eye, edge), along = dot(back, axis), flat = unit(back.map((v, i) => v - axis[i] * along)), c = dot(flat, n), out = unit(n.map((v, i) => 2 * Math.max(c, .05) * v - flat[i])), far = Math.hypot(...back.map((v, i) => v - axis[i] * along)), k = distance * size / far, y = light * size;
    return { at: edge.map((v, i) => v + out[i] * distance * size), face: out.map((v) => -v), place: y + (y - along) * k, span: span * size * (1 + k) }; });
  gl.useProgram(p.p); gl.enable(gl.DEPTH_TEST); setAll(p, { size: [W, H], seed, view: camera(eye, look, roll, fov, W / H), model, eye, metal: rgb(metal), tint: rgb(tint), stripAt: lamps.flatMap((l) => l.at), stripDir: axis, stripFace: lamps.flatMap((l) => l.face), place: lamps.map((l) => l.place), span: lamps.map((l) => l.span), rest, fillAt, widthS: stripWidth * size, strip, wall, fill, rough, wake, glass, hole, haze, floorK: fade, screen: tex, body4: [BODY.hw, BODY.hh, BODY.bezel], keys: KEYS.flatMap((k) => [k.side, k.y, k.half, 0]) });
  const keep = gl.getParameter(gl.VERTEX_ARRAY_BINDING); gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0); gl.bindVertexArray(keep); gl.disable(gl.DEPTH_TEST);
  if (bloom > 0) { g.save(); g.filter = `blur(${Math.round(g.canvas.height * .022)}px)`; g.globalAlpha *= bloom * amount; g.globalCompositeOperation = 'lighter'; g.drawImage(shared, 0, 0, g.canvas.width, g.canvas.height); g.restore(); }
  lay(g, shared, { amount, mode });
}
export { BODY };

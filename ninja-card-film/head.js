// A closed helmet visor lit in blue, ray-marched once from a small distance field. One smooth shell, no features. Units: reference pixels.
import { canvas } from './kit.js';
const FRAG = `precision highp float; uniform vec2 res;
const float CX=1075., DZ=360.;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
// left outline of the shell, height by height (measured: 657 at y 90, 660 at 330, 739 at 510, 779 at 690)
float edge(float y){return 656.+125./(1.+exp(-(y-475.)/58.));}
float bow(float y){float v=(y-290.)/640.;return sqrt(max(1.-v*v,.02));}
float map(vec3 p){float w=CX-edge(p.y),x=(p.x-CX)/w,z=p.z/(DZ*bow(p.y));return (length(vec2(x,z))-1.)*300.;}
vec3 nrm(vec3 p){vec2 e=vec2(.6,0);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
float bell(float x,float c,float w){float q=(x-c)/w;return exp(-q*q);}
void main(){
  vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res*720.+vec2(560.,0.);
  vec3 p=vec3(px,420.);float h=0.;bool hit=false;
  for(int i=0;i<120;i++){h=map(p);if(h<.05){hit=true;break;}p.z-=h*.8;if(p.z<-5.)break;}
  if(!hit){gl_FragColor=vec4(0);return;}
  vec3 n=nrm(p);
  float a=atan(-n.x+.0007,max(n.z,.001))/1.5708;           // 1 at the left outline, 0 facing us, below 0 to the right
  float d=px.x-edge(px.y), low=1.-smoothstep(560.,760.,px.y), top=smoothstep(40.,190.,px.y);
  vec3 c=vec3(.0018,.0024,.0075);
  // one narrow rim light along the outline, with a short cool falloff behind it
  float rim=smoothstep(0.,2.,d)*(1.-smoothstep(5.,19.,d));
  c+=vec3(.0,.17,.50)*exp(-d*d/2600.)*(.45+.55*top)+vec3(.008,.035,.13)*exp(-d/75.);
  c+=vec3(.93,.96,.96)*rim*(.35+.65*top);
  // broad soft light from the right
  float r=1.-smoothstep(-.34,.30,a);
  vec3 key=vec3(.052,.152,.355)*(1.+1.2*exp(-pow((px.x-1160.)/85.,2.)-pow((px.y-385.)/190.,2.)));
  c+=key*r*mix(.40,1.,low)*mix(.45,1.,top)*1.04;
  // polished shell: a faint tall reflection that follows the curve
  c+=vec3(.05,.13,.26)*bell(a,-.30+.0002*(px.y-330.),.075)*smoothstep(130.,260.,px.y)*(1.-smoothstep(430.,650.,px.y))*.45;
  c+=vec3(.0,.003,.010);
  c=pow(clamp(c,0.,1.),vec3(1./2.2))+(hs(px*3.7)-.5)/255.;
  gl_FragColor=vec4(c,1.);
}`;
export function buildHead(w = 1080, h = 1080) {
  const c = canvas(w, h), gl = c.getContext('webgl', { preserveDrawingBuffer: true, premultipliedAlpha: false });
  if (!gl) throw new Error('WebGL is needed once, to build the visor');
  const prog = gl.createProgram();
  [[gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}'], [gl.FRAGMENT_SHADER, FRAG]].forEach(([k, s]) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(prog, o); });
  gl.linkProgram(prog); gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
  gl.uniform2f(gl.getUniformLocation(prog, 'res'), w, h); gl.viewport(0, 0, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3);
  const o = canvas(w, h); o.getContext('2d').drawImage(c, 0, 0); return o;
}

// 1 ZOOM THROUGH  WebGL: a tube walled with pictures. The camera looks down into it, straightens, dives, and comes out on `next`.
// Reference: 0.87 s; the mouth starts squashed and low, turns round as the camera drops, and rings speed up all the way.
import { canvas, clamp, seg, lerp, smooth } from './kit.js';
const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;varying vec2 v;uniform sampler2D walls,next;uniform float aspect,travel,tilt,spin,blur,far;uniform vec2 bend;uniform vec3 glow;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453);}
vec3 wall(float a,float z){ // one tile: a picture with rounded corners and a dark gap
  vec2 grid=vec2(16.,2.7),q=vec2(a*grid.x,z*grid.y);q.x+=mod(floor(q.y),2.)*.5;vec2 id=vec2(mod(floor(q.x),grid.x),floor(q.y)),f=fract(q);
  float pick=floor(hash(id+3.)*16.),lit=hash(id+17.);vec2 uv=(vec2(mod(pick,4.),floor(pick/4.))+clamp(f*1.08-.04,.01,.99))/4.;uv.y=1.-uv.y;
  vec2 e=abs(f-.5)-vec2(.462,.455)+.05;float inside=1.-smoothstep(-.004,.012,length(max(e,0.))+min(max(e.x,e.y),0.)-.05);
  vec3 c=texture2D(walls,uv).rgb*(.6+.3*lit);c=mix(c,vec3(.17,.2,.27),clamp(blur*1.1,0.,.6));return mix(vec3(.012,.022,.045),c,inside);}
void main(){vec2 s=vec2(v.x*aspect,v.y);s.y=s.y/mix(1.,.56,tilt)+.34*tilt;vec3 sum=vec3(0.);float d=1.;
  for(int i=0;i<3;i++){vec2 q=s-bend*(1.-clamp(d/8.,0.,1.));d=.92/max(length(q),.004);} // walk the bend: far rings sit off centre
  vec2 q=s-bend*(1.-clamp(d/8.,0.,1.));float r=length(q),z=.92/max(r,.004),a=atan(q.x,q.y)/6.28318+.5+spin+z*.006;
  float grain=hash(gl_FragCoord.xy*.013)-.5;for(int i=0;i<18;i++){float k=(float(i)-8.5+grain)/17.*blur;sum+=wall(a,z+travel+k);}sum/=18.; // shutter: smear along the tube
  float fog=exp(-z*.13);sum*=mix(1.,smoothstep(.35,1.5,z),.66);                 // walls next to the camera stay dark: bright tiles rushing past would flash
  sum=sum*fog*1.25+glow*(1.-fog)*.55;                          // light at the end tints the depths
  float hole=.92/max(far,.0001),edge=smoothstep(hole*1.006+.004,hole*.994-.004,r);   // the way out
  vec2 face=vec2(q.x/aspect,q.y)/min(1.,hole);vec3 page=texture2D(next,.5+.5*face).rgb;
  sum+=glow*exp(-max(r-hole,0.)*(9./(hole+.25)))*.85*(1.-edge);sum=mix(sum,page,edge);gl_FragColor=vec4(sum,1.);}`;

// pictures: up to 16 canvases or images for the walls. Returns draw(g, t, nextPage).
export function tunnel(pictures, { w = 1920, h = 1080, dur = 1.7, glow = [1, .74, .36], cell = 512 } = {}) {
  const c = canvas(w, h), gl = c.getContext('webgl', { preserveDrawingBuffer: true, alpha: false }); if (!gl) throw new Error('zoom through needs WebGL');
  const prog = gl.createProgram(); [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(([k, src]) => { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(prog, s); });
  gl.linkProgram(prog); gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(prog, n), tex = (unit, src, mip) => {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
    for (const s of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, s, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D);
  };
  const atlas = canvas(cell * 4, cell * 4), x = atlas.getContext('2d'); for (let i = 0; i < 16; i++) x.drawImage(pictures[i % pictures.length], (i % 4) * cell, Math.floor(i / 4) * cell, cell, cell);
  tex(0, atlas, true); let shown = null; gl.uniform1i(U('walls'), 0); gl.uniform1i(U('next'), 1); gl.uniform1f(U('aspect'), w / h); gl.uniform3f(U('glow'), ...glow);
  return (g, t, next, live = false) => { // live: `next` is redrawn every frame
    const p = clamp(t / dur), dive = p ** 2.2 * 5.2 + p * 1.3, end = 15.2, speed = (2.2 * p ** 1.2 * 5.2 + 1.3) / dur / 60;
    if (live || shown !== next) { tex(1, next, false); shown = next; }
    gl.uniform1f(U('travel'), dive); gl.uniform1f(U('tilt'), 1 - smooth(seg(p, .02, .72))); gl.uniform1f(U('spin'), .05 * p); gl.uniform1f(U('blur'), speed * 2.2);
    gl.uniform1f(U('far'), Math.max(.02, end * (1 - p ** 1.9))); const b = 1 - smooth(seg(p, .3, .95)); gl.uniform2f(U('bend'), .26 * b * Math.sin(p * 4 + .6), lerp(.0, .16, b) * Math.cos(p * 3)); gl.drawArrays(gl.TRIANGLES, 0, 3); g.drawImage(c, 0, 0, w, h);
  };
}

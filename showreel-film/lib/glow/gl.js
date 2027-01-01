// One hidden WebGL2 canvas shared by every effect. Each effect paints it, then copies it onto the caller's 2D canvas,
// so the effects mix freely with ordinary Canvas 2D drawing and any moment can be drawn by itself.
export const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => cl((t - a) / (b - a));
export const smooth = (t) => { t = cl(t); return t * t * t * (t * (6 * t - 15) + 10); };
export const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const rgb = (c) => { if (Array.isArray(c)) return c.map((v) => v / 255); const h = c.replace('#', ''), f = h.length === 3 ? [...h].map((v) => v + v).join('') : h; if (!/^[0-9a-f]{6}$/i.test(f)) throw new Error(`colour must be #rrggbb or [r, g, b]: ${c}`); return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16) / 255); };

let canvas = null, gl = null; const programs = new Map(), textures = new Map();
const VERT = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }`;
// Shared by every shader. `px` runs in canvas pixels, y down; dith() hides the steps of 8-bit colour.
export const HEAD = `#version 300 es
precision highp float; precision highp int; out vec4 o; uniform vec2 size; uniform float seed;
#define PI 3.14159265
vec2 at(){ return vec2(gl_FragCoord.x,size.y-gl_FragCoord.y); }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*f*(f*(6.*f-15.)+10.); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
vec3 dith(float k){ vec2 p=gl_FragCoord.xy+seed*vec2(17.13,9.71); return k*vec3(h21(p)+h21(p+71.3)-1.,h21(p+13.7)+h21(p+97.1)-1.,h21(p+29.9)+h21(p+43.9)-1.)/255.; }
float rbox(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
`;
export function context() {
  if (gl && !gl.isContextLost()) return gl;
  canvas = document.createElement('canvas'); programs.clear(); textures.clear();
  gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, preserveDrawingBuffer: false });
  if (!gl) throw new Error('glow-and-gloss needs WebGL2');
  gl.bindVertexArray(gl.createVertexArray()); return gl;
}
export function program(id, vert, frag) {
  if (programs.has(id)) return programs.get(id);
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`${id}: ${gl.getShaderInfoLog(s)}`); gl.attachShader(p, s); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`${id}: ${gl.getProgramInfoLog(p)}`);
  const u = new Map(); for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i); u.set(a.name.replace('[0]', ''), [gl.getUniformLocation(p, a.name), a.type]); }
  const made = { p, u }; programs.set(id, made); return made;
}
export function setAll({ u }, values) {
  let unit = 0;
  for (const [name, v] of Object.entries(values)) {
    const f = u.get(name); if (!f) continue; const [loc, type] = f, list = typeof v === 'number' || typeof v === 'boolean' ? [+v] : v;
    if (type === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(loc, unit++); }
    else if (type === gl.FLOAT) gl.uniform1fv(loc, list); else if (type === gl.FLOAT_VEC2) gl.uniform2fv(loc, list); else if (type === gl.FLOAT_VEC3) gl.uniform3fv(loc, list); else if (type === gl.FLOAT_VEC4) gl.uniform4fv(loc, list);
    else if (type === gl.INT) gl.uniform1i(loc, v); else if (type === gl.FLOAT_MAT4) gl.uniformMatrix4fv(loc, false, v); else throw new Error(`uniform ${name}: type not handled`);
  }
}
export function begin(w, h) {
  context(); w = Math.round(w); h = Math.round(h); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  gl.viewport(0, 0, w, h); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); return canvas;
}
// Paint one full-frame shader and hand back the shared canvas. Use it before the next pass: it is overwritten.
export function pass(id, frag, w, h, values) { begin(w, h); const p = program(id, VERT, HEAD + frag); gl.useProgram(p.p); setAll(p, { size: [Math.round(w), Math.round(h)], seed: 0, ...values }); gl.drawArrays(gl.TRIANGLES, 0, 3); return canvas; }
// Textures by name. A canvas, image or video is uploaded again on every call; data made by `make` only once per name.
const bind = (id, wrap, mip) => { let t = textures.get(id); const fresh = !t; if (fresh) textures.set(id, t = gl.createTexture()); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); if (fresh) for (const [k, v] of [[gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return [t, fresh]; };
export function picture(id, source, { mip = false } = {}) { context(); const [t] = bind(id, gl.CLAMP_TO_EDGE, mip); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); if (mip) gl.generateMipmap(gl.TEXTURE_2D); return t; }
export function data(id, make, { repeat = false, mip = false } = {}) {
  context(); const [t, fresh] = bind(id, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE, mip); if (!fresh) return t; const { w, h, bytes, floats } = make();
  if (bytes) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes); else gl.texImage2D(gl.TEXTURE_2D, 0, floats.length === w * h ? gl.R16F : gl.RGBA16F, w, h, 0, floats.length === w * h ? gl.RED : gl.RGBA, gl.FLOAT, floats);
  if (mip) gl.generateMipmap(gl.TEXTURE_2D); return t;
}
// A smooth ramp of colours in 16-bit, blurred a little so no stop shows as a line. stops: [[place, '#colour'], ...]
export function ramp(stops, { soft = .02, loop = false } = {}) {
  const id = `ramp${JSON.stringify([stops, soft, loop])}`;
  return data(id, () => {
    const N = 1024, S = stops.map(([p, c]) => [p, rgb(c)]).sort((a, b) => a[0] - b[0]), raw = Array.from({ length: N }, (_, i) => { const s = i / (N - 1); let j = 0; while (j < S.length - 2 && s > S[j + 1][0]) j++; const [a, A] = S[j], [b, B] = S[Math.min(j + 1, S.length - 1)], k = cl((s - a) / (b - a || 1)); return A.map((v, q) => lerp(v, B[q], k)); });
    const R = Math.round(soft * N), floats = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) { let w = 0; const c = [0, 0, 0]; for (let j = -R * 2; j <= R * 2; j++) { const m = Math.exp(-.5 * (j / (R || 1)) ** 2), q = raw[loop ? (i + j + N * 2) % N : cl(i + j, 0, N - 1)]; w += m; for (let k = 0; k < 3; k++) c[k] += m * q[k]; } floats.set([c[0] / w, c[1] / w, c[2] / w, 1], i * 4); }
    return { w: N, h: 1, floats };
  }, { repeat: loop });
}
// Fine moving grain for the finished frame: hides steps in dark glows, above all after video compression. Call it last.
let noise = null;
export function grain(g, frame = 0, amount = .014) {
  if (!noise) { noise = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }); const x = noise.getContext('2d'), d = x.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { d.data.fill(hash(i * .37 + 3) * 255, i, i + 3); d.data[i + 3] = 255; } x.putImageData(d, 0, 0); }
  const X = Math.floor(hash(frame) * 256), Y = Math.floor(hash(frame + 99) * 256); g.save(); g.setTransform(1, 0, 0, 1, -X, -Y); g.globalCompositeOperation = 'lighter'; g.globalAlpha = amount; g.fillStyle = g.createPattern(noise, 'repeat'); g.fillRect(X, Y, g.canvas.width, g.canvas.height); g.restore();
}
// Copy the finished pass onto the caller's canvas.
export function lay(g, source, { x = 0, y = 0, w = g.canvas.width, h = g.canvas.height, amount = 1, mode = 'source-over' } = {}) { g.save(); g.globalAlpha *= amount; g.globalCompositeOperation = mode; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(source, x, y, w, h); g.restore(); }

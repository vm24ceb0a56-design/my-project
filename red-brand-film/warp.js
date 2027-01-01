// Perspective placement: a flat picture is drawn onto any four-sided shape with correct perspective (WebGL, then copied to the 2D canvas).
import { canvas, g } from './kit.js';
let gl = null, prog, uH, uA, uS, glc, aniso, texMax;
const seen = new WeakMap();
const VS = `attribute vec2 p; uniform mat3 H; uniform vec2 half_; varying vec2 uv; void main(){ vec3 q = H * vec3(p, 1.); uv = p; gl_Position = vec4(q.x / half_.x - q.z, q.z - q.y / half_.y, 0., q.z); }`;
const FS = `precision highp float; varying vec2 uv; uniform sampler2D t; uniform float a; void main(){ gl_FragColor = texture2D(t, uv) * a; }`;
function init() {
  glc = canvas(1920, 1080); gl = glc.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: false });
  if (!gl) throw new Error('WebGL2 is needed for the perspective scenes');
  prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog); gl.useProgram(prog); uH = gl.getUniformLocation(prog, 'H'); uA = gl.getUniformLocation(prog, 'a'); uS = gl.getUniformLocation(prog, 'half_');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  aniso = gl.getExtension('EXT_texture_filter_anisotropic'); texMax = aniso ? Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 1;
}
function texture(c) {
  if (seen.has(c)) { gl.bindTexture(gl.TEXTURE_2D, seen.get(c)); return; }
  const t = gl.createTexture(); seen.set(c, t); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, texMax);
}
// Unit square to the four corners [TL, TR, BR, BL]; rows of a 3 x 3 matrix.
export function homography([a, b, c, d]) {
  const dx1 = b[0] - c[0], dx2 = d[0] - c[0], sx = a[0] - b[0] + c[0] - d[0], dy1 = b[1] - c[1], dy2 = d[1] - c[1], sy = a[1] - b[1] + c[1] - d[1];
  const q = dx1 * dy2 - dx2 * dy1, u = (sx * dy2 - dx2 * sy) / q, v = (dx1 * sy - sx * dy1) / q;
  return [b[0] - a[0] + u * b[0], d[0] - a[0] + v * d[0], a[0], b[1] - a[1] + u * b[1], d[1] - a[1] + v * d[1], a[1], u, v, 1];
}
export const map = (h, x, y) => { const w = h[6] * x + h[7] * y + h[8]; return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w]; };
// Camera given by where the reference corners (0,0) (1280,0) (1280,720) (0,720) land.
export const camera = (q) => { const h = homography(q); return (x, y) => map(h, x / 1280, y / 720); };
// pics = [[canvas, corners], ...] in the units of the current 2D transform; all copied in one pass.
export function quads(pics) {
  if (!gl) init();
  const m = g.getTransform(), P = ([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
  const { width: w, height: h0 } = g.canvas; if (glc.width !== w || glc.height !== h0) { glc.width = w; glc.height = h0; }
  gl.viewport(0, 0, w, h0); gl.uniform2f(uS, w / 2, h0 / 2); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  for (const [c, q, a = 1] of pics) {
    texture(c); const h = homography(q.map(P));
    gl.uniformMatrix3fv(uH, false, [h[0], h[3], h[6], h[1], h[4], h[7], h[2], h[5], h[8]]); gl.uniform1f(uA, a); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(glc, 0, 0); g.restore();
}
export const quad = (c, q, a) => quads([[c, q, a]]);

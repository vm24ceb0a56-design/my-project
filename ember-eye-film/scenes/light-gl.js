// Small WebGL2 helper for the light scenes: one full-screen fragment shader per canvas, float textures.
export function glCanvas(w = 1920, h = 1080) { const c = document.createElement('canvas'); c.width = w; c.height = h; const gl = c.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, alpha: false }); if (!gl) throw new Error('WebGL2 is needed'); return gl; }
export function program(gl, frag) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'], [gl.FRAGMENT_SHADER, frag]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
  gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return { p, u: (name) => gl.getUniformLocation(p, name) };
}
// data: Float32Array with 4 channels (default) or 1 channel per pixel
export function texture(gl, w, h, data, channels = 4, wrap = false) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, channels === 1 ? gl.R16F : gl.RGBA16F, w, h, 0, channels === 1 ? gl.RED : gl.RGBA, gl.FLOAT, data);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  return t;
}
// [[x, r, g, b], ...] in 0-255 -> n pixels of 0-1 colour from x = min to x = max
export function bakeRow(keys, max, n, min = 0) {
  const o = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const x = min + (i + .5) / n * (max - min); let j = keys.findIndex((k) => k[0] > x); if (j < 0) j = keys.length - 1; j = Math.max(1, j); const a = keys[j - 1], b = keys[j], k = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0]))); for (let c = 0; c < 3; c++) o[i * 4 + c] = (a[c + 1] + (b[c + 1] - a[c + 1]) * k) / 255; o[i * 4 + 3] = 1; }
  return o;
}
export function quad(gl) { gl.viewport(0, 0, gl.canvas.width, gl.canvas.height); gl.drawArrays(gl.TRIANGLES, 0, 3); }

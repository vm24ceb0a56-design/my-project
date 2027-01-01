// The few WebGL2 calls both kits share. No library.
export const VERT = `out vec2 uv;void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0.,1.);}`; // one triangle over the whole target
const HEAD = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler3D;\n';

export function context(canvas, options = {}) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: false, ...options });
  if (!gl) throw new Error('WebGL2 is not available');
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('This browser cannot draw into half-float textures');
  gl.bindVertexArray(gl.createVertexArray()); return gl;
}

export function program(gl, vert, frag) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
    const s = gl.createShader(type); gl.shaderSource(s, HEAD + src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s);
  }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i), name = a.name.replace('[0]', ''); u[name] = { at: gl.getUniformLocation(p, a.name), type: a.type }; }
  return { p, u };
}

// use(gl, program, { name: number | array | texture }): sets the uniforms by the type the shader declares
export function use(gl, prog, values = {}) {
  gl.useProgram(prog.p); let unit = 0;
  for (const [k, v] of Object.entries(values)) {
    const u = prog.u[k]; if (!u) continue;
    switch (u.type) {
      case gl.FLOAT: v.length === undefined ? gl.uniform1f(u.at, v) : gl.uniform1fv(u.at, v); break;
      case gl.INT: case gl.BOOL: gl.uniform1i(u.at, v); break;
      case gl.FLOAT_VEC2: gl.uniform2fv(u.at, v); break;
      case gl.FLOAT_VEC3: gl.uniform3fv(u.at, v); break;
      case gl.FLOAT_VEC4: gl.uniform4fv(u.at, v); break;
      case gl.FLOAT_MAT3: gl.uniformMatrix3fv(u.at, false, v); break;
      case gl.FLOAT_MAT4: gl.uniformMatrix4fv(u.at, false, v); break;
      default: gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(u.type === gl.SAMPLER_3D ? gl.TEXTURE_3D : gl.TEXTURE_2D, v.tex || v); gl.uniform1i(u.at, unit++);
    }
  }
}

const params = (gl, kind, wrap) => { for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(kind, f, gl.LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(kind, w, wrap); };

// A picture to draw into, with `count` half-float layers behind it.
export function target(gl, w, h, count = 1) {
  const fb = gl.createFramebuffer(), list = []; gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  for (let i = 0; i < count; i++) { const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h); params(gl, gl.TEXTURE_2D, gl.CLAMP_TO_EDGE); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, tex, 0); list.push(tex); }
  gl.drawBuffers(list.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); return { fb, w, h, tex: list[0], list, free() { gl.deleteFramebuffer(fb); list.forEach((t) => gl.deleteTexture(t)); } };
}
export function volume(gl, w, h, d, wrap = gl.REPEAT) {
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, tex); gl.texStorage3D(gl.TEXTURE_3D, 1, gl.RGBA16F, w, h, d); params(gl, gl.TEXTURE_3D, wrap); return { tex, w, h, d, fb: gl.createFramebuffer() };
}
export const fill = (gl) => gl.drawArrays(gl.TRIANGLES, 0, 3);
export function into(gl, t, prog, values) { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fb : null); gl.viewport(0, 0, t ? t.w : gl.drawingBufferWidth, t ? t.h : gl.drawingBufferHeight); use(gl, prog, values); fill(gl); }
// Runs a shader once for every slice of a volume; `slice` is the depth of the slice, 0..1
export function slices(gl, v, prog, values) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, v.fb); gl.viewport(0, 0, v.w, v.h); use(gl, prog, values);
  for (let i = 0; i < v.d; i++) { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, v.tex, 0, i); gl.uniform1f(prog.u.slice.at, (i + .5) / v.d); fill(gl); }
}
// A texture from a canvas or picture (`old` is reused)
export function picture(gl, src, old) { const tex = old || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); params(gl, gl.TEXTURE_2D, gl.CLAMP_TO_EDGE); return tex; }

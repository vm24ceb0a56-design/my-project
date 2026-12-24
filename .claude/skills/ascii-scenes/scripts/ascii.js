// Turns any picture, video or canvas into coloured characters on the graphics card. Live on a website, or frame by frame in a film.
// const a = await createAscii({ width, height }); a.draw(source, { cell: 10, ... }); ctx.drawImage(a.canvas, 0, 0);
const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D src, atlas; uniform vec2 res, srcSize; uniform float cell, aspect, count, ground, glow, sat, lift, reveal, seed, push, mono; uniform vec3 ink, paper; uniform vec3 pointer;
out vec4 o;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 look(vec2 uv){ // cover-fit the source, average over one cell
  float k = max(res.x / srcSize.x, res.y / srcSize.y); vec2 s = (uv - .5) * res / k / srcSize + .5;
  float lod = log2(max(1., cell / k)); return textureLod(src, vec2(s.x, 1. - s.y), lod).rgb; }
void main(){
  vec2 size = vec2(cell * aspect, cell), px = gl_FragCoord.xy;
  vec2 id = floor(px / size), mid = (id + .5) * size, f = fract(px / size);
  float near = 0.;
  if (pointer.z > 0.) { vec2 d = mid - pointer.xy; near = smoothstep(pointer.z, 0., length(d)); mid += normalize(d + .001) * near * push; }
  vec3 c = look(mid / res); float l = dot(c, vec3(.2126, .7152, .0722));
  c = pow(max(vec3(0.), mix(vec3(l), c, sat)), vec3(lift)); float shown = step(hash(id + seed), reveal);
  float tone = clamp(pow(l, .7 * lift) * 1.12 + near * .25, 0., .999), k = floor(tone * count);
  float g = texture(atlas, vec2((k + f.x) / count, f.y)).r * shown;
  vec3 colour = c * ground * mix(.25, 1., shown) + c * (glow - ground) * g, single = mix(paper, ink, g * smoothstep(.02, .3, tone));
  o = vec4(mix(colour, single, mono), 1.);
}`;

function program(gl) {
  const p = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  return p;
}

/** Glyphs side by side, sorted by how much ink they really carry in this font. */
function glyphSheet(chars, font, w, h) {
  const one = new OffscreenCanvas(w, h), x = one.getContext('2d', { willReadFrequently: true });
  const inked = [...new Set(chars)].map((ch) => {
    x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = `${Math.round(h * .92)}px ${font}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, w / 2, h * .54);
    const d = x.getImageData(0, 0, w, h); let sum = 0; for (let i = 0; i < d.data.length; i += 4) sum += d.data[i];
    return { d, sum };
  }).sort((a, b) => a.sum - b.sum);
  const sheet = new OffscreenCanvas(w * inked.length, h), s = sheet.getContext('2d');
  inked.forEach(({ d }, i) => s.putImageData(d, i * w, 0));
  return { sheet, count: inked.length };
}

const rgb = (hex) => { const h = hex.length === 4 ? hex.replace(/[^#]/g, '$&$&') : hex; return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); };

export async function createAscii({ width, height, chars = ' .:-~=+co*xoO0#%@', font = '700 1em ui-monospace, monospace', family } = {}) {
  const face = family ?? font.replace(/^.*?em\s*/, '');
  if (document.fonts) await document.fonts.load(`40px ${face}`).catch(() => {});
  const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
  const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false });
  if (!gl) throw new Error('WebGL2 is not available: show the plain picture instead');
  const p = program(gl), at = (n) => gl.getUniformLocation(p, n); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(gl.getAttribLocation(p, 'p')); gl.vertexAttribPointer(gl.getAttribLocation(p, 'p'), 2, gl.FLOAT, false, 0, 0);
  const texture = (unit, min) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  texture(0, gl.LINEAR_MIPMAP_LINEAR); texture(1, gl.LINEAR);
  const { sheet, count } = glyphSheet(chars, face, 40, 64);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);

  const most = gl.getParameter(gl.MAX_TEXTURE_SIZE); let small = null; // a phone photo can be larger than the graphics chip takes
  const fitted = (source, w, h) => { const k = most / Math.max(w, h); if (k >= 1) return source; small ??= document.createElement('canvas'); small.width = Math.floor(w * k); small.height = Math.floor(h * k); small.getContext('2d').drawImage(source, 0, 0, small.width, small.height); return small; };

  /** cell = character height in px; lift below 1 opens up a dark picture; reveal 0..1 lets characters pop on in random order; pointer = [x, y, radius] in canvas px from the top left. */
  function draw(source, { cell = 12, aspect = .62, ground = .56, glow = 1.75, sat = 1.25, lift = 1, reveal = 1, seed = 0, pointer = null, push = 0, mono = null } = {}) {
    const w = source.videoWidth || source.naturalWidth || source.width, h = source.videoHeight || source.naturalHeight || source.height;
    if (!w || !h) return; // a video that has not loaded yet
    gl.viewport(0, 0, canvas.width, canvas.height); gl.activeTexture(gl.TEXTURE0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fitted(source, w, h)); gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1i(at('src'), 0); gl.uniform1i(at('atlas'), 1); gl.uniform2f(at('res'), canvas.width, canvas.height); gl.uniform2f(at('srcSize'), w, h);
    for (const [k, v] of Object.entries({ cell, aspect, count, ground, glow, sat, lift, reveal, seed, push, mono: mono ? 1 : 0 })) gl.uniform1f(at(k), v);
    gl.uniform3fv(at('ink'), rgb(mono?.ink ?? '#ffffff')); gl.uniform3fv(at('paper'), rgb(mono?.paper ?? '#000000'));
    gl.uniform3f(at('pointer'), pointer ? pointer[0] : 0, pointer ? canvas.height - pointer[1] : 0, pointer ? pointer[2] : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  return { canvas, draw, resize(w, h) { canvas.width = w; canvas.height = h; } };
}

// The end (frames 376-447): white room and a pale sun, one-frame flip to a black sun with a burning edge, the horizon sinks and turns into a valley.
import { W, H, S, clamp, lerp, seg, smooth, track } from '../kit.js';
import { HORIZON } from './light-data.js';
import { glCanvas, program, texture, quad, bakeRow } from './light-gl.js';
import { poly } from './light-logo.js';
const ROWS = [389, 390, 391, 392, 396], MIN = -160, MAX = 330;
// height of the top of the sun and how strongly the horizon bends: y = y0 + c * (x - 638)^2
const EDGE = [[376, [775, .4]], [377, [637, 1.6]], [378, [554, 4.25]], [379, [530, 5]], [380, [521, 5.25]], [381, [515, 5.4]], [382, [510.5, 5.5]], [383, [506, 5.58]], [384, [502.5, 5.62]], [386, [497, 5.68]], [389, [493.4, 5.72]], [390, [493, 5.72]], [393, [491.6, 5.69]], [396, [490.8, 5.65]], [397, [490.9, 5.63]], [398, [491.7, 5.61]], [399, [493.3, 5.58]], [400, [495.7, 5.55]], [401, [498.6, 5.48]], [402, [501.9, 5.35]], [403, [506.1, 5.13]], [404, [513.9, 4.89]], [405, [524.6, 4.63]], [406, [537.4, 4.32]], [407, [553.6, 3.95]], [408, [574.8, 3.47]], [409, [599.8, 2.9]], [410, [633.5, 2.12]], [411, [675.9, 1.09]], [412, [711.5, .27]], [413, [732.8, -.28]], [414, [750.9, -.71]], [415, [764.7, -1.08]], [416, [773.5, -1.27]], [417, [778.5, -1.41]], [418, [783.9, -1.52]], [420, [790.9, -1.66]], [422, [795.6, -1.79]], [424, [797.5, -1.81]], [432, [801.2, -1.89]], [446, [802.6, -1.92]]];
const FRAG = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D lut; uniform vec2 e[8]; uniform int n; uniform float row,seed;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){
  vec2 q=vec2(gl_FragCoord.x,1080.-gl_FragCoord.y)/${S.toFixed(8)}; float dx=q.x-638.; vec3 s=vec3(0.);
  for(int i=0;i<n;i++){float c=e[i].y*1e-4,d=(e[i].x+c*dx*dx-q.y)/sqrt(1.+4.*c*c*dx*dx);s+=texture(lut,vec2((clamp(d,-150.,320.)+160.)/490.,row)).rgb;}
  s=s/float(n)+(h21(gl_FragCoord.xy+seed)-.5)*1.6/255.; o=vec4(s,1.);
}`;
function loadSky() {
  const gl = glCanvas(), pr = program(gl, FRAG), all = new Float32Array(ROWS.length * 980 * 4); ROWS.forEach((k, i) => all.set(bakeRow(HORIZON[k], MAX, 980, MIN), i * 3920));
  const t = texture(gl, 980, ROWS.length, all);
  return (f) => { const n = f < 380 || (f > 402 && f < 416) ? 8 : 1, e = []; for (let i = 0; i < 8; i++) e.push(...track(EDGE, f + (n > 1 ? ((i + .5) / 8 - .5) * .45 : 0)));
    const at = f < 390 - 1e-6 ? 0 : track([[390, 1], [391, 2], [392, 3], [393, 3.75], [394, 4]], f); gl.useProgram(pr.p); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.uniform2fv(pr.u('e'), e); gl.uniform1i(pr.u('n'), n); gl.uniform1f(pr.u('row'), (at + .5) / ROWS.length); gl.uniform1f(pr.u('seed'), (f * 7.3) % 89); quad(gl); return gl.canvas; };
}

// "Build with": left edge and scale of the line; each letter comes from blur, one after the other
const LEFT = [[383.6, 452], [392, 452], [393, 451], [394, 446], [395, 438], [396, 427], [397, 414], [398, 400], [399, 387], [400, 376], [401, 368], [402, 362], [403, 357], [404, 354], [405, 352.8], [407, 352], [409, 352], [410, 351], [411, 349], [412, 346], [413, 343], [414, 341], [416, 340], [420, 340.6], [424, 342], [428, 343.3], [434, 345.6], [440, 347], [446, 347.2]];
const SCALE = [[376, 1.8], [377, 1.6], [378, 1.35], [379, 1.2], [380, 1.107], [381, 1.054], [382, 1.027], [383, 1.011], [384, 1], [394, 1], [396, .997], [400, .984], [404, .976], [408, .968], [412, .963], [416, .96], [420, .957], [424, .949], [428, .946], [434, .939], [440, .936], [446, .936]];
const WORD = 'Build with', X = [452, 506, 556, 575, 592, 0, 659, 733, 749, 782], FONT = '600 90px "Inter Tight"', BASE = 392.5;
const INK = [[376, [52, 46, 48]], [380, [32, 22, 18]], [384, [23, 12, 4]], [389.99, [23, 12, 4]], [390, [222, 122, 40]], [391, [235, 143, 78]], [392, [250, 192, 156]], [393, [255, 249, 246]], [394, [255, 255, 255]]];
const rgb = (c, a = 1) => `rgba(${c.map(Math.round).join(',')},${a})`;
let bearing = null;
function words(g, f) {
  const s = track(SCALE, f), x0 = f < 383.6 ? 638 - (638 - 452) * s : track(LEFT, f), ink = f < 390 - 1e-6 ? track(INK.slice(0, 4), f) : track(INK, f); g.save(); g.font = FONT; g.textBaseline = 'alphabetic';
  bearing ||= [...WORD].map((c) => -g.measureText(c).actualBoundingBoxLeft);
  const y0 = 359 + (BASE - 359) * (f < 383.6 ? s : 1) + (f < 383.6 ? 0 : (s - 1) * 30);
  [...WORD].forEach((c, i) => { if (c === ' ') return; const k = clamp((f - 375.5 - i * .57) / 3.2); if (k <= 0) return; const blur = 11 * (1 - k) ** 1.4;
    g.save(); g.globalAlpha = smooth(k) * .15 + k * .85; if (blur > .15) g.filter = `blur(${(blur * S).toFixed(2)}px)`; g.translate(x0 + (X[i] - 452) * s - 13 * (1 - k), y0); g.scale(s, s); g.fillStyle = rgb(ink); g.fillText(c, -bearing[i], 0); g.restore(); });
  g.restore();
  if (f < 392.4) return;
  // V, Y, X drop in from the lower right
  const at = { V: 752, Y: 815, X: 877 }, sizes = .374 * s / .968; ['V', 'Y', 'X'].forEach((n, i) => { const k = clamp((f - 392.4 - i * 2.15) / 8.8); if (k <= 0) return; const e = 1 - (1 - k) ** 1.9, blur = 5.5 * (1 - k) ** 1.5, gap = 6 * (1 - e);
    g.save(); g.globalAlpha = k ** 1.05; if (blur > .2) g.filter = `blur(${(blur * S).toFixed(2)}px)`; g.fillStyle = '#fff'; poly(g, n, x0 + (at[n] + 21 - 352) * s / .968 + gap + (1 - e) * 4, 359.8 + 34 * (1 - e) - (1 - s) * 14, sizes); g.restore(); });
}
const GLOW = [[0, 128, 84, 30], [10, 113, 74, 25], [16, 89, 55, 23], [24, 62, 32, 11], [36, 48, 22, 9], [50, 34, 15, 7], [70, 16, 4, 3], [90, 9, 2, 2], [115, 0, 0, 0]];
function dot(g, f) {
  const a = track([[408.5, 0], [409, .1], [410, .2], [411, .35], [412, .5], [413, .7], [414, .82], [415, .92], [417, 1]], f); if (a <= 0) return; const glow = track([[414, 0], [415, .05], [416, .12], [417, .22], [419, .45], [421, .6], [423, .77], [425, .92], [427, 1], [446, .97]], f);
  const [x, y, r] = track([[409, [981, 299, 7.8]], [410, [970, 321, 9]], [411, [958.9, 338.7, 8.8]], [412, [949, 353, 8.6]], [413, [940.5, 363.7, 8.3]], [414, [934.5, 371.5, 7.2]], [415, [929.7, 377.6, 7.1]], [416, [927, 381.6, 7]], [417, [925.2, 383.9, 7]], [419, [923.5, 385, 7]], [421, [922.8, 385.2, 7]], [425, [921, 385, 7]], [429, [919.7, 384.8, 7]], [433, [918.6, 384.6, 7]], [437, [917.9, 384.5, 7]], [446, [917.5, 384.3, 7]]], f);
  if (glow > 0) { const p = g.createRadialGradient(x, y, 0, x, y, 115); for (const [d, ...c] of GLOW) p.addColorStop(d / 115, rgb(c)); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = glow; g.fillStyle = p; g.fillRect(x - 115, y - 115, 230, 230); g.restore(); }
  g.fillStyle = `rgba(253,178,${Math.round(lerp(72, 61, seg(f, 415, 425)))},${a})`; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
}
export function loadSun() {
  const sky = loadSky();
  return (g, f) => {
    if (f < 376.45) { g.fillStyle = '#fefefe'; g.fillRect(0, 0, W, H); g.fillStyle = '#f4f3f4'; g.fillRect(0, 681, W, H - 681); return; }
    g.drawImage(sky(f), 0, 0, W, H); words(g, f); dot(g, f);
  };
}

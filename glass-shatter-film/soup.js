import * as THREE from './vendor/three.module.js';
// All glass is one triangle list, drawn in order. Points are in reference pixels: x right, y down from the
// camera axis, z toward the camera, which sits FOCAL px in front of z = 0.
export const FOCAL = 1361.8, KIND = { flat: 0, shard: 1, panel: 2 };
const MAX = 9000;
export class Soup {
  constructor(material) {
    this.data = { position: new Float32Array(MAX * 3), aUV: new Float32Array(MAX * 2), aA: new Float32Array(MAX * 4), aB: new Float32Array(MAX * 4), aK: new Float32Array(MAX * 2) };
    this.geometry = new THREE.BufferGeometry();
    for (const [name, array] of Object.entries(this.data)) this.geometry.setAttribute(name, new THREE.BufferAttribute(array, array.length / MAX).setUsage(THREE.DynamicDrawUsage));
    this.mesh = new THREE.Mesh(this.geometry, material); this.mesh.frustumCulled = false; this.n = 0;
  }
  begin() { this.n = 0; }
  end() { this.geometry.setDrawRange(0, this.n); for (const name in this.data) this.geometry.attributes[name].needsUpdate = true; }
  vertex(p, uv, a, b, kind, alpha) {
    const i = this.n++, d = this.data; if (i >= MAX) throw new Error('soup is full');
    d.position[i * 3] = p[0]; d.position[i * 3 + 1] = -p[1]; d.position[i * 3 + 2] = p[2];
    d.aUV.set(uv, i * 2); d.aA.set(a, i * 4); d.aB.set(b, i * 4); d.aK[i * 2] = kind; d.aK[i * 2 + 1] = alpha;
  }
  // Flat quad with a brightness at each end (p0,p1 are one end, p2,p3 the other).
  quad(p0, p1, p2, p3, l0, l1, alpha, clip = 0) {
    for (const [p, l] of [[p0, l0], [p1, l0], [p2, l1], [p1, l0], [p3, l1], [p2, l1]]) this.vertex(p, ZERO2, [l, clip, 0, 0], ZERO4, KIND.flat, alpha);
  }
  // Hairline of constant screen width along a 3D edge.
  line(a, b, width, light, alpha, clip = 0) {
    const s = screen(a), e = screen(b), len = Math.hypot(e[0] - s[0], e[1] - s[1]) || 1, nx = -(e[1] - s[1]) / len * width / 2, ny = (e[0] - s[0]) / len * width / 2;
    const off = (p, k) => { const f = (FOCAL - p[2]) / FOCAL; return [p[0] + nx * k * f, p[1] + ny * k * f, p[2]]; };
    this.quad(off(a, -1), off(a, 1), off(b, -1), off(b, 1), light, light, alpha, clip);
  }
}
const ZERO2 = [0, 0], ZERO4 = [0, 0, 0, 0];
export const screen = (p) => { const k = FOCAL / (FOCAL - p[2]); return [360 + p[0] * k, 450 + p[1] * k]; };
export const mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);

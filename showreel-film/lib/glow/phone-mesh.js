// The body of an ordinary phone as triangles: a rounded slab with polished edges, side keys and a plain camera plate. No maker's design.
export const BODY = { hw: .482, hh: 1, hd: .05, r: .165, chamfer: .017, bezel: .026 };
const TAU = Math.PI * 2;
// Rounded rectangle, anticlockwise, with corners that ease into the straight parts (their bend grows and fades, no sudden start)
function outline(hw, hh, r, per = 26) {
  const P = []; for (let q = 0; q < 4; q++) { const sx = q === 0 || q === 3 ? 1 : -1, sy = q < 2 ? 1 : -1, n = 2.35; for (let i = 0; i <= per; i++) { const a = i / per * Math.PI / 2, c = Math.cos(a) ** (2 / n), s = Math.sin(a) ** (2 / n), [u, v] = q % 2 ? [s, c] : [c, s]; P.push([sx * (hw - r + r * u), sy * (hh - r + r * v), sx, sy, a, q % 2]); } }
  return P.map(([x, y, sx, sy, a, odd]) => { const e = 2 - 2 / 2.35, c = Math.cos(a) ** e, s = Math.sin(a) ** e, l = Math.hypot(c, s) || 1, [u, v] = odd ? [s, c] : [c, s]; return [x, y, sx * u / l, sy * v / l]; });
}
// Side profile from front to back: [inset from the edge, height z, normal outward, normal forward]
const profile = (hd, ch, n = 9) => { const P = []; for (let i = 0; i <= n; i++) { const a = Math.PI / 2 * (1 - i / n); P.push([ch * (1 - Math.cos(a)), hd - ch + ch * Math.sin(a), Math.cos(a), Math.sin(a)]); } for (let i = 1; i < 6; i++) P.push([-.0012 * Math.sin(Math.PI * i / 6), (hd - ch) * (1 - i / 3), 1, .05 * Math.cos(Math.PI * i / 6)]); for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 * i / n; P.push([ch * (1 - Math.cos(a)), -hd + ch + ch * Math.sin(a), Math.cos(a), Math.sin(a)]); } return P; };
export function buildPhone({ hw, hh, hd, r, chamfer } = BODY) {
  const v = [], idx = []; // 7 floats: place, normal, part (0 metal, 1 front glass, 2 back, 3 key, 4 lens)
  const sweep = (loop, prof, map, part) => { const base = v.length / 7, n = loop.length, m = prof.length; for (const [x, y, nx, ny] of loop) for (const [ins, z, a, b] of prof) v.push(...map([x - nx * ins, y - ny * ins, z], [nx * a, ny * a, b]), part); for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const p = base + i * m + j, q = base + ((i + 1) % n) * m + j; idx.push(p, q, p + 1, q, q + 1, p + 1); } };
  const cap = (loop, inset, z, up, map, part) => { const base = v.length / 7; v.push(...map([0, 0, z], [0, 0, up]), part); for (const [x, y, nx, ny] of loop) v.push(...map([x - nx * inset, y - ny * inset, z], [0, 0, up]), part); for (let i = 0; i < loop.length; i++) idx.push(base, base + 1 + i, base + 1 + (i + 1) % loop.length); };
  const same = (p, n) => [...p, ...n], L = outline(hw, hh, r); sweep(L, profile(hd, chamfer), same, 0); cap(L, chamfer, hd, 1, same, 1); cap(L, chamfer, -hd, -1, same, 2);
  for (const k of KEYS) { // each key is a small slab lying on the side wall
    const K = outline(k.half, .0165, .0163, 12), side = k.side, map = ([a, b, z], [na, nb, nz]) => [side * (hw + z), k.y - side * a, b, side * nz, -side * na, nb]; sweep(K, [...profile(.0125, .0042, 6)].slice(0, 9), map, 3); cap(K, .0042, .0125, 1, map, 3);
  }
  const plate = outline(.17, .17, .1).map(([x, y, a, b]) => [x + .235, y + .74, a, b]), back = ([x, y, z], [a, b, c]) => [x, y, -hd - z, a, b, -c]; sweep(plate, profile(.02, .008, 5).slice(0, 8), back, 2); { const base = v.length / 7, c = [.235, .74]; v.push(...c, -hd - .02, 0, 0, -1, 2); for (const [x, y, a, b] of plate) v.push(x - a * .008, y - b * .008, -hd - .02, 0, 0, -1, 2); for (let i = 0; i < plate.length; i++) idx.push(base, base + 1 + i, base + 1 + (i + 1) % plate.length); }
  for (const [cx, cy] of [[.165, .81], [.305, .67]]) { const ring = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * TAU; return [cx + .056 * Math.cos(a), cy + .056 * Math.sin(a), Math.cos(a), Math.sin(a)]; }); sweep(ring, profile(.034, .008, 5).slice(0, 8), back, 0); const base = v.length / 7; v.push(cx, cy, -hd - .033, 0, 0, -1, 4); for (const [x, y, a, b] of ring) v.push(x - a * .008, y - b * .008, -hd - .033, 0, 0, -1, 4); for (let i = 0; i < 40; i++) idx.push(base, base + 1 + i, base + 1 + (i + 1) % 40); }
  return { vertices: new Float32Array(v), indices: new Uint32Array(idx) };
}
// side -1 is the viewer's left when the screen faces you. half: half length along the phone.
export const KEYS = [{ side: -1, y: .62, half: .036 }, { side: -1, y: .43, half: .075 }, { side: -1, y: .235, half: .075 }, { side: 1, y: .34, half: .11 }];

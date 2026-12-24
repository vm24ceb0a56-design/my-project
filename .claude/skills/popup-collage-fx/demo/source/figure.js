// A small jointed figure made of tapered limbs. It is only ever seen as an outline, so its poses matter more than its surface.
export function body(T) {
  const M = new T.MeshStandardMaterial({ color: '#2b2d33', roughness: .6 }), root = new T.Group(), J = {}, up = Math.PI / 2;
  const ball = (p, r, x = 0, y = 0, z = 0, s = [1, 1, 1]) => { const o = new T.Mesh(new T.SphereGeometry(r, 32, 24), M); o.position.set(x, y, z); o.scale.set(...s); p.add(o); return o; };
  const limb = (p, name, at, len, r0, r1) => { const g = J[name] = new T.Group(); g.position.set(...at); p.add(g); const c = new T.Mesh(new T.CylinderGeometry(r0, r1, len, 28), M); c.position.y = -len / 2; g.add(c); ball(g, r0); ball(g, r1, 0, -len); return g; };
  const hip = J.hip = new T.Group(); root.add(hip); ball(hip, .125, 0, 0, 0, [1.12, .8, .82]); const chest = J.chest = new T.Group(); hip.add(chest); const t = new T.Mesh(new T.CylinderGeometry(.165, .115, .42, 32), M); t.position.y = .24; t.scale.z = .68; chest.add(t); ball(chest, .17, 0, .43, 0, [1.12, .5, .7]); ball(chest, .05, 0, .55, 0, [1, 1.5, 1]); const head = J.head = new T.Group(); head.position.y = .6; chest.add(head); ball(head, .105, 0, .11, .01, [.86, 1.12, .98]);
  for (const s of [-1, 1]) { const k = s < 0 ? 'L' : 'R', ua = limb(chest, 'arm' + k, [s * .19, .44, 0], .28, .052, .042), fa = limb(ua, 'elbow' + k, [0, -.28, 0], .25, .041, .028); ball(fa, .036, 0, -.3, .005, [.75, 1.35, .6]); const th = limb(hip, 'leg' + k, [s * .085, -.03, 0], .43, .085, .056), sh = limb(th, 'knee' + k, [0, -.43, 0], .42, .055, .034); const f = J['foot' + k] = new T.Group(); f.position.y = -.43; sh.add(f); ball(f, .045, 0, -.02, .06, [.8, .7, 2.1]); }
  return { root, J };
}
const mix = (a, b, k) => a + (b - a) * k;
export function pose({ root, J }, kind, t) {
  for (const k in J) J[k].rotation.set(0, 0, 0); root.rotation.set(0, 0, 0); root.position.set(0, .02, 0);
  if (kind === 'run') { // one stride every 0.62 s, seen from the side
    root.rotation.y = up2; const a = t / .62 * 2 * Math.PI; root.position.y = .04 + .035 * Math.cos(2 * a + .6); J.chest.rotation.set(.2, .16 * Math.sin(a), 0); J.head.rotation.x = -.12;
    for (const [k, p] of [['L', 0], ['R', Math.PI]]) { const s = Math.sin(a + p), c = Math.cos(a + p); J['leg' + k].rotation.x = -.25 - .82 * s; J['knee' + k].rotation.x = .28 + 1.35 * Math.max(0, mix(.2, 1, (c + 1) / 2) - .18 * s) ** 1.3; J['foot' + k].rotation.x = .3 + .3 * c; J['arm' + k].rotation.x = .1 + .85 * s; J['elbow' + k].rotation.x = -1.45 - .25 * s; }
  } else if (kind === 'fall') { // weightless, arms and legs apart
    const s = Math.sin(t * 2.1), c = Math.cos(t * 1.7); root.rotation.set(.12 * s, .3 + .2 * c, .1 * s); J.chest.rotation.set(-.12, 0, .06 * c); J.head.rotation.x = .1; J.armL.rotation.set(.15, 0, -1.02 - .14 * s); J.armR.rotation.set(-.1, 0, 1.12 + .12 * c); J.elbowL.rotation.set(-.3, 0, -.5); J.elbowR.rotation.set(-.35, 0, .42); J.legL.rotation.set(-.16 - .1 * c, 0, -.36); J.legR.rotation.set(.12, 0, .32 + .06 * s); J.kneeL.rotation.x = .32; J.kneeR.rotation.x = .62 + .14 * s; J.footL.rotation.x = J.footR.rotation.x = .7;
  } else { J.armL.rotation.z = -.16; J.armR.rotation.z = .16; J.elbowL.rotation.x = J.elbowR.rotation.x = -.16; J.legL.rotation.z = -.075; J.legR.rotation.z = .075; J.chest.rotation.z = .015 * Math.sin(t * 2); }
}
const up2 = Math.PI / 2;

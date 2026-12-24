// The same slash inside a three.js scene. Pass your own THREE, add `group` to the scene, call show() before every render.
import { PARTS, layersOf } from './slash.js';
export function threeSlashes(THREE, most = 3) { // most: how many slashes can be on screen at once
  const group = new THREE.Group(), blank = new THREE.DataTexture(new Uint8Array(4), 1, 1), pool = {}, matrix = new THREE.Matrix4(), head = 'precision highp float;precision highp int;\n'; blank.needsUpdate = true; group.frustumCulled = false;
  for (const [name, [vertexShader, fragmentShader, make]] of Object.entries(PARTS)) {
    const { data, size, index } = make(), geometry = new THREE.BufferGeometry(); geometry.setAttribute('a', new THREE.BufferAttribute(data, size)); geometry.setIndex(new THREE.BufferAttribute(index, 1));
    pool[name] = Array.from({ length: most * (name === 'arc' ? 2 : 1) }, () => {
      const material = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: head + vertexShader, fragmentShader: head + fragmentShader, uniforms: { fog: { value: blank }, fogZ: { value: blank }, res: { value: [1, 1] } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
      const mesh = new THREE.Mesh(geometry, material); mesh.frustumCulled = false; group.add(mesh); return mesh;
    });
  }
  return { group, // list: [[slash, age], ...]; camera: the scene's camera with its matrices up to date
    show(list, camera, { aspect = 16 / 9, order = 3, ...options } = {}) {
      group.children.forEach((m) => { m.visible = false; }); matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); const used = {}, eye = camera.position.toArray(); let n = 0;
      for (const [s, age] of list) for (const { mesh, uniforms } of layersOf(s, age, { matrix, eye, aspect }, options)) {
        const m = pool[mesh][used[mesh] = (used[mesh] ?? -1) + 1]; if (!m) continue; m.visible = true; m.renderOrder = order + n++ * .01;
        for (const [k, value] of Object.entries(uniforms)) if (m.material.uniforms[k]) m.material.uniforms[k].value = value; else { m.material.uniforms[k] = { value }; m.material.uniformsNeedUpdate = true; }
      }
    } };
}

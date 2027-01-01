// Original source material for the demo: products, a clay mannequin, figures, hands, city lights, water. No photos, no real people.
// window.shoot(name, t) draws one picture; make.mjs saves them. The mannequin comes from fashion-fx/ in this repository.
const REPO = '/', real = window.fetch; window.fetch = (u, o) => real(u === 'assets/head.bin' ? REPO + 'fashion-fx/assets/head.bin' : u, o);
const { T, loadHead, makeFigure, makeWatch, makeLights } = await import(REPO + 'fashion-fx/model.js');
import { products } from './products.js';
import { body, pose } from './figure.js';
import { HANDS, CITY, WATER } from './shaders.js';
const col = (h) => new T.Color(h);
let R, scene, cam, light, fig, watch, prod, man, floor, quad, qcam, W, H;

export async function init(cv) {
  W = cv.width; H = cv.height; R = new T.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping;
  scene = new T.Scene(); cam = new T.PerspectiveCamera(30, W / H, .05, 60); light = makeLights(scene, R);
  fig = makeFigure(await loadHead()); watch = makeWatch(fig.M); prod = products(T); man = body(T); scene.add(fig.fig, watch.w, man.root, ...Object.values(prod));
  floor = new T.Mesh(new T.PlaneGeometry(40, 40), new T.MeshStandardMaterial({ color: '#d9dad6', roughness: .95 })); floor.receiveShadow = true; scene.add(floor);
  quad = new T.Scene(); qcam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.add(new T.Mesh(new T.PlaneGeometry(2, 2)));
}
const hide = () => { for (const o of [fig.fig, watch.w, man.root, floor, ...Object.values(prod)]) o.visible = false; };
function shader(frag, t) { const m = quad.children[0]; m.material = new T.ShaderMaterial({ uniforms: { t: { value: t }, r: { value: [W, H] } }, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: frag }); R.render(quad, qcam); }

window.shoot = (name, t = 0) => {
  if (name === 'hands') return shader(HANDS, t); if (name === 'city') return shader(CITY, t); if (name === 'water') return shader(WATER, t);
  hide(); scene.background = col('#d9dad6'); R.toneMappingExposure = 1;
  const kind = name.split('_')[0];
  if (kind === 'head') { // head_left, head_right, head_front, head_turn
    const yaw = { head_left: -Math.PI / 2, head_right: Math.PI / 2, head_front: -.12, head_turn: Math.PI / 2 - 1.9 * (1 - Math.cos(Math.PI * Math.min(1, t / 1.8))) / 2 }[name]; fig.fig.visible = true; fig.outfit('B'); fig.visor.visible = false; fig.fig.position.set(0, 0, 0); fig.fig.rotation.set(0, yaw, 0); fig.head.rotation.set(.02, 0, 0);
    fig.fig.traverse((o) => { if (o.material === fig.M.knit) o.visible = false; }); scene.background = col(name === 'head_front' ? '#b9bcbf' : '#c3c6c8');
    const side = name === 'head_right' ? 1 : -1; cam.fov = 26; cam.position.set(0, .62, 3.1); cam.up.set(0, 1, 0); cam.lookAt(0, .56, 0); light({ key: 6.5, keyAt: [side * 3, 1.5, 1.2], rimL: 1.6, rimR: 1.2, env: .22 });
  } else if (kind === 'man') { // man_run, man_fall, man_stand
    man.root.visible = true; scene.background = col('#e4e4e2'); pose(man, name.slice(4), t); cam.fov = 24; cam.position.set(name === 'man_run' ? 0 : .6, .1, 6.2); cam.up.set(0, 1, 0); cam.lookAt(0, 0, 0); light({ key: 4, env: .5 });
  } else { // a product seen from above on a sheet
    const o = name === 'watch' ? watch.w : prod[name]; if (!o) throw new Error('no scene ' + name); o.visible = true; floor.visible = true; floor.position.set(0, 0, name === 'watch' ? -.8 : -.16); if (name === 'watch') { o.position.set(0, 0, 0); o.scale.setScalar(1); watch.set(8); }
    cam.fov = 18; cam.position.set(0, 0, 6.4); cam.up.set(0, 1, 0); cam.lookAt(0, 0, 0); light({ key: 4.6, keyAt: [-2.6, 2.4, 3.4], rimL: .6, rimR: .6, env: .75 });
  }
  cam.aspect = W / H; cam.updateProjectionMatrix(); R.render(scene, cam);
};

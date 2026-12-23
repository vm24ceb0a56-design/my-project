// The "edit": shutter accumulation in linear light, then one pass with every optical effect.
import { T } from './model.js';
export const W = 1920, H = 1080;
const V = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function makePost(R, scene) {
  const rt = (w, h, samples = 0) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples }), full = rt(W, H, 4), half = rt(W / 2, H / 2, 2);
  const pool = [rt(W, H), rt(W, H), rt(W, H)], qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; qs.add(quad);
  const add = new T.ShaderMaterial({ uniforms: { s: { value: null }, k: { value: 1 } }, vertexShader: V, fragmentShader: 'uniform sampler2D s;uniform float k;varying vec2 v;void main(){gl_FragColor=min(texture2D(s,v),vec4(12.))*k;}', blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor, depthTest: false, depthWrite: false });
  const U = { s: null, s2: null, bg0: new T.Vector3(1, 1, 1), bg1: new T.Vector3(1, 1, 1), bgAt: new T.Vector3(.5, .5, .8), bgA: 1, mask: 0, barrel: 0, ca: 0, zoom: 1, off: new T.Vector2(), dir: new T.Vector2(), expo: 1, con: 1.15, bri: 0, sat: 0, inv: 0, circ: new T.Vector3(.5, .5, 0), flash: 0, grain: .035, seed: 0, tones: 0, tint: new T.Vector3(1, 1, 1), line: 0, boil: 0, lineC: new T.Vector3(1, 1, 1), warp: 0 };
  const fx = new T.ShaderMaterial({ uniforms: Object.fromEntries(Object.entries(U).map(([k, v]) => [k, { value: v }])), vertexShader: V, transparent: true, blending: T.NoBlending, depthTest: false, depthWrite: false, fragmentShader: `
    uniform sampler2D s,s2;uniform vec3 bg0,bg1,bgAt,circ,tint,lineC;uniform vec2 off,dir;uniform float bgA,mask,barrel,ca,zoom,expo,con,bri,sat,inv,flash,grain,seed,tones,line,boil,warp;varying vec2 v;
    float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    vec2 lens(vec2 u,float k){vec2 c=(u-.5)*vec2(1.7778,1.);float r=dot(c,c),m=1.0401;c*=(1.+k*r)/(1.+max(k,0.)*m);return c/vec2(1.7778,1.)/zoom+.5-off;}
    vec4 S(vec2 u){vec4 c=texture2D(s,u);float e=step(0.,u.x)*step(u.x,1.)*step(u.y,1.);return c*e;}
    vec3 bg(vec2 u){vec2 d=(u-bgAt.xy)*vec2(1.7778,1.);return mix(bg0,bg1,smoothstep(0.,bgAt.z,length(d)));}
    vec4 at(vec2 u){vec4 c=S(u);if(mask>.5){vec4 qq=texture2D(s2,u);vec3 q=qq.rgb+(mask>1.5?1.7:0.)*(1.-qq.a);float a=mask>1.5?1.-c.a:c.a;return vec4(q*a+bg(u)*(1.-a),1.);}return vec4(c.rgb+bg(u)*bgA*(1.-c.a),mix(c.a,1.,bgA));}
    vec4 blur(vec2 u){if(dot(dir,dir)<1e-7)return at(u);vec4 t=vec4(0.);float j=h(gl_FragCoord.xy+seed*17.);for(int i=0;i<28;i++){t+=at(u+dir*((float(i)+j)/28.-.5));}return t/28.;}
    vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec2 u=v;if(warp>0.)u+=(vec2(n(v*vec2(14,8)+seed*3.1),n(v*vec2(14,8)+seed*5.7+40.))-.5)*warp;
      vec4 c;if(ca>0.){vec4 a=blur(lens(u,barrel*(1.-ca))),b=blur(lens(u,barrel)),d=blur(lens(u,barrel*(1.+ca)));c=vec4(a.r,b.g,d.b,max(a.a,max(b.a,d.a)));}else c=blur(lens(u,barrel));
      float al=c.a;vec3 x=al>0.?c.rgb/max(al,1e-3):vec3(0.);x=aces(x*expo);x=pow(x,vec3(1./2.2));
      if(sat<1.){float y=dot(x,vec3(.3,.59,.11));vec3 gg=vec3(y);if(ca>0.)gg=mix(vec3(y),x,.75);x=mix(gg,x,sat);}
      x=clamp((x-.5)*con+.5+bri,0.,1.);if(tones>0.)x=floor(x*tones+.5)/tones;x*=tint;
      float iv=inv;if(circ.z>0.){vec2 d=(v-circ.xy)*vec2(1.7778,1.);iv=abs(iv-smoothstep(circ.z+.0012,circ.z-.0012,length(d)));}x=mix(x,1.-x,iv);
      x+=(h(gl_FragCoord.xy+seed*31.)-.5)*grain;x=clamp(x+flash,0.,1.);
      if(line>0.){float m=0.;vec2 j=(vec2(n(v*vec2(30,17)+seed*7.),n(v*vec2(30,17)+seed*9.+9.))-.5)*boil;vec2 w=lens(u+j,barrel);for(int i=0;i<24;i++){float a=float(i)*.2618;m=max(m,S(w+vec2(cos(a),sin(a)*1.7778)*line).a);}m=smoothstep(.35,.65,m);float k=smoothstep(.3,.7,al);x=mix(lineC,x,k);al=max(k,m);}
      gl_FragColor=vec4(x*al,al);}` });
  const pass = (m, target) => { quad.material = m; R.setRenderTarget(target); R.render(qs, qc); };
  // expose(slot, set, {n, w}): set(k) poses the scene for shutter position k in 0..1; the samples add up in linear light
  function expose(slot, set, { n = 1, w = () => 1, lo = n > 6 } = {}) {
    const out = pool[slot], src = lo ? half : full; let sum = 0; for (let i = 0; i < n; i++) sum += w((i + .5) / n);
    R.setClearColor(0, 0); R.autoClear = true; if (n === 1) { set(.5, 0); }
    R.setRenderTarget(out); R.clear();
    for (let i = 0; i < n; i++) { if (n > 1) set((i + .5) / n, i); R.setRenderTarget(src); R.clear(); R.render(scene.s, scene.cam); add.uniforms.s.value = src.texture; add.uniforms.k.value = w((i + .5) / n) / sum; R.autoClear = false; pass(add, out); R.autoClear = true; }
    return out.texture;
  }
  function grade(tex, o = {}) { // draws to the WebGL canvas and returns it, ready for drawImage
    for (const k in U) { const u = fx.uniforms[k], x = o[k] ?? U[k]; if (Array.isArray(x)) u.value = u.value.clone().set(...x); else u.value = x; }
    fx.uniforms.s.value = tex; fx.uniforms.s2.value = o.s2 || tex; R.setRenderTarget(null); R.setClearColor(0, 0); R.clear(); pass(fx, null); return R.domElement;
  }
  return { expose, grade };
}

// Puts the parts together: background, a picture or word, the smoke over it, slashes, embers, glow, and the way to the screen.
import { program, target, into, picture, use, VERT } from './gl.js';
import { sparkGeometry } from './slash-glsl.js';

const BACK = `in vec2 uv;out vec4 o;uniform vec3 low,high,glow;uniform vec4 lamp;uniform sampler2D pic;uniform vec4 picBox;uniform float aspect,picOn,picPower;
void main(){vec2 p=(uv-.5)*vec2(aspect,1.);float d=length((p-lamp.xy)*vec2(.8,1.));vec3 c=mix(low,high,exp(-dot(p,p)*2.2))+glow*lamp.w*(1./(1.+pow(d/lamp.z,2.)*9.)-.03+40.*exp(-d*d/(lamp.z*lamp.z*.0016)));c=max(c,0.);if(picOn>0.){vec2 q=(p-picBox.xy)/picBox.zw+.5;if(all(greaterThan(q,vec2(0.)))&&all(lessThan(q,vec2(1.)))){vec4 t=texture(pic,q);c=c*(1.-t.a*picOn)+pow(t.rgb,vec3(2.2))*picOn*picPower;}}o=vec4(c,1.);}`;
// The smoke is worked out small; this enlarges it with a smooth curve and gives the skin its crispness back.
const OVER = `in vec2 uv;out vec4 o;uniform sampler2D s;uniform vec2 small;uniform float sharp,power;
vec4 soft(vec2 u){vec2 p=u*small-.5,i=floor(p),f=p-i;vec2 a=f*(-.5+f*(1.-.5*f)),b=1.+f*f*(-2.5+1.5*f),c=f*(.5+f*(2.-1.5*f)),d=f*f*(-.5+.5*f),e=b+c,g=c/e;vec2 u0=(i-.5)/small,u1=(i+.5+g)/small,u2=(i+2.5)/small;
 return max((texture(s,vec2(u1.x,u0.y))*e.x*a.y+(texture(s,vec2(u0.x,u1.y))*a.x+texture(s,u1)*e.x+texture(s,vec2(u2.x,u1.y))*d.x)*e.y+texture(s,vec2(u1.x,u2.y))*e.x*d.y)/(e.x*a.y+(a.x+e.x+d.x)*e.y+e.x*d.y),0.);}
void main(){vec4 c=soft(uv);vec2 e=1.2/small;vec4 b=(texture(s,uv+vec2(e.x,0.))+texture(s,uv-vec2(e.x,0.))+texture(s,uv+vec2(0.,e.y))+texture(s,uv-vec2(0.,e.y)))*.25;c.rgb=clamp(c.rgb+(c.rgb-b.rgb)*sharp,c.rgb*.5,c.rgb*1.6);o=vec4(c.rgb*power,min(c.a,1.));}`;
const DOWN = `in vec2 uv;out vec4 o;uniform sampler2D s;uniform vec2 px;uniform float cut;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;c+=min(texture(s,uv+d*px).rgb,vec3(6.));}c*=.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(cut,cut*2.2+.001,l),1.);}`;
const BLUR = `in vec2 uv;out vec4 o;uniform sampler2D s;uniform vec2 d;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-7;i<=7;i++){float f=float(i),g=exp(-f*f/20.);c+=texture(s,uv+d*f).rgb*g;w+=g;}o=vec4(c/w,1.);}`;
const LAST = `in vec2 uv;out vec4 o;uniform sampler2D s,b0,b1,b2;uniform vec3 bloom;uniform float exposure,grain,frame,aspect,dim;
float h(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec3 c=texture(s,uv).rgb+texture(b0,uv).rgb*bloom.x+texture(b1,uv).rgb*bloom.y+texture(b2,uv).rgb*bloom.z;vec2 p=(uv-.5)*vec2(aspect,1.);c*=exposure*(1.-.3*smoothstep(.45,1.05,length(p)))*dim;c=1.-exp(-c*1.15);c=pow(c,vec3(1./2.2));vec2 g=floor(gl_FragCoord.xy);c+=(h(g+frame*17.3)+h(g*1.3+frame*7.1+31.)-1.)*grain;o=vec4(c,1.);}`;

// Embers drift through the whole room in three depths; near the lens they are large and soft. All of them flicker.
const EMBER_V = `in vec4 a;out vec2 q;out float heat,soft;uniform mat4 m;uniform float t,amount,aspect,rise,seed;uniform vec3 spread;
float r1(float n){return fract(sin(n*91.7+seed*13.1)*43758.5453);}
void main(){float n=a.z,l=6.+7.*r1(n+1.),k=fract(t/l+r1(n+2.)),z=(r1(n+3.)*2.-1.);z=z>0.?z*z*z:z;vec3 p=vec3((r1(n+4.)*2.-1.),0.,z)*spread;p.y=(k-.5)*(1.15+.3*z)*(.7+rise);float w=6.2832*r1(n+5.);p.x+=.07*sin(k*9.+w)+.03*sin(k*23.+w*2.)+.06*t*(r1(n+9.)-.35)*.1;p.z+=.05*cos(k*8.+w);
 float near=smoothstep(.15,.8,z);soft=near;float s=(.0016+.0028*r1(n+6.)*r1(n+6.))*(1.+8.*near);heat=smoothstep(0.,.12,k)*smoothstep(1.,.65,k)*(.55+.45*sin(t*(5.+9.*r1(n+7.))+w)*sin(t*3.1+w*3.))/(1.+9.*near);if(a.w>amount)s=0.;
 q=a.xy;vec4 A=m*vec4(p,1.);float an=w+t*(.8+r1(n+8.)*2.);vec2 c=vec2(a.x,a.y*mix(.45+.4*abs(sin(t*2.+w)),1.,near));c=mat2(cos(an),sin(an),-sin(an),cos(an))*c;gl_Position=A+vec4(c*s/vec2(aspect,1.)*A.w*2.,0.,0.);}`;
const EMBER_F = `in vec2 q;in float heat,soft;out vec4 o;uniform vec3 hot,cool;void main(){float d=length(q),a=mix(smoothstep(1.,.25,d),smoothstep(1.,.82,d)*(.7+.3*d),soft);o=vec4(mix(cool,hot,smoothstep(.3,.9,heat))*a*heat*1.6,0.);}`;

export class Stage {
  constructor(gl, w, h) {
    Object.assign(this, { gl, w, h, scene: target(gl, w, h) }); const P = (f, v = VERT) => program(gl, v, f);
    this.p = { back: P(BACK), over: P(OVER), down: P(DOWN), blur: P(BLUR), last: P(LAST), ember: P(EMBER_F, EMBER_V) };
    this.b = [4, 12, 32].map((k) => [0, 1].map(() => target(gl, Math.ceil(w / k), Math.ceil(h / k)))); this.blank = target(gl, 1, 1).tex;
    const g = sparkGeometry(240), home = gl.getParameter(gl.VERTEX_ARRAY_BINDING); this.home = home; this.ev = gl.createVertexArray(); gl.bindVertexArray(this.ev); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, g.data, gl.STATIC_DRAW); const at = gl.getAttribLocation(this.p.ember.p, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 4, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.index, gl.STATIC_DRAW); this.en = g.index.length; gl.bindVertexArray(home);
  }
  free() { this.scene.free(); this.b.flat().forEach((x) => x.free()); }
  // back: { low, high, glow, lamp: [x, y, radius, power] }; pic: a canvas shown behind the smoke; box: centre x, y, width, height
  begin({ low = [.0005, .0005, .0008], high = [.0016, .0016, .0024], glow = [0, 0, 0], lamp = [0, 0, .5, 0], pic = null, picBox = [0, 0, 16 / 9, 1], picOn = 1, picPower = 1.25 } = {}) {
    if (pic) this.pic = picture(this.gl, pic, this.pic);
    into(this.gl, this.scene, this.p.back, { low, high, glow, lamp, pic: pic ? this.pic : this.blank, picBox, picOn: pic ? picOn : 0, picPower, aspect: this.w / this.h });
  }
  smoke(out, { sharp = .5, power = 1 } = {}) { const { gl } = this; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); into(gl, this.scene, this.p.over, { s: out.list[0], small: [out.w, out.h], sharp, power }); gl.disable(gl.BLEND); }
  embers(t, camera, { amount = 1, hot = [2.6, 1.1, .22], cool = [1.1, .1, .01], spread = [1, .5, .8], rise = .5, seed = 1 } = {}) {
    if (amount <= 0) return; const { gl } = this; gl.bindFramebuffer(gl.FRAMEBUFFER, this.scene.fb); gl.viewport(0, 0, this.w, this.h); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(this.ev); use(gl, this.p.ember, { m: camera.matrix, t, amount, aspect: camera.aspect, hot, cool, spread, rise, seed }); gl.drawElements(gl.TRIANGLES, this.en, gl.UNSIGNED_SHORT, 0); gl.bindVertexArray(this.home); gl.disable(gl.BLEND);
  }
  onto() { const { gl } = this; gl.bindFramebuffer(gl.FRAMEBUFFER, this.scene.fb); gl.viewport(0, 0, this.w, this.h); }
  end({ bloom = [.22, .2, .24], cut = .55, exposure = 1, grain = .016, frame = 0, dim = 1 } = {}) {
    const { gl, p, b } = this; let from = this.scene;
    b.forEach(([x, y], i) => { into(gl, x, p.down, { s: from, px: [.5 / x.w, .5 / x.h], cut: i ? 0 : cut }); into(gl, y, p.blur, { s: x, d: [1.1 / x.w, 0] }); into(gl, x, p.blur, { s: y, d: [0, 1.1 / x.h] }); from = x; });
    into(gl, null, p.last, { s: this.scene, b0: b[0][0], b1: b[1][0], b2: b[2][0], bloom, exposure, grain, frame, aspect: this.w / this.h, dim });
  }
}

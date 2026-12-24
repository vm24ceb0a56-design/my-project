// Shaders and meshes of the slash. GLSL ES 3.00 without the #version line, so they also run in a three.js RawShaderMaterial with glslVersion: GLSL3.
const NOISE = `
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const FRAME = `uniform mat4 m;uniform vec3 at,ax,ay,az;uniform float radius,oval,spiral,start,sweep,width,seed,age;
vec3 arc(float u,float off,float lift,float turn){float a=start+sweep*u+turn,R=radius*(1.+spiral*u)+off;return at+ax*cos(a)*R+ay*sin(a)*R*oval+az*lift;}`;
// how much of a point at distance d from the eye the smoke lets through
const FOG = `uniform sampler2D fog,fogZ;uniform vec2 res;uniform vec3 eye;
float clearTo(vec3 p){vec2 q=gl_FragCoord.xy/res;return 1.-texture(fog,q).a*smoothstep(-.05,.07,length(p-eye)-texture(fogZ,q).r)*.93;}`;

// 1. The arc mesh. a = along, across. The window tail..head runs along the arc; its outline comes to a point at both ends and its bend never jumps.
export const ARC_V = `in vec2 a;out vec2 uv;out float s,wide_;out vec3 P;uniform float head,tail,drift,grow,wide;${FRAME}
void main(){s=a.x;float u=mix(tail,head,s),span=max(head-tail,1e-4);float body=pow(s,1.15)*(1.-s)/.2665;body=mix(body,sin(3.14159*s),.22)*smoothstep(0.,.4,span);float w=width*wide*body*(.75+.25*smoothstep(0.,1.,span));
 P=arc(u,radius*(grow-1.)-w*a.y+width*.12*body,.02*sin(3.14159*s)*a.y,drift);uv=vec2(u,a.y);wide_=w/width;gl_Position=m*vec4(P,1.);}`;

export const ARC_F = `in vec2 uv;in float s,wide_;in vec3 P;out vec4 o;uniform float erode,wind,power,slide,ratio,seed,age;uniform vec3 core,hot,mid,deep,windC;${NOISE}${FOG}
void main(){float v=uv.y,x=uv.x*ratio,k=age*slide; // x is measured in widths of the blade: the UVs are square
 float ends=smoothstep(0.,.16,s)*smoothstep(1.,.93,s);
 // 2. the texture slides along the arc: long brushed streaks, coarse and fine
 float a=n3(vec3(x*.55-k*2.2,v*4.2,seed)),b=n3(vec3(x*.9-k*3.4,v*11.,seed+9.)),c=n3(vec3(x*1.5-k*4.6,v*27.,seed+21.)),st=clamp((a*.36+b*.36+c*.28-.5)*1.45+.5,0.,1.);
 if(wind>0.){float bands=smoothstep(.42,.6,a*.55+b*.45),f=smoothstep(0.,.22,v)*smoothstep(1.,.5,v),al=(.35+.65*bands)*f*smoothstep(0.,.45,s)*smoothstep(1.,.75,s)*smoothstep(erode*1.25-.35,erode*1.25+.05,st+.1)*.5*wind*(1.-erode*erode);al*=clearTo(P);o=vec4(windC*(.7+.9*bands)*al*power,al*.55);return;}
 // 3. erosion: a slow noise eats in from the tail and the inner side, and tears open the grooves between the streaks
 float e=n3(vec3(x*.42-k*1.1,v*2.1,seed+40.))*.6+st*.4,eat=erode*1.05-.12+.34*(1.-s)*(1.-s)+.2*smoothstep(.35,1.,v)*(.4+erode)-.3*ends*(1.-erode);
 float groove=smoothstep(.5,.6,n3(vec3(x*.13-k*.35,v*8.,seed+60.)))*smoothstep(.1,.5,s)*smoothstep(1.,.75,s)*smoothstep(.1,.2,v)*(.55+.45*smoothstep(.0,.4,erode));
 float left=e-eat-groove*.32,al=smoothstep(0.,.045,left);if(al<.003)discard;
 float rim=1.-smoothstep(0.,.07,left);
 // 4. a bright line on the cutting edge, plus the hot fringe where the noise is eating
 float edge=exp(-pow(v/.085,2.))+.35*exp(-v*7.),heat=st*.95+.55*edge+.28*smoothstep(.35,1.,s)-.42*erode-.3*v+.1;
 vec3 q=mix(deep,mid,smoothstep(.12,.34,heat));q=mix(q,hot,smoothstep(.34,.56,heat));q=mix(q,core,smoothstep(.62,.92,heat));q=mix(q,mix(mid,hot,.6),rim*.6);
 al*=smoothstep(0.,.05,v)*smoothstep(1.,.9,v)*smoothstep(0.,.02,s)*smoothstep(1.,.985,s);al*=clearTo(P);o=vec4(q*al*power,al*.9);}`;

// 6. Sparks leave the blade as its head passes, keep circling with it, slow down, swing wide and fall. a = corner, number, chance.
export const SPARK_V = `in vec4 a;out vec2 q;out float hotness,soft;out vec3 P;uniform float swing,aspect,amount;${FRAME}
float r1(float n){return fract(sin(n*127.1+seed*31.7)*43758.5453);}
vec3 way(float k,float life){float n=a.z,u0=pow(r1(n+3.),.8),push_=(.5+1.7*r1(n+11.))*(1.-exp(-life*5.))/5.;float turn=sign(sweep)*push_*1.6;vec3 p=arc(u0,(r1(n+17.)-.25)*life*.32*(1.-.4*life)+(r1(n+5.)-.7)*width*.6,(r1(n+23.)-.5)*.5*life,turn);p.y-=life*life*.13;p.z+=life*.55*r1(n+31.)*r1(n+37.);return p;}
void main(){float n=a.z,u0=pow(r1(n+3.),.8),born=swing*(1.-pow(1.-u0*.96,1./2.6)),life=age-born,full=.3+1.1*r1(n+7.)*r1(n+13.);q=a.xy;hotness=0.;soft=0.;P=vec3(0.);
 if(life<=0.||life>full||a.w>amount){gl_Position=vec4(2.,2.,2.,1.);return;}
 float g=life/full;vec3 p0=way(n,life),p1=way(n,max(0.,life-.028*(1.-.6*g)));P=p0;vec4 A=m*vec4(p0,1.),B=m*vec4(p1,1.);vec2 d=(A.xy/A.w-B.xy/B.w)*vec2(aspect,1.);float L=length(d);d=L>1e-5?d/L:vec2(1.,0.);
 float near=smoothstep(.12,.5,p0.z),sz=(.0014+.003*pow(r1(n+41.),3.))*(1.+1.6*near)*(1.-g*g);soft=near;hotness=(1.-g)*(.65+.35*sin(age*(30.+30.*r1(n+2.))+n))/(1.+5.*near);
 vec2 off=d*(a.x*.5-.5)*(L+sz)+d*sz*a.x*.6+vec2(-d.y,d.x)*a.y*sz;gl_Position=A+vec4(off/vec2(aspect,1.)*A.w,0.,0.);}`;
export const SPARK_F = `in vec2 q;in float hotness,soft;in vec3 P;out vec4 o;uniform vec3 core,hot,mid;uniform float power;${FOG}
void main(){float w=mix(.12,1.,smoothstep(-1.,.7,q.x))*smoothstep(1.,.75,q.x),y=abs(q.y)/max(w,.02),al=mix(smoothstep(1.,.35,y),smoothstep(1.,.8,length(q)),soft);if(al<=0.)discard;vec3 c=mix(mix(mid,hot,smoothstep(.15,.5,hotness)),core,smoothstep(.55,.95,hotness));o=vec4(c*al*min(1.,hotness*2.2)*power*clearTo(P)*1.2,0.);}`;

// 7. The impact flash: a needle of light on the tangent of the ring, with a short cross stroke.
export const FLASH_V = `in vec4 a;out vec2 q;out vec3 P;uniform mat4 m;uniform vec3 p,dir;uniform float aspect,f,size;
void main(){q=a.xy;P=p;vec4 A=m*vec4(p,1.),B=m*vec4(p+dir*.02,1.);vec2 d=normalize((B.xy/B.w-A.xy/A.w)*vec2(aspect,1.));float L=size*2.*(.35+.65*(1.-pow(1.-f,3.)));vec2 o=d*a.x*L+vec2(-d.y,d.x)*a.y*size*.28;gl_Position=vec4((A.xy/A.w+d*f*size*.12/vec2(aspect,1.))+o/vec2(aspect,1.),0.,1.);}`;
export const FLASH_F = `in vec2 q;in vec3 P;out vec4 o;uniform vec3 core,hot;uniform float f,power;
void main(){float x=abs(q.x),y=abs(q.y),k=(1.-f)*(1.-f),w=.07*pow(1.-x,1.5)*(1.-.6*f)+1e-4,line=exp(-pow(y/w,2.))*smoothstep(1.,.6,x),halo=exp(-x*x*22.-y*y*9.)*.3;float star=exp(-pow(x/.012,2.))*exp(-y*y*14.)*.5*(1.-f);vec3 c=mix(hot,core,.75)*(line*2.6+star)+hot*halo;o=vec4(c*k*power*step(x,.999)*smoothstep(1.,.7,y),0.);}`;

export function stripGeometry(n = 200, m = 6) { // square cells along and across
  const data = new Float32Array((n + 1) * (m + 1) * 2), index = new Uint16Array(n * m * 6); let k = 0, e = 0;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { data[k++] = i / n; data[k++] = j / m; }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; index.set([a, b, a + 1, b, b + 1, a + 1], e); e += 6; }
  return { data, size: 2, index };
}
export function sparkGeometry(count) {
  const data = new Float32Array(count * 16), index = new Uint16Array(count * 6);
  for (let i = 0; i < count; i++) { [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y], j) => data.set([x, y, i, (i + .5) / count], i * 16 + j * 4)); const v = i * 4; index.set([v, v + 1, v + 2, v, v + 2, v + 3], i * 6); }
  return { data, size: 4, index };
}

// Shaders of the smoke. World: y up, the frame is 1 high at z = 0, the eye sits in front on +z.
const HASH = `
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 gr(ivec3 c,int n,int s){c=(c%n+n)%n;return vec3(pcg(uvec3(c)+uvec3(s*131,s*17,s*57)))/2147483648.-1.;}
// gradient noise that repeats after n cells
float gn(vec3 p,int n,int s){p*=float(n);ivec3 i=ivec3(floor(p));vec3 f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
#define G(a,b,c) dot(gr(i+ivec3(a,b,c),n,s),f-vec3(a,b,c))
return mix(mix(mix(G(0,0,0),G(1,0,0),u.x),mix(G(0,1,0),G(1,1,0),u.x),u.y),mix(mix(G(0,0,1),G(1,0,1),u.x),mix(G(0,1,1),G(1,1,1),u.x),u.y),u.z);}`;

// Baked once: a swirling velocity field without sources (the curl of a noise), so whatever it carries folds instead of piling up.
export const FLOW = `in vec2 uv;out vec4 o;uniform float slice;uniform int seed;${HASH}
vec3 pot(vec3 p){return vec3(gn(p,3,seed+1),gn(p,3,seed+2),gn(p,3,seed+3))+.42*vec3(gn(p,7,seed+4),gn(p,7,seed+5),gn(p,7,seed+6));}
void main(){vec3 p=vec3(uv,slice);float e=.012;vec3 a=pot(p+vec3(e,0,0))-pot(p-vec3(e,0,0)),b=pot(p+vec3(0,e,0))-pot(p-vec3(0,e,0)),c=pot(p+vec3(0,0,e))-pot(p-vec3(0,0,e));
o=vec4(vec3(b.z-c.y,c.x-a.z,a.y-b.x)/(2.*e)*.18,1.);}`;

// Baked once: the texture of the smoke. |noise| gives round lobes with sharp creases between them; carrying it through the flow rolls the lobes into curls.
export const CURLS = `in vec2 uv;out vec4 o;uniform float slice;uniform int seed;uniform sampler3D flow;${HASH}
float lobes(vec3 p,int n,int s){float a=0.,w=.58,z=0.;for(int i=0;i<3;i++){float g=gn(p,n,s+i);a+=w*min(1.,(sqrt(g*g+.0035)-.04)*1.75);z+=w;w*=.42;n*=2;}return a/z;}
void main(){vec3 p=vec3(uv,slice),q=p,r=p;for(int i=0;i<7;i++)q-=texture(flow,q).xyz*.0055;r=q;for(int i=0;i<7;i++)r-=texture(flow,r*2.+.37).xyz*.0042;
o=vec4(lobes(q,4,seed+20),lobes(r,7,seed+30),gn(q,3,seed+40)*.5+.5,gn(r,12,seed+50)*.5+.5);}`;

const SHAPES = `
uniform int shape;uniform float size,plump,t;uniform sampler2D mask;uniform vec4 maskBox;
float ell(vec3 p,vec3 r){float k=length(p/r);return (k-1.)*min(r.x,min(r.y,r.z));}
// signed distance to a shape, minus inside. 0 column 1 wave 2 rings 3 burst 4 fountain 5 layers 6 ring 7 cloud 8 mask
float body(vec3 p){float s=size;
 if(shape==0){float w=.27+.05*sin(p.y*5.+t*.3);return max(length(p.xz*vec2(1.,1.15))-w*s,abs(p.y)-.43*s);}
 if(shape==1){float w=sin(p.y*17.+2.2*sin(p.x*3.1-t*.5)+p.x*3.-t*1.1);return max(abs(p.z+.05*w)-.13*s-.05*w,abs(p.y)-.42*s)*.8;}
 if(shape==2){float r=length(p.xy),w=cos((r-t*.05)*32.);return max(abs(p.z)-(.12+.075*w)*s,r-.66*s)*.8;}
 if(shape==3){float a=atan(p.y,p.x)+.12,r=length(p.xy),k=pow(abs(cos(a*2.5)),5.);return min(length(p)-.22*s,length(vec2(r*(1.-pow(k,.2))*1.6,p.z))-.2*s*smoothstep(1.05*s,.05,r));}
 if(shape==4){float y=p.y/s+.5;return max(length(p.xz)-s*(.13+.2*smoothstep(.1,.95,y)+.03*sin(y*13.-t*1.6)),abs(p.y)-.5*s);}
 if(shape==5)return p.y+.32-.12*(s-1.)-.045*sin(p.x*5.+t*.5)-.03*sin(p.x*11.-t*.4);
 if(shape==6)return length(vec2(length(p.xy)-.31*s,p.z))-.135*s;
 if(shape==7)return ell(p,vec3(.52,.3,.26)*s);
 vec2 q=(p.xy-maskBox.xy)/maskBox.zw+.5;float d=(texture(mask,clamp(q,0.,1.)).r-.5)*maskBox.w;d+=length(max(abs(q-.5)-.5,0.)*maskBox.zw);return max(d,abs(p.z)-.05*s)-.018*s;}`;

const N = { push: 4, cut: 4 };
// Every frame: a coarse box of the space that says, for each point, where its smoke came from (xyz) and how deep inside the shape that is (w).
export const GRID = `in vec2 uv;out vec4 o;uniform float slice;uniform vec3 half_;uniform sampler3D flow;uniform vec3 eye;uniform vec4 cutC[${N.cut}];uniform float ragged,swirl,speed,reveal,revealWidth;uniform vec4 push[${N.push}],pushDir[${N.push}];
uniform vec4 cutA[${N.cut}],cutB[${N.cut}];uniform mat3 cutM[${N.cut}];uniform int pushes,cuts;${SHAPES}
void main(){vec3 p=(vec3(uv,slice)*2.-1.)*half_,q=p;float clear=0.;
 // pointer: smoke is dragged along, rolls away to both sides and thins a little. push = x, y, radius, strength; pushDir = drag, how far it opens
 for(int i=0;i<pushes;i++){vec3 d=q-vec3(push[i].xy,.12);d.z*=.55;float r=push[i].z,L=length(d),k=exp(-L*L/(r*r));vec2 m=pushDir[i].xy;q-=d/(L+r*.4)*k*r*.4*push[i].w+vec3(m*k*1.3,0.)-vec3(-m.y,m.x,0.)*(d.x*m.y-d.y*m.x)/max(r*dot(m,m)+1e-4,1e-3)*k*length(m)*.5;clear=max(clear,k*k*pushDir[i].w);}
 // slash: seen from the eye, everything beside the arc is moved away from its line, and the walls roll back. cutA = centre, radius; cutB = first angle, last angle, gap, roll; cutC = oval, spiral, sweep. cutM turns the world into the plane of the arc.
 for(int i=0;i<cuts;i++){vec3 N=vec3(cutM[i][0].z,cutM[i][1].z,cutM[i][2].z),v=q-eye;float dn=dot(v,N);if(abs(dn)<1e-3)continue;vec3 hit=eye+v*(dot(cutA[i].xyz-eye,N)/dn);vec3 a=cutM[i]*(hit-cutA[i].xyz);a.y/=cutC[i].x;
  float r=length(a.xy),an=atan(a.y,a.x),lo=min(cutB[i].x,cutB[i].y),hi=max(cutB[i].x,cutB[i].y),m=(lo+hi)*.5;an-=6.2831853*round((an-m)/6.2831853);float R=cutA[i].w*(1.+cutC[i].y*(an-cutC[i].w)/cutC[i].z),d=r-R+dot(texture(flow,q*1.7+float(i)*.3).xyz,vec3(1.,.7,.4))*cutB[i].z*.4,ends=smoothstep(0.,.75,min(an-lo,hi-an)),g=cutB[i].z*ends*mix(1.15,.3,smoothstep(.2,-.25,q.z));
  if(g>.0005){float wd=max(g,.034),part=g/wd;// a gap thinner than a cell of the box fades instead of narrowing, or it would break into beads
   float k=exp(-pow(d/(wd*2.),2.));vec3 w=(vec3(a.x,a.y*cutC[i].x,0.)/r)*cutM[i];q-=w*d/(abs(d)+wd*.3)*k*g*1.15+vec3(0.,0.,k*g*cutB[i].w);clear=max(clear,part*part*smoothstep(wd*1.35,wd*.25,abs(d)));}}
 vec3 c=q;float T=t*speed;for(int i=0;i<5;i++)c-=texture(flow,c*.62+vec3(.1,-.05*T,.032*T)).xyz*.026*swirl;for(int i=0;i<4;i++)c-=texture(flow,c*1.55+vec3(.5,-.1*T,.07*T)).xyz*.0085*swirl;
 float s=body(q+(c-q)*ragged)-plump;
 if(reveal>0.){// measured where the eye sees the word, before cuts and pushes moved anything; the edge is only uneven outside the letters
  vec2 m=(eye.xy+(p.xy-eye.xy)*eye.z/max(eye.z-p.z,.1)-maskBox.xy)/maskBox.zw+.5;vec2 e=max(abs(m-.5)-.5,0.)*maskBox.zw;float d=(texture(mask,clamp(m,0.,1.)).r-.5)*maskBox.w+length(e);d+=(dot(texture(flow,q*.9+vec3(0.,-.03*t,.2)).xyz,vec3(.7,1.,.5))*revealWidth*.55+dot(texture(flow,q*3.1+vec3(.4,-.05*t,.7)).xyz,vec3(.6,1.,.4))*.022)*smoothstep(0.,.05,d);clear=max(clear,reveal*smoothstep(revealWidth,.0,d));}
 o=vec4(c-p,s+clear*.42);}`;

const DENS = `uniform sampler3D grid,curls;uniform vec3 half_,drift;uniform float rough,detail,scale,density;
// depth inside the smoke, minus outside. Far from the body it answers from the coarse box alone, which is what makes empty space cheap.
float dens(vec3 p,bool fine){vec4 g=texture(grid,p/half_*.5+.5);float far=.46*rough-g.w;if(far<0.)return far-.01;vec3 q=(p+g.xyz)*scale;vec4 a=texture(curls,q*.8+drift);float n=a.r*.95+(a.b-.5)*.5;if(fine)n+=(texture(curls,q*2.1+drift*2.1+.31).g-.3)*detail;return min((n-.33)*rough-g.w,far);}
float cover(float d){d=clamp(d/.1,0.,1.);return d*d*(3.-2.*d);}`;

// Every frame, smaller still: how much of each light reaches a place through the smoke further away.
export const LAMP = `in vec2 uv;out vec4 o;uniform float slice;uniform vec3 keyDir,rimDir;${DENS}
float far_(vec3 p,vec3 l){float s=0.,d=.05;for(int i=0;i<5;i++){s+=cover(dens(p+l*d,false))*d*.55;d*=1.55;}return s*density;}
void main(){vec3 p=(vec3(uv,slice)*2.-1.)*half_;o=vec4(far_(p,keyDir),far_(p,rimDir),0.,1.);}`;

// The picture: march a ray through the box, find the skin of the smoke, light it from two sides, go on until nothing shines through.
export const MARCH = `in vec2 uv;layout(location=0) out vec4 o;layout(location=1) out vec4 z;uniform sampler3D lamp;uniform vec3 eye,keyDir,rimDir,key,rim,shade;uniform mat3 view;uniform float aspect,lens,fade,stepSize;
uniform int glows;uniform vec4 glowP[6];uniform vec3 glowC[6];${DENS}
const vec2 E=vec2(.015,-.015);
vec3 skin(vec3 p,float d){const float e=.017;return normalize(vec3(d-dens(p+vec3(e,0,0),true),d-dens(p+vec3(0,e,0),true),d-dens(p+vec3(0,0,e),true))+vec3(0.,0.,1e-5));}
float bulk(vec3 p){return texture(grid,p/half_*.5+.5).w;}
vec3 side(vec3 p){vec2 e=E*2.6;return normalize(e.xyy*bulk(p+e.xyy)+e.yyx*bulk(p+e.yyx)+e.yxy*bulk(p+e.yxy)+e.xxx*bulk(p+e.xxx)+vec3(0.,0.,1e-5));} // the way the whole body faces here, without the lobes
vec3 tint(vec3 c,float k){return c*k*mix(c/max(max(c.r,c.g),max(c.b,.001)),vec3(1.),smoothstep(0.,.75,k));} // light that has been through smoke is more saturated
float face(vec3 n,vec3 l){float f=clamp(dot(n,l)*.62+.38,0.,1.);return f*f*1.25;}
// what is left of a light after s of smoke. A little leaks far in, so folds go brown before they go black.
float left(float s){return .8*exp(-s*.55)+.2*exp(-s*.1);}
void main(){vec2 f=(uv-.5)*vec2(aspect,1.);vec3 rd=normalize(view*vec3(f,-lens)),a=(-half_-eye)/rd,b=(half_-eye)/rd,lo=min(a,b),hi=max(a,b);float t0=max(max(lo.x,lo.y),max(lo.z,0.)),t1=min(hi.x,min(hi.y,hi.z));o=vec4(0.);z=vec4(9.,0.,0.,1.);if(t1<=t0)return;
 float T=1.,t=t0,st=stepSize,last=t0,zz=0.,zw=0.;int deep=-1;vec3 C=vec3(0.),c=vec3(0.);
 for(int i=0;i<200;i++){vec3 p=eye+rd*t;float d=dens(p,true);if(d<=0.){deep=-1;last=t;t+=clamp(-d*.4,st*.5,.028);if(t>t1)break;continue;}
  if(deep<0){float A=last,B=t;for(int k=0;k<4;k++){float m=(A+B)*.5;if(dens(eye+rd*m,true)>0.)B=m;else A=m;}t=B;deep=0;p=eye+rd*t;d=max(dens(p,true),0.);}
  float al=1.-exp(-cover(d)*density*st);
  {vec3 n=skin(p,d),big=side(p),m=normalize(n*.55+big);vec2 s=texture(lamp,p/half_*.5+.5).rg;float th=1.-cover(d),ao=exp(-d*7.);
   float k=left(s.r+density*(cover(dens(p+keyDir*.014,true))*.014+cover(dens(p+keyDir*.032,true))*.024))*face(normalize(n+big*.35),keyDir)*(1.+.7*th),r=left(s.g)*face(m,rimDir)*(1.+.5*th);
   c=tint(key,k*(.4+.6*ao))+tint(rim,r)+shade*(.35+.65*ao);
   for(int g=0;g<glows;g++){vec3 l=glowP[g].xyz-p;float q=dot(l,l),w=glowP[g].w*glowP[g].w;if(q<w*9.)c+=glowC[g]*face(n,l/sqrt(q))*w/(q+w*.3)*smoothstep(9.,2.,q/w)*(.4+.6*ao);}}
  C+=T*al*c;zz+=T*al*t;zw+=T*al;T*=1.-al;if(T<.035){T=0.;break;}
  deep++;t+=st;if(t>t1)break;}
 float edge=fade>0.?smoothstep(0.,fade,uv.y)*smoothstep(0.,fade,1.-uv.y):1.;
 o=vec4(C,1.-T)*edge;z=vec4(zw>0.?zz/zw:9.,0.,0.,1.);}`;
export const LIMITS = N;

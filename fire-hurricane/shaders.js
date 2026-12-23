export const NOISE = `
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.03+7.)*.3+n3(p*4.1+3.)*.15;}
const vec3 YEL=vec3(1.,.93,.05),AMB=vec3(1.,.69,.04),ORA=vec3(1.,.44,.03),RED=vec3(.9,.16,.06),HOT=vec3(1.,1.,.86);`;

export const QUAD = `varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;

// The room, its light, the halo and the smoke: all in frame space (x from the centre, y up from the floor, 1 = frame height).
export const ROOM = `varying vec2 u;uniform float t,halo,column,warm,smoke,orange,ballR,depth;uniform vec2 ax;uniform vec4 sh;${NOISE}
void main(){vec2 p=(vec2((u.x-.5)*16./9.,u.y-.075)-sh.xy)/sh.z;float x=p.x,y=p.y;
 float edge=.925-.42*(1.-pow(abs(x)/.87,2.));float ceil_=smoothstep(-.003,.003,y-edge);
 float side=smoothstep(.2,.42,x)*.05;vec3 wall=vec3(.268,.266,.276)*(1.+.18*smoothstep(.9,.0,abs(abs(x)-.62))+side-.1*smoothstep(.3,.0,y));
 vec3 cei=mix(vec3(.225,.24,.25),vec3(.18,.19,.2),smoothstep(.45,.95,y));vec3 c=mix(wall,cei,ceil_);
 c*=mix(vec3(1.),vec3(.82,.78,.79),warm);c=mix(c,c*vec3(.72,.7,.71),warm*smoothstep(.35,.95,abs(x)));
 // smoke gathers under the ceiling in long curved streaks
 vec2 q=vec2(atan(x,1.35-y),length(vec2(x,1.35-y)));float s=fb(vec3(q.x*5.,q.y*9.-t*.35,t*.25)),s2=fb(vec3(q.x*3.5+s*2.,q.y*26.,t*.3+9.));
 float sm=smoothstep(-.015,.07,y-edge+.03*s)*(1.-.35*smoothstep(.1,.4,y-edge))*smoothstep(.22,.72,s*.7+s2*.4)*smoke;float lit=exp(-x*x*5.);
 c=mix(c,mix(vec3(.52,.47,.47),vec3(.78,.6,.55),lit),clamp(sm*.85,0.,.85));
 c+=vec3(.2,.1,.09)*warm*exp(-pow((y-.03)/.09,2.))*fb(vec3(x*4.,y*9.,t*.4))*.8;
 // red halo hugging the column
 float d=length(vec2((x-ax.x)/(.25+.07*y),(y<.0?y*3.:0.)));float hv=mix(exp(-pow(y/.16,2.)),1.,step(3.05,t));
 float g=exp(-d*d*mix(.85,.42,smoothstep(3.6,3.9,t)))*halo*hv;if(t<3.05)g=exp(-dot(vec2(x,(y-.03)*1.25),vec2(x,(y-.03)*1.25))/(.017+ballR*ballR*2.5))*halo;
 g*=.6+.8*fb(vec3(x*5.,y*4.-t*1.5,t));c=mix(c,mix(vec3(.78,.13,.14),vec3(.68,.17,.19),smoothstep(3.6,3.9,t)),clamp(g*.8,0.,.8));
 float co=smoothstep(.29,.08,abs(x)+.05*(fb(vec3(x*3.,y*5.-t*.6,t*.7))-.5))*column*smoothstep(-.02,.1,y);co*=1.-.55*ceil_*s;c=mix(c,mix(vec3(.86,.22,.18),vec3(1.,.4,.24),smoothstep(.2,.0,abs(x))),co*.92);
 // the hurricane seen through the ceiling: rough orange rings
 float r=length(vec2(x,(y-.99)*1.1)),ri=fb(vec3(r*22.-t*3.,atan(x,y-.99)*1.6+r*9.,t));float od=smoothstep(.27,.255,r+.03*(ri-.5))*orange;c=mix(c,mix(vec3(.78,.24,.1),vec3(.96,.45,.05),smoothstep(.42,.5,ri)),od*.95);
 // lit haze hangs behind the fire and thins towards the walls
 float hz=fb(vec3(x*2.2-t*.12,y*2.8-t*.22,t*.16))*.65+fb(vec3(x*5.+t*.1,y*6.-t*.4,t*.2+5.))*.35;c=mix(c,vec3(.6,.3,.25),clamp(depth*smoothstep(.3,.68,hz)*exp(-x*x*2.6)*.5,0.,1.));
 if(p.y<0.){float k=clamp(-p.y/.075,0.,1.);float tex=.94+.1*n3(vec3(x*60.,y*400.,2.));vec3 cold=mix(vec3(.72,.72,.71),vec3(.6,.6,.6),k)*tex*(1.-.18*abs(x));
  vec3 wm=mix(vec3(1.,.95,.8),vec3(.93,.78,.5),k)*mix(1.,.72,smoothstep(.3,.95,abs(x)));wm=mix(wm,wm*vec3(.8,.72,.6),k*k);c=mix(cold,wm,warm);c+=vec3(.5,.08,.05)*halo*.35*exp(-x*x*14.)*(1.-warm);}
 gl_FragColor=vec4(c,1.);}`;

export const TUBE_V = `varying vec3 P;varying vec3 N;varying float ang,yy;uniform float t,R,flare,rag,amp,cone;uniform sampler2D axisT;${NOISE}
vec2 ax(float y){return texture2D(axisT,vec2(clamp(y/1.6,0.,1.),.5)).xy;}
// Round coils: two corkscrew swells climb the column, one slow noise keeps them from repeating. Nothing finer, so the outline stays smooth.
float rad(float a,float y){float n=n3(vec3(cos(a-t*3.)*.8,sin(a-t*3.)*.8,y*4.5-t*2.2));
 float coil=.1*sin(y*19.+a-t*7.)+.06*sin(y*34.+a*2.-t*12.+1.7)+.022*sin(y*71.+a*3.-t*17.)+.3*(n-.5);
 float pr=.98+.12*exp(-y*20.)-.14*exp(-pow((y-.2)/.12,2.))+flare*pow(clamp(y/.92,0.,1.4),2.6);return R*pr*(1.+amp*coil)*(1.+rag)*mix(1.,.25+1.1*pow(clamp(1.-y/.6,0.,1.),.8)*(.55+.9*step(.5,fract(y*15.+a*.16-t*9.))),cone);}
void main(){ang=position.x;yy=position.y;float r=rad(ang,yy);vec2 c=ax(yy);vec3 p=vec3(c.x+cos(ang)*r,yy,c.y+sin(ang)*r);float dr=(rad(ang,yy+.01)-r)/.01,da=(rad(ang+.02,yy)-r)/.02/max(r,1e-4);
 N=normalize(vec3(cos(ang)+da*sin(ang),-dr,sin(ang)-da*cos(ang)));P=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;

// Swirl strokes run along a helix (the seam sits at the back, out of sight). Flat tones with soft edges over a round, lit body.
export const TUBE_F = `varying vec3 P;varying vec3 N;varying float ang,yy;uniform float t,R,hot,top,shell,thin;${NOISE}
float cel(float e,float x){float w=max(fwidth(x)*.8,.006);return smoothstep(e-w,e+w,x);}
float two(vec2 q,float z){return n3(vec3(q,z))*.68+n3(vec3(q*vec2(1.7,2.1)+5.,z+3.))*.32;}
void main(){if(yy>top||P.y<0.)discard;vec3 V=normalize(cameraPosition-P);float f=abs(dot(normalize(N),V));
 float fa=ang-1.5708;fa-=6.28319*step(3.14159,fa);float s=fa-t*7.5,v=yy+.03*fa+.012*sin(fa*2.+yy*9.-t*3.);
 float wrap=1.;if(shell>.5){float k=two(vec2(s*.42,v*8.5-t*1.3),7.);wrap=k-.6;if(wrap<0.)discard;}
 if(top<1.5&&yy>top-.25&&two(vec2(s*.8,yy*14.),2.)<(yy-top+.25)*3.2)discard;
 float big=two(vec2(s*.38,v*7.-t*1.6),3.),l1=two(vec2(s*.6,v*44.-t*5.),11.),l2=two(vec2(s*.85,v*84.-t*8.),23.),l3=two(vec2(s*.7,v*62.-t*7.),31.),l4=two(vec2(s*.5,v*110.-t*11.),43.);
 float coil=.5+.5*sin(yy*19.+ang-t*7.);
 vec3 c=mix(mix(AMB,ORA,.3),AMB,smoothstep(.25,.8,f*.65+coil*.35));      // round shading, darker in the folds
 c=mix(c,mix(AMB,YEL,.45),cel(.5,big*.7+coil*.3)*.8);
 c=mix(c,vec3(.97,.5,.02),(1.-cel(.355,l3))*.75*(1.-hot));                 // thin amber creases
 float cut=.575-.05*smoothstep(.2,.9,yy)-.1*hot;c=mix(c,YEL,cel(cut,l1));c=mix(c,vec3(.98,.6,.02),(1.-cel(.37,l4))*.7*(1.-.7*hot));c=mix(c,YEL,cel(.62,l4));
 c=mix(c,vec3(1.,.97,.52),cel(cut+.07,l2)*.8*smoothstep(.35,.7,f));
 float wh=big*.6+l1*.25+.28*f*f;c=mix(c,HOT,smoothstep(.72-.2*hot,.86-.18*hot,wh)*min(1.,.62+hot));
 c=mix(c,YEL,1.-cel(.44+.05*(big-.5),f));                                   // clean outline
 c=mix(YEL,c,cel(.028,wrap));                                                // the outer wraps get the same clean outline
 float low=smoothstep(.75,.1,yy),d1=two(vec2(s*2.1,v*22.-t*3.5),41.),d2=two(vec2(s*4.2,v*44.-t*5.),53.);
 if(f>.4){float th=.8-.07*low+.2*hot;c=mix(c,mix(ORA,RED,cel(th+.03,d1)),cel(th,d1));float tk=.8-.05*low+.2*hot;c=mix(c,vec3(.42,.12,.04),cel(tk,d2));}
 vec3 beam=mix(AMB,HOT,smoothstep(.35,.85,f)*(.4+.6*hot));float str=n3(vec3(ang*7.,yy*2.5-t*3.,2.));beam=mix(mix(vec3(.93,.6,.05),YEL,smoothstep(.36,.42,str)),beam,smoothstep(.12,.4,hot));
 c=mix(c,beam,thin);
 gl_FragColor=vec4(c,1.);}`;

export const STRIP_V = `attribute vec3 col;attribute vec4 st;varying vec3 c;varying vec4 s;void main(){c=col;s=st;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
// st: along 0..1, across -1..1, erosion 0..1 (torn) or below 0 (an unbroken line fading out: -1 = gone), seed
export const STRIP_F = `varying vec3 c;varying vec4 s;uniform float t;${NOISE}
void main(){if(s.z<0.){float q=min(1.,-s.z-.001),a=1.-smoothstep(-.35,.0,q*1.36-.36-(1.-s.x)*.0-.35*(1.-s.x)*q);float core=smoothstep(.75,.1,abs(s.y));vec3 k=mix(c,min(c*1.1+vec3(.02,.12,.12),1.),core*.7);k=mix(k,RED,q*q*.75);gl_FragColor=vec4(k,a);return;}
 float n=fb(vec3(s.x*16.+s.w*7.,s.y*1.6+s.w,s.w*3.)),m=n3(vec3(s.x*9.+s.w,s.y*2.8,s.w*5.+t*3.));float tail=smoothstep(0.,.3,s.x)*smoothstep(1.,.86,s.x);
 if(n<s.z*.92+(1.-tail)*.32*s.z)discard;if(abs(s.y)>.55&&m<.22+.35*(1.-tail))discard;
 vec3 k=mix(c,min(c*1.12+vec3(.0,.1,.03),1.),step(.55,m));gl_FragColor=vec4(k,1.);}`;

export const BIT_F = `varying vec3 c;varying vec4 s;${NOISE}void main(){float d=length(s.xy)+.75*(n3(vec3(s.xy*1.9+s.w*11.,s.w))-.5);if(d>.72-s.z*.7)discard;gl_FragColor=vec4(mix(c,min(c*1.25+vec3(.08,.12,.0),1.),step(d,.34)),1.);}`;

// A scrap of burning paper. c = heat, opacity, softness (out of focus); s.z = how much of it has burnt.
export const ASH_F = `varying vec3 c;varying vec4 s;uniform float t;${NOISE}
void main(){vec2 q=s.xy;float sd=fract(s.w*.137)*40.,n=n3(vec3(q*1.5+sd,sd))-.5,m=n3(vec3(q*4.2+sd,sd+7.))-.5,d=max(abs(q.x)*.92,abs(q.y))*.55+length(q)*.45+.62*n+.2*m;
 float a=1.-smoothstep(.66-c.z*1.25,.66+c.z*.5+fwidth(d),d);if(a<.004)discard;
 float front=fb(vec3(q*1.7+sd,t*.55+sd)),rim=smoothstep(.3,.62,d),vein=1.-smoothstep(.0,.075,abs(front-mix(.38,.6,s.z)));   // the burning edge and the glowing line that eats inward
 float g=clamp(max(rim*(.7+.7*front),max(vein,.62*smoothstep(.62,.36,front+s.z*.3)))+c.z*1.6,0.,1.)*c.x;
 vec3 k=mix(vec3(.13,.06,.055),RED,smoothstep(.04,.3,g));k=mix(k,ORA,smoothstep(.25,.5,g));k=mix(k,YEL,smoothstep(.5,.75,g));k=mix(k,HOT,smoothstep(.8,1.,g)*.7);
 gl_FragColor=vec4(k,a*c.y*mix(1.,.62,step(.2,c.z)));}`;

export const BALL_F = `varying vec3 P;varying vec3 N;varying float ang,yy;uniform float t,hot;${NOISE}
void main(){if(P.y<.002)discard;vec3 n=normalize(N);float f=abs(dot(n,normalize(cameraPosition-P)));float a=fb(n*3.2+vec3(0.,-t*4.,t*2.));vec3 c=mix(AMB,YEL,smoothstep(.4,.43,a));c=mix(c,ORA,smoothstep(.36,.33,a)*.8);c=mix(c,HOT,smoothstep(.62,.66,a+.3*hot*f));c=mix(c,YEL,smoothstep(.45,.3,f));gl_FragColor=vec4(c,1.);}`;
export const BALL_V = `varying vec3 P;varying vec3 N;varying float ang,yy;uniform float t,rough;uniform vec3 size,at;${NOISE}
void main(){vec3 n=normalize(position);float d=1.+rough*(fb(n*2.6+vec3(t*3.,0.,t*5.))-.5);P=at+n*size*d;N=n;ang=0.;yy=P.y;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`;

export const DISC_F = `varying vec2 u;uniform float t,r,lava;${NOISE}
void main(){vec2 p=(u-.5)*2.;float a=atan(p.y,p.x),d=length(p);float n=fb(vec3(cos(a)*9.,sin(a)*9.,d*5.));if(d>.92+.13*(n-.5))discard;float k=fb(vec3(p*9.,t*.8));
 vec3 c=mix(vec3(.1,.03,.03),vec3(.3,.05,.04),smoothstep(.45,.6,k));c=mix(c,YEL,step(.6-.14*lava,k)*step(k,.66)*max(lava,.6*smoothstep(.75,.95,d)));c=mix(c,ORA,lava*step(.5,k)*step(k,.56));gl_FragColor=vec4(c,1.);}`;
export const DISC_V = `varying vec2 u;uniform float r;uniform vec2 at;void main(){u=uv;vec3 p=vec3(at.x+(uv.x-.5)*2.*r,.004,(uv.y-.5)*2.*r);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;

export const BRIGHT = `varying vec2 u;uniform sampler2D s;void main(){vec3 c=texture2D(s,u).rgb;float w=smoothstep(.28,.75,max(c.r-c.b*.75,(c.r+c.g+c.b)/3.-.62));gl_FragColor=vec4(c*w*step(.0,u.y-.0)*mix(.12,1.,smoothstep(.06,.1,u.y)),1.);}`;
export const BLUR = `varying vec2 u;uniform sampler2D s;uniform vec2 d;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-9;i<=9;i++){float f=float(i),g=exp(-f*f/32.);c+=texture2D(s,u+d*f).rgb*g;w+=g;}gl_FragColor=vec4(c/w,1.);}`;
export const FINAL = `varying vec2 u;uniform sampler2D s,b1,b2;uniform float glow,flash,seed,imp,t,depth;uniform vec2 hit;${NOISE}
void main(){vec3 c=texture2D(s,u).rgb,a=texture2D(b1,u).rgb,b=texture2D(b2,u).rgb;vec3 g=a*vec3(1.,.34,.12)*.24+b*vec3(1.,.16,.17)*.95;g*=glow;c=1.-(1.-clamp(c,0.,1.))*(1.-clamp(g,0.,1.));
 // dark smoke close to the lens frames the shot: soft, out of focus, lit on the side that faces the fire
 vec2 fq=vec2((u.x-.5)*1.78,u.y);float fn=fb(vec3(fq.x*1.7-t*.28,fq.y*1.9-t*.1,t*.22)),fm=smoothstep(.42,.95,abs(fq.x)+.55*(fn-.5)+.16*(1.-fq.y)),fr=smoothstep(.0,.5,fm)*(1.-smoothstep(.5,1.,fm));c=mix(c,vec3(.085,.06,.07),fm*depth*.62);c+=vec3(.2,.055,.03)*fr*depth*.5;
 c+=flash*vec3(1.,.75,.4);vec2 q=u-.5;c*=1.-.32*dot(q,q)*1.6;c+=(h3(vec3(gl_FragCoord.xy,seed))-.5)*.018;
 if(imp>.5){ // drawn impact frame: fire as a flat silhouette, focus lines aimed at the hit, one tone against the other
  vec3 o=texture2D(s,u).rgb;float fire=smoothstep(.3,.4,o.r-o.b)*smoothstep(.31,.37,o.g),wht=smoothstep(.56,.66,min(o.r,min(o.g,o.b)))*step(.085,u.y),ink=smoothstep(.77,.72,o.g)*fire;
  vec2 d=(u-hit)*vec2(16./9.,1.);float r=length(d),a=atan(d.y,d.x),z=floor(imp)*7.;float k=n3(vec3(cos(a)*21.,sin(a)*21.,z))*.6+n3(vec3(cos(a)*52.,sin(a)*52.,z+4.))*.4;
  float r0=.2+.22*n3(vec3(cos(a)*9.,sin(a)*9.,z+9.));float ln=smoothstep(0.,.025,k-(.69-.2*smoothstep(r0,1.15,r)))*smoothstep(r0,r0+.05,r);
  float gr=step(u.y,.075);float m=max(fire,wht);
  if(imp<1.5)c=mix(mix(vec3(.02,.015,.02)+gr*.1,vec3(.96),ln*.9),mix(vec3(1.,.98,.92),vec3(.03,.0,.0),ink),m);
  else c=mix(mix(vec3(.86,.84,.8)-gr*.14,vec3(.03,.02,.03),ln),mix(vec3(.04,.01,.02),vec3(.93,.2,.05),ink),m);}
 gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;

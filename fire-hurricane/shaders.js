export const NOISE = `
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.03+7.)*.3+n3(p*4.1+3.)*.15;}
const vec3 YEL=vec3(1.,.93,.05),AMB=vec3(1.,.69,.04),ORA=vec3(1.,.44,.03),RED=vec3(.9,.16,.06),HOT=vec3(1.,1.,.86);`;

export const QUAD = `varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;

// The room, its light, the halo and the smoke: all in frame space (x from the centre, y up from the floor, 1 = frame height).
export const ROOM = `varying vec2 u;uniform float t,halo,column,warm,smoke,orange,ballR;uniform vec2 ax;uniform vec4 sh;${NOISE}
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
 if(p.y<0.){float k=clamp(-p.y/.075,0.,1.);float tex=.94+.1*n3(vec3(x*60.,y*400.,2.));vec3 cold=mix(vec3(.72,.72,.71),vec3(.6,.6,.6),k)*tex*(1.-.18*abs(x));
  vec3 wm=mix(vec3(1.,.95,.8),vec3(.93,.78,.5),k)*mix(1.,.72,smoothstep(.3,.95,abs(x)));wm=mix(wm,wm*vec3(.8,.72,.6),k*k);c=mix(cold,wm,warm);c+=vec3(.5,.08,.05)*halo*.35*exp(-x*x*14.)*(1.-warm);}
 gl_FragColor=vec4(c,1.);}`;

export const TUBE_V = `varying vec3 P;varying vec3 N;varying float ang,yy;uniform float t,R,flare,rag,amp,cone;uniform sampler2D axisT;${NOISE}
vec2 ax(float y){return texture2D(axisT,vec2(clamp(y/1.6,0.,1.),.5)).xy;}
float rad(float a,float y){float s=a-t*7.+y*6.;float n=fb(vec3(cos(s)*1.4,sin(s)*1.4,y*5.-t*2.6));float n2=n3(vec3(cos(s)*3.,sin(s)*3.,y*17.-t*4.));
 float pr=.98+.1*exp(-y*22.)-.14*exp(-pow((y-.2)/.12,2.))+flare*pow(clamp(y/.92,0.,1.4),2.6);return R*pr*(1.+amp*((n-.5)*.75+(n2-.5)*.2))*(1.+rag)*mix(1.,.25+1.1*pow(clamp(1.-y/.6,0.,1.),.8)*(.55+.9*step(.5,fract(y*15.+a*.16-t*9.))),cone);}
void main(){ang=position.x;yy=position.y;float r=rad(ang,yy);vec2 c=ax(yy);vec3 p=vec3(c.x+cos(ang)*r,yy,c.y+sin(ang)*r);float dr=(rad(ang,yy+.02)-r)/.02;N=normalize(vec3(cos(ang),-dr,sin(ang)));P=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;

// Flat cel tones: yellow body, amber bands that wind up the column, white-hot patches, red holes. The silhouette stays pure yellow.
export const TUBE_F = `varying vec3 P;varying vec3 N;varying float ang,yy;uniform float t,R,hot,top,shell,thin;${NOISE}
void main(){if(yy>top||P.y<0.)discard;vec3 V=normalize(cameraPosition-P);float f=abs(dot(normalize(N),V));float s=ang-t*8.5+yy*4.;
 float a=fb(vec3(cos(s)*1.05,sin(s)*1.05,yy*23.-t*3.4)),b=fb(vec3(cos(s+1.)*2.4,sin(s+1.)*2.4,yy*24.-t*4.5+4.)),w=fb(vec3(cos(s*1.)*.9,sin(s)*.9,yy*3.6-t*2.1+20.));
 float edge=f+.35*(b-.5);
 if(shell>.5){float k=fb(vec3(cos(s)*1.6,sin(s)*1.6,yy*15.-t*3.));if(k<.56+.05*sin(yy*30.))discard;gl_FragColor=vec4(mix(YEL,AMB,step(.66,k)),1.);return;}
 if(top<1.5&&yy>top-.25&&b<(yy-top+.25)*3.2)discard;
 // flat amber body; slanted swirl strokes, packed towards the top; a clean yellow outline; small dark dots
 float yt=yy+.42*R*cos(ang)+.02*sin(s*2.),dens=smoothstep(.15,.85,yy)*(1.-.35*smoothstep(0.,.1,R-.13));
 float l1=fb(vec3(cos(s)*.7,sin(s)*.7,yt*44.-t*5.)),l2=fb(vec3(cos(s+2.)*1.1,sin(s+2.)*1.1,yt*78.-t*7.+9.)),big=fb(vec3(cos(s)*.8,sin(s)*.8,yt*8.-t*2.5+3.));
 vec3 c=AMB*vec3(1.,.96,1.);float cut=.615-.13*dens-.12*hot-.3*(big-.5);c=mix(c,YEL,smoothstep(cut,cut+.018,l1));c=mix(c,vec3(1.,.97,.5),smoothstep(cut+.085,cut+.1,l2)*.7);c=mix(c,vec3(.93,.55,.03),smoothstep(.4,.385,l2)*.55*(1.-hot));
 c=mix(c,YEL,smoothstep(.6,.565,f+.22*(b-.5)));
 float wh=smoothstep(.645-.24*hot,.72-.22*hot,w*.75+b*.25+.1*f);c=mix(c,HOT,wh*smoothstep(.45,.75,f)*min(1.,.04+1.6*hot));
 float low=smoothstep(.8,.1,yy),d1=n3(vec3(cos(s)*4.,sin(s)*4.,yy*26.-t*5.)),d2=n3(vec3(cos(s)*6.5,sin(s)*6.5,yy*48.-t*6.+30.));
 if(f>.4){float th=.865-.09*low+.2*hot;c=mix(c,mix(ORA,RED,smoothstep(th,th+.03,d1)),smoothstep(th-.01,th,d1));float tk=.875-.05*low+.2*hot;c=mix(c,vec3(.42,.12,.04),smoothstep(tk,tk+.012,d2));}
 vec3 beam=mix(AMB,HOT,smoothstep(.35,.85,f)*(.4+.6*hot));float str=n3(vec3(ang*7.,yy*2.5-t*3.,2.));beam=mix(mix(vec3(.93,.6,.05),YEL,smoothstep(.36,.42,str)),beam,smoothstep(.12,.4,hot));
 c=mix(c,beam,thin);
 gl_FragColor=vec4(c,1.);}`;

export const STRIP_V = `attribute vec3 col;attribute vec4 st;varying vec3 c;varying vec4 s;void main(){c=col;s=st;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
// st: along 0..1, across -1..1, erosion 0..1, seed
export const STRIP_F = `varying vec3 c;varying vec4 s;uniform float t;${NOISE}
void main(){float n=fb(vec3(s.x*16.+s.w*7.,s.y*1.6+s.w,s.w*3.)),m=n3(vec3(s.x*9.+s.w,s.y*2.8,s.w*5.+t*3.));float tail=smoothstep(0.,.3,s.x)*smoothstep(1.,.86,s.x);
 if(n<s.z*.92+(1.-tail)*.32*s.z)discard;if(abs(s.y)>.55&&m<.22+.35*(1.-tail))discard;
 vec3 k=mix(c,min(c*1.12+vec3(.0,.1,.03),1.),step(.55,m));gl_FragColor=vec4(k,1.);}`;

export const BIT_F = `varying vec3 c;varying vec4 s;${NOISE}void main(){float d=length(s.xy)+.75*(n3(vec3(s.xy*1.9+s.w*11.,s.w))-.5);if(d>.72-s.z*.7)discard;gl_FragColor=vec4(mix(c,min(c*1.25+vec3(.08,.12,.0),1.),step(d,.34)),1.);}`;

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
export const FINAL = `varying vec2 u;uniform sampler2D s,b1,b2;uniform float glow,flash,seed;${NOISE}
void main(){vec3 c=texture2D(s,u).rgb,a=texture2D(b1,u).rgb,b=texture2D(b2,u).rgb;vec3 g=a*vec3(1.,.34,.12)*.24+b*vec3(1.,.16,.17)*.95;g*=glow;c=1.-(1.-clamp(c,0.,1.))*(1.-clamp(g,0.,1.));
 c+=flash*vec3(1.,.75,.4);vec2 q=u-.5;c*=1.-.32*dot(q,q)*1.6;c+=(h3(vec3(gl_FragCoord.xy,seed))-.5)*.018;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;

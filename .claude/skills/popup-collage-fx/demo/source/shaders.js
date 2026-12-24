// Three pictures drawn in a shader: reaching hands, a night street full of lights, a drop on water.
const HEAD = `precision highp float; uniform float t; uniform vec2 r;
float h1(float n){return fract(sin(n*127.1)*43758.5453);} float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+7.;a*=.5;}return s;}
`;
export const HANDS = HEAD + `
float sm(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float cap(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(ra,rb,h);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float finger(vec3 p,vec3 a,float ang,float len,float rad,float curl){vec3 d=vec3(sin(ang),cos(ang),0.);vec3 b=a+d*len*.44;vec3 d2=normalize(vec3(d.xy*cos(curl),sin(curl)));vec3 c=b+d2*len*.32;vec3 d3=normalize(vec3(d.xy*cos(curl*1.9),sin(curl*1.9)));vec3 e=c+d3*len*.25;return sm(sm(cap(p,a,b,rad*1.08,rad*.98),cap(p,b,c,rad*.98,rad*.88),.02),cap(p,c,e,rad*.88,rad*.72),.02);}
float hand(vec3 p,float s,out float sleeve){ // p in hand space: wrist at 0, fingers up +y, thumb side -x
  float w=.5+.5*sin(t*2.6+s*1.3), sp=.8+.35*w, cu=.16+.35*(1.-w);
  vec3 q=p-vec3(0.,.33,0.); float palm=length(max(abs(q)-vec3(.15,.17,.018),0.))-.075; palm=sm(palm,cap(p,vec3(-.09,.12,.03),vec3(-.17,.30,.05),.085,.07),.07);
  float d=palm; d=sm(d,finger(p,vec3(-.155,.55,0.),-.17*sp,.44,.052,cu),.045); d=sm(d,finger(p,vec3(-.055,.58,0.),-.04*sp,.50,.054,cu*.8),.04); d=sm(d,finger(p,vec3(.048,.565,0.),.10*sp,.46,.052,cu*.9),.04); d=sm(d,finger(p,vec3(.145,.52,0.),.27*sp,.37,.045,cu*1.15),.04);
  d=sm(d,finger(p,vec3(-.17,.24,.05),-.86-.16*w,.42,.058,.12+.2*(1.-w)),.075);
  d=sm(d,cap(p,vec3(0.,.16,0.),vec3(0.,-.5,-.05),.115,.13),.1);
  float f=.018*sin(p.y*34.+3.*sin(p.x*7.+p.y*5.))+.012*sin(p.y*61.+p.x*11.); sleeve=cap(p,vec3(0.,-.30,-.02),vec3(.03,-1.6,-.2),.20,.36)+f; return d;}
float map(vec3 p,out float id){ float s=p.x<0.?1.:-1.; p.x=abs(p.x); p-=vec3(.93,-.33,0.); p.x=-p.x; p.xy=rot(-.52+.05*sin(t*2.1+s))*p.xy; p.xz=rot(.35+.12*sin(t*1.7+s*2.))*p.xz; p.x=-p.x; p.x=-p.x; float sl; float d=hand(p,s,sl); id=sl<d?1.:0.; return min(d,sl)*.8;}
void main(){ vec2 u=(gl_FragCoord.xy*2.-r)/r.y; u*=.98; vec3 o=vec3(0.,0.,4.2),d=normalize(vec3(u,-3.8)); float z=2.8,id; bool hit=false; for(int i=0;i<90;i++){float k=map(o+d*z,id);if(k<.0012){hit=true;break;}z+=k;if(z>6.5)break;}
  vec3 c=vec3(.055,.06,.07)*(1.2-.4*length(u)); if(hit){vec3 p=o+d*z;vec2 e=vec2(.002,0.);float j;vec3 n=normalize(vec3(map(p+e.xyy,j)-map(p-e.xyy,j),map(p+e.yxy,j)-map(p-e.yxy,j),map(p+e.yyx,j)-map(p-e.yyx,j)));map(p,id);float k=max(dot(n,normalize(vec3(-.5,.8,.7))),0.),f=pow(1.-max(n.z,0.),2.5);vec3 a=id>.5?vec3(.74,.73,.70):vec3(.66,.60,.55);c=a*(.10+.95*k)+f*.35;}
  gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);}`;
export const CITY = HEAD + `
void main(){ vec2 u=(gl_FragCoord.xy*2.-r)/r.y; vec3 c=vec3(.004,.006,.016)+vec3(.05,.03,.06)*exp(-abs(u.y+.05)*5.);
  for(int i=0;i<7;i++){float k=float(i),z=1.+k*.55; for(int s=0;s<2;s++){float sd=s==0?-1.:1.; float x0=.18+1.5/z*.55; float X=(u.x*sd-x0)*z*3.; if(X>0.){ float b=floor(X*.8+k*3.); float hgt=(.35+.75*h1(b+k*17.+float(s)*31.))*(1.-k*.07); if(u.y*z*.62<hgt&&u.y>-.32/z*1.4){ c*=.35; vec2 g=vec2(X*9.,u.y*z*22.); vec2 id=floor(g),f=fract(g); float on=step(.52,h2(id+k*9.+b)); vec3 w=mix(vec3(1.,.62,.24),vec3(.5,.75,1.),step(.72,h2(id.yx+3.))); c+=w*on*smoothstep(.12,.2,f.x)*smoothstep(.9,.8,f.x)*smoothstep(.2,.3,f.y)*smoothstep(.85,.75,f.y)*(.35+.9*h2(id+7.))/(1.+k*.12); if(h1(b*3.+k)>.55&&abs(X*.8+k*3.-b-.5)<.07&&u.y>-.1)c+=vec3(1.,.1,.35)*1.6*h1(b)+vec3(.05,.9,.9)*1.4*h1(b+2.); }}}}
  float road=step(u.y,-.12); if(road>.5){float z=.12/(-u.y);float x=u.x/(-u.y); c=mix(c,vec3(.012,.014,.022),.8); for(int i=0;i<26;i++){float k=float(i);float lane=(floor(h1(k)*6.)-2.5)*.45;float zz=fract(h1(k+9.)+t*.12*(lane<0.?1.:-1.));float yy=-.12-.9*zz*zz;float xx=lane*(-yy)*1.3;vec3 w=lane<0.?vec3(1.,.93,.8):vec3(1.,.08,.04);float q=(.006+.03*zz*zz);for(int m=0;m<2;m++){vec2 v=u-vec2(xx+(float(m)-.5)*q*3.4,yy);c+=w*(q*q*.55/(dot(v,v)+q*q*.12))*.55;c+=w*.16*exp(-abs(v.x)/q*1.4)*smoothstep(0.,.02,-v.y)*exp(v.y*5.);}} c+=vec3(.6,.35,.15)*.12*fbm(vec2(x*3.,z*30.));}
  c+=vec3(1.,.55,.25)*.25*exp(-dot(u,u)*16.); gl_FragColor=vec4(pow(1.-exp(-c*1.7),vec3(1./2.2)),1.);}`;
export const WATER = HEAD + `
float hgt(vec2 p){float d=length(p);float a=0.;for(int i=0;i<3;i++){float b=float(i)*.62-.5,k=t-b;if(k>0.){float w=k*.95;a+=.022*sin((d-w)*24.)*exp(-pow((d-w)*2.6,2.))*exp(-k*.55)/(1.+d*.8);}}return a+.014*vn(p*3.+t*.5)+.006*vn(p*9.-t*.8);}
void main(){ vec2 u=(gl_FragCoord.xy*2.-r)/r.y; float hy=.38; vec3 c; if(u.y>hy){c=vec3(.18+.25*fbm(u*vec2(1.2,4.)+3.));} else {float z=1./(hy-u.y+.06);vec2 p=vec2(u.x*z,z*1.0-1.75);vec2 e=vec2(.01,0.);vec2 n=vec2(hgt(p+e)-hgt(p-e),hgt(p+e.yx)-hgt(p-e.yx))/.02;float l=.24+.5*(n.y*.9+n.x*.5)+.22*fbm(p*vec2(.7,2.)+t*.1);l+=pow(clamp(.5+n.y*1.2,0.,1.),6.)*1.6;c=vec3(l);}
  c+=.85*exp(-length((u-vec2(.08,.44))*vec2(1.,1.7))*5.5); float fy=.95-1.9*fract(t/1.24+.1)*1.;vec2 v=(u-vec2(0.,max(fy,-.2)))*vec2(1.,.82);if(fy>-.17){float q=length(v);c=mix(c,vec3(.95-.5*smoothstep(.0,.03,q)+.5*exp(-dot(v+.008,v+.008)*9000.)),smoothstep(.034,.03,q));}
  gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;

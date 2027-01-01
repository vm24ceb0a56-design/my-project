// Shaders for the laptop. Part frames: x across, y from the hinge outwards, z = down for the base, = towards the viewer of the screen for the lid.
export const BODY_VERT = `varying vec3 vP,vN,vC; uniform mat3 uCam; uniform float uPart; uniform vec2 uReach; void main(){ vP=position; if(uPart<.5&&vP.y>.3) vP.y+=mix(uReach.x,uReach.y,vP.x+.5); vN=normal; vec4 c=modelViewMatrix*vec4(vP,1.); vC=vec3(c.x,-c.y,-c.z); gl_Position=projectionMatrix*c; }`;
export const BODY_FRAG = `precision highp float; varying vec3 vP,vN,vC; uniform mat3 uCam; uniform float uPart,uSun,uBleach,uOpen,uLit,uLogoOn,uF,uWord,uNavOn,uRim,uSlit,uStage,uPush,uMirror; uniform vec2 uDisc; uniform vec3 uDiscCol,uLidCol,uTop,uEye,uSize; uniform sampler2D uNav,uText,uLogo,uCorona,uRays;
float box(vec2 p,vec2 a,vec2 b,float r){ vec2 c=(a+b)*.5,h=(b-a)*.5,q=abs(p-c)-h+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float hash(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453); }
// corona at stage k: 0-3 eclipse at 330, 340, 350 and 360, 4 the bare sun, 5-8 bleaching at 371-374, 9 white
vec3 stage(float r,float a,float k){ if(k>8.5) return vec3(.992,.988,.992); float row=k<4.?0.:k-3.,ray=k<4.?k:k<5.5?4.:5.; if(k<3.5&&r<.166) row=1.;
  vec3 l=exp(texture2D(uRays,vec2(a/6.28318+.5/240.,(ray+.5)/6.)).rgb*2.3-1.1); float len=r<.235?mix(l.r,l.g,clamp((r-.188)/.047,0.,1.)):mix(l.g,l.b,clamp((r-.235)/.105,0.,1.));
  float s=r<.165?r:.165+(r-.165)/len; return texture2D(uCorona,vec2(((s-.10)/.005+.5)/100.,(row+.5)/6.)).rgb; }
vec3 heat(float r,float a){ float k=floor(uStage); return mix(stage(r,a,k),stage(r,a,min(k+1.,9.)),uStage-k); }
// the site on the screen; p = (x from the left, y from the top) in laptop widths
vec3 site(vec2 p,float soft){
  float in_=smoothstep(soft,-soft,box(p,vec2(.0145+.007*uPush,.0115),vec2(.986-.006*uPush,.548),.012*(1.-uPush))); if(in_<=0.) return vec3(.012,.008,.008);
  vec2 d=p-vec2(.502,.284); vec3 c=heat(length(d),atan(d.y,d.x)); float side=smoothstep(.0,.03,min(p.x-.0145,.986-p.x)); c*=mix(mix(.6,1.,side),1.,uBleach);
  c=mix(c,vec3(.95,.93,.92),texture2D(uNav,vec2(p.x,1.-p.y/uSize.x)).a*.92*uNavOn);
  vec2 e=p-uDisc; float m=smoothstep(soft,-soft,length(e)-.1675); c=mix(c,uDiscCol,m); vec2 t=e/.36+.5; if(all(greaterThan(t,vec2(0)))&&all(lessThan(t,vec2(1)))) c=mix(c,vec3(.965,.955,.95),texture2D(uText,vec2(t.x,1.-t.y)).a*m*uWord);
  return mix(vec3(.012,.008,.008),c,in_); }
// the same screen seen in the matt keys: soft, without the words
vec3 blurred(vec2 p){ vec2 d=p-vec2(.502,.284); vec3 c=heat(sqrt(dot(d,d)+.0016),atan(d.y,d.x)); vec3 dark=max(uDiscCol,mix(vec3(.27,.135,.10),vec3(.13,.13,.15),smoothstep(.85,1.,uSun))); return mix(c,dark,smoothstep(.03,-.03,length(p-uDisc)-.1675)); }
vec3 metal(vec3 n,vec3 tint){ // sides: warm light from the left, cool from the right
  float l=max(dot(n,normalize(vec3(-.95,-.25,-.25))),0.),r=max(dot(n,normalize(vec3(.92,-.2,-.35))),0.),t=max(dot(n,normalize(vec3(0.,-1.,-.25))),0.);
  return tint*.55+vec3(.60,.43,.19)*l*l+vec3(.36,.33,.32)*r*r*r+vec3(.20,.17,.15)*pow(t,3.); }
void main(){
  vec3 n=normalize(uCam*vN),c; if(dot(n,vC)>0.) n=-n; float px=max(fwidth(vP.x),fwidth(vP.y)); vec3 view=normalize(vC); float face=abs(dot(n,view));
  float H=uSize.x,D=uSize.y,shut=smoothstep(326.,323.,uF);
  if(uPart>.5){
    if(vN.z>.9) { vec2 p=vec2(vP.x+.5,H-vP.y); c=site(p,max(px,.0012))*mix(uLit,1.,step(.5,uLit)); float milk=clamp(pow(1.-face,2.2),0.,1.)*(1.-uBleach); c=c*(1.-.5*milk)+vec3(.23,.165,.13)*milk*mix(mix(.45,1.,smoothstep(327.,328.,uF)),1.7-.7*smoothstep(327.,328.,uF),smoothstep(.17,.16,length(p-uDisc)));
      float thin=smoothstep(.013,.005,uRim),e=box(p,vec2(0),vec2(1.,H),.03),rR=smoothstep(-px,px,p.x-(1.-uRim)),rL=smoothstep(px,-px,p.x-uRim*.8),rT=smoothstep(px,-px,p.y-.0045),rc=smoothstep(-px,px,e+.0055);
      vec3 rim=mix(mix(vec3(.25,.185,.125),vec3(.43,.385,.36),smoothstep(.02,.98,p.x)),mix(vec3(.50,.40,.30),vec3(.68,.57,.51),p.x),thin); c=mix(c,rim,max(max(rR,rL),max(rT*.75,rc*step(p.y,H-.03)))*(1.-uBleach*.25)); }
    else if(vN.z<-.9) { c=uLidCol*(1.+.09*(vP.x+vP.y/H-.5)); vec2 t=vec2(vP.x/.4+.5,(vP.y-.306)/.2+.5); if(all(greaterThan(t,vec2(0)))&&all(lessThan(t,vec2(1)))) { vec4 l=texture2D(uLogo,vec2(t.x,1.-t.y)); c=mix(c,l.rgb/max(l.a,.01),l.a*uLogoOn); } }
    else { c=mix(metal(n,vec3(.20,.165,.15)),uLidCol*.85,shut); c+=vec3(.16,.13,.11)*smoothstep(.3,.8,abs(vN.z))*(1.-shut); float turn=smoothstep(323.4,324.6,uF)*smoothstep(328.,326.5,uF); c+=turn*(vec3(.34,.23,.11)*step(vN.x,-.5)+vec3(.36,.33,.31)*step(.5,vN.x)); }
  } else {
    if(vN.z<-.9) {
      vec2 p=vec2(vP.x+.5,vP.y); vec3 warm=mix(vec3(1.12,1.04,.88),vec3(.93,.95,1.),smoothstep(0.,.8,p.x)); c=uTop*mix(warm,vec3(1.),shut);
      float key=smoothstep(px,-px,box(p,vec2(.078,.072),vec2(.936,.397),.006)); key*=smoothstep(325.2,325.8,uF);
      if(key>0.) { vec2 k=(p-vec2(.080,.075))/vec2(.854,.319)*vec2(14.6,6.); float row=floor(k.y); k.x+=mix(.0,.5,mod(row,2.))+row*.13; vec2 q=abs(fract(k)-.5); if(row>4.5&&p.x>.27&&p.x<.62) q.x=0.; float w=max(px*17.,.02); float gap=max(smoothstep(.455-w,.47+w*.3,q.x),smoothstep(.445-w,.47+w*.3,q.y)); c=mix(c,mix(vec3(.078,.049,.041),vec3(.035,.020,.016),gap*.8),key); }
      float pad=abs(box(p,vec2(.335,.42),vec2(.669,.645),.012)); c*=1.-.17*smoothstep(px*1.2+.0006,0.,pad);
      float cup=box(p,vec2(.42,D-.011),vec2(.577,D+.02),.006); c=mix(c,c*.42,smoothstep(px,-px,cup));
      vec3 P=vec3(vP.x,uMirror,-vP.y),r=normalize(P-uEye); float graze=1.-abs(r.y); r.y=-r.y; float s=sin(uOpen),o=cos(uOpen); vec3 m=vec3(0.,o,-s); float t=-dot(m,P)/dot(m,r); vec3 h=P+r*t; float v=dot(h,vec3(0.,-s,-o));
      float inX=.5-abs(h.x),soft=max(fwidth(h.x),.001)*1.2; if(t>0.&&v>0.) { float hit=smoothstep(-soft,soft,inX)*smoothstep(H+soft,H-soft,v); vec2 hp=vec2(h.x+.5,H-v); vec3 R=site(hp,max(soft,.002)); float edge=mix(.2,1.,max(smoothstep(.05,.10,p.y),smoothstep(.09,.05,min(p.x,1.-p.x))));
        vec2 gd=hp-vec2(.5,.284); float glow=exp(-dot(gd,gd*vec2(13.7,7.7)));
        vec3 plate=pow(R,vec3(1.5+.2*uSun))*mix(vec3(.37),vec3(.57,.575,.60),uSun)*edge+mix(vec3(.105,.047,.052)*glow,vec3(.10,.095,.11)*edge,uSun);
        vec3 keys=key>0.?mix(vec3(.13,.058,.045)*glow,blurred(hp)*vec3(.30,.30,.29),uSun):vec3(0);
        c+=mix(plate,keys,key)*hit*uLit; float e=smoothstep(.003+soft,.001,abs(inX-.002))*step(v,H)+smoothstep(.003+soft,.001,abs(H-v-.002))*step(0.,inX); c+=vec3(.10,.09,.08)*min(e,1.)*mix(1.,.3,key)*smoothstep(.6,1.75,uOpen); }
      float lip=vP.y-H*o; float wake=smoothstep(.2,.3,uOpen); c*=mix(1.,mix(.48,1.,smoothstep(-.02,.17,p.y)),wake)*mix(1.,mix(.55,1.,smoothstep(.38,.64,p.y)),wake*smoothstep(.6,.35,uOpen)); c+=vec3(.40,.10,.03)*uSlit*exp(-max(lip,0.)*22.)*exp(-pow((p.x-.56)/.17,2.)); c*=1.-.6*shut*exp(-max(lip,0.)*95.)*step(uOpen,.3); c+=vec3(.10,.08,.06)*smoothstep(.007,.003,min(p.x,1.-p.x))*(1.-shut);
    } else { c=mix(metal(n,vec3(.26,.22,.20)),uTop*.95,shut*.75); float up=smoothstep(.75,.35,vP.z/uSize.z); c*=mix(.8,1.15,up); c+=vec3(.42,.40,.38)*smoothstep(.45,.62,vN.x)*smoothstep(D-.06,D-.01,vP.y)*(1.-shut); c+=(vN.x<-.2?vec3(.42,.32,.20):vec3(.17,.145,.12))*smoothstep(.25,.75,-vN.z)*(1.-shut*.8); 
      if(vN.x<-.9&&vP.y<.3) { float port=min(min(box(vec2(vP.y,vP.z),vec2(.03,.009),vec2(.06,.017),.004),box(vec2(vP.y,vP.z),vec2(.10,.010),vec2(.135,.016),.003)),box(vec2(vP.y,vP.z),vec2(.2,.010),vec2(.212,.016),.003)); c*=1.-.7*smoothstep(px,-px,port); } }
  }
  gl_FragColor=vec4(clamp(c,0.,1.),1.); }`;
export const FULL_VERT = `varying vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;
export const COPY_FRAG = `varying vec2 vU; uniform sampler2D uMap; uniform float uK; void main(){ gl_FragColor=texture2D(uMap,vU)*uK; }`;
export const FINAL_FRAG = `precision highp float; varying vec2 vU; uniform sampler2D uMap; uniform float uHaze,uWhite,uSeed;
float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+uSeed)*43758.5453); }
void main(){ float r=length((vU-.5)*vec2(1276.,718.)); vec3 bg=vec3(68.,19.,4.); vec4 T[8]; T[0]=vec4(80.,60.,16.,4.); T[1]=vec4(160.,51.,12.5,3.); T[2]=vec4(240.,41.,10.5,2.8); T[3]=vec4(300.,32.,7.5,1.8); T[4]=vec4(360.,22.5,3.6,.7); T[5]=vec4(420.,14.5,1.8,.4); T[6]=vec4(470.,6.,.2,.1); T[7]=vec4(570.,0.,0.,0.);
  float from=0.; for(int i=0;i<8;i++){ bg=mix(bg,T[i].yzw,clamp((r-from)/(T[i].x-from),0.,1.)); from=T[i].x; } bg*=uHaze/255.;
  vec4 a=texture2D(uMap,vU); vec3 c=bg*(1.-a.a)+a.rgb; c=mix(c,vec3(.995,.99,.995),uWhite); c+=(hash(gl_FragCoord.xy)-.5)/255.*1.4*(1.-uWhite); gl_FragColor=vec4(clamp(c,0.,1.),1.); }`;

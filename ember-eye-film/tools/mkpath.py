# Turns the measurements in path-data/ into scenes/wall-path.js. Run: python3 tools/mkpath.py
import json,numpy as np
from pathlib import Path
HERE=Path(__file__).resolve().parent;DATA=HERE/'path-data'
W=json.load(open(DATA/'wall.json'))['fr'];B=json.load(open(DATA/'blur.json'));T={}
for k,v in json.load(open(DATA/'tun2.json')).items():
    r,f=map(int,k.split(','));T[r,f]=v
D0=1.0809;F=1329.1;h=.1586
P={k:{} for k in('main','up','low','top','pit','roll','cy','off','m')}
def put(k,f,v): P[k][f]=v
# dwell frames
for a,b,n,u,l in((207,226,0,0,0),(234,241,1,0,-1),(247,253,2,-1,-2),(260,270,3,-2,-3)):
    for f in range(a,b+1):
        q=W[str(f)][0]; put('main',f,q[1]-n);put('up',f,q[0]+u);put('low',f,q[2]+l)
        put('pit',f,q[3]+.93*q[5]);put('roll',f,q[4]);put('cy',f,0);put('off',f,.0809+q[6])
for k,q in B.items():
    f=int(k)
    if f<188: continue
    put('main',f,q[0]);put('pit',f,q[1]+.93*q[3]);put('roll',f,q[2]);put('cy',f,0);put('off',f,.0809+q[4])
for f,v in{183:14.25,184:13.75,185:13.13,186:12.52,187:11.87,202:1.90}.items(): put('main',f,v)
for f in range(183,193): put('pit',f,.0);put('off',f,.0809+.045);put('roll',f,-.058-.0008*(f-183))
put('roll',202,-.0605);put('pit',202,0);put('off',202,.131);put('off',200,.133);put('pit',229,.004)
for f in range(183,207): put('up',f,P['up'][207]+.615*(P['main'][f]-P['main'][207]));put('low',f,P['low'][207]+.8*(P['main'][f]-P['main'][207]))
def fill(k,a,b):
    ma,mb=P['main'][a],P['main'][b]
    for f in range(a+1,b): put(k,f,P[k][a]+(P[k][b]-P[k][a])*(P['main'][f]-ma)/(mb-ma))
for a,b in((226,234),(241,247),(253,260)): fill('up',a,b);fill('low',a,b)
# tip-up (fit: pitch roll cy off a0 a1 m)
M={272:[.133,.009,-.024,.318,-.185,-.427,0],273:[.293,.012,-.149,.429,-.224,-.266,.022],274:[.502,.007,-.377,.539,-.262,.03,.055],275:[.70,.006,-.66,.61,-.30,.50,.085],276:[.86,.008,-.96,.69,-.355,1.03,.11],277:[.98,.01,-1.27,.80,-.43,1.67,.20],278:[1.106,.03,-1.67,.83,-.50,2.30,.42],279:[1.202,.033,-2.204,.89,-.55,2.92,.56],280:[1.288,.035,-2.76,.814,-.59,3.44,.65]}
for f,(p,r,c,o,a0,a1,m) in M.items(): put('pit',f,p);put('roll',f,r);put('cy',f,c);put('off',f,o);put('main',f,a0-3);put('low',f,a1-2);put('m',f,m)
for k,v in(('pit',.061),('roll',.011),('cy',0),('off',.225),('main',-3.163),('low',-2.478),('m',0)): put(k,271,v)
th=lambda r,f:T[r,f][1]*180/np.pi
S={f:T[1,f][0] for f in range(281,307)};S.update({305:306,306:352,307:430,308:575,309:905,310:2000,311:5000})
t1={f:th(0,f) for f in range(281,305)};t1.update({291:2.7,294:8.8,295:11.0,299:20.8,305:58.5,306:69,307:79.5,308:91,309:104,310:118,311:132})
t2={f:th(1,f) for f in range(281,304)};t2.update({304:-15.1,305:-15.3,306:-15,307:-14.6,308:-14,309:-13,310:-12,311:-11})
t3={f:th(2,f) for f in range(280,304)};t3.update({304:137.5,305:144.5,306:153,307:163,308:174,309:187,310:200,311:214})
t4={f:th(3,f) for f in range(283,304)};t4.update({278:114,279:112,280:108.5,281:105,282:101.5,283:98.6,304:77.5,305:76,306:74,307:72,308:70,309:68,310:66,311:64})
pit={281:1.37,282:1.43,283:1.48,284:1.52,285:1.545,286:1.56};mm={281:.76,282:.85,283:.92,284:.96,285:.985}
for f in range(281,312):
    z=F/S[f];p=pit.get(f,np.pi/2);put('pit',f,p);put('off',f,z/np.tan(p) if f<287 else 0);put('cy',f,h-z);put('roll',f,{281:.03,282:.024,283:.017,284:.01,285:.005}.get(f,0));put('m',f,mm.get(f,1))
    put('main',f,t2[f]/36-4);put('low',f,t1[f]/36+4);
for f in range(278,312):
    put('top',f,t4[f]/36-1)
    if f>=280: put('up',f,t3[f]/36+2)
for f,v in{271:-1.38,272:-1.27,273:-1.05,274:-.73,275:-.3,276:.2,277:.75,278:1.29,279:1.81}.items(): put('up',f,v)
fr=range(183,312);out={}
for k in P:
    ks=sorted(P[k]);v=np.interp(fr,ks,[P[k][q] for q in ks])
    if k in('pit','roll','off','main','up','low','top'):  # light smoothing of measuring noise
        w=np.convolve(np.pad(v,1,mode='edge'),[.25,.5,.25],'valid')
        for i,f in enumerate(fr):
            slow=208<=f<=224 or 235<=f<=240 or 248<=f<=252 or 262<=f<=268 or f>=288 or(f<204 and k!='main')
            if slow and f<301: v[i]=w[i]
    out[k]=[round(float(x),4) for x in v]
# ring phase of rows below is idx0 based
open(HERE.parent/'scenes'/'wall-path.js','w').write('// Measured from the reference, one value per frame 183-311: ring phases (in panels), camera pitch, roll, height, distance off the axis, and m: 0 cylinder, 1 rosette\nexport const F0 = 183, PATH = {\n'+''.join(f"  {k}: [{', '.join(map(str,v))}],\n" for k,v in out.items())+'};\n')
for f in range(183,312,1): print(f,*(out[k][f-183] for k in P))

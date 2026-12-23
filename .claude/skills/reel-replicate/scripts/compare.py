# python3 compare.py <reel dir with v.mp4> <stills dir with r_0123.jpg> <out prefix> [cols=4]
# Contact sheets: reference frame above, ours below. Frame numbers count at 30 fps.
import sys,glob,re,subprocess,os
from PIL import Image,ImageDraw
from concurrent.futures import ThreadPoolExecutor as TP
ref,st,out=sys.argv[1:4]; cols=int(sys.argv[4]) if len(sys.argv)>4 else 4
fs=sorted(glob.glob(st+'/r_*.jpg')); n=[int(re.findall(r'r_(\d+)',f)[0]) for f in fs]
os.makedirs(out+'_ref',exist_ok=True)
def g(k):
    p=f'{out}_ref/{k:04d}.jpg'
    if not os.path.exists(p): subprocess.run(['ffmpeg','-v','error','-y','-ss',str(max(0,(k-.5)/30)),'-i',ref+'/v.mp4','-frames:v','1','-q:v','3',p])
    return p
with TP(4) as ex: rs=list(ex.map(g,n))
W=460
per=cols*4
for s in range(0,len(fs),per):
    F=list(zip(n,rs,fs))[s:s+per]; a=Image.open(F[0][1]); H=int(a.height*W/a.width); rows=(len(F)+cols-1)//cols
    o=Image.new('RGB',(cols*(W+6),rows*(2*H+14)),(255,0,90)); d=ImageDraw.Draw(o)
    for i,(k,r,f) in enumerate(F):
        x,y=i%cols*(W+6),i//cols*(2*H+14)
        o.paste(Image.open(r).convert('RGB').resize((W,H)),(x,y)); o.paste(Image.open(f).convert('RGB').resize((W,H)),(x,y+H+2)); d.text((x+4,y+3),str(k),fill=(255,0,90))
    o.save(f'{out}{s//per+1}.jpg',quality=88)

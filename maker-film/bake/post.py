# python3 post.py in.raw out.png [--black]   guided denoise, filmic curve, sRGB. --black: set on black instead of alpha
import sys,numpy as np
from PIL import Image
def load(p):
    w,h=np.fromfile(p,np.int32,2);return np.fromfile(p,np.float32,offset=8).reshape(h,w,9)
def denoise(a,it=3):
    c=np.log1p(a[...,:3]*4);n=a[...,4:7];z=a[...,7];i=a[...,8];al=a[...,3:4]
    nb=np.sort(np.stack([np.roll(c,(y,x),(0,1)) for y in(-1,0,1) for x in(-1,0,1) if x or y]),0);c=np.minimum(c,nb[-3]+.02) # stray bright samples
    blur=lambda x:sum(np.roll(x,(y,q),(0,1))*([1,4,6,4,1][y+2]*[1,4,6,4,1][q+2]/256) for y in range(-2,3) for q in range(-2,3))
    for s in range(it):
        g=blur(c)  # weights compare a blurred guide, so single noisy samples cannot protect themselves
        st=1<<s;o=c*0;ws=np.zeros(c.shape[:2]+(1,),np.float32);sig=.16/(1+s*.7)
        for dy in(-2,-1,0,1,2):
            for dx in(-2,-1,0,1,2):
                r=lambda x:np.roll(x,(dy*st,dx*st),(0,1))
                w=np.exp(-(dx*dx+dy*dy)/3.)*np.exp(-((r(g)-g)**2).sum(2)/(sig*sig))*np.exp(-((r(n)-n)**2).sum(2)*14)*(r(i)==i)
                w=w[...,None]*(r(al)>0);o+=r(c)*w;ws+=w
        c=np.where(ws>1e-6,o/np.maximum(ws,1e-6),c)
    return np.expm1(c)/4
def tone(x):
    x=x*.92;y=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);return np.clip(y,0,1)**(1/2.2)
if __name__=='__main__':
    a=load(sys.argv[1]);c=tone(denoise(a));al=a[...,3:4]
    if '--black' in sys.argv: Image.fromarray((np.clip(c*al,0,1)*255+.5).astype(np.uint8)).save(sys.argv[2])
    else: Image.fromarray((np.concatenate([c,al],2)*255+.5).astype(np.uint8)).save(sys.argv[2])

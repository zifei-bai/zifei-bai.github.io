"""The map of China for the page: python _render/china/finish.py <repainted map.png> <first version.png> <where to save.webp> [width]
The colours come from the first file. Its sky is not clean, so the edge of the globe is taken from the second. The road to the west is painted in, so that nothing has to be drawn again while the page is scrolled."""
import sys,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
W,H=3776,2128
# Chengdu -> the mountains of western Sichuan, in thousandths of the width and of the height; home.js has the same list
ROAD=[(487,575),(478,585),(463,586),(451,576),(438,566),(425,564),(412,572),(399,583),(385,584),(373,575),(361,567),(349,567),(337,574),(326,583)]
def curve(p,n=40):
    q=np.array(p,float);q=np.vstack([2*q[:1]-q[1:2],q,2*q[-1:]-q[-2:-1]]);o=[]
    for i in range(1,len(q)-2):
        a,b,c,d=q[i-1:i+3];t=np.linspace(0,1,n,endpoint=False)[:,None];o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.vstack(o+[q[-2:-1]])*[W/1000,H/1000]
def stroke(pts,w,box,ss=3):
    x0,y0,x1,y1=box;im=Image.new('L',((x1-x0)*ss,(y1-y0)*ss),0);d=ImageDraw.Draw(im);r=w*ss/2
    p=[((x-x0)*ss,(y-y0)*ss) for x,y in pts];d.line(p,fill=255,width=round(w*ss),joint='curve')
    for x,y in (p if len(p)>30 else (p[0],p[-1])):d.ellipse((x-r,y-r,x+r,y+r),fill=255)
    return np.asarray(im.resize((x1-x0,y1-y0),Image.LANCZOS),np.float32)/255
def main(src,edge,out,width=3072):
    c=np.asarray(Image.open(src).convert('RGBA'),np.float32)[...,:3].copy();a=np.asarray(Image.open(edge).convert('RGBA'))[...,3]
    # the edge of the globe: the first solid pixel of every column, smoothed
    solid=nd.binary_opening(a>200,iterations=3);top=np.array([np.argmax(solid[:,x]) for x in range(W)],float);x=np.arange(W);k=np.polynomial.chebyshev.Chebyshev.fit(x,nd.median_filter(top,41),12)(x)+3
    y=np.arange(H)[:,None];slope=np.hypot(1,np.gradient(k));alpha=np.clip((y-k[None])/slope[None]/1.6+.5,0,1)
    p=curve(ROAD);x0,y0=(p.min(0)-90).astype(int);x1,y1=(p.max(0)+90).astype(int);box=(x0,y0,x1,y1);g=c[y0:y1,x0:x1].copy()
    def lay(col,m):
        nonlocal g;g+=(np.array(col,np.float32)-g)*m[...,None]
    sh=nd.gaussian_filter(np.roll(stroke(p,30,box),6,0),7)*.42;g*=1-sh[...,None]
    rim=stroke(p,30,box);lay((238,216,166),rim);lit=np.clip(rim-np.roll(np.roll(rim,3,0),2,1),0,1);lay((255,243,208),lit*.7);low=np.clip(rim-np.roll(np.roll(rim,-3,0),-2,1),0,1);lay((205,176,120),low*.6)
    tar=stroke(p,20,box);lay((104,106,122),tar);lay((132,134,150),np.clip(tar-np.roll(tar,-3,0),0,1)*.35);lay((78,80,96),np.clip(tar-np.roll(tar,3,0),0,1)*.55)
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
    for d in np.arange(14,s[-1]-16,33):
        u=np.linspace(d,d+16,8);lay((255,214,96),stroke(np.c_[np.interp(u,s,p[:,0]),np.interp(u,s,p[:,1])],3.6,box))
    f=np.clip((np.arange(x0,x1)-p[:,0].min()-6)/120,0,1);f=(f*f*(3-2*f))[None,:,None];g=c[y0:y1,x0:x1]*(1-f)+g*f # the far end melts into the mountains
    c[y0:y1,x0:x1]=g;im=Image.fromarray(np.dstack([np.clip(c,0,255),alpha*255]).round().astype('uint8'),'RGBA')
    w=int(width);im=im.resize((w,round(w*H/W)),Image.LANCZOS);im.save(out,quality=84,method=6,alpha_quality=90);print(im.size,k.min().round()/H)
main(*sys.argv[1:])

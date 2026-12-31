"""python _render/china/scene.py  ->  img/bj_china.webp and img/bj_sichuan.webp (about half a minute).
   What stands where: longitude, latitude of the foot, width in degrees. home.js uses the same coordinates (function G) and the same ROAD (ground.py)."""
import numpy as np,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
from scipy import ndimage as nd
from geo import *
from ground import ground,smooth,ROAD
from parts import YURT,MT,HILL,PINE,ROUND,FIELD,MESA,BOAT,WAVE,WHALE,web
YAK=web('yak.webp',150);STUPA=web('stupa.webp',130)
R=np.random.default_rng(11);ITEMS=[] # (lat of the foot, lon, sprite, width in degrees, flip, skirt)
def put(q,lon,lat,w,flip=None,skirt=0,tone=1): ITEMS.append((lat,lon,q,w,R.random()<.5 if flip is None else flip,skirt,tone))
def along(p,step):
    q=spline(p,40);x=q[:,0];y=M(q[:,1])*T;s=np.r_[0,np.cumsum(np.hypot(np.diff(x),np.diff(y)))];n=max(1,round(s[-1]/step));at=np.linspace(0,s[-1],n+1);return list(zip(np.interp(at,s,x),np.interp(at,s,q[:,1])))
last=[-1]
def pick(L):
    while True:
        i=int(R.integers(len(L)))
        if i not in last[-3:]: last.append(i);return L[i]
def chain(p,step,w,L=MT,jx=.25,jy=.25,skirt=.5,tone=1):
    for x,y in along(p,step):put(pick(L),x+R.normal()*jx,y+R.normal()*jy,w*(.86+.3*R.random())*(1.35 if pick is None else 1),None,skirt,tone)
chain([(73.6,38.6),(74.8,37.2),(76.5,35.9),(78.6,34.9)],1.9,4.4)
chain([(76.2,33.6),(78.6,31.7),(81.4,30.1),(84.4,28.9),(87.2,28.2),(90.3,28.1),(92.6,28.2),(94.7,28.3)],2.0,5.0)
chain([(79,36.1),(82,36.0),(85.2,36.4),(88.5,36.6),(91.6,35.9),(95,35.5),(98,35.2)],2.3,3.9)
chain([(90.5,38.6),(93.4,39),(96,39.3),(98.6,38.9),(100.8,38)],1.9,3.3)
chain([(74.6,41.2),(77.6,41.9),(80.6,42.4),(83.6,43),(86.6,43.5),(89.6,43.5),(92.6,43.2)],2.0,4.1)
chain([(79.6,45.0),(82.2,45.2)],2.2,2.8)
chain([(85.6,49.6),(87.8,48.9),(90,47.8),(92.2,46.7),(94.4,45.7),(97,45)],2.0,3.9)
chain([(96,51.6),(100.5,51.4),(105,50.6),(110,51),(115,52)],2.8,3.6,tone=.95)
chain([(81.5,32.2),(84.8,31.4),(87.8,31.4)],2.7,3.3)
chain([(88.6,33.3),(91.6,33.2),(94.4,32.6)],2.6,3.3)
chain([(92.4,30.9),(95,31.1)],2.4,3.1)
# the ranges of western Sichuan and eastern Tibet run from north to south; the road crosses them near 30 N
for x,y,w,m in [(97.6,32.9,2.7,0),(97.3,31.35,2.5,4),(98.5,33.5,2.4,8),(99.35,31.55,2.3,9),(98.3,31.0,1.8,0),(103.0,31.7,2.5,2),(101.35,31.2,2.0,4),(103.5,33.3,2.6,0),
  (101.7,28.15,3.1,7),(99.25,28.25,2.5,2),(97.0,28.1,2.6,3),(100.5,27.0,2.3,4),(98.3,26.7,2.4,0),(99.4,25.5,2.2,8),(102.75,26.9,2.1,12)]: put(MT[m],x,y,w,False,.5)
chain([(104.8,33.7),(107,33.7),(109.2,33.6),(111.2,33.5)],1.7,3.0,HILL,jy=.08,skirt=.25)
chain([(105.4,32.4),(108.4,32)],1.6,2.5,HILL,skirt=.2)
chain([(113.2,35.6),(113.7,37),(114.2,38.6)],1.5,2.7,HILL,jx=.1,jy=.05,skirt=.25)
chain([(115.4,41.6),(118.4,41.6)],1.5,2.8,HILL,jy=.05,skirt=.25)
chain([(118.2,44.2),(119.6,46),(120.9,47.9),(122,49.8)],1.7,3.3,HILL,skirt=.25)
chain([(126.2,41.6),(127.8,42.3),(129.2,43.6)],1.8,2.4,MT,jy=.08,skirt=.35)
chain([(133,45.2),(135.4,47.4),(137.6,49.6)],2.2,2.8,HILL)
chain([(119.4,28.2),(118.2,27),(117,25.8)],1.4,2.7,HILL,skirt=.2)
chain([(114.6,24.9),(112,25.3),(109.6,25.7)],1.7,2.7,HILL,jy=.1,skirt=.2)
chain([(107.7,27.4),(105.4,26.9),(103.3,25.8),(101.2,24.7)],1.7,2.8,HILL,skirt=.2)
chain([(110.2,29.6),(109.2,28.6)],1.4,2.4,HILL,skirt=.2)
chain([(94.6,25.6),(94.2,23.6),(94.4,21.6)],1.6,3,HILL);chain([(102.2,21.6),(104.4,20.6),(105.6,19.2)],1.7,2.6,HILL);chain([(99,20.6),(99,18),(98.9,15.6)],1.8,2.7,HILL)
chain([(127.8,40.9),(128.3,38.9),(128.2,37.2)],1.7,1.9,HILL,jx=.1);put(MT[0],138.4,35.75,2.6,False,.4);chain([(140.6,39.6),(139.9,37.8)],1.8,1.7,HILL,jx=.05);chain([(133,35.05),(135.2,35.15)],2,1.5,HILL,jy=.03);put(HILL[4],121.1,23.6,1.5,False,.2);put(HILL[2],109.9,19.05,1.4,False,.2);put(HILL[3],142.7,43,2.2,False,.2);put(HILL[5],131,32.3,1.4,False,.2)
chain([(70,33.6),(68,36)],2.2,3.8)
# keep clear: cities, the road to the west, rivers, lakes
CITY=[(116.4,39.9,2.3),(104.4,30.8,1.7)]
busy=[(100.7,32.9,1.3),(99.9,32.9,.7),(101.6,32.9,.7)]+[(x,y,.8) for x,y in along(ROAD,.6)]+[(x,y,.62) for p in(YELLOW,YANGTZE,PEARL,TSANGPO) for x,y in along(p,.7)]+CITY+[(x,y,max(a,b)+.6) for x,y,a,b in LAKES]
for la,lo,q,w,*_ in ITEMS:
    h=w*q.shape[0]/q.shape[1];n=max(2,round(w/.7))
    for i in range(n):busy+=[(lo+(i/(n-1)-.5)*w*.8,la+h*.25,.55),(lo+(i/(n-1)-.5)*w*.45,la+h*.6,.5)]
LANDP=[Image.new('L',(1,1))];VV=View(60,150,8,70,8);LM=VV.mask([LAND]+list(ISLES.values()),1);LD=sdf(LM)/8
def free(x,y,r):
    a,b=VV.xy(x,y);a,b=int(a),int(b)
    if not(0<=a<VV.W and 0<=b<VV.H) or LD[b,a]<r+.35:return False
    yy=M(y)*T
    return all((x-u)**2+(yy-M(v)*T)**2>(r+s)**2 for u,v,s in busy)
def inside(p,x,y):
    c=False;n=len(p)
    for i in range(n):
        (x1,y1),(x2,y2)=p[i],p[i-1]
        if (y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1:c=not c
    return c
def sow(L,poly,n,w,r,tries=60,**k):
    xs,ys=zip(*poly);got=0
    for _ in range(n*tries):
        if got>=n:break
        x=R.uniform(min(xs),max(xs));y=R.uniform(min(ys),max(ys));q=L[int(R.integers(len(L)))]
        if inside(poly,x,y) and free(x,y+r*.4,r):put(q,x,y,w*q.shape[1]*(.92+.2*R.random()),**k);busy.append((x,y+r*.4,r));got+=1
u=1/44 # one pixel of a piece in degrees at its own size
sow(FIELD,[(114.4,38.6),(117.4,38.6),(119.4,36.4),(119.6,33),(116,32.4),(113.6,33.6),(114.4,36)],13,u*.62,.86)
sow(FIELD,[(123,47),(127,47.4),(127,44.4),(123.6,42.4)],5,u*.72,1.0);sow(FIELD,[(104.7,31.7),(107.2,31.4),(107,29.6),(105,29.7)],2,u*.62,.9)
sow(FIELD,[(111.6,31.8),(116,31.8),(116.4,28),(112,27.6)],5,u*.6,.85);sow(FIELD,[(74.5,30.5),(80,28),(86,26.4),(86,24),(77,23)],7,u*.74,1.05);sow(FIELD,[(70,52),(84,52),(84,48.5),(70,48.5)],5,u*.8,1.1)
sow([YAK],[(83,34.8),(96,34.6),(101.5,34.4),(96,33.6),(84,33)],4,1.25/150,.9,flip=None)
[put(YURT,x,y,w,False) for x,y,w in((104.6,46.9,1.5),(106.2,46.5,1.25),(112.6,45.2,1.4),(116.2,44.2,1.25),(76,47.8,1.3),(98.6,47.9,1.3))]
sow(PINE,[(119,53),(134,50),(131,44.4),(124,47.4)],26,u*.72,.62);sow(PINE,[(126,43),(130,43),(128,40.4),(125,40.6)],6,u*.7,.55);sow(PINE,[(60,60),(146,60),(146,51),(124,51.4),(116,49.6),(100,49.6),(84,50.6),(60,53)],70,u*.74,.75)
sow(PINE,[(96.6,33.6),(104,33.6),(104,27),(97,26)],26,u*.52,.42);sow(PINE,[(103.6,34.6),(112,34.4),(112,32.6),(104,32.4)],8,u*.6,.5);sow(PINE,[(80,45),(92,45.5),(92,44),(80,43.4)],7,u*.6,.55);0
sow(ROUND,[(112.4,33.6),(121,33),(121.8,28),(119,25),(112,23),(107,23.4),(106,28),(110,32.4)],46,u*.46,.62);sow(ROUND,[(96.4,25),(103,24.4),(108,22),(107,14),(99,14),(96,18)],34,u*.54,.72);sow(ROUND,[(72,26),(84,24),(84,18),(78,12),(72,14)],16,u*.66,1);sow(ROUND,[(88,27),(93,27),(94,24),(88,23)],5,u*.55,.7)
sow(ROUND,[(104.4,32),(108,31.8),(107.4,29),(104.4,29.4)],4,u*.42,.6);sow(ROUND,[(112,40),(118.6,40.6),(119.6,37),(115,36)],14,u*.42,.6);sow(ROUND,[(120,45.4),(126,46),(126,41.4),(121,41.6)],6,u*.52,.75);sow(ROUND,[(126,37),(129,37),(129,35),(126.6,35)],3,u*.45,.55);sow(ROUND,[(130,36),(142,42),(142,36),(134,33)],8,u*.42,.5);[put(ROUND[i%len(ROUND)],x,y,1.5) for i,(x,y) in enumerate([(114,2),(116,3.4),(113,1),(121.2,16.6),(121.4,17.6),(125.2,7.6),(124.6,8.4),(80.8,7.6),(102.2,4),(101.6,5),(105.9,11.6),(104.6,12.6),(106.6,12.4)])];sow(ROUND,[(98,48.6),(116,48.6),(118,45.6),(100,45.8)],4,u*.45,.9)
SEA=[(WHALE,129.6,21.2,3.6),(BOAT[0],123.6,28.6,1.5),(BOAT[1],134.4,39.9,1.5),(BOAT[0],113.6,18.4,1.6),(BOAT[1],88.6,16.6,1.6)]+[(WAVE[i%3],a,b,1.9) for i,(a,b) in enumerate([(123.6,34.6),(125.4,31.2),(128,27.4),(118.6,20),(114.8,20.2),(111.6,16.4),(133,29.6),(137.6,31.4),(136,24),(124.8,17.4),(118.3,14.6),(130.4,38.4),(135.6,42.2),(91.4,19),(87.6,18.2),(90.6,14.4),(119.9,38.6),(131.4,23.6),(140,27.6)])]
for q,a,b,w in SEA:put(q,a,b,w,False)
def over(im,q,x,y):
    h,w=q.shape[:2];x,y=int(round(x)),int(round(y));H,W=im.shape[:2];a,b,c,d=max(0,x),max(0,y),min(W,x+w),min(H,y+h)
    if c<=a or d<=b:return
    s=q[b-y:d-y,a-x:c-x];al=s[...,3:]/255;im[b:d,a:c]=im[b:d,a:c]*(1-al)+s[...,:3]*al
def paint(v,only=None):
    im,d,z=ground(v);K=v.K
    far=lambda la:1-.3*float(smooth(52,66,M(la)))
    for la,lo,q,w,fl,sk,tone in sorted(ITEMS,key=lambda i:-i[0]):
        W=max(4,round(w*K*far(la)));Hh=max(3,round(W*q.shape[0]/q.shape[1]));x,y=v.xy(lo,la);x,y=float(x),float(y)
        if x+W<0 or x-W>v.W or y<-20 or y-Hh>v.H:continue
        s=np.asarray(Image.fromarray(q.astype('u1'),'RGBA').resize((W,Hh),Image.LANCZOS)).astype(np.float32)
        if fl:s=s[:,::-1]
        if sk:
            hh,ww=int(Hh*1.4),int(W*1.2);yy,xx=np.mgrid[0:hh,0:ww].astype(np.float32);u_=(xx/ww-.5)*2;t=1-(np.abs(u_)/.86)**1.4;top=hh*(.9-.52*np.clip(t,0,1));a=np.clip((yy-top)/(hh*.2),0,1)*np.clip((hh*.86-yy)/(hh*.3),0,1)*np.clip((.86-np.abs(u_))*4,0,1);e=np.empty((hh,ww,4),np.float32);e[...,:3]=(116,118,104) if sk>.3 else (92,132,60);e[...,3]=nd.gaussian_filter(a,hh*.05)*255*min(.8,sk*1.25);over(im,e,x-ww/2,y-Hh*1.0)
        over(im,s,x-W/2,y-Hh)
    return im,d
def sky(im,v,lon=105.5,top=66.2,R=92): # the edge of the globe: mist, a blue ring and its glow; beyond it nothing
    K=v.K;cx,cy=(lon-v.lon0)*K,(v.topM-top)*K*T+R*K;y,x=np.ogrid[0:v.H,0:v.W];e=(np.hypot(x-cx,y-cy)-R*K).astype(np.float32)/K
    m=smooth(-9,-.1,e)[...,None];im=im*(1-m*.86)+np.array((222,244,248),np.float32)*m*.86
    r=smooth(-.06,.06,e)[...,None];q=np.clip(e/1.25,0,1)[...,None];ring=np.array((30,140,192),np.float32)*(1-q)+np.array((44,166,214),np.float32)*q;ring+=(np.array((150,224,246),np.float32)-ring)*np.exp(-((e-1.2)/.12)**2)[...,None]*.75+(np.array((236,250,255),np.float32)-ring)*np.exp(-(e/.10)**2)[...,None]*.9;im=im*(1-r)+ring*r
    g=smooth(1.2,1.34,e)[...,None];im=im*(1-g)+np.array((120,206,236),np.float32)*g;a=np.where(e<1.25,1,np.exp(-np.clip(e-1.25,0,9)/1.5)*.62*smooth(4.1,1.8,e));return np.dstack([np.clip(im,0,255),a*255])
def save(im,n,**k): Image.fromarray(np.clip(im,0,255).astype('u1')).save(n,quality=88,method=6,**k)
if __name__=='__main__':
    q=float(sys.argv[1]) if len(sys.argv)>1 else 1;OUT=sys.argv[2] if len(sys.argv)>2 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../img/') # for a quick look: scene.py .3 <folder>/
    v=View(60,151,-1.5,71,40*q);save(sky(paint(v)[0],v),OUT+'bj_china.webp',alpha_quality=90)
    v=View(85,117,21.5,41,80*q);im=paint(v)[0];h,w=im.shape[:2];y,x=np.mgrid[0:h,0:w];e=smooth(0,170*q,np.minimum(np.minimum(x,w-1-x),np.minimum(y,h-1-y)));save(np.dstack([im,e*255]),OUT+'bj_sichuan.webp',alpha_quality=80)

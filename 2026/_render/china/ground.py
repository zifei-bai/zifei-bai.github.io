"""The ground: colours of the land, height lit from the upper left, dunes, rivers, lakes, the road, the sea and the cream rim along the coast."""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from geo import *
C=lambda *c:np.array(c,np.float32)
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
PLATEAU=[(73.5,38.2),(76,36.6),(80,35.9),(85,36.3),(90,37.4),(93,38.8),(97,39.4),(100.5,38.3),(102.8,36.6),(103.4,34.6),(103.6,32.6),(103,30.8),(102.3,28.8),(101,27),(98.5,27),(96,28.6),(93,28),(89,27.7),(85,28.2),(81,30),(77.5,32.4),(74,35)]
ZONES=[ # colour, softness in degrees, strength, outline
 (C(122,170,84),2.4,.85,[(60,70),(150,70),(150,49.5),(135,47.5),(125,51),(116,50.5),(100,51),(86,50.5),(76,53),(60,54)]),
 (C(203,203,98),1.6,.95,[(58,52),(76,51.5),(88,49),(100,49.5),(116,49),(122,46),(120,42.5),(114,41.5),(108,41.5),(98,43),(88,44),(80,45),(58,45)]),
 (C(236,206,140),1.3,.95,[(90.5,43.8),(97,44.6),(104,44.8),(110.5,44.4),(112,42.8),(108,41.3),(106,39),(104.2,37.8),(101,39.4),(97.5,40.6),(94,40.6),(90.5,41.2)]),
 (C(238,206,142),1.2,.9,[(58,44),(68,44.5),(75,44),(72,41),(64,38),(58,38)]),
 (C(226,198,112),1.1,.8,[(103.5,36.4),(106.5,38),(110.5,39),(112.3,37.6),(111.5,35),(107,34.6),(104.4,34.8)]),
 (C(150,188,66),1.6,.8,[(119,49),(128,50),(132,47.5),(130,43),(125,41),(121,42.5)]),
 (C(140,184,70),1.5,.85,[(105,29),(110,31.5),(118,31),(122,29.5),(120,25),(115,22),(108,21),(103,20),(98,15),(99,24),(102,26)]),
 (C(122,170,66),1.6,.7,[(97,22),(104,23),(109,20),(110,8),(98,8),(95,17)]),
 (C(200,196,88),1.6,.85,[(70,31),(76,30.5),(82,27.6),(88,26),(88,21),(82,16),(72,8),(68,20)]),
 (C(196,180,116),1.0,.9,[(58,38),(68,38.4),(74,37.4),(74,34),(70,30),(58,28)]),
 (C(214,200,126),1.0,1,PLATEAU),
 (C(222,204,146),1.2,.7,[(80,34.6),(86,35.2),(91,35),(92,32.8),(86,32),(81,32.4)]),
 (C(247,212,150),.8,1,[(76.2,38.7),(79,37.4),(83,37),(87,37.9),(90,39.2),(90.2,40.6),(87,41.2),(82,41),(78,40.1)]),
 (C(236,206,146),.7,.9,[(91,38),(94.5,37.8),(97,37),(95.5,36.3),(91.5,36.8)]),
 (C(226,206,120),1.0,.85,[(83,45.6),(88,46.6),(90.5,45),(88,44.2),(84,44.4)]),
 (C(176,204,66),.6,.9,[(103.8,31.3),(105,32),(107.6,31.4),(107.4,29.4),(105,28.7),(103.6,29.6)])]
HIGH=[(1,1.0,PLATEAU),(.55,1.4,[(98,28),(104,27.5),(106,25.5),(103,23.4),(98.5,23.4)]),(.4,1.5,[(66,50),(88,49),(110,49),(114,43),(100,42.5),(80,43.8),(66,44)]),(.35,1.2,[(104,37.5),(112.8,40),(113.6,36),(110,34.4),(104,34)]),(-.35,.9,[(103.8,31.6),(107.6,31.6),(107.4,29),(103.8,29)]),(-.4,1.2,[(76.5,39.4),(83,37),(90,39.6),(84,41.4)])]
ROAD=[(103.8,30.35),(103.25,30.02),(102.75,29.72),(102.2,29.78),(101.95,30.12),(101.5,30.34),(100.95,30.16),(100.75,29.8),(100.25,29.62),(99.75,29.82),(99.35,30.2),(98.75,30.3),(98.35,30.02),(97.85,29.72),(97.25,29.72),(96.75,30.05),(96.1,30.12),(95.5,29.85),(94.8,29.75),(94.1,29.95),(93.3,29.8),(92.3,29.95),(91.3,29.72)]
ISLETS=[(111.7,16.9),(112.35,16.5),(111.6,16.2),(114.3,15.1),(114.2,11.3),(115.0,10.6),(113.6,10.1),(114.6,9.7),(112.9,9.0),(116.1,10.4),(116.7,20.7),(124.1,24.4),(127.8,26.4),(128.9,27.8),(129.5,28.5)]
def road(im,v,k):
    q=spline(ROAD,24);x,y=v.xy(*q.T)
    if x.max()<0 or x.min()>v.W:return
    f=v.line(q,17*k)[...,None];sh=nd.gaussian_filter(np.roll(f[...,0],int(4*k),0),4*k)[...,None];im*=1-.34*sh
    im+=(C(238,214,160)-im)*f*.92;a=v.line(q,12.5*k)[...,None];im+=(C(98,98,108)-im)*a;t=v.line(q,8*k)[...,None];im+=(C(112,112,122)-im)*t*.7
    s=np.r_[0,np.cumsum(np.hypot(np.diff(x),np.diff(y)))];n=int(s[-1]/(15*k))
    for i in range(n):
        u=np.linspace(i*15*k+3*k,i*15*k+11*k,4);seg=np.c_[np.interp(u,s,q[:,0]),np.interp(u,s,q[:,1])];X,Y=v.xy(*seg.T);x0,x1,y0,y1=int(X.min()-6*k),int(X.max()+7*k),int(Y.min()-6*k),int(Y.max()+7*k)
        if x0<0 or y0<0 or x1>v.W or y1>v.H:continue
        gy,gx=np.mgrid[y0:y1,x0:x1];d=np.min([np.hypot(gx-a_,gy-b_) for a_,b_ in zip(np.linspace(X[0],X[-1],9),np.linspace(Y[0],Y[-1],9))],0);m=np.clip(1.5*k-d+.5,0,1)[...,None];im[y0:y1,x0:x1]+=(C(255,206,84)-im[y0:y1,x0:x1])*m
def ground(v,seed=3):
    K=v.K;W,H=v.W,v.H;land=v.mask([spline(LAND,8,True)]+[spline(p,8,True) for p in ISLES.values()]);d=nd.gaussian_filter(sdf(land),.05*K);k=K/44
    g=np.empty((H,W,3),np.float32);g[:]=C(184,200,66)
    for col,s,o,p in ZONES:
        m=v.soft(p,s*.55)[...,None]*o;g+=(col-g)*m
    # height: lit from the upper left; the plateau stands like a step
    z=np.zeros((H,W),np.float32)
    for h,s,p in HIGH:z+=h*v.soft(p,s*.34)
    n=lambda c,sd:noise(H,W,c*k,sd)
    bump=n(150,seed)*.055+n(64,seed+1)*.028+n(24,seed+2)*.008
    zz=z*1.0+bump*(.8+.6*np.clip(z,0,1));gy,gx=np.gradient(zz);sl=(gx*.62+gy*.78)*44*k
    lit=np.clip(sl*.34,-.36,.24)[...,None];g=g*(1+lit*np.where(lit>0,C(.85,.85,.7),C(.8,.86,1.0)))
    g*=1+(n(7,seed+3)*.010+n(3,seed+4)*.010+n(260,seed+5)*.018)[...,None]
    # dunes in the Tarim basin and the Gobi
    X,Y=np.meshgrid(np.arange(W,dtype=np.float32)/k,np.arange(H,dtype=np.float32)/k);w=n(110,seed+6)*16+n(46,seed+7)*5;ph=(Y*1.0+X*.34+w)/15;sa=(ph%1);du=np.where(sa<.72,sa/.72,(1-sa)/.28)
    dz=v.soft(ZONES[12][3],.35)*.9+v.soft(ZONES[2][3],.5)*.35;du=nd.gaussian_filter(du,1.1*k);g*=1+((du-.5)*.17*np.clip(dz,0,1))[...,None]
    g=np.clip(g,0,255)
    # sea
    sea=np.empty((H,W,3),np.float32);sea[:]=C(33,146,174);sea*=1+(n(320,seed+8)*.035+n(40,seed+9)*.008+n(4,seed+10)*.006)[...,None]
    dep=smooth(0,150*k,-d)[...,None];sea=sea*(1.05-.12*dep);sh=lambda dx,dy,s,o:o*nd.gaussian_filter(np.roll(np.roll((d>-5*k).astype(np.float32),int(dy*k),0),int(dx*k),1),s*k)
    sea*=(1-np.clip(sh(5,8,7,.42),0,1))[...,None]
    a=np.clip(d/1.2+.5,0,1)[...,None];im=sea*(1-a)+g*a
    # inner lakes and rivers: a groove with a cream edge
    def water(m,edge):
        nonlocal im
        m=m*np.clip(d/(3*k),0,1);e=nd.gaussian_filter(m,edge*k*.55);rim=np.clip((e-.10)*7,0,1)[...,None];im=im*(1-rim*.8)+C(240,220,160)*rim*.8;gy,gx=np.gradient(nd.gaussian_filter(m,1.6*k));im=im*(1+np.clip((gx*.6+gy*.8)*k*.9,-.35,.3)[...,None]*0)
        mm=m[...,None];inn=nd.gaussian_filter(1-m,2.2*k);inn=np.roll(np.roll(inn,int(2*k),0),int(1*k),1)[...,None];wat=C(56,166,192)*(1-.42*np.clip(inn*1.5,0,1));im=im*(1-mm)+wat*mm
    for p,wd in((YELLOW,8),(YANGTZE,9),(TSANGPO,7),(PEARL,6.5)):water(v.line(spline(p,12),wd*k),3.2)
    th=np.linspace(0,2*np.pi,48,endpoint=False)
    for i,(x,y,rx,ry) in enumerate(LAKES):
        q=np.random.default_rng(i);r=1+.1*np.sin(2*th+q.random()*6)+.07*np.sin(3*th+q.random()*6);water(v.mask([list(zip(x+rx*r*np.cos(th),y+ry*r*np.sin(th)*1.1))]),4)
    road(im,v,k)
    # the rim along the coast: a cream tube
    R=8.2*k;t=(d-1.5*k)/R;gy,gx=np.gradient(nd.gaussian_filter(d,1.5*k));ln=np.maximum(np.hypot(gx,gy),1e-3);nx,ny=-gx/ln,-gy/ln;out=np.clip(-t,-1,1);nz=np.sqrt(np.clip(1-out**2,0,1));li=np.clip((nx*out*-.45+ny*out*-.62)+nz*.72,0,1.2)
    base=C(250,226,170)*(.56+.52*li[...,None]);base=np.where(li[...,None]>.92,base+(255-base)*np.clip((li[...,None]-.92)*2.6,0,.6),base)
    al=np.clip((1-np.abs(t))*R/1.3+.0,0,1)[...,None];ins=np.clip(1-(d-9*k)/(9*k),0,1)*(d>0);im*=(1-.16*ins[...,None]);im=im*(1-al)+base*al
    # islets of the South China Sea
    for x,y in ISLETS:
        a_,b_=v.xy(x,y);r=7*k;x0,y0=int(a_-4*r),int(b_-4*r)
        if x0<0 or y0<0 or x0+int(8*r)>v.W or y0+int(8*r)>v.H:continue
        gy,gx=np.mgrid[y0:y0+int(8*r),x0:x0+int(8*r)];q=np.hypot((gx-a_)/1.35,(gy-b_));im[y0:y0+int(8*r),x0:x0+int(8*r)]*=(1-.4*np.exp(-np.hypot((gx-a_-2*k)/1.35,gy-b_-4*k)**2/(2*(r*.8)**2)))[...,None]
        for rr,c in((r,(250,226,170)),(r*.62,(176,204,72))):
            m=np.clip(rr-q,0,1)[...,None];im[y0:y0+int(8*r),x0:x0+int(8*r)]+=(C(*c)*(1.02-.10*np.clip((gy-b_)/r,-1,1))[...,None]-im[y0:y0+int(8*r),x0:x0+int(8*r)])*m
    return np.clip(im,0,255),d,z

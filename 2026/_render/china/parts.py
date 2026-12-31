"""The pieces of the map of China: mountains, trees, fields, boats and the whale come from map_us and bj_map, so all maps of the page look alike."""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from cut import *
I=IMG
im=load(IMG+'map_us.webp');G,m,w=ground(im,'green');Gs,ms,ws=ground(im,'sand')
def rgba(c,a): return np.dstack([np.clip(c,0,255),np.clip(a,0,1)*255]).astype(np.float32)
def crop(q,t=6):
    y,x=np.where(q[...,3]>t);return q[y.min():y.max()+1,x.min():x.max()+1]
def item(box,close=2,lo=10,hi=42,GG=G,keep=None):
    e=16;x0,y0,x1,y1=box;x0,y0,x1,y1=max(0,x0-e),max(0,y0-e),min(im.shape[1],x1+e),min(im.shape[0],y1+e);c=im[y0:y1,x0:x1];C,a=matte(c,GG[y0:y1,x0:x1],lo,hi);lab,n=nd.label(nd.binary_opening(a>.55,iterations=1));N=range(1,n+1);sz=nd.sum(a,lab,N);b_=np.zeros_like(a);b_[e:-e,e:-e]=1;ins=nd.sum(a*b_,lab,N);k=np.isin(lab,[i+1 for i in range(n) if sz[i]>(keep or 60) and ins[i]>.4*sz[i] and ins[i]>.12*max(ins)])
    if not k.any(): print('empty',box,[(round(q),round(w)) for q,w in zip(sz,ins)])
    k=nd.binary_dilation(k,iterations=9)&~nd.binary_dilation((lab>0)&~k,iterations=3);a=a*nd.gaussian_filter(k.astype(float),2.2)
    s=nd.binary_fill_holes(nd.binary_closing(np.pad(a>.62,12),iterations=close))[12:-12,12:-12];s=nd.binary_erosion(nd.binary_opening(s,iterations=2),iterations=1);sa=nd.gaussian_filter(s.astype(float),.8);C=C*(1-sa[...,None])+c*sa[...,None];A=np.maximum(a,sa);yy,xx=np.mgrid[0:A.shape[0],0:A.shape[1]];A=A*np.clip(np.minimum(np.minimum(xx,A.shape[1]-1-xx),np.minimum(yy,A.shape[0]-1-yy))/9,0,1);return crop(rgba(C,A))
def shade(q,y0=.62,o=1): # the patch of old ground under a tree becomes a soft green shadow
    r,g,b,a=[q[...,i] for i in range(4)];h=q.shape[0];y=np.arange(h)[:,None]/h
    lab,n=nd.label((a>60)&(y>.5)&(r>g*.80)&(r<g*1.22)&(b<g*.62)&(g<205));low=np.zeros(a.shape,bool)
    m=(y>.6)&(r>g*.78)&(r<g*1.2)&(b<g*.66)&(a>0);trunk=nd.binary_dilation((r>g*1.3)&(a>150),iterations=1);tree=nd.binary_opening((a>200)&~trunk&(nd.gaussian_gradient_magnitude(g,1.2)>1000),iterations=1)
    k=nd.gaussian_filter((m&~trunk).astype(float),.8)*np.clip((y-y0)/.1,0,1)*o;q=q.copy();q[...,:3]=q[...,:3]*(1-k[...,None])+np.array((84,122,40))*k[...,None];q[...,3]=a*(1-.5*k);return q
PINE=[item(b) for b in((1476,268,1530,320),(836,284,902,342),(1303,387,1372,446),(951,461,1026,520),(758,534,830,592),(1008,712,1088,790),(1368,775,1448,834),(1027,937,1100,994))]
PINE=[shade(q) for q in PINE]
ROUND=[item(b,11) for b in((1534,350,1690,430),(1063,350,1200,432),(1427,411,1524,474),(1389,364,1454,412),(881,536,1040,622),(1258,546,1340,608),(1188,646,1330,752),(1461,709,1640,826),(1106,778,1168,834),(792,812,910,884),(1318,867,1390,934),(1156,1077,1270,1152))]
ROUND=[shade(q,.8,.7) for q in ROUND]
FIELD=[item(b,9,14,40) for b in((1200,312,1316,364),(917,366,1032,424),(1080,478,1200,540),(945,800,1100,880),(1200,776,1345,856),(1040,1190,1202,1285))]
MESA=[item(b,5,14,46,Gs) for b in((172,990,372,1090),(355,1000,430,1050),(415,1165,540,1235))]
# single mountains: the ridge from left to right, and where each one ends below
def mountain(r,b,f=16,ends=20):
    x0,x1=min(p[0] for p in r),max(p[0] for p in r);y0,y1=min(p[1] for p in r)-3,max(p[1] for p in b)+2;x=np.arange(x0,x1+1);R=nd.gaussian_filter1d(np.interp(x,*zip(*r)),1.2);B=np.interp(x,*zip(*b));y=np.arange(y0,y1+1)[:,None];s=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
    c=im[y0:y1+1,x0:x1+1];a=np.clip((y-R)/1.6+.3,0,1)*s((B-y)/np.minimum(f,np.maximum(3,(B-R)*.55)))*s((x-x0)/ends)*s((x1-x)/ends)
    tree=(c[...,1]>c[...,0]+9)&(c[...,1]>c[...,2]+12)&(c.sum(-1)<330);tree=nd.binary_dilation(nd.binary_opening(tree),iterations=4);a=a*(1-nd.gaussian_filter(tree.astype(float),3));return rgba(c,a)
MT=[mountain(*q) for q in[
([(535,728),(560,712),(580,700),(600,680),(614,669),(628,675),(645,690),(665,712),(690,732),(712,745)],[(535,733),(570,750),(600,758),(640,752),(665,742),(712,748)]),
([(395,437),(420,418),(440,398),(455,384),(468,376),(480,380),(495,388),(510,392),(527,388),(540,384),(550,392),(570,400),(590,412),(610,432),(640,445)],[(395,440),(430,448),(455,446),(470,435),(490,431),(510,440),(525,444),(550,452),(580,457),(610,452),(640,447)]),
([(380,528),(400,520),(430,503),(450,492),(470,480),(485,466),(500,455),(512,447),(522,445),(535,455),(550,468),(570,485),(590,500),(612,513)],[(380,532),(410,548),(440,556),(462,544),(478,533),(492,530),(508,538),(525,548),(545,557),(565,552),(585,535),(612,516)]),
([(365,597),(390,585),(420,570),(445,556),(465,543),(480,534),(490,534),(505,543),(520,553),(540,565),(560,578)],[(365,600),(385,622),(405,620),(425,608),(440,608),(470,622),(500,640),(520,645),(545,630),(560,584)]),
([(335,690),(370,672),(400,660),(420,645),(440,632),(452,629),(462,632),(475,642),(490,655),(510,670),(535,688)],[(335,695),(360,715),(385,722),(400,717),(415,715),(432,708),(450,696),(470,713),(500,712),(535,692)]),
([(365,848),(385,835),(410,820),(430,803),(445,795),(460,793),(472,788),(485,793),(500,800),(520,805),(540,815),(560,828),(590,842)],[(365,852),(385,870),(410,885),(440,890),(470,876),(495,850),(515,837),(540,828),(560,837),(590,846)]),
([(430,895),(455,885),(480,868),(500,850),(520,838),(535,830),(545,833),(555,840),(570,848),(590,852),(610,865),(630,875)],[(430,898),(455,912),(470,925),(490,935),(520,917),(545,903),(565,888),(590,876),(613,871),(630,878)]),
([(460,958),(490,935),(520,920),(545,908),(560,898),(575,885),(590,878),(613,873),(628,880),(645,893),(665,905),(690,918),(720,935),(750,950)],[(460,962),(480,970),(510,972),(540,975),(562,1003),(590,998),(612,978),(632,964),(655,970),(675,958),(700,942),(720,938),(750,953)]),
([(555,1015),(580,1003),(600,995),(615,980),(634,968),(645,972),(660,980),(680,995),(700,1008),(720,1020),(740,1025)],[(555,1018),(575,1040),(600,1050),(630,1038),(650,1022),(680,1030),(700,1025),(740,1028)]),
([(650,975),(670,965),(690,953),(705,943),(720,939),(735,945),(755,957),(780,968),(800,980),(840,992)],[(650,978),(680,995),(700,1008),(730,1022),(755,1015),(780,1002),(840,995)]),
([(545,1097),(570,1090),(600,1072),(625,1052),(640,1030),(654,1022),(670,1028),(690,1037),(705,1025),(719,1021),(730,1028),(745,1040),(760,1055),(780,1070),(800,1070),(822,1065),(835,1072),(850,1085),(870,1100),(900,1120),(940,1140)],[(545,1100),(570,1112),(605,1103),(640,1130),(660,1148),(690,1125),(712,1110),(730,1110),(750,1125),(790,1148),(815,1150),(830,1125),(870,1114),(900,1125),(940,1143)]),
([(590,1190),(630,1170),(660,1150),(690,1128),(710,1115),(725,1112),(740,1120),(760,1135),(790,1150),(820,1165)],[(590,1193),(620,1212),(650,1225),(690,1214),(720,1205),(745,1195),(765,1180),(790,1168),(820,1168)]),
([(700,1228),(730,1215),(750,1200),(775,1178),(806,1167),(820,1175),(835,1188),(860,1200),(880,1215),(910,1235),(950,1250)],[(700,1232),(730,1255),(770,1264),(800,1270),(850,1266),(900,1260),(950,1254)])]]
MT=[crop(q) for q in MT]
def hill(q): # the same mountain without snow, grown over
    L=nd.gaussian_filter(q[...,:3].mean(-1),.7);L=np.clip((L-70)/165,0,1);x=[0,.35,.7,1];c=np.dstack([np.interp(L,x,v) for v in((74,112,158,196),(112,150,190,216),(56,62,72,104))]);return np.dstack([c*.86+q[...,:3]*.14*np.array([.9,1.1,.6]),q[...,3]])
def full(q): # ... and without the notches the neighbours in front left at its foot
    a=q[...,3]/255;lab,n=nd.label(a>.35);big=1+int(np.argmax(nd.sum(a,lab,range(1,n+1))));a=a*nd.gaussian_filter(nd.binary_dilation(lab==big,iterations=2).astype(float),1);h,w=a.shape;x=np.arange(w);top=np.where(a.max(0)>.5,(a>.5).argmax(0),h-1).astype(float);sp=np.where(a.max(0)>.5)[0];l,r=sp.min(),sp.max();top=nd.gaussian_filter1d(top,1);e=np.clip(np.minimum(x-l,r-x)/(w*.26),0,1);b=top+(h*(1.0-.1*np.abs(x/w-.5)*2)-top)*(e*(2-e));y=np.arange(h)[:,None];A=np.clip((y-top)/1.6,0,1)*np.clip((b-y)/(np.maximum(b-top,2)*.34),0,1);s2=(a>.9)*1.;f=0;ww=1e-12
    for sg,k in((6,1),(14,.02),(40,.0004)):f=f+np.dstack([nd.gaussian_filter(q[...,c]*s2,sg) for c in range(3)])*k;ww=ww+nd.gaussian_filter(s2,sg)*k
    f=f/ww[...,None];return rgba(q[...,:3]*a[...,None]+f*(1-a[...,None]),np.maximum(A,a*np.clip((b-y)/6,0,1)))
HILL=[hill(full(MT[i])) for i in(0,2,3,4,7,11,12)]
MT=[full(q) for q in MT]
def afloat(f,box,k=70,fill=False): # things on the sea: the sea is the only thing with hardly any red
    x0,y0,x1,y1=box;c=load(f)[y0:y1,x0:x1];e=np.r_[c[:2].reshape(-1,3),c[-2:].reshape(-1,3)];B=np.median(e,0);a=np.clip((c[...,0]-B[0]-14)/k,0,1)
    if fill:
        s=nd.binary_fill_holes(nd.binary_closing(np.pad(a>.4,8),iterations=4))[8:-8,8:-8];s=nd.binary_opening(s,iterations=2);a=np.maximum(a,nd.gaussian_filter(nd.binary_erosion(s,iterations=1).astype(float),.8))
    C=np.where(a[...,None]>.02,(c-(1-a[...,None])*B)/np.maximum(a[...,None],.02),c);return crop(rgba(C,a))
MU,WO=IMG+'map_us.webp',IMG+'bj_map.webp'
BOAT=[afloat(MU,(132,532,206,612),fill=True),afloat(WO,(886,876,970,964),fill=True)]
WAVE=[afloat(MU,b) for b in((184,454,282,480),(110,640,220,664),(40,680,160,706))]+[afloat(WO,(632,1044,756,1080))]
WHALE=afloat(WO,(992,1054,1190,1190),40,True)
def web(n,w):
    q=Image.open(I+n).convert('RGBA');q=q.resize((w,round(q.height*w/q.width)),Image.LANCZOS);return np.asarray(q).astype(np.float32)
def yurt(n=150):
    y,x=np.mgrid[0:int(n*.72),0:n].astype(np.float32);u=(x-n/2)/(n*.44);v=y/n;L=np.clip(.62-.42*u+.0*v,0,1.1);q=np.zeros((y.shape[0],n,4),np.float32)
    rim=.05*np.sqrt(np.clip(1-u*u,0,1));wall=(np.abs(u)<1)&(v>.36+rim)&(v<.6+rim*1.2);roof=(np.abs(u)<1.06)&(v>.36-.27*np.sqrt(np.clip(1-(np.abs(u)/1.06)**1.55,0,1)))&(v<.385+rim*1.05)
    for m,c in((wall,(244,234,214)),(roof,(250,244,230))):q[m]=np.r_[c,255];
    sh=(.66+.42*np.sqrt(np.clip(1-u*u,0,1))-.2*u)[...,None];q[...,:3]*=np.clip(sh,.5,1.06)
    for lo,hi,c in((.405,.44,(206,84,62)),(.565,.59,(58,130,170))):
        m=wall&(v>lo+rim)&(v<hi+rim);q[m,:3]=np.array(c)*np.clip(sh[m],.55,1.05)
    for k in(-.72,-.36,0,.36,.72):
        m=roof&(np.abs(u-k*np.clip((v-.1)/.29,0,1))<.018)&(v<.37);q[m,:3]*=.86
    d=(np.abs(u)<.17)&(v>.44+rim)&(v<.6+rim*1.2);q[d,:3]=np.array((190,98,48))*np.clip(sh[d],.6,1);m=(((x-n/2)/(n*.09))**2+((v-.105)/.035)**2)<1;q[m]=(206,84,62,255)
    return crop(np.dstack([np.clip(q[...,:3],0,255),nd.gaussian_filter(q[...,3],.7)]))
YURT=yurt()

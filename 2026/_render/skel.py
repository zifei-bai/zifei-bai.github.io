# rounded lettering: the centre lines of a very thin rounded font, without the little feet and stubs, to be inflated by the renderer into even, completely round strokes
import numpy as np, sys, os
from PIL import Image, ImageDraw, ImageFont
import scipy.ndimage as nd
S=sys.argv[1]; F=S+'/r3/fonts/rhr/ResourceHanRoundedCN-ExtraLight.ttf'; PX=600; OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)
def thin(b):
    b=np.pad(b,1).astype(np.uint8)
    while True:
        ch=False
        for s in (0,1):
            p=[np.roll(np.roll(b,-dy,0),-dx,1) for dy,dx in ((-1,0),(-1,1),(0,1),(1,1),(1,0),(1,-1),(0,-1),(-1,-1))]
            B=sum(q.astype(np.int16) for q in p); A=sum(((p[i]==0)&(p[(i+1)%8]==1)).astype(np.int16) for i in range(8))
            c=(p[0]*p[2]*p[4]==0)&(p[2]*p[4]*p[6]==0) if s==0 else (p[0]*p[2]*p[6]==0)&(p[0]*p[4]*p[6]==0)
            m=(b==1)&(B>=2)&(B<=6)&(A==1)&c
            if m.any(): b[m]=0; ch=True
        if not ch: break
    return b[1:-1,1:-1].astype(bool)
K=np.ones((3,3),int)
def nb(s): return nd.convolve(s.astype(int),K,mode='constant')-1
def prune(s,L):
    # branches that start at a loose end and meet a junction within L pixels go; free strokes stay
    s=s.copy(); H,W=s.shape
    for _ in range(3):
        n=nb(s); ends=np.argwhere(s&(n==1)); cut=0
        for y,x in ends:
            path=[(y,x)]; seen={(y,x)}; cy,cx=y,x; hit=False
            while len(path)<=L:
                q=[(cy+a,cx+b) for a in (-1,0,1) for b in (-1,0,1) if (a or b) and 0<=cy+a<H and 0<=cx+b<W and s[cy+a,cx+b] and (cy+a,cx+b) not in seen]
                if len(q)==0: break
                if len(path)>2 and (n[cy,cx]>=3 or len(q)>1): hit=True; break
                q.sort(key=lambda p:abs(p[0]-cy)+abs(p[1]-cx)); cy,cx=q[0]; seen.add((cy,cx)); path.append((cy,cx))
            if hit:
                for p in path[:-1]: s[p]=False
                cut+=1
        if not cut: break
    return s
# loose ends shorter than this are taken away. Only the little feet below a box may go; anything that belongs to the way the character is written (the bars of 其 that stick out, the hook of 新, the upright of 寺) has to stay
def cutoff(ch): return round(PX*(.09 if ch in '石回自西日谷' else .034))
for name,text in [q.split('=') for q in sys.argv[3:]]:
    f=ImageFont.truetype(F,PX); parts=[]; Q=[]
    for ch in text:
        im=Image.new('L',(PX,round(PX*1.2)),0); ImageDraw.Draw(im).text((0,round(PX*.98)),ch,font=f,fill=255,anchor='ls'); g=np.asarray(im)>110; k=prune(thin(g),cutoff(ch)); parts.append(k); Q.append((ch,round(float(k.sum())*1.12/PX,2)))
    R=[min(.064,max(.034,.30/q[1]**.98)) for q in Q]; lo=min(R); R=[min(r,lo*1.32) for r in R]; lo=min(R); print(name,'fat',round(lo,4),[(q[0],q[1],round(r,3)) for q,r in zip(Q,R)])
    parts=[nd.distance_transform_edt(~k)<=max(2.6,(r-lo)*PX) for k,r in zip(parts,R)]; open(f'{OUT}/{name}.txt','w').write(f'{lo:.4f}')
    M=np.concatenate(parts,1); Image.fromarray((M*255).astype(np.uint8)).save(f'{OUT}/{name}.png'); print(name,M.shape)

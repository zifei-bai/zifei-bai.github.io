"""Takes single things out of a painted map: what is not ground becomes a piece with soft edges."""
from PIL import Image
import numpy as np
from scipy import ndimage as nd
import os
IMG=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../img/')
def load(f): return np.asarray(Image.open(f).convert('RGB')).astype(float)
def ground(im,kind):
    r,g,b=im[...,0],im[...,1],im[...,2]
    if kind=='green': m=(g>150)&(g-b>60)&(r-b>50)&(abs(r-g)<38)
    else: m=(r>205)&(r-b>70)&(r-g>25)&(r-g<75)&(g>140)
    m=nd.binary_erosion(m,iterations=3)
    w=nd.gaussian_filter(m.astype(float),28)+1e-4
    return np.stack([nd.gaussian_filter(im[...,c]*m,28)/w for c in range(3)],-1),m,w
def matte(im,G,lo=9,hi=46):
    d=np.sqrt((((im-G)*[.9,1,1.1])**2).sum(-1));a=np.clip((nd.gaussian_filter(d,.6)-lo)/(hi-lo),0,1)
    C=np.where(a[...,None]>.02,(im-(1-a[...,None])*G)/np.maximum(a[...,None],.02),im);return np.clip(C,0,255),a

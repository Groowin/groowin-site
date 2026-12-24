# рендер → тұман + фотоаппарат бұлыңғырлығы (жарық дискісі) → webp
import sys,numpy as np,os
from PIL import Image
def lin(x): x=np.clip(x,0,.995)**2.2; return x/(1.12-x)
def back(y): return np.clip(y*1.12/(1+y),0,1)**(1/2.2)
def disc(im,r):
    if r<.5: return im
    h,w,_=im.shape; p=int(r*2)+4; q=np.pad(im,((p,p),(p,p),(0,0)),'edge'); H,W=q.shape[:2]; y=np.minimum(np.arange(H),H-np.arange(H))[:,None]; x=np.minimum(np.arange(W),W-np.arange(W))[None]; k=np.clip(r+.5-np.hypot(x,y),0,1); k*=1+.35*(np.hypot(x,y)/r)**2*(k>0); k/=k.sum(); F=np.fft.rfft2(k)
    return np.stack([np.fft.irfft2(np.fft.rfft2(q[...,c])*F,s=(H,W)) for c in range(3)],-1)[p:-p,p:-p]
def rd(p):
    import bpy; i=bpy.data.images.load(os.path.abspath(p)); i.colorspace_settings.name='Non-Color'; w,h=i.size; a=np.empty(w*h*4,np.float32); i.pixels.foreach_get(a); return a.reshape(h,w,4)[::-1,:,:3].astype(np.float64)
def post(path,out,blur=5,mist=None,q=74,sat=None):
    a=rd(path+'.png')
    if mist: m=rd(path+'_m.png'); c=np.array([x**(1/2.2) for x in mist[1:4]]); a=a*(1-m)+c*m
    sat=sat or (1.22 if mist else 1.0); a=back(np.maximum(disc(lin(a),blur),0)); l=a@np.array([.3,.6,.1]); a=l[...,None]+(a-l[...,None])*sat; g=np.random.default_rng(1).normal(0,.006,a.shape[:2])[...,None]; Image.fromarray((np.clip(a+g*0,0,1)*255+.5).astype('uint8')).save(out,quality=q,method=6)

# Нақты рельеф (Terrain Tiles) + Natural Earth → карта суреті, биіктік
import numpy as np, json
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter as G, zoom
X0,Y0,NX,NY=79,38,18,12
W=np.zeros((NY*256,NX*256),np.float32)
for i in range(NX):
    for j in range(NY):
        a=np.asarray(Image.open(f't/{X0+i}_{Y0+j}.png').convert('RGB')).astype(np.float32); W[j*256:j*256+256,i*256:i*256+256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
n=128*256
px=lambda lo,la:(((lo+180)/360*n)-X0*256,((1-np.arcsinh(np.tan(np.radians(la)))/np.pi)/2*n)-Y0*256)
# қиық: 45–89°Ш.Б.
x0,y0=px(44.2,57.2);x1,y1=px(89.6,39.2);x0,y0,x1,y1=map(int,(x0,y0,x1,y1));H=W[y0:y1,x0:x1];h,w=H.shape;print(w,h)
geo=json.load(open('c.json'));kz=[f['geometry'] for f in geo['features'] if f['properties']['ADM0_A3'] in('KAZ','KAB')]
def polys(g): return g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
def mask(gs,S=1):
    im=Image.new('L',(w,h));d=ImageDraw.Draw(im)
    for g in gs:
        for p in polys(g):
            for k,r in enumerate(p): d.polygon([(px(a,b)[0]-x0,px(a,b)[1]-y0) for a,b,*_ in r],fill=0 if k else 255)
    return np.asarray(im).astype(np.float32)/255
K=np.maximum(mask(kz[:1]),mask(kz[1:]));A=mask([f['geometry'] for f in geo['features']])
lk=json.load(open('l.json'));L=np.maximum(mask([f['geometry'] for f in lk['features'] if f['geometry']]),1-np.maximum(A,K))
im=Image.new('L',(w,h));d=ImageDraw.Draw(im)
for f in json.load(open('r.json'))['features']:
    g=f['geometry']
    if not g: continue
    for l in (g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]):
        d.line([(px(a,b)[0]-x0,px(a,b)[1]-y0) for a,b,*_ in l],fill=255,width=3 if f['properties'].get('scalerank',9)<6 else 2)
R=np.asarray(im.filter(ImageFilter.GaussianBlur(.7))).astype(np.float32)/255
yy,xx=np.mgrid[0:h,0:w];lat=np.degrees(np.arctan(np.sinh(np.pi*(1-2*(yy+y0+Y0*256)/n))));lon=(xx+x0+X0*256)/n*360-180
res=156543*np.cos(np.radians(48))/128
def shade(E,az,alt,z):
    gy,gx=np.gradient(E,res);gx=gx*z;gy=gy*z;m=np.sqrt(gx*gx+gy*gy+1);a=np.radians(az);t=np.radians(alt);lx,ly,lz=np.sin(a)*np.cos(t),-np.cos(a)*np.cos(t),np.sin(t);return (-gx*lx-gy*ly+lz)/m
E=G(H,.8);S=.6*shade(E,315,42,7)+.25*shade(G(H,4),300,45,14)+.15*shade(E,20,50,7);S=S/np.sin(np.radians(42))
# түстер: шөл → дала → орман → тау → қар
def mix(a,b,t): return a+(b-a)*t[...,None]
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
rng=np.random.default_rng(7);N=sum(G(rng.standard_normal((h//4+1,w//4+1)),s)*s*k for s,k in((3,1),(9,1.2),(28,1.4)));N/=N.std();N=zoom(N,4,order=1)[:h,:w]
C=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],np.float32)/255
wet=np.clip(ss(44.5,53.5,lat+N*.55)+.25*ss(600,1500,H)*ss(74,84,lon),0,1)
base=mix(np.broadcast_to(C('cda673'),(h,w,3)),C('b9a45c'),ss(.12,.4,wet));base=mix(base,C('8f9a4b'),ss(.35,.68,wet));base=mix(base,C('5f7f3d'),ss(.68,1,wet))
base=mix(base,C('b98f63'),.55*ss(.4,1.6,N)*(1-wet))
base=mix(base,C('4f6d3a'),ss(900,1700,H)*(.55+.35*ss(43,49,lat)));base=mix(base,C('7d7668'),ss(2300,3100,H));base=mix(base,C('f7f9fc'),ss(3300,3900,H+N*120-(lat-43)*180))
base=mix(base,C('c2b28a'),(1-ss(-28,30,H))*.45*(1-wet))
c=base*np.clip(.22+.80*S,0,1.55)[...,None]
Ls=G(L,1);dep=G(L,14);wat=mix(np.broadcast_to(C('4fb0bd'),(h,w,3)),C('1d5f8c'),ss(.45,1,dep));c=mix(c,wat,ss(.35,.65,Ls));c=mix(c,C('3f93b0'),R*.8*(1-Ls))
# ел сыртын күңгірттеу, шекараны жарықтау
Ks=G(K,1.2);gray=c.mean(-1,keepdims=True);out=(c*.45+gray*.55)*np.array([.46,.56,.72])*.8;out=mix(out,wat*np.array([.55,.66,.80]),Ls);c=mix(out,c,Ks)
rim=np.exp(-((G(K,1.6)-.5)/.17)**2);glow=G(K,16)*(1-K);c=mix(c,C('ffe9b0'),rim*.95);c+=glow[...,None]*np.array([.42,.30,.12])
c=np.clip(c,0,1);im=Image.fromarray((c*255).astype(np.uint8))
im=im.resize((2560,round(2560*h/w)),Image.LANCZOS);im=im.filter(ImageFilter.UnsharpMask(1.2,60,2));im.save('map.webp',quality=80,method=6);im.save('map.png')
e=np.where(L>.5,np.minimum(H,E),E);e=G(np.clip(e,-30,6000),2.2);e=np.asarray(Image.fromarray(e).resize((640,round(640*h/w)),Image.BOX));u=np.sqrt(np.clip((e+30)/6030,0,1));Image.fromarray((u*255).round().astype(np.uint8)).save('height.webp',quality=88,method=6)
import os;print(im.size,os.path.getsize('map.webp'),os.path.getsize('height.webp'));json.dump(dict(x0=(x0+X0*256)/n,x1=(x1+X0*256)/n,y0=(y0+Y0*256)/n,y1=(y1+Y0*256)/n),open('box.json','w'));print(open('box.json').read())

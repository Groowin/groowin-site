# Blender Cycles: зертханалардың артқы көрінісі. Бәрі процедуралық, сырттан сурет алынбайды
import bpy, math, random, sys, warnings, numpy as np
from mathutils import Vector, Euler
warnings.filterwarnings('ignore')
R=random.Random(5)
def hexc(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple(((x+.055)/1.055)**2.4 if x>.04 else x/12.92 for x in c)+(1,)
def reset(seed=5):
    bpy.ops.wm.read_factory_settings(use_empty=True); R.seed(seed)
def link(o): bpy.context.scene.collection.objects.link(o); return o
def mat(color='#888888',rough=.6,metal=0,var=.25,scale=4,bump=.15,emit=0,glass=False,color2=None,stretch=(1,1,1),kind='noise',flat=False):
    m=bpy.data.materials.new('m'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; c=hexc(color)
    b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if glass: b.inputs['Transmission Weight'].default_value=1; b.inputs['Base Color'].default_value=c; return m
    if emit: b.inputs['Emission Color'].default_value=c; b.inputs['Emission Strength'].default_value=emit; b.inputs['Base Color'].default_value=c; return m
    if var==0 and bump==0: b.inputs['Base Color'].default_value=c; return m
    tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=stretch; mp.inputs['Rotation'].default_value=(math.pi/2 if kind=='brick' and not flat else 0,0,0); l.new(tc.outputs['Object'],mp.inputs[0])
    if kind=='noise': t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=8; t.inputs['Roughness'].default_value=.62; f=t.outputs[0]
    elif kind=='brick':
        t=n.new('ShaderNodeTexBrick'); t.inputs['Scale'].default_value=scale; t.inputs['Color1'].default_value=c; t.inputs['Color2'].default_value=hexc(color2 or color); t.inputs['Mortar'].default_value=tuple(x*.45 for x in c[:3])+(1,); f=t.outputs[1]
    elif kind=='wave': t=n.new('ShaderNodeTexWave'); t.inputs['Scale'].default_value=scale; t.inputs['Distortion'].default_value=3; t.inputs['Detail'].default_value=3; f=t.outputs[1]
    elif kind=='checker': t=n.new('ShaderNodeTexChecker'); t.inputs['Scale'].default_value=scale; f=t.outputs[1]
    elif kind=='voronoi': t=n.new('ShaderNodeTexVoronoi'); t.inputs['Scale'].default_value=scale; f=t.outputs[0]
    l.new(mp.outputs[0],t.inputs['Vector'])
    if kind=='brick': l.new(t.outputs[0],b.inputs['Base Color'])
    else:
        r=n.new('ShaderNodeValToRGB'); d=hexc(color2) if color2 else tuple(x*(1-var*1.6) for x in c[:3])+(1,); e=r.color_ramp.elements; e[0].position=.3; e[1].position=.7; e[0].color=d; e[1].color=c if color2 else tuple(min(1,x*(1+var)) for x in c[:3])+(1,)
        if kind=='checker': e[0].position=.4;e[1].position=.6
        l.new(f,r.inputs[0]); l.new(r.outputs[0],b.inputs['Base Color'])
    if bump: u=n.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.1; l.new(f,u.inputs['Height']); l.new(u.outputs[0],b.inputs['Normal'])
    return m
def _fin(o,m,bev=0,smooth=False):
    if m: o.data.materials.append(m)
    if bev: x=o.modifiers.new('b','BEVEL'); x.width=bev; x.segments=3
    if smooth: o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
    return o
def box(x,y,z,w,d,h,m,rot=0,bev=.02):  # z — төменгі беті
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+h/2),rotation=(0,0,rot)); o=bpy.context.object; o.scale=(w,d,h); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); return _fin(o,m,bev)
def cyl(x,y,z,r,h,m,r2=None,rot=(0,0,0),n=48,bev=0):
    bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r if r2 is None else r2,depth=h,vertices=n,location=(x,y,z+h/2),rotation=rot); return _fin(bpy.context.object,m,bev,True) if False else _flat(bpy.context.object,m,bev)
def _flat(o,m,bev=0):
    _fin(o,m,bev); bpy.context.view_layer.objects.active=o
    for p in o.data.polygons: p.use_smooth=len(p.vertices)==4 or len(p.vertices)==3
    return o
def ball(x,y,z,r,m,s=(1,1,1),n=32): bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=n,ring_count=n//2,location=(x,y,z)); o=bpy.context.object; o.scale=s; return _fin(o,m,0,True)
def tor(x,y,z,r,t,m,rot=(0,0,0)): bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,location=(x,y,z),rotation=rot,major_segments=96,minor_segments=16); return _fin(bpy.context.object,m,0,True)
def lathe(x,y,z,pts,m,n=64):
    v=[];f=[];k=len(pts)
    for i in range(n):
        a=2*math.pi*i/n; v+=[(r*math.cos(a),r*math.sin(a),h) for r,h in pts]
    for i in range(n):
        for j in range(k-1): f.append((i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+j+1,i*k+j+1))
    return mesh(v,f,m,(x,y,z),True)
def mesh(v,f,m,loc=(0,0,0),smooth=False):
    d=bpy.data.meshes.new('d'); d.from_pydata(v,[],f); o=link(bpy.data.objects.new('o',d)); o.location=loc; return _fin(o,m,0,smooth)
def tube(p,r,m):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=4; s=c.splines.new('POLY'); s.points.add(len(p)-1)
    for i,q in enumerate(p): s.points[i].co=(*q,1)
    o=link(bpy.data.objects.new('t',c)); c.materials.append(m); return o
def noise2(X,Y,seed):
    g=np.random.default_rng(seed).random((256,256)); i=np.floor(X).astype(int); j=np.floor(Y).astype(int); u=X-i; v=Y-j; u=u*u*u*(u*(u*6-15)+10); v=v*v*v*(v*(v*6-15)+10); a=lambda p,q:g[p%256,q%256]
    return (a(i,j)*(1-u)+a(i+1,j)*u)*(1-v)+(a(i,j+1)*(1-u)+a(i+1,j+1)*u)*v
def fbm(X,Y,seed=1,oct=8,ridge=False,gain=.5):
    s=0;a=1;t=0;w=1
    for k in range(oct):
        n=noise2(X+k*17.3,Y+k*9.1,seed+k)
        if ridge: n=(1-abs(n*2-1))**2; m=n*w; w=np.clip(n*1.6,0,1); n=m
        s=s+a*n; t+=a; a*=gain; X,Y=X*1.6*1.2+Y*.6,Y*1.6*1.2-X*.6
    return s/t
def terrain(x0,x1,y0,y1,n,fn,m,smooth=True):
    x=np.linspace(x0,x1,n); y=np.linspace(y0,y1,n); X,Y=np.meshgrid(x,y); Z=fn(X,Y); v=np.stack([X,Y,Z],-1).reshape(-1,3); i=np.arange(n*n).reshape(n,n); f=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
    d=bpy.data.meshes.new('t'); d.from_pydata(v.tolist(),[],f.tolist()); o=link(bpy.data.objects.new('t',d)); return _fin(o,m,0,smooth)
def slopemat(low,rock,snow=None,snowz=0,soft=1,steep=.62,rough=.9,scale=1.5):
    m=bpy.data.materials.new('s'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; b.inputs['Roughness'].default_value=rough; g=n.new('ShaderNodeNewGeometry'); s=n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Normal'],s.inputs[0]); p=n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Position'],p.inputs[0])
    t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=10; l.new(g.outputs['Position'],t.inputs['Vector'])
    def ramp(c1,c2):
        r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=hexc(c1); r.color_ramp.elements[1].color=hexc(c2); r.color_ramp.elements[0].position=.35; r.color_ramp.elements[1].position=.65; l.new(t.outputs[0],r.inputs[0]); return r.outputs[0]
    def mr(v,a,c):
        q=n.new('ShaderNodeMapRange'); q.interpolation_type='SMOOTHSTEP'; l.new(v,q.inputs[0]); q.inputs[1].default_value=a; q.inputs[2].default_value=c; return q.outputs[0]
    def mix(f,a,c):
        q=n.new('ShaderNodeMix'); q.data_type='RGBA'; l.new(f,q.inputs[0]); l.new(a,q.inputs[6]); l.new(c,q.inputs[7]); return q.outputs[2]
    c=mix(mr(s.outputs[2],steep-.1,steep+.1),ramp(*rock),ramp(*low))
    if snow:
        a=n.new('ShaderNodeMath'); a.operation='MULTIPLY'; l.new(mr(p.outputs[2],snowz-soft,snowz+soft),a.inputs[0]); l.new(mr(s.outputs[2],.42,.6),a.inputs[1]); c=mix(a.outputs[0],c,ramp(snow,snow))
    l.new(c,b.inputs['Base Color']); u=n.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.5; l.new(t.outputs[0],u.inputs['Height']); l.new(u.outputs[0],b.inputs['Normal']); return m
def mountains(y=260,h=70,seed=3,m=None,w=700,d=360,scale=90,base=-6,n=700,fall=.35):
    return terrain(-w/2,w/2,y-d*.35,y+d*.65,n,lambda X,Y: base+h*1.9*fbm(X/scale/1.75+40,Y/scale/1.75+40,seed,9,True,.44)*np.clip((Y-(y-d*.35))/(d*fall),0,1)**1.3, m or slopemat(('#4f5f3c','#6a7748'),('#57534f','#7d766e'),'#f4f8ff',h*.5,h*.12))
def water(y0=-50,y1=500,w=900,z=0,color='#0d5f7d',rough=.06,wave=.35,scale=.6):
    m=bpy.data.materials.new('w'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; b.inputs['Base Color'].default_value=hexc(color); b.inputs['Roughness'].default_value=rough; b.inputs['Specular IOR Level'].default_value=.4; g=n.new('ShaderNodeNewGeometry'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,2.6,1); l.new(g.outputs['Position'],mp.inputs[0]); t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=6; l.new(mp.outputs[0],t.inputs['Vector']); u=n.new('ShaderNodeBump'); u.inputs['Strength'].default_value=wave; l.new(t.outputs[0],u.inputs['Height']); l.new(u.outputs[0],b.inputs['Normal'])
    return mesh([(-w,y0,z),(w,y0,z),(w,y1,z),(-w,y1,z)],[(0,1,2,3)],m)
def ground(m,z=0,w=900,y0=-50,y1=900): return mesh([(-w,y0,z),(w,y0,z),(w,y1,z),(-w,y1,z)],[(0,1,2,3)],m)
def spruce(h=8,snow=False,seed=1):  # шырша үлгісі: көп қабат ине бұтақ
    q=random.Random(seed); v=[];f=[]
    for k in range(26):
        u=k/26; r=h*.23*(1-u)**.85+.05; z=h*(.1+.9*u); c=16
        for i in range(c):
            a=2*math.pi*(i+q.random()*.7)/c; L=r*(.7+q.random()*.5); w=L*.32; dz=-L*(.35+q.random()*.3); ca,sa=math.cos(a),math.sin(a); b=len(v)
            v+=[(0,0,z),(ca*L*.6-sa*w,sa*L*.6+ca*w,z+dz*.5),(ca*L,sa*L,z+dz),(ca*L*.6+sa*w,sa*L*.6-ca*w,z+dz*.5)]; f.append((b,b+1,b+2,b+3))
    d=bpy.data.meshes.new('sp'); d.from_pydata(v,[],f); d.materials.append(mat('#2f4b33' if not snow else '#8fa3a6',.9,var=.35,scale=1,bump=0,color2=None if not snow else '#2f463c')); return d
def leafy(h=8,color='#4d7a34',seed=1):
    q=np.random.default_rng(seed); n=7000; blobs=q.normal(size=(14,3))*[h*.17,h*.17,h*.13]+[0,0,h*.66]; c=blobs[q.integers(0,14,n)]; u=q.normal(size=(n,3)); u/=np.linalg.norm(u,axis=1)[:,None]; p=c+u*h*.15*(.75+.35*q.random((n,1))); v=[];f=[]
    for i in range(n):
        a=q.normal(size=3); b=np.cross(a,q.normal(size=3)); a/=np.linalg.norm(a); b/=np.linalg.norm(b); s=h*.017; b0=len(v); v+=[tuple(p[i]+a*s),tuple(p[i]+b*s),tuple(p[i]-a*s),tuple(p[i]-b*s)]; f.append((b0,b0+1,b0+2,b0+3))
    k=len(f); r=h*.03; b0=len(v)
    for i in range(8): a=i*math.pi/4; v+=[(r*math.cos(a),r*math.sin(a),0),(r*.6*math.cos(a),r*.6*math.sin(a),h*.65)]
    f+=[(b0+2*i,b0+2*((i+1)%8),b0+2*((i+1)%8)+1,b0+2*i+1) for i in range(8)]
    d=bpy.data.meshes.new('lf'); d.from_pydata(v,[],f); d.materials.append(mat(color,.8,var=.4,scale=.8,bump=0)); d.materials.append(mat('#5a4633',.9)); 
    for i in range(k,len(f)): d.polygons[i].material_index=1
    return d
def scatter(data,pts,smin=.7,smax=1.25):
    for x,y,z in pts: o=link(bpy.data.objects.new('i',data[R.randrange(len(data))] if isinstance(data,list) else data)); o.location=(x,y,z); o.scale=(R.uniform(smin,smax),)*3; o.rotation_euler=(0,0,R.random()*6.28)
def sky(elev=35,rot=200,strength=.25,air=1,dust=1,sun=.6,disc=True):
    s=bpy.context.scene; w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; n=w.node_tree.nodes; l=w.node_tree.links; t=n.new('ShaderNodeTexSky'); t.sky_type='MULTIPLE_SCATTERING'; t.sun_elevation=math.radians(elev); t.sun_rotation=math.radians(rot); t.air_density=air; t.aerosol_density=dust; t.sun_intensity=sun; t.sun_disc=disc; l.new(t.outputs[0],n['Background'].inputs[0]); n['Background'].inputs[1].default_value=strength; return t
def dome(top='#9fc4e8',low='#e8eef5',strength=1,clouds=0,cloudc='#ffffff',cscale=3,sunpos=None,sunc='#ffb060',mid=None):
    s=bpy.context.scene; w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; n=w.node_tree.nodes; l=w.node_tree.links; tc=n.new('ShaderNodeTexCoord'); sp=n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Generated'],sp.inputs[0]); r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].color=hexc(low); e[1].color=hexc(top); e[0].position=0; e[1].position=.42
    if mid: q=e.new(.13); q.color=hexc(mid)
    l.new(sp.outputs[2],r.inputs[0]); c=r.outputs[0]
    if clouds:
        m=n.new('ShaderNodeMapping'); m.inputs['Scale'].default_value=(1,1,3.4); l.new(tc.outputs['Generated'],m.inputs[0]); t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=cscale; t.inputs['Detail'].default_value=9; t.inputs['Roughness'].default_value=.58; l.new(m.outputs[0],t.inputs['Vector']); k=n.new('ShaderNodeMapRange'); k.interpolation_type='SMOOTHSTEP'; l.new(t.outputs[0],k.inputs[0]); k.inputs[1].default_value=.62-clouds*.2; k.inputs[2].default_value=.78-clouds*.16; x=n.new('ShaderNodeMix'); x.data_type='RGBA'; l.new(k.outputs[0],x.inputs[0]); l.new(c,x.inputs[6]); x.inputs[7].default_value=hexc(cloudc); c=x.outputs[2]
    l.new(c,n['Background'].inputs[0]); n['Background'].inputs[1].default_value=strength
def sun(elev=40,az=-40,power=3,color='#fff0dc',size=1):  # az: 0 – алдымыздан, оң таңбасы оң жақтан, 180 – арқамыздан
    d=bpy.data.lights.new('s','SUN'); d.energy=power; d.color=hexc(color)[:3]; d.angle=math.radians(size); o=link(bpy.data.objects.new('s',d)); e,a=math.radians(elev),math.radians(az); o.rotation_euler=Vector((math.sin(a)*math.cos(e),math.cos(a)*math.cos(e),math.sin(e))).to_track_quat('Z','Y').to_euler(); return o
def area(x,y,z,w,h,power,color='#ffffff',to=(0,6,1)):
    d=bpy.data.lights.new('a','AREA'); d.shape='RECTANGLE'; d.size=w; d.size_y=h; d.energy=power; d.color=hexc(color)[:3]; o=link(bpy.data.objects.new('a',d)); o.location=(x,y,z); o.rotation_euler=(Vector((x,y,z))-Vector(to)).to_track_quat('Z','Y').to_euler(); o.visible_camera=False; return o
def bulb(x,y,z,r=.08,color='#ffd08a',e=60): return ball(x,y,z,r,mat(color,emit=e))
def haze(density=.004,color='#cfe0f2',y0=5,y1=700,h=120):
    o=box(0,(y0+y1)/2,-20,1400,y1-y0,h+20,None,bev=0); m=bpy.data.materials.new('v'); m.use_nodes=True; n=m.node_tree.nodes; n.remove(n['Principled BSDF']); v=n.new('ShaderNodeVolumePrincipled'); v.inputs['Density'].default_value=density; v.inputs['Color'].default_value=hexc(color); m.node_tree.links.new(v.outputs[0],n['Material Output'].inputs['Volume']); o.data.materials.append(m)
def mist(density,color='#c4d6ea'): bpy.context.scene['mist']=[density,*hexc(color)[:3]]
def room(w=12,d=9,h=4.2,wall=None,floor=None,ceil=None):
    box(0,d+.1,0,w+.4,.2,h,wall,bev=0); box(-w/2-.1,d/2-3,0,.2,d+6,h,wall,bev=0); box(w/2+.1,d/2-3,0,.2,d+6,h,wall,bev=0); box(0,d/2-3,-.2,w+.4,d+6.4,.2,floor,bev=0)
    if ceil: box(0,d/2-3,h,w+.4,d+6.4,.2,ceil,bev=0)
def window(x,y,z,w,h,frame,glow='#dcebff',e=6,nx=2,ny=3):  # терезе: жарық шығаратын әйнек пен жақтау
    box(x,y,z,w,.02,h,mat(glow,emit=e),bev=0)
    for i in range(nx+1): box(x-w/2+w*i/nx,y-.05,z-.05,.07 if 0<i<nx else .14,.1,h+.1,frame)
    for j in range(ny+1): box(x,y-.05,z+h*j/ny-.03,w+.14,.1,.06 if 0<j<ny else .12,frame)
def shelf(x,y,z,w,h,rows,m,colors,rough=.5,kind='mix',d=.45):
    box(x-w/2,y,z,.06,d,h,m); box(x+w/2,y,z,.06,d,h,m); mats=[mat(c,rough,var=.15,bump=.05) for c in colors]
    for i in range(rows+1): box(x,y,z+h*i/rows-.03,w,d,.05,m)
    for i in range(rows):
        q=x-w/2+.12; H=h/rows
        while q<x+w/2-.18:
            b=R.uniform(.06,.22); t=H*R.uniform(.35,.82); k=R.choice(mats); zz=z+H*i+.03; c=kind if kind!='mix' else R.choice(['box','jar','book'])
            if c=='jar': lathe(q+b/2,y-.05,zz,[(0,0),(b*.5,0),(b*.5,t*.62),(b*.22,t*.78),(b*.24,t),(0,t)],k,24)
            elif c=='book':
                for _ in range(R.randint(2,5)): s=R.uniform(.03,.07); box(q+s/2,y,zz,s*.94,d*.7,t*R.uniform(.8,1),R.choice(mats),bev=.004); q+=s
                b=.02
            else: box(q+b/2,y,zz,b,d*.7,t,k,rot=R.uniform(-.1,.1))
            q+=b+R.uniform(.02,.1)
def curtain(x0,x1,y,z,h,m,folds=14,depth=.18):
    n=folds*12; v=[];f=[]
    for i in range(n+1):
        u=i/n; X=x0+(x1-x0)*u; Y=y+depth*math.sin(u*folds*2*math.pi)+depth*.4*math.sin(u*folds*5.1); v+=[(X,Y,z),(X,Y*1+.02,z+h)]
    f=[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)]; return mesh(v,f,m,smooth=True)
def camera(z=1.5,horizon=.5,fov=52,y=-3,x=0,aspect=(16,9),yaw=0):  # horizon — суреттің төменгі шетінен көкжиекке дейінгі үлес
    s=bpy.context.scene; c=bpy.data.cameras.new('c'); o=link(bpy.data.objects.new('c',c)); s.camera=o; o.location=(x,y,z); o.rotation_euler=(math.pi/2,0,math.radians(-yaw)); c.angle=math.radians(fov); c.shift_y=(.5-horizon)*aspect[1]/aspect[0]; c.clip_end=3000; s['aspect']=aspect
def _png(path,w,h,samples,view,look,exposure):
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.samples=samples; c.use_denoising=samples>4; c.use_adaptive_sampling=True; c.max_bounces=6; c.sample_clamp_indirect=6; c.sample_clamp_direct=0; c.caustics_reflective=c.caustics_refractive=False
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100; s.view_settings.view_transform=view; s.view_settings.look=look; s.view_settings.exposure=exposure; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGB'; s.render.image_settings.color_depth='16'; s.render.filepath=path; bpy.ops.render.render(write_still=True)
def render(path,width=1600,samples=48,exposure=0,look='AgX - Medium High Contrast'):
    s=bpy.context.scene; a=s['aspect']; h=round(width*a[1]/a[0]); _png(path+'.png',width,h,samples,'AgX',look,exposure)
    if 'mist' in s:
        k=s['mist']; m=bpy.data.materials.new('mi'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear(); c=n.new('ShaderNodeCameraData'); f=[c.outputs['View Distance']]
        for op,v in (('MULTIPLY',-k[0]),('EXPONENT',None),('MULTIPLY_ADD',-1)):
            q=n.new('ShaderNodeMath'); q.operation=op; l.new(f[0],q.inputs[0])
            if v is not None: q.inputs[1].default_value=v
            if op=='MULTIPLY_ADD': q.inputs[2].default_value=1
            f=[q.outputs[0]]
        e=n.new('ShaderNodeEmission'); l.new(f[0],e.inputs[0]); o=n.new('ShaderNodeOutputMaterial'); l.new(e.outputs[0],o.inputs[0]); s.view_layers[0].material_override=m
        s.world=bpy.data.worlds.new('bl'); s.world.use_nodes=True; s.world.node_tree.nodes['Background'].inputs[1].default_value=0
        for x in s.objects:
            if x.type=='LIGHT': x.hide_render=True
        _png(path+'_m.png',width,h,4,'Raw','None',0)

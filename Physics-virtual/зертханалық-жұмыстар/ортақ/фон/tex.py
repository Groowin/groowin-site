from s4 import *
def ortho(size=4,el=48,az=-60,power=3.2,world=.55,c='#fff4e6'):
    s=bpy.context.scene; c_=bpy.data.cameras.new('c'); o=link(bpy.data.objects.new('c',c_)); c_.type='ORTHO'; c_.ortho_scale=size; o.location=(0,0,20); s.camera=o; s['aspect']=(1,1); dome('#cfe0f4','#eef2f6',world); sun(el,az,power,c,3)
def P(m,s=6): return mesh([(-s,-s,0),(s,-s,0),(s,s,0),(-s,s,0)],[(0,1,2,3)],m)
def turf(cols,base,n,h,w,lean=.45,seed=4):
    P(mat(base,.95,var=.4,scale=3)); q=np.random.default_rng(seed)
    for cc in cols:
        m=n//len(cols); X,Y=q.random((2,m))*5-2.5; A=q.random(m)*6.28; B=q.random(m)*6.28; H=h*(.5+q.random(m)); L=lean*(.4+q.random(m)); W=w*(.7+.6*q.random(m)); k=[]
        a=np.stack([X-W*np.cos(A),Y-W*np.sin(A),np.zeros(m)],1); b=np.stack([X+W*np.cos(A),Y+W*np.sin(A),np.zeros(m)],1); c=np.stack([X+L*H*.4*np.cos(B)+W*.7*np.cos(A),Y+L*H*.4*np.sin(B)+W*.7*np.sin(A),H*.65],1); d=np.stack([X+L*H*.4*np.cos(B)-W*.7*np.cos(A),Y+L*H*.4*np.sin(B)-W*.7*np.sin(A),H*.65],1); e=np.stack([X+L*H*1.6*np.cos(B),Y+L*H*1.6*np.sin(B),H],1)
        V=np.stack([a,b,c,d,e],1).reshape(-1,3); I=np.arange(m)*5; mesh(V.tolist(),[(i,i+1,i+2,i+3) for i in I.tolist()]+[(i+3,i+2,i+4) for i in I.tolist()],mat(cc,.7,var=.35,scale=.7,bump=0))
def шөп(): turf(('#5f8f35','#7aa843','#4c7a2c'),'#3a4a22',90000,.16,.008); ortho()
def дала(): turf(('#c2a85c','#a48c48','#8a8a44'),'#8a7446',42000,.14,.006,.9); ortho()
def қар(): terrain(-3,3,-3,3,500,lambda X,Y:.16*fbm(X*.8+9,Y*.8,3,7),mat('#f4f7fc',.6,var=.03,scale=30,bump=.25)); ortho(4,24,-60,2.6,.8,'#ffeedd')
def құм():
    def f(X,Y): t=X*1.2+Y*7+2.2*fbm(X*.9,Y*.9,4,4); p=t%1; return .045*np.where(p<.68,np.sin(p/.68*math.pi/2)**1.4,np.cos((p-.68)/.32*math.pi/2))*(.6+.6*fbm(X+3,Y,8,3))+.05*fbm(X*.7,Y*.7,6,3)
    terrain(-3,3,-3,3,900,f,mat('#dcae72',.95,var=.14,scale=60,bump=.4)); ortho(4,26,-20,3.4,.5,'#ffe6c4')
def топырақ(): terrain(-3,3,-3,3,500,lambda X,Y:.09*fbm(X*2,Y*2,3,8),mat('#c9a06a',.95,var=.3,scale=14,bump=.6)); [ball(R.uniform(-2.4,2.4),R.uniform(-2.4,2.4),.05,R.uniform(.01,.05),mat(R.choice(['#a98d68','#8f7d68','#c4b08e']),.9),(1,1,.6),8) for _ in range(420)]; ortho(4,38,-50)
def плита():
    P(mat('#6f6a62',.95)); cs=[mat(c,.75,var=.18,scale=5,bump=.25) for c in ('#cfc8ba','#c4bcae','#d8d2c6','#bdb6aa')]
    for i in range(-4,5):
        for j in range(-7,8): box(i*.8+(.4 if j%2 else 0),j*.4,-.02,.785,.385,.05+R.uniform(0,.006),R.choice(cs),bev=.012)
    ortho(4,42,-50)
def бетон():
    P(mat('#c9c7c0',.9,var=.12,scale=2.2,bump=.12)); M=[mat(c,.8,var=0,bump=0) for c in ('#8f8c86','#e8e5de','#a39f98')]
    for k in range(700): ball(R.uniform(-2.2,2.2),R.uniform(-2.2,2.2),-.004,R.uniform(.006,.022),M[k%3],(1,1,.4),8)
    ortho(4,40,-50)
def ағаш():
    P(mat('#1c1009',.95)); 
    for j in range(-6,7):
        x=-2.6+R.uniform(-1.2,0)
        while x<2.4:
            L=R.uniform(1.6,2.8); m=mat(R.choice(['#d9d2c8','#cbc2b6','#e4ddd2']),.5,var=.33,scale=2.4,kind='noise',stretch=(1.0,11,1),bump=.12); o=box(x+L/2,j*.4,0,L-.012,.388,.05,m,bev=.008); 
            tc=[n for n in m.node_tree.nodes if n.type=='MAPPING'][0]; tc.inputs['Location'].default_value=(R.random()*30,R.random()*30,0); x+=L
    ortho(4,46,-60,2.8,.7)
def мәрмәр():
    P(mat('#8f8a82',.6))
    for i in range(-2,3):
        for j in range(-2,3): 
            m=mat('#f0ece6',.2,var=.16,scale=1.3,bump=0,kind='noise'); n=[n for n in m.node_tree.nodes if n.type=='TEX_NOISE'][0]; n.inputs['Distortion'].default_value=2.6; t=[n for n in m.node_tree.nodes if n.type=='MAPPING'][0]; t.inputs['Location'].default_value=(R.random()*30,R.random()*30,0); box(i*1.0,j*1.0,0,.992,.992,.05,m,bev=.005)
    ortho(4,60,-60,2.2,.9)

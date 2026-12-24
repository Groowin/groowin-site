from kit import *
WOOD=lambda c='#6b4526',r=.42,s=3: mat(c,r,var=.35,scale=s,stretch=(4,.4,1),bump=.1)
gold=lambda: mat('#d8a63a',.25,1,var=0,bump=0)
steel=lambda c='#b8c0c6',r=.3: mat(c,r,1,var=.08,scale=3,bump=0)
def s00():  # зергер шеберханасы
    w=WOOD('#5b3a22'); room(12,6,5,mat('#4a3626',.8,var=.2,scale=2),WOOD('#3a2417'),mat('#2b1d14')); 
    for x in (-4,0,4): shelf(x,5.6,.2,3.6,4,5,w,['#a8743a','#c9a45c','#5d7a6c','#8c3b2a','#d8cdb4','#39506b'])
    box(0,4.2,0,8,1.2,1,w); 
    for i in range(9): lathe(-3.6+i*.9,4.1,1,[(0,0),(.12,0),(.16,.1),(.05,.3),(.14,.42)],gold() if i%2 else steel(),32)
    for x in (-3,0,3): cyl(x,3.9,3.1,.32,.25,gold(),.08); bulb(x,3.9,3.05,.09,e=140); area(x,3.9,3,.5,.5,70,'#ffc987',to=(x,4,0))
    area(0,-1,4,6,3,90,'#ffd9a8'); camera(1.7,.42,70,-3); return dict(blur=8,exposure=1.3)
def s01():  # қысқы дала, теміржол
    dome('#7fb0e2','#f6e6d2',1.0,clouds=.4,mid='#cfe2f2'); sun(14,-50,3.2,'#ffe2b8'); m=mat('#eef3fa',.75,var=.08,scale=.05,bump=.25); terrain(-400,400,5,500,420,lambda X,Y:-1+2.2*fbm(X/60,Y/40,2,6)*np.clip(Y/60,0,1)-1.1,m); mountains(560,46,8,slopemat(('#aab7c6','#c8d4e2'),('#7f8b9a','#a3adba'),'#ffffff',6,12),w=1500,d=200,scale=130)
    p=[]; 
    for i in range(420): x=R.uniform(-220,220); y=R.uniform(110,300); p.append((x,y,-.8))
    scatter([spruce(7,True,k) for k in (1,2)],p); po=mat('#5a4634',.9)
    for i in range(14): cyl(-130+i*20,70,0,.16,8,po); box(-130+i*20,70,7,2.4,.12,.12,po)
    for k in (-1,0,1): tube([(-130+i*20/6+0, 70, 7.2-.5*math.sin(math.pi*(i%6)/6)+0) for i in range(80)] if k==0 else [(-130+i*20/6,70+k*1,7.2-.5*math.sin(math.pi*(i%6)/6)) for i in range(80)],.02,po)
    mist(.0014,'#e2dfe2'); camera(3,.385,60,-10); return dict(blur=3)
def s02():  # киіз үй іші
    red=mat('#8f1f22',.9,var=.3,scale=12,kind='checker',color2='#6f1419',bump=0); felt=mat('#d9c39b',.95,var=.2,scale=4,bump=.3); wd=mat('#a8402a',.5,var=.2,scale=5); box(0,3,-.1,16,16,.1,red,bev=0)
    n=64; r=6; v=[];f=[]
    for i in range(n+1): a=math.pi*i/n; v+=[(r*math.cos(a),r*math.sin(a),0),(r*math.cos(a),r*math.sin(a),2.9),(1.4*math.cos(a),1.4*math.sin(a),6)]
    f=[(3*i+j,3*i+3+j,3*i+4+j,3*i+1+j) for i in range(n) for j in (0,1)]; mesh(v,f,felt)
    for i in range(46):
        a=math.pi*i/45; p=lambda t,h:((r-.1)*math.cos(t),(r-.1)*math.sin(t),h); tube([p(a+(k/8)*.55,.1+2.7*k/8) for k in range(9)],.03,wd); tube([p(a-(k/8)*.55,.05+2.7*k/8) for k in range(9)],.03,wd); tube([((r-.1)*math.cos(a),(r-.1)*math.sin(a),2.85),(1.5*math.cos(a),1.5*math.sin(a),5.8)],.05,wd)
    for i in range(90): a=math.pi*i/89; box(5.75*math.cos(a),5.75*math.sin(a),2.55,.24,.03,.34,[mat('#c79a35',.8),mat('#8f1f22',.8),mat('#1f4a63',.8)][i%3],rot=a+math.pi/2,bev=0)
    cs=['#8c2b2b','#1f5a68','#b98322','#7a2350','#2a6246']
    for i,x in enumerate((-3.4,-1.75,0,1.75,3.4)):
        y=4.7-abs(x)*.42; box(x,y,0,1.45,.8,.95,mat(cs[i],.45,var=.35,scale=5,kind='checker',color2='#d8a63a',bump=0),bev=.05); box(x,y,.96,1.35,.75,.25,mat(cs[(i+2)%5],.95,scale=9),bev=.12); box(x,y,1.22,1.3,.7,.22,mat(cs[(i+3)%5],.95,scale=9),bev=.11)
    area(0,1,5.6,2,2,420,'#fff0d4',to=(0,4,0)); area(-3,-2,3,3,3,120,'#ffd6a0'); area(3,-2,3,3,3,90,'#ffd6a0'); camera(1.5,.33,72,-3); return dict(blur=6)
def s03():  # велотрек
    room(60,46,16,mat('#20283a',.8),mat('#2f7fc4',.35,var=.1),mat('#141a26')); wd=mat('#c98f52',.3,var=.25,scale=1.5,stretch=(.2,6,6),bump=.05); v=[];f=[];n=80
    for i in range(n+1): 
        a=math.pi*i/n; c,s=math.cos(a),math.sin(a); v+=[(20*c,6+14*s,0),(26*c,6+20*s,3.4)]
    mesh(v,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)],wd,smooth=True)
    for q,cc in ((.12,'#1a4fa0'),(.35,'#c62f2a'),(.6,'#1a1a1a')):
        tube([((20+6*q)*math.cos(math.pi*i/n),6+(14+6*q)*math.sin(math.pi*i/n),3.4*q+.06) for i in range(n+1)],.07,mat(cc,.4,var=0,bump=0))
    cols=[mat(c,.8,var=0,bump=0) for c in ('#b43a3a','#e6e2da','#2f5fa8','#e0b040','#30343c','#6c8a5a','#c98a70')]; body=[]
    for k in cols: ball(0,-50,0,.3,k,(1,.8,1.5),10); body.append(bpy.context.object.data)
    for r in range(9):
        for i in range(120):
            a=math.pi*(i+.5*(r%2))/120; 
            if R.random()<.86: o=link(bpy.data.objects.new('p',R.choice(body))); o.location=((27+r*.9)*math.cos(a),6+(21+r*.9)*math.sin(a),4.4+r*.62); o.scale=(1,.8,1.5)
        tube([((27+r*.9)*math.cos(math.pi*i/40),6+(21+r*.9)*math.sin(math.pi*i/40),3.9+r*.62) for i in range(41)],.25,mat('#46506a',.8))
    for x in range(-24,25,8):
        for y in (8,20,32): box(x,y,14.5,4,.5,.2,mat('#fff4e0',emit=30)); area(x,y,14.3,4,2,900,'#fff2e0',to=(x,y,0))
    for x in range(-28,29,7): tube([(x,-3,15.4),(x,45,15.4)],.15,steel('#59637a')); tube([(x+3.5*(-1)**k,-3+k*3,15.4-(k%2)) for k in range(16)],.08,steel('#59637a'))
    camera(3.2,.45,70,-5); return dict(blur=5,exposure=-.6)
def s04():  # көкбазар
    room(18,12,6,mat('#b79c78',.8),mat('#8a7a68',.5,kind='checker',scale=1.5,color2='#776856',bump=0),mat('#5d4a38')); cols=['#c9301f','#e07a1a','#e8b820','#6f9a2c','#8a2f5a','#b8562a','#4f7a2a','#d8553a']; bs=[]
    for c in cols: ball(0,-60,0,.12,mat(c,.35,var=.2,scale=6,bump=0),(1,1,.9),16); bs.append(bpy.context.object.data)
    wd=WOOD('#7a5230')
    for s,(cx,cy) in enumerate(((-5,5.5),(0,6.2),(5,5.5),(-6.5,9.5),(0,10),(6.5,9.5))):
        for t in range(3):
            box(cx,cy+t*.75,.25+t*.38,4.2,.75,.5,wd)
            for k in range(4):
                d=bs[(s*3+t*2+k)%8]
                for i in range(7):
                    for j in range(4): o=link(bpy.data.objects.new('f',d)); o.location=(cx-1.95+k*1.03+i*.14+R.uniform(-.02,.02),cy-.28+t*.75+j*.17,.86+t*.38+(.09 if (i+j)%2 else 0)); o.scale=(1,1,.9)
        for i in range(12): box(cx-2.2+i*.4,cy+.4,3.3,.4,2.4,.06,mat(['#e9e2d2','#2f7a52','#e9e2d2','#b8402c'][(i%2)+(2 if s%2 else 0)],.85,var=.05,bump=0),bev=0)
        bulb(cx-1,cy-.2,2.8,.1,e=90); bulb(cx+1,cy-.2,2.8,.1,e=90); area(cx,cy,2.9,3,1,110,'#ffe0b0',to=(cx,cy+.6,.5))
    for i in range(26): ball(R.uniform(-8,8),11,R.uniform(2.2,3),.12,mat(R.choice(cols),.5),(1,1,2),12)
    area(0,-2,5,8,4,260,'#fff0dc'); camera(1.9,.42,70,-1.5); return dict(blur=7)
def s05():  # шахта
    rk=mat('#4a4540',.95,var=.5,scale=1.2,bump=1.2); v=[];f=[];n=40;q=60
    for j in range(q+1):
        for i in range(n+1): 
            a=math.pi*i/n; r=3.6+1.3*(float(noise2(np.array(i*.35),np.array(j*.35),3))-.5); v.append((r*1.25*math.cos(a),-3+j*.7,r*math.sin(a)*1.05))
    mesh(v,[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(q) for i in range(n)],rk); box(0,18,-.1,12,44,.1,mat('#3a3632',.8,var=.4,scale=2,bump=.6),bev=0); wd=mat('#6a4a2c',.8,var=.4,scale=3,bump=.3); fe=steel('#8a7f74',.45)
    for j in range(8):
        y=2+j*3.4
        for s in (-1,1): cyl(s*3.1,y,0,.18,3.2,wd)
        tube([(-3.5,y,3.2),(3.5,y,3.2)],.2,wd); cyl(0,y+.4,2.55,.16,.2,fe,.05); bulb(0,y+.4,2.5,.1,'#ffc070',160); area(0,y+.4,2.4,.6,.6,90,'#ffb868',to=(0,y,0))
    for s in (-1,1): tube([(s*.6,-3,.08),(s*.6,30,.08)],.05,fe)
    for i in range(34): box(0,-2+i*.9,0,1.7,.22,.07,wd)
    for y in (6,9.4): box(0,y,.45,1.6,2,1.0,steel('#6d5a48',.5),bev=.08); [ball(R.uniform(-.65,.65),y+R.uniform(-.8,.8),1.45,.24,mat('#17161a',.35,var=.3,scale=5),(1,1,.8),8) for _ in range(40)]
    for i in range(80): ball(R.choice((-1,1))*R.uniform(2.3,3.6),R.uniform(1,14),.1,R.uniform(.1,.35),mat('#1a191c',.35,var=.3,scale=4,bump=.8),(1,1,.8),8)
    area(0,-2,3,3,2,60,'#ffd9a8'); camera(1.6,.36,68,-2.5); return dict(blur=6,exposure=1.4)
def tower(x,y,w,d,h,c,g='#7fa6c4',fl=3.2):
    box(x,y,0,w,d,h,mat(g,.08,.75,var=.15,scale=.08,bump=0),bev=0); m=mat(c,.5,var=.05,bump=0)
    for k in range(int(h/fl)+1): box(x,y,k*fl-.35,w+.35,d+.35,.7,m,bev=0)
    for i in range(int(w/3)+1): box(x-w/2+i*w/max(1,int(w/3)),y,0,.35,d+.4,h,m,bev=0)
def s06():  # Астана
    dome('#3f8ad6','#dcebf7',1.0,clouds=.45,cscale=2.2); sun(42,-140,3.8); ground(mat('#c9c6bf',.5,var=.1,scale=.3,kind='checker',color2='#bcb8b0',bump=0)); cs=['#e8e4da','#d8b46a','#cfd8de','#b98a5a','#e9eef0']; gs=['#5f94b8','#2f8f8c','#8a7a55','#6f8fb0','#40708f']
    for i in range(34):
        x=-170+i*10.5+R.uniform(-3,3); 
        if abs(x)<13: continue
        tower(x,R.uniform(120,200),R.uniform(9,15),12,R.uniform(26,86)*(1-.15*(i%3)),R.choice(cs),R.choice(gs))
    wh=mat('#f4f6f8',.35,var=.03,bump=0)
    for i in range(20):
        a=2*math.pi*i/20; tube([((2.6+6.5*(1-u)**5+7.5*u**7)*math.cos(a),130+(2.6+6.5*(1-u)**5+7.5*u**7)*math.sin(a),u*52) for u in [k/24 for k in range(25)]],.28,wh)
    cyl(0,130,0,2,48,mat('#8fd0c8',.2)); ball(0,130,55,8,mat('#e0a52c',.12,1,var=0,bump=0)); trees=[leafy(6,'#4c7d38',k) for k in (1,2,3)]; scatter(trees,[(R.uniform(-110,110),R.uniform(62,100),0) for _ in range(150)])
    for i in range(12): cyl(-55+i*10,48,0,.1,7,wh); box(-54.2+i*10,48,5.2,1.5,.05,1.6,mat('#1fa3b8' if i%2 else '#f0c030',.7,var=0,bump=0),bev=0)
    mist(.0014,'#cfe2f2'); camera(3,.29,62,-10); return dict(blur=3.5)
def s07():  # Әншіқұм
    sky(16,265,.16,sun=.5,dust=2.5); m=slopemat(('#cf8f4a','#dba25c'),('#c07f40','#cf9250'),scale=.05,rough=.95)
    def f(X,Y):
        q=0
        for a,l,h,s in ((.35,150,34,1),(-.5,90,14,2),(.1,60,7,3)):
            t=X*math.cos(a)+Y*math.sin(a)*.8+30*fbm(X/130+s,Y/130,s,3); p=(t/l)%1; r=np.where(p<.7,np.sin(p/.7*math.pi/2)**1.7,np.clip((1-p)/.3,0,1)**1.15); q=q+r*h*(.35+fbm(X/200+s*3,Y/200,s+5,3))
        near=np.clip((Y-15)/110,0,1); return -4+q*near+.1*np.sin((X*.45+Y+5*fbm(X/8,Y/8,2,3))*2.6)*(Y<130)
    terrain(-420,420,0,560,1100,f,m); mountains(760,60,5,slopemat(('#8d7a86','#a08c94'),('#76677a','#8f7d8a')),w=1700,d=260,scale=120); mist(.0011,'#eec4a0'); camera(9,.44,58,0); return dict(blur=3)
def s08():  # Өскемен шлюзі
    dome('#6aa9cf','#e6f0ee',1.0,clouds=.4); sun(34,-120,3.2,'#fff2dc'); water(-20,130,400,0,'#1d6a70',.08,.4,.5); mountains(210,70,4,slopemat(('#3f6a3c','#5a8248'),('#6d675c','#8d8676')),w=700,d=220,scale=100); co=mat('#c4c0b4',.8,var=.2,scale=.4,bump=.15)
    box(-14,120,0,150,10,13,co,bev=.3); box(56,120,0,26,14,24,co,bev=.3)
    for i in range(11): box(-82+i*14,114,0,2.4,4,16,co,bev=.2); (i<7) and mesh([(-81+i*14,114.5,11),(-70+i*14,114.5,11),(-70+i*14,109,.2),(-81+i*14,109,.2)],[(0,1,2,3)],mat('#eef8f8',.6,var=.2,scale=1.2,stretch=(6,1,.4),bump=.4))
    for i in range(5):
        for j in range(3): box(47+i*4.4,112.8,6+j*5.5,2.6,.2,3.4,mat('#3f6470',.1,.5,var=0,bump=0))
    box(-14,120,16,150,3,1,steel('#d0a030',.5)); scatter([spruce(12,False,k) for k in (1,2,3)],[(R.uniform(-170,170),R.uniform(134,170),R.uniform(2,10)) for _ in range(420)]); mist(.0014,'#cfe2e2'); camera(5,.33,62,-6); return dict(blur=3.5)
def s09():  # Хан Тәңірі
    dome('#3f7fce','#dcebf8',1.0,clouds=.25,cscale=2.4); sun(30,-58,4.4,'#ffeed4'); mountains(420,150,21,slopemat(('#dfe8f2','#f2f7fd'),('#55504f','#80776f'),'#f7faff',-20,10,steep=.5,scale=.1),scale=170,w=1200,d=420,fall=.5,n=900,base=-20); terrain(-300,300,-10,240,300,lambda X,Y:-9+9*fbm(X/45,Y/45,4,7),mat('#eef4fb',.7,var=.06,scale=.05,bump=.25))
    for x,y,c in ((-34,70,'#d8431f'),(-24,76,'#e8a020'),(33,72,'#c22a5a')):
        mesh([(x-2.6,y-2,-4),(x+2.6,y-2,-4),(x+2.6,y+2,-4),(x-2.6,y+2,-4),(x,y-1.2,0),(x,y+1.2,0)],[(0,1,4),(1,2,5,4),(2,3,5),(3,0,4,5)],mat(c,.6,var=.1,bump=0))
    mist(.0009,'#b9d2ee'); camera(4,.3,60,0); return dict(blur=3)
def turbine(x,y,h,a=0,s=1):
    w=mat('#f3f5f7',.35,var=0,bump=0); cyl(x,y,0,h*.025,h,w,h*.013); box(x,y,h-.4*h*.03,h*.03,h*.1,h*.035,w); c=(x,y-h*.055,h+h*.01); ball(*c,h*.02,w)
    for k in range(3):
        t=a+k*2*math.pi/3; d=Vector((math.sin(t),0,math.cos(t))); n=Vector((math.cos(t),0,-math.sin(t))); L=h*.62; p=Vector(c); mesh([tuple(p+n*h*.008),tuple(p+d*L*.2+n*h*.03),tuple(p+d*L),tuple(p+d*L*.2-n*h*.012),tuple(p+d*L*.2+Vector((0,-h*.01,0)))],[(0,1,4),(1,2,4),(2,3,4),(3,0,4),(0,1,2,3)],w)
def grass(n=16000,x=60,y0=4,y1=70,h=.7,c=('#a8963f','#8a8a3a'),z=0,flowers=()):
    q=np.random.default_rng(3)
    for k,cc in enumerate(c):
        m=n//len(c); Y=y0+(y1-y0)*q.random(m)**1.7; X=(q.random(m)*2-1)*x*(.25+Y/y1); H=h*(.5+q.random(m)); A=q.random(m)*6.28; L=q.normal(0,.22,m)*h; W=.012+.0012*Y
        P=np.stack([np.stack([X-W*np.cos(A),Y-W*np.sin(A),np.full(m,z)],1),np.stack([X+W*np.cos(A),Y+W*np.sin(A),np.full(m,z)],1),np.stack([X+L,Y+L*.5,z+H],1)],1).reshape(-1,3); mesh(P.tolist(),[(3*i,3*i+1,3*i+2) for i in range(m)],mat(cc,.8,var=.3,scale=.3,bump=0))
    for cc in flowers:
        ball(0,-90,0,.09,mat(cc,.6,var=0,bump=0),(1,1,.6),8); d=bpy.context.object.data
        for i in range(420): yy=y0+(y1-y0)*q.random()**1.6; o=link(bpy.data.objects.new('g',d)); o.location=((q.random()*2-1)*x*(.25+yy/y1),yy,z+h*(.6+.6*q.random()))
def s10():  # Жоңғар қақпасы
    dome('#3f86d8','#e2edf6',1.0,clouds=.45,cscale=2); sun(38,-125,3.8); terrain(-400,400,-5,480,300,lambda X,Y:-.2+3*fbm(X/70,Y/70,3,5)*np.clip(Y/80-.4,0,1),mat('#b59c56',.95,var=.35,scale=.08,color2='#93823f')); grass(26000,60,3,80,.55,('#c4a95a','#a58f45')); mountains(620,60,9,slopemat(('#8a8390','#a29aa4'),('#6d6676','#8c8492'),'#eef2f8',44,10),w=1700,d=260,scale=130)
    for x,y,h,a in ((-52,95,42,.3),(-24,170,46,1.1),(-8,260,46,.1),(40,210,46,.8),(58,100,44,1.9),(-120,220,46,.5),(110,240,46,1.4)): turbine(x,y,h,a)
    mist(.0011,'#cddcee'); camera(2.4,.33,62,-4); return dict(blur=3.2)
def s11():  # омарта
    dome('#5fa0dc','#f2efe0',1.0,clouds=.35); sun(36,-110,3.8,'#fff0d0'); ground(mat('#5f7d33',.95,var=.35,scale=.15)); mountains(210,64,6,slopemat(('#3f6a35','#5c8544'),('#5c6a48','#77805c')),w=800,d=200,scale=90); grass(30000,40,2.5,60,.55,('#6b9438','#86a844'),flowers=('#e8d13a','#d86a9a','#f4f2ea','#8a5ac0')); scatter([leafy(10,'#4a7a34',k) for k in (1,2)]+[spruce(13,False,3)],[(R.uniform(-120,120),R.uniform(70,125),0) for _ in range(190)])
    for i,(x,y) in enumerate(((-15,26),(-10.5,28),(-6,30),(-19,31),(13,27),(18,29),(8.5,31),(23,33))):
        c=['#e0a93a','#5b93c4','#e9e4d4','#d77f36'][i%4]; m=mat(c,.6,var=.15,scale=3); w=mat('#ded8c8',.5)
        box(x,y,.5,1.7,1.5,1.0,m); box(x,y,1.52,1.7,1.5,.9,m); box(x,y,2.44,1.95,1.75,.16,w); box(x,y-.76,.62,.9,.05,.09,mat('#20180f')); [box(x+a*.7,y+b*.6,0,.12,.12,.5,w) for a in (-1,1) for b in (-1,1)]
    mist(.0014,'#d8e4dc'); camera(2,.36,62,-4); return dict(blur=3.6)
def s12():  # элеватор
    dome('#6fa8de','#f4ecd8',1.0,clouds=.42); sun(30,-128,4,'#ffecc8'); ground(mat('#c9a54a',.95,var=.3,scale=.1,color2='#a98a3a')); grass(30000,45,2.5,75,.75,('#dcb552','#c69c3e')); co=mat('#ddd6c6',.75,var=.12,scale=.3)
    for i in range(6): cyl(12+i*5.1,95,0,2.7,28,co,n=40); cyl(12+i*5.1,100,0,2.7,28,co,n=40)
    box(25,97.5,28,32,10,2.6,co); box(45,96,0,8,10,42,co); [box(45,90.9,6+k*5,1.6,.1,1.8,mat('#3c4a55',.2)) for k in range(7)]
    for x in (-27,-19,-11): s=steel('#c4cace',.35); cyl(x,96,0,3.6,13,s,n=40); cyl(x,96,13,3.7,3,s,.4,n=40); [tor(x,96,1+k*1.2,3.62,.05,s) for k in range(10)]
    tube([(-11,96,16),(12,96,31)],.4,steel('#a8b0b4')); scatter([leafy(8,'#6d8038',k) for k in (1,2)],[(R.uniform(-160,160),R.uniform(140,190),0) for _ in range(150)]); mist(.0012,'#efe4cc'); camera(2.4,.29,62,-4); return dict(blur=3.4)

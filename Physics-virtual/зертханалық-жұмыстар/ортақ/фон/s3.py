from s2 import *
def crystal(x,y,z,s,c,e=.0,n=7):
    m=mat(c,.08,.1,var=.3,scale=3,bump=0) if not e else mat(c,emit=e)
    for k in range(n): a=R.uniform(-.7,.7); b=R.uniform(-.5,.5); h=s*R.uniform(.5,1.1); o=cyl(x+a*s*.4,y+b*s*.3,z,s*.13,h*.75,m,n=6,rot=(b*.8,a*.9,R.random())); o=cyl(x+a*s*.4+math.sin(a*.9)*h*.56,y+b*s*.3-math.sin(b*.8)*h*.56,z+h*.62,s*.13,h*.24,m,0,n=6,rot=(b*.8,a*.9,0))
def s26():  # минералдар мұражайы
    room(20,8,6,mat('#2c2545',.7,var=.1),mat('#241c38',.14,var=.2,scale=1,bump=0),mat('#15111f')); g=gold()
    for i,(x,c) in enumerate(((-7,'#9a5ae0'),(-3.5,'#2fb88a'),(0,'#e8a828'),(3.5,'#3f8fe8'),(7,'#e0487a'))):
        box(x,6.6,0,2.4,1.6,1.3,mat('#1a1428',.3)); box(x,6.6,1.3,2.5,1.7,.06,g); crystal(x,6.5,1.36,1.5,c,n=10); [box(x+a*1.18,6.6+b*.78,1.3,.04,.04,2.3,g) for a in (-1,1) for b in (-1,1)]; box(x,6.6,3.6,2.5,1.7,.1,g); box(x,6.6,3.55,1.9,1.1,.03,mat('#fff0d4',emit=14)); area(x,5.6,3.7,1.2,1,170,'#fff2dc',to=(x,6.6,1.6)); area(x,7.6,2.4,1.6,1.6,40,c,to=(x,5,1.4)); box(x,7.94,1.2,2.6,.05,2.6,mat(c,emit=.25))
    camera(1.7,.25,72,-3); return dict(blur=6,exposure=.4)
def rug(x,y,z,w,h,c1,c2,c3):
    a=mat(c1,.95,scale=20,var=.15); b=mat(c2,.95,scale=20,var=.15); c=mat(c3,.95,scale=20,var=.15); box(x,y,z,w,.06,h,a,bev=0); box(x,y-.04,z+.12,w-.24,.03,h-.24,b,bev=0); box(x,y-.06,z+.22,w-.44,.03,h-.44,a,bev=0); n=max(1,round(h/w/.75))
    for i in range(n):
        for s,m in ((.40,c),(.28,b),(.15,a)): q=(h-.5)/n; mesh([(x-w*s,y-.09-.02*(.4-s)*10,z+.25+q*(i+.5)),(x,y-.09-.02*(.4-s)*10,z+.25+q*(i+.5-s*.95/ .8)),(x+w*s,y-.09-.02*(.4-s)*10,z+.25+q*(i+.5)),(x,y-.09-.02*(.4-s)*10,z+.25+q*(i+.5+s*.95/.8))],[(0,1,2,3)],m)
def s27():  # кілем шеберханасы
    room(16,7,5.4,mat('#e2cfa8',.85,var=.08),WOOD('#a8763e',.4),mat('#c9b48c')); P=[('#8f1f2a','#e0b040','#1f5a68'),('#1f5a68','#e6d4a8','#a8321f'),('#7a2350','#e0b040','#2a6a4a'),('#a8502a','#efe0bc','#22466a'),('#2a5a3f','#e0b040','#8f1f2a')]
    for i,x in enumerate((-6,-3,0,3,6)): rug(x,6.9,1.3,1.9,3.3 if i%2==0 else 2.8,*P[i])
    cyl(-8,6.85,4.72,.05,16,WOOD('#5b3318'),rot=(0,math.pi/2,0)).location=(0,6.85,4.72); cs=[mat(c,.95,scale=14,bump=.6) for c in ('#b8322a','#e0a030','#2a7a78','#6a3a80','#efe6d0','#2f5a9a','#4a8a48')]
    for i in range(70): ball(-7.5+R.random()*15,5.9+R.uniform(-.5,.5),.28+(.4 if R.random()<.35 else 0),R.uniform(.22,.34),cs[i%7],n=20)
    wd=WOOD('#7a4a26'); [box(x,5.6,0,.16,.16,2.5,wd) for x in (3.2,5.6)]; [box(4.4,5.6,z,2.6,.18,.16,wd) for z in (.4,2.4)]; [tube([(3.4+k*.07,5.55,.5),(3.4+k*.07,5.55,2.4)],.012,cs[4]) for k in range(30)]; box(4.4,5.53,.5,2.1,.03,.8,mat('#8f1f2a',.95,kind='checker',scale=8,color2='#e0b040',bump=0))
    area(-6,-1,4,4,3,260,'#fff0d4',to=(-1,7,1.5)); area(4,0,5,5,2,190,'#ffe4bc',to=(2,7,1)); camera(1.6,.25,72,-3); return dict(blur=6,exposure=.9)
def tent(x,y,z,s,c):
    m=mat(c,.55,var=.08,bump=0); n=14; v=[];f=[]
    for i in range(n+1):
        for j in range(9): a=math.pi*i/n; t=(j/8-.5)*2; r=(1-abs(t)**2.4)**.5; v.append((x+s*math.cos(a)*1.3*(.35+.65*r),y+s*t*1.5,z+s*math.sin(a)*r*1.05))
    mesh(v,[(i*9+j,(i+1)*9+j,(i+1)*9+j+1,i*9+j+1) for i in range(n) for j in range(8)],m,smooth=True); tube([(x+s*1.3*math.cos(math.pi*i/20),y,z+s*1.07*math.sin(math.pi*i/20)) for i in range(21)],.03*s,mat('#30343a',.5))
def s28():  # геологтар лагері
    dome('#3f86d8','#e2edf6',1.0,clouds=.35); sun(40,-125,3.8); mountains(480,150,17,slopemat(('#4c6f42','#6a8a4e'),('#66676c','#8d9096'),'#f4f8fd',42,16),w=1500,d=420,scale=160,n=900); terrain(-300,300,-5,260,260,lambda X,Y:-.1+8*fbm(X/70,Y/70,5,5)*np.clip(Y/90-.35,0,1),mat('#6f8f42',.95,var=.35,scale=.12)); grass(26000,40,2.5,55,.32,('#7f9f45','#9ab356'),flowers=('#f0d040','#f4f2ea','#9a6ac0')); scatter([spruce(13,False,k) for k in (1,2,3)],[(R.choice((-1,1))*R.uniform(16,170),R.uniform(85,170),0) for _ in range(240)])
    tent(-13,30,0,2.2,'#e0701f'); tent(-24,38,0,2.1,'#2f7fb0'); tent(14,34,0,2.1,'#e8b82a'); [ball(R.uniform(-22,22),R.uniform(15,45),.1,R.uniform(.2,.8),mat('#8a8a86',.9,var=.4,scale=2,bump=.6),(1,1,.6),12) for _ in range(40)]; mist(.0010,'#c9dbee'); camera(2.2,.33,62,-4); return dict(blur=3.2)
def radio(x,y,z,w,h,c):
    m=WOOD(c,.25,6); box(x,y,z,w,.5,h,m,bev=.09); box(x,y-.255,z+h*.38,w*.82,.02,h*.5,mat('#cdb98a',.9,var=.3,scale=40,kind='checker',color2='#a8946a',bump=0),bev=0); box(x,y-.26,z+h*.12,w*.5,.03,h*.18,mat('#ffd890',emit=5),bev=0); [cyl(x+s*w*.36,y-.3,z+h*.14,.07*w,.06,gold(),rot=(math.pi/2,0,0)) for s in (-1,1)]
def s29():  # радио шеберханасы
    w=WOOD('#6b4224'); room(16,6,5.4,mat('#3f5e4c',.85,var=.12),w,mat('#2a2a22')); cs=['#7a4424','#9a6034','#5a301c','#8a5028']
    for r,z in enumerate((1.3,2.75,4.1)):
        box(0,5.7,z-.07,14,.7,.07,w); x=-6.4
        while x<6.2:
            q=R.random()
            if q<.62: W=R.uniform(1.1,1.6); radio(x+W/2,5.65,z,W,R.uniform(.7,1.0),R.choice(cs)); x+=W+.18
            else: 
                for k in range(4): lathe(x+.12+k*.2,5.6,z,[(0,0),(.05,0),(.05,.05),(.08,.1),(.08,.34),(0,.42)],mat('#dfe6e2',.05,.2,var=0,bump=0),20); bulb(x+.12+k*.2,5.6,z+.2,.025,'#ff9a40',30)
                x+=.95
    for x in (-4,0,4): bulb(x,4.4,4.75,.1,e=80); lathe(x,4.4,4.7,[(.34,0),(.1,.24),(0,.26)],mat('#1f5a48',.3),32); area(x,4.3,4.6,.8,.6,150,'#ffdca6',to=(x,5.6,1.6))
    area(0,-1,4,8,3,150,'#ffe6c4'); camera(1.7,.24,72,-3); return dict(blur=6,exposure=.5)
def s30():  # қуыршақ театры
    f=WOOD('#6b3f20',.3); box(0,3,-.2,30,16,.2,f,bev=0); box(0,9.5,0,30,.1,12,mat('#232c6e',emit=.35),bev=0); [bulb(R.uniform(-9,9),9.3,R.uniform(1.5,8),R.uniform(.03,.07),'#fff4d0',14) for _ in range(60)]; ball(3.8,9.2,5.0,.8,mat('#ffe9a8',emit=5),(1,.15,1)); ball(4.25,9.0,5.25,.72,mat('#232c6e',emit=.35),(1,.15,1))
    for x,w,h,c,q in ((-3.2,1.5,1.7,'#e0862a','#a8322a'),(-1.4,1.3,2.5,'#d8486a','#3a2a6a'),(.3,1.6,1.6,'#e8c040','#2a7a78'),(2.1,1.4,2.2,'#3a9a92','#a8322a'),(3.9,1.5,1.5,'#d86a3a','#6a2a5a')): box(x,7.6,0,w,.5,h,mat(c,.7,scale=3),bev=.05); mesh([(x-w*.62,7.3,h),(x+w*.62,7.3,h),(x,7.3,h+1),(x-w*.62,7.9,h),(x+w*.62,7.9,h),(x,7.9,h+1)],[(0,1,2),(3,5,4),(0,2,5,3),(1,4,5,2)],mat(q,.7)); [box(x+a*w*.24,7.33,h*.45,.28,.05,.38,mat('#ffe08a',emit=5)) for a in (-1,1)]; box(x,7.33,0,.34,.05,.6,mat('#4a2a18'))
    v=mat('#a81c34',.7,var=.1,bump=0); curtain(-13,-5,5.6,0,9,v,20,.3); curtain(5,13,5.6,0,9,v,20,.3); curtain(-13,13,5.2,5.4,3,v,24,.28); g=gold(); box(0,4.9,5.35,26,.06,.1,g); [box(-12.8+i*.5,4.9,5.02,.12,.05,.34,g) for i in range(52)]; area(-5,1,7,2,2,420,'#ffd9a0',to=(0,7,1)); area(5,1,7,2,2,420,'#ffc9d0',to=(0,7,1)); [bulb(-7+i*.9,5.0,.1,.07,e=30) for i in range(17)]; camera(1.7,.26,72,-4); return dict(blur=5.5)
def s31():  # асхана
    t=mat('#58b0c4',.12,scale=2.1,kind='brick',color2='#7cc6d4',bump=.12); room(14,6,5,t,mat('#eef2f2',.3,var=.04),mat('#ffffff',.8,var=0,bump=0)); fr=mat('#ffffff',.35,var=0,bump=0)
    window(0,5.92,1.5,3.2,2.6,fr,'#cfe8ff',4,2,2); area(0,5.4,2.8,3,2.4,260,'#e6f3ff',to=(0,0,.5)); [ball(-1.3+k*.33,5.88,1.65+R.uniform(0,.5),.34,mat(R.choice(['#6a9a42','#86b050','#4f8a3a']),emit=1.0),(1,.02,1),16) for k in range(9)]; [ball(R.uniform(-1.4,1.4),5.86,R.uniform(1.6,2.1),.06,mat('#f0a030',emit=2),(1,.1,1),10) for _ in range(9)]
    y=mat('#f0c23a',.8,var=.06,bump=0); curtain(-2.5,-1.4,5.6,1.2,3.1,y,6,.09); curtain(1.4,2.5,5.6,1.2,3.1,y,6,.09); curtain(-2.6,2.6,5.55,3.9,.5,y,18,.08); wd=mat('#f4f4ef',.35,var=.03,bump=0)
    for x in (-4.8,4.8): [box(x+k*1.15,5.5,2.9,1.1,.8,1.5,wd,bev=.03) for k in (-.5,.5,-1.5 if x<0 else 1.5)]; [ball(x+k,5.06,3.1,.05,gold(),n=12) for k in (-.1,.1)]; shelf(x,5.6,1.75,2.6,.9,1,WOOD('#b07a44'),['#d8452f','#f0c23a','#3a9a92','#f2efe6','#e07a2a'],.3,'jar')
    box(0,5.4,0,14,1.2,.9,wd); box(0,5.35,.9,14,1.3,.08,WOOD('#b98a58',.3)); [lathe(x,5.2,.98,p,mat(c,.25,var=.1,bump=0),32) for x,c,p in ((-3,'#d8452f',[(0,0),(.3,0),(.34,.36),(.3,.38),(0,.44)]),(2.6,'#3a9a92',[(0,0),(.2,0),(.26,.2),(.14,.44),(.16,.5)]),(4.2,'#b8c0c6',[(0,0),(.34,0),(.36,.3),(.1,.44),(0,.5)]))]; area(0,-1,4.6,8,3,240,'#fff8ec'); camera(1.6,.22,72,-3); return dict(blur=6)
def s32():  # суық зертхана
    room(18,8,6,mat('#77858f',.5,.2,var=.1,scale=.8,bump=0),mat('#8a95a0',.2,var=.12,scale=1),mat('#3a444c')); s=steel('#cfd6db',.2); r=mat('#c02a50',.4,var=0,bump=0)
    for x,h,q in ((-6.6,3,.75),(-4.7,2.3,.6),(-2.6,3.4,.85),(2.4,3.4,.85),(4.6,2.5,.62),(6.6,3.1,.78)): lathe(x,6.4,.1,[(0,0),(q,0),(q,h*.78),(q*.8,h*.9),(q*.3,h*.97),(q*.28,h*1.05),(0,h*1.06)],s); cyl(x,6.4,h*.42,q*1.02,.22,r); tube([(x,6.4,h*1.1),(x,6.4,4.4)],.05,s); lathe(x,6.4,h*1.15,[(.2,0),(.2,.12),(0,.14)],gold(),20)
    tube([(-8,6.4,4.4),(8,6.4,4.4)],.16,mat('#eef6fb',.8,scale=8,bump=.6)); [cyl(-7.8+i*.28,6.4,4.4-.45*(R.random()+.25),.0,.45*(R.random()+.25),mat('#e2f2fc',.2,var=0,bump=0),.05,n=8) for i in range(56)]
    [box(x,5,5.85,3,.4,.06,mat('#e4f2ff',emit=10)) for x in (-6,0,6)]; [area(x,4,5.7,3,2,240,'#dcecff',to=(x,7,1)) for x in (-6,0,6)]; [box(x,7.9,1.6,1.5,.1,1.3,mat('#1c2730',.3)) for x in (-.6,1.1)]; [box(x-.4+k*.25,7.83,1.8+R.random()*.7,.16,.03,.1,mat(R.choice(['#50e0a0','#ff6a4a','#60b8ff']),emit=6)) for x in (-.6,1.1) for k in range(5)]
    for i in range(26): ball(R.uniform(-8,8),R.uniform(5,7.5),.05,R.uniform(.5,1.1),mat('#e8f2fa',.9,var=0,bump=0),(1.4,.8,.12),16)
    camera(1.7,.24,72,-3); return dict(blur=6)
def s33():  # күн электр станциясы
    dome('#2f80da','#e8f0f4',1.0,clouds=.15); sun(46,-150,4.2,'#fff2dc'); terrain(-400,400,-5,480,300,lambda X,Y:-.1+4*fbm(X/90,Y/90,3,5)*np.clip(Y/140-.8,0,1),mat('#cda260',.95,var=.25,scale=.2,color2='#b98d4e',bump=.3)); mountains(560,46,8,slopemat(('#9a8068','#b39a80'),('#7d6a5c','#97826f')),w=1700,d=220,scale=130); pv=mat('#16337a',.12,.4,scale=2.6,kind='checker',color2='#1d4296',bump=0); fr=steel('#cdd3d8')
    for j in range(9):
        y=32+j*13
        for i in range(-9-j,10+j):
            x=i*6.6; box(x,y,1.0,.14,.14,1.3,fr,bev=0); m=[(x-3,y-1.6,1.0),(x+3,y-1.6,1.0),(x+3,y+1.4,3.0),(x-3,y+1.4,3.0)]; mesh(m,[(0,1,2,3)],pv); tube(m+m[:1],.06,fr)
    [ball(R.uniform(-40,40),R.uniform(8,28),0,R.uniform(.1,.4),mat('#9a8260',.9,scale=3),(1,1,.6),10) for _ in range(50)]; mist(.0009,'#dfe6e8'); camera(9,.38,62,-6); return dict(blur=3)
def factory(w,d,h,wall,floor,tr):
    room(w,d,h,wall,floor,mat('#4a5458')); 
    for y in (2,d-3): tube([(-w/2,y,h-1.6),(w/2,y,h-1.6)],.1,tr); tube([(-w/2,y,h-.4),(w/2,y,h-.4)],.1,tr); tube([(-w/2+i*w/24,y,h-.4 if i%2 else h-1.6) for i in range(25)],.06,tr)
def s34():  # мыс зауыты
    tr=mat('#d8a020',.45,.3,var=.05,bump=0); factory(24,13,10,mat('#5f7f74',.7,.2,var=.18,scale=.6,stretch=(6,1,.4)),mat('#6d7a72',.4,var=.25,scale=1.2),tr); [window(x,12.9,6,2.2,2.8,mat('#38483f'),'#e2f6e8',4,2,2) for x in (-9,-5.4,-1.8,1.8,5.4,9)]; [area(x,12,7,2,2.6,260,'#e2f8ea',to=(x,3,0)) for x in (-9,-3,3,9)]
    box(0,10,5,24,.9,.7,tr); box(4,9.8,4.3,1.8,1.4,.8,tr); tube([(4,9.8,4.4),(4,9.8,2.9)],.05,steel()); cu=mat('#d8763a',.22,1,var=.1,scale=4,bump=0)
    for x,n in ((3,9),(5.6,14),(8.2,7),(-9.6,10)): [box(x,9.4,.1+k*.22,2.1,1.5,.18,cu,rot=R.uniform(-.02,.02),bev=.03) for k in range(n)]
    dk=mat('#3a4440',.6,.4,var=.3,scale=1); lathe(-3.6,9.8,0,[(0,0),(2.2,0),(2.4,1.6),(1.7,3.6),(1.2,4.6),(1.1,7)],dk); ball(-3.6,7.75,1.3,.62,mat('#ffb040',emit=40),(1,.4,1)); tor(-3.6,7.6,1.3,.72,.12,dk,(math.pi/2,0,0)); area(-3.6,7,1.3,1,1,420,'#ff9440',to=(-3,2,0)); tube([(-3.6,7.4,.8),(-3.4,6.4,.35),(-2.8,5.6,.2)],.1,mat('#ffa030',emit=26)); [bulb(-3.6+R.gauss(0,.7),7+R.uniform(-1.5,.4),1.3+R.gauss(0,.6),.022,'#ffb850',60) for _ in range(50)]
    area(0,-1,7,10,4,420,'#f0f6ea',to=(0,8,1)); camera(2,.23,70,-3); return dict(blur=5.5,exposure=1)
def loco(x,y,c='#1f5fc0'):
    b=mat(c,.2,.1,var=.03,bump=0); yl=mat('#f0b820',.35,var=0,bump=0); d=mat('#1c2126',.5); box(x,y,1.1,8.4,2.6,2.7,b,bev=.35); box(x,y-1.32,1.75,8.0,.04,.3,yl); [box(x-2.6+i*1.3,y-1.31,2.6,.9,.04,.7,mat('#17222c',.06,.5,var=0,bump=0)) for i in range(5)]; box(x,y,3.8,6.5,1.8,.3,steel('#a8b0b6')); box(x,y,.75,8.0,2.2,.4,d); [cyl(x+q,y-1.0,.4-.1,.42,.2,steel('#7a8288'),rot=(math.pi/2,0,0)) for q in (-3.2,-2.1,2.1,3.2)]; ball(x-3.9,y-1.25,1.6,.14,mat('#fff4d8',emit=16)); tube([(x-1,y,4.1),(x,y,4.7),(x+1,y,4.1)],.05,d)
def s35():  # локомотив зауыты
    tr=mat('#e8a81c',.45,.2,var=.05,bump=0); factory(34,15,10,mat('#c4cdd3',.6,.1,var=.06),mat('#7c8a86',.25,var=.15,scale=1),steel('#8a98a2')); [window(-15+i*3.75,14.9,4.6,3,3.6,mat('#5a6a76'),'#e4f0fc',4,3,3) for i in range(9)]; [area(-12+i*6,14,6.5,3,3,360,'#e6f1ff',to=(-12+i*6,4,0)) for i in range(5)]; box(0,11,4.9,34,.9,.6,tr); box(-7,10.8,4.2,2,1.3,.8,tr); loco(-8,9.5); loco(3.5,9.5,'#c8342c'); loco(14,9.5); [box(0,9.5+s,0,34,.12,.1,steel('#8a8a8a')) for s in (-1,1)]; area(0,-1,8,14,4,700,'#f4f8ff',to=(0,9,1)); camera(2,.23,74,-4); return dict(blur=5)
def s36():  # дыбыс жазу студиясы
    a=mat('#7a4a28',.85,scale=1.0,kind='checker',color2='#5c3520',bump=0); room(14,6,5,mat('#4a2f1e',.9),WOOD('#4a2a1a',.35),mat('#1c1512')); 
    for i in range(16):
        for j in range(6): box(-6.6+i*.88,5.9,.05+j*.84,.82,.3,.78,mat(['#8a5832','#6a4026'][(i+j)%2],.9,scale=14,bump=.5),bev=.12)
    fr=WOOD('#2f1c12'); box(0,5.7,1.35,4.8,.2,2.4,fr); box(0,5.58,1.5,4.5,.04,2.1,mat('#1f7a70',emit=.9)); box(0,5.55,1.5,.1,.08,2.1,fr); [ball(x,5.5,1.9,.28,mat('#0f3a36',emit=.2),(1,.05,2.0)) for x in (-1.2,1.3)]; bulb(-1.2,5.52,3.1,.12,'#fff0c0',14); box(0,5.6,4.0,1.3,.12,.3,mat('#ff3a2a',emit=9))
    dk=mat('#17181b',.4,var=.05,bump=0)
    for x in (-4,4): box(x,5.2,.1,1.3,1,2.9,dk,bev=.05); [(tor(x,4.66,z,q,.05,steel(),(math.pi/2,0,0)),lathe(x,4.7,z,[(0,0)],dk) if 0 else ball(x,4.72,z,q*.9,mat('#2c2e33',.5),(1,.18,1))) for z,q in ((.95,.46),(2.05,.42),(2.7,.16))]
    box(0,4.7,0,3.8,.9,.85,fr); box(0,4.6,.85,3.6,.8,.12,dk); [bulb(-1.7+i*.12,4.3+(i%3)*.18,.99,.018,R.choice(['#50ff90','#ffb040','#ff5040']),20) for i in range(29)]; [area(x,2.5,4.6,1,1,160,'#ffcf98',to=(x,5.8,1.8)) for x in (-4.5,0,4.5)]; area(0,-1,4,6,3,90,'#ffe0c0'); camera(1.6,.24,72,-3); return dict(blur=6,exposure=.5)
def s37():  # Қапшағай СЭС
    dome('#2f86d8','#e6eef2',1.0,clouds=.25); sun(42,-130,4,'#fff0d8'); water(-20,150,400,0,'#17708f',.09,.6,.6); mountains(260,64,12,slopemat(('#b98a66','#cba27c'),('#96684c','#b07f5e')),w=900,d=200,scale=90,fall=.25); co=mat('#9c8f7c',.85,var=.22,scale=.3,bump=.1); box(0,140,0,96,12,24,co,bev=.3)
    for i in range(9): box(-44+i*11,132,0,2.2,9,26,co,bev=.2); 
    fo=mat('#cfe0e6',.7,var=.3,scale=.9,stretch=(5,1,.3),bump=.7)
    for i in range(8):
        x=-38.5+i*11; v=[];n=14
        for k in range(n+1): t=k/n; v+=[(x-4.2,133-10*t**1.6,19-19*t**1.9 if t<1 else 0),(x+4.2,133-10*t**1.6,19-19*t**1.9 if t<1 else 0)]
        mesh(v,[(2*k,2*k+1,2*k+3,2*k+2) for k in range(n)],fo,smooth=True)
    for i in range(260): ball(R.uniform(-44,44),R.uniform(116,125),R.uniform(-.3,.7),R.uniform(.6,2.2),fo,(1.4,1,.6),10)
    box(0,138,26,100,3,.8,co); [box(-44+i*11,138,26,1.6,3,5,steel('#c08a30',.5)) for i in range(9)]; box(0,138,31,92,2,1,steel('#c08a30',.5)); mist(.0008,'#d6e4ea'); camera(5,.33,56,-4); return dict(blur=3)
def s38():  # Ерейментау жел паркі
    dome('#4a7fae','#ffb070',1.1,clouds=.5,cloudc='#ffd2a8',cscale=2,mid='#f2c49a'); sun(7,22,3.6,'#ffb070',2); terrain(-500,500,-5,560,420,lambda X,Y:-.4+13*fbm(X/95,Y/95,9,5)*np.clip(Y/110-.35,0,1.5),mat('#b98a45',.95,var=.35,scale=.1,color2='#8f7038')); grass(24000,55,3,70,.5,('#d8a550','#b98a40')); mountains(680,60,9,slopemat(('#8a6a80','#a37f90'),('#6d5672','#86687f')),w=1900,d=260,scale=130); ball(270,660,58,17,mat('#fff0cc',emit=14))
    for x,y,h,a in ((-46,120,40,.4),(-14,190,44,1.3),(24,150,42,.2),(62,230,46,1.0),(-90,240,44,.8),(100,170,42,1.7)): turbine(x,y,h,a)
    mist(.0012,'#f4bd90'); camera(2.4,.3,60,-4); return dict(blur=3)
def pylon(x,y,h,m):
    for s in (-1,1):
        for q in (-1,1): tube([(x+s*h*.11,y+q*h*.11,0),(x+s*h*.03,y+q*h*.03,h*.62),(x,y,h)],.12,m)
        for k in range(6): z0,z1=h*.62*k/6,h*.62*(k+1)/6; a=lambda z:h*(.11-.08*z/(h*.62)); tube([(x+s*a(z0),y-a(z0),z0),(x-s*a(z1),y-a(z1),z1)],.07,m)
    for z,w in ((.66,.2),(.8,.16),(.92,.11)): tube([(x-h*w,y,h*z),(x,y,h*(z+.035)),(x+h*w,y,h*z),(x-h*w,y,h*z)],.09,m); [tube([(x+s*h*w,y,h*z),(x+s*h*w,y,h*(z-.05))],.12,mat('#6a8a8a',.2)) for s in (-1,1)]
def s39():  # Екібастұз
    dome('#5f8fd0','#f4c8c0',1.05,clouds=.35,cloudc='#ffe4dc',mid='#d8d0e4'); sun(12,-60,3.4,'#ffd2b0'); terrain(-400,400,-5,500,300,lambda X,Y:-.6+2.4*fbm(X/50,Y/40,2,6)*np.clip(Y/60-.2,0,1),mat('#eaf0f8',.75,var=.08,scale=.06,bump=.25)); m=steel('#5a6470',.5); wh=mat('#ece8e4',.7,var=.05); rd=mat('#c8342c',.7,var=.05)
    for x in (-34,-20): [cyl(x,150,k*9,3.0-k*.22,9.02,[wh,rd][k%2],2.8-k*.22) for k in range(7)]
    box(-26,142,0,46,16,14,mat('#8f9bb0',.6,var=.12)); box(-6,146,0,12,14,22,mat('#a0abbd',.6,var=.12)); [box(-47+i*3.2,133.9,4,1.9,.1,3,mat('#ffd890',emit=1.6)) for i in range(13)]; pu=mat('#ffffff',.9,var=.05,bump=0)
    for x in (-34,-20): [ball(x+k*2.6+R.uniform(-1.4,1.4),150+R.uniform(-2,2),64+k*1.35+R.uniform(-1,1)*(.4+k*.12),1.7+k*.34,pu,n=14) for k in range(26)]
    P=[(18,70,26),(36,100,30),(58,135,32),(84,175,32)]; [pylon(x,y,h,m) for x,y,h in P]
    for (x,y,h),(X,Y,H) in zip(P,P[1:]):
        for z,w in ((.61,.2),(.75,.16),(.87,.11)): [tube([(x+s*h*w+(X+s*H*w-x-s*h*w)*t/12,y+(Y-y)*t/12,h*z+(H*z-h*z)*t/12-2.4*math.sin(math.pi*t/12)) for t in range(13)],.06,m) for s in (-1,1)]
    scatter([spruce(9,True,k) for k in (1,2)],[(R.uniform(-200,200),R.uniform(190,300),-.5) for _ in range(260)]); mist(.0011,'#ecd4d8'); camera(2.6,.28,62,-4); return dict(blur=3.2)

from s1 import *
def s13():  # Көктөбе
    dome('#3f86d8','#e4eef6',1.0,clouds=.35); sun(40,-125,3.8); mountains(560,150,14,slopemat(('#4c6a48','#6a8458'),('#5d6470','#828994'),'#f2f6fc',40,16),w=1500,d=420,scale=170,n=900); ground(mat('#5b8a3c',.95,var=.3,scale=.2)); cs=['#e6dfd2','#cfd4d8','#d9c4a4','#b8a890']
    for i in range(130): box(R.uniform(-230,230),R.uniform(190,300),-6,R.uniform(8,20),R.uniform(8,16),R.uniform(12,40),mat(R.choice(cs),.7,var=.35,scale=.5,kind='checker',color2='#8a98a4',bump=0),bev=0)
    x,y,z,r=44,95,22,17; w=mat('#f2f4f6',.4,var=0,bump=0); [tor(x,y+d,z,r,.22,w,(math.pi/2,0,0)) for d in (-1,1)]; c=['#d8452f','#eec02c','#2f8fd0','#d04a90','#3aa06a']
    for k in range(20): a=2*math.pi*k/20; p=(x+r*math.cos(a),y,z+r*math.sin(a)); tube([(x,y,z),p],.07,w); ball(p[0],p[1],p[2]-1.2,1.25,mat(c[k%5],.35,var=0,bump=0),n=20)
    tube([(x-9,y,0),(x,y,z),(x+9,y,0)],.45,w); grass(22000,40,2.5,50,.3,('#6f9c3f','#8ab14c')); scatter([leafy(9,'#4a7c34',k) for k in (1,2,3)],[(R.uniform(-90,90),R.uniform(52,84),-2) for _ in range(230)]); mist(.0012,'#c9dbee'); camera(4,.33,62,-4); return dict(blur=3.4)
def s15(col='#9c1a22'):  # опера сахнасы
    v=mat(col,.75,var=.12,scale=2,bump=0); curtain(-16,16,6,0,11,v,38,.42); curtain(-16,16,4.6,7.2,4,v,26,.35); f=WOOD('#5a3218',.22); box(0,2,-.2,34,14,.2,f,bev=0); g=gold(); [box(-15.5+i*.8,4.1,6.95,.22,.05,.5,g) for i in range(40)]; box(0,4.05,7.4,33,.08,.12,g)
    for x in (-8,-4,0,4,8): area(x,-1,9,1,1,900,'#ffcf96',to=(x*.6,6,3)); 
    [bulb(-10+i*1.0,4.4,.12,.07,e=30) for i in range(21)]; camera(1.7,.24,74,-6); return dict(blur=6)
def facade(x,y,w,h,c,rot=0,d=10,sh=False):
    a=box(x,y,0,w,d,h,mat(c,.85,var=.12,scale=.6),rot=rot,bev=.1); t=mat('#efe6d6',.7,var=.05); gl=mat('#3a4a56',.08,.4,var=.2,scale=.6,bump=0); cs,sn=math.cos(rot),math.sin(rot); P=lambda u,q:(x+u*cs+(d/2+q)*sn, y+u*sn-(d/2+q)*cs)
    for k in range(int(h/3.4)): 
        for i in range(int(w/2.6)):
            u=-w/2+1.5+i*(w-3)/max(1,int(w/2.6)-1); X,Y=P(u,.02); box(X,Y,1+k*3.4,1.5,.2,2.1,t,rot=rot); X,Y=P(u,.1); box(X,Y,1.12+k*3.4,1.24,.12,1.86,gl if k or not sh else mat('#ffd9a0',emit=1.5),rot=rot)
        X,Y=P(0,.15); box(X,Y,3.4*k+3.45,w+.3,.4,.22,t,rot=rot)
    X,Y=P(0,.3); box(X,Y,h-.3,w+.8,.9,.5,t,rot=rot)
def s16():  # Арбат
    dome('#6fb0e4','#eef2f2',1.0,clouds=.3); sun(48,-150,3.6,'#fff0d6'); ground(mat('#b3a595',.75,scale=1.2,kind='brick',flat=True,color2='#a09182',bump=.1)); 
    for i,(c,h) in enumerate((('#dcc6a0',15),('#c99f7c',12),('#e2d6bc',16),('#c4886c',13))): facade(-24+i*1.5,18+i*15,15,h,c,rot=math.pi/2-.05,sh=True); facade(24-i*1.5,18+i*15,15,h+1,['#d9b48c','#e4dcc8','#c28e74','#dcc9a4'][i],rot=-math.pi/2+.05,sh=True)
    facade(-14,86,22,14,'#d8c09a',sh=True); facade(12,90,24,17,'#c99f7c',sh=True); tr=[leafy(9,c,k) for k,c in enumerate(('#6a9a38','#54862f','#7ca544'))]; scatter(tr,[(s*8.5+R.uniform(-1,1),14+i*8,0) for i in range(8) for s in (-1,1)],.9,1.2)
    for i in range(6):
        for s in (-1,1): cyl(s*5.6,12+i*9,0,.07,3.6,mat('#22282c',.4)); ball(s*5.6,12+i*9,3.75,.25,mat('#fff0cc',emit=3)); box(s*6.2,16+i*9,.4,.6,2,.1,WOOD('#7a4a2a')); box(s*6.5,16+i*9,.5,.08,2,.6,WOOD('#7a4a2a'))
    mist(.002,'#dfe6e8'); camera(1.9,.27,66,-2); return dict(blur=4)
def shore(sand='#dcc48e',wc='#1590a0',yaw=0,sail=False,far=('#b29a78','#9a8468'),h=36,isl=False):
    dome('#3f92dc','#e8f2f6',1.0,clouds=.4,cscale=2.1); sun(46,-130,3.9,'#fff4e0'); water(16,420,900,0,wc,.07,.45,.55); water(16,30,900,.01,'#4fc4c0',.1,.4,1.2); terrain(-120,120,-6,24,260,lambda X,Y:1.1-.062*Y+.14*fbm(X/3,Y/3,2,5),mat(sand,.95,var=.14,scale=.8,bump=.3)); mountains(560,h,7,slopemat(far,('#8a7460','#a08a70')),w=1700,d=240,scale=150)
    fm=mat('#ffffff',.7,var=0,bump=0); [tube([(x,17.2+1.1*math.sin(x*.21+k)+.5*math.sin(x*.7)+k*2.2,.05) for x in range(-60,61)],.09,fm) for k in range(3)]
def s17(): # Балқаш
    shore(); mist(.00035,'#d6e6ee'); [ball(R.uniform(-30,30),R.uniform(8,17),.35,R.uniform(.1,.45),mat('#8f8472',.9,scale=3),(1,1,.6),12) for _ in range(60)]; 
    for i in range(60): x=R.choice((-1,1))*R.uniform(16,34); [tube([(x+R.uniform(-.8,.8),20+R.uniform(-1,1),0),(x+R.uniform(-1.2,1.2),20,R.uniform(1.6,2.6))],.025,mat('#8a9a4a',.9,var=0,bump=0)) for _ in range(6)]
    camera(3,.43,62,-4); return dict(blur=3.2)
def s18():  # цирк
    n=48; a1=mat('#9c1f2c',.8,var=.1); a2=mat('#d8cbb4',.8,var=.1); r=20
    for i in range(n):
        a,b=2*math.pi*i/n,2*math.pi*(i+1)/n; mesh([(r*math.cos(a),14+r*math.sin(a),7.5),(r*math.cos(b),14+r*math.sin(b),7.5),(.6*math.cos(b),14+.6*math.sin(b),17),(.6*math.cos(a),14+.6*math.sin(a),17)],[(0,1,2,3)],[a1,a2][i%2])
    cs=[]; 
    for c in ('#b43a3a','#e6dcc8','#2f4fa8','#e0b040','#5a3a70','#6c8a5a'): ball(0,-60,0,.34,mat(c,.8,var=0,bump=0),(1,.8,1.4),10); cs.append(bpy.context.object.data)
    for k in range(10):
        for i in range(130):
            a=2*math.pi*(i+.5*(k%2))/130
            if R.random()<.85 and math.sin(a)>-.45: o=link(bpy.data.objects.new('p',R.choice(cs))); o.location=((13+k*.8)*math.cos(a),14+(13+k*.8)*math.sin(a),2+k*.58); o.scale=(1,.8,1.4)
        tube([((13+k*.8)*math.cos(math.pi*(i/40*1.25-.125)),14+(13+k*.8)*math.sin(math.pi*(i/40*1.25-.125)),1.6+k*.58) for i in range(41)],.3,mat('#2a2038',.8))
    tor(0,14,.5,11.2,.55,mat('#b01f28',.45,var=.05,bump=0)); tor(0,14,1.08,11.2,.12,gold()); cyl(0,14,-.2,11,.2,mat('#c99a5c',.95,var=.2,scale=2)); box(0,14,-.3,60,60,.1,mat('#33242c'))
    for i in range(60): a=2*math.pi*i/60; bulb(19.4*math.cos(a),14+19.4*math.sin(a),7.5,.17,e=45)
    for x,c in ((-8,'#ffd9a0'),(0,'#fff0dc'),(8,'#c9d8ff')): area(x,10,14,1,1,2200,c,to=(x*.2,14,0)); area(x,2,9,3,2,500,c,to=(x,22,5))
    camera(2.2,.27,78,4.5); return dict(blur=5,exposure=.3)
def arch(x,y,z,w,h,fr,gl,e=3.5,pointed=False,lat=True):
    pts=[(-w/2,0),(w/2,0)]; n=20
    for i in range(n+1):
        t=i/n
        if pointed: a=t*2-1; pts.append((w/2*(1-2*t),h-w*.55+w*.55*(1-abs(a)**1.55)))
        else: pts.append((w/2*math.cos(math.pi*t),h-w/2+w/2*math.sin(math.pi*t)))
    mesh([(x+u,y,z+v) for u,v in pts],[tuple(range(len(pts)))],mat(gl,emit=e) if e else mat(gl,.5)); tube([(x+u,y-.04,z+v) for u,v in pts+pts[:1]],.09,fr)
    if lat: [tube([(x+w*k,y-.04,z),(x+w*k,y-.04,z+h*.9)],.03,fr) for k in (-.25,0,.25)]; [tube([(x-w/2,y-.04,z+h*k),(x+w/2,y-.04,z+h*k)],.03,fr) for k in (.2,.4,.6)]
def s19():  # шайхана
    room(16,7,5.4,mat('#c98f5a',.85,var=.15,scale=2),mat('#7a2a20',.9,kind='checker',scale=1.6,color2='#5a1c18',bump=0),WOOD('#5a3820')); fr=WOOD('#5b3318')
    for x in (-6,-3,0,3,6): arch(x,6.95,.9,2,3.3,fr,'#dcefc8',4.5,True); area(x,6.6,2.4,1.6,2.4,60,'#eaffd8',to=(x,2,0))
    for i in range(54): box(-7.9+i*.3,6.9,4.45,.2,.06,.3,mat(['#1f6a68','#c79a35','#9c2f26'][i%3],.6,var=0,bump=0),rot=0)
    for x in (-4.5,-1.5,1.5,4.5): lathe(x,4.6,3.2,[(0,0),(.16,.05),(.28,.25),(.2,.5),(.08,.62)],mat('#ffbf70',emit=9),24); tube([(x,4.6,3.8),(x,4.6,5.4)],.015,fr); area(x,4.6,3.1,.6,.6,70,'#ffc078',to=(x,5,0))
    for x in (-4.6,0,4.6):
        box(x,5.4,0,3.4,1.9,.45,fr); box(x,5.4,.45,3.3,1.8,.12,mat('#8f2430',.95,kind='checker',scale=4,color2='#c79a35',bump=0),bev=.05); [box(x+s*1.4,5.9,.55,.5,.9,.28,mat(c,.9),bev=.12) for s,c in ((-1,'#1f6a68'),(1,'#b8462a'))]; box(x,5.3,.58,1.2,.8,.25,fr); lathe(x,5.2,.84,[(0,0),(.16,0),(.24,.14),(.16,.3),(.05,.36),(0,.4)],mat('#e9f2ee',.15,var=0,bump=0),32); [lathe(x+q,5.05,.84,[(0,0),(.05,0),(.1,.09)],mat('#2f8a80',.2),20) for q in (-.4,.4)]
    area(0,-1,4,6,3,110,'#ffdcb0'); camera(1.6,.25,70,-3); return dict(blur=6)
def s20():  # Катонқарағай үйшігі
    log=mat('#8a5c36',.65,var=.35,scale=2.2,stretch=(.35,3,3),bump=.5); 
    for i in range(15): cyl(0,6.1,i*.36-.1,.2,18,log,rot=(0,math.pi/2,0)).location.z=i*.36+.1
    box(0,3,-.1,18,14,.1,WOOD(),bev=0); fr=mat('#5b3820',.5,scale=5); sn=mat('#e6f0fb',emit=1.3); tr=mat('#33505c',emit=.55)
    for x,w in ((-2.4,3.2),):
        box(x,5.86,1.3,w,.04,2.3,mat('#a9cbf0',emit=2.4),bev=0); 
        for k in range(5): ball(x-1.0+k*.5,5.86,1.55+R.uniform(.1,.35),.5,sn,(1,.02,.8+.3*(k%2)),24)
        for k in range(16): cyl(x-1.5+k*.2,5.80,1.32,.13*R.uniform(.7,1.2),R.uniform(.5,1.2),tr,0,n=12)
        for i in range(3): box(x-w/2+w/2*i,5.72,1.22,.13,.16,2.46,fr)
        for j in range(3): box(x,5.72,1.22+j*1.17,w+.2,.16,.13,fr)
        area(x,5.5,2.5,w,2.2,170,'#d4e6ff',to=(0,0,.5)); box(x,5.5,1.1,w+.5,.5,.1,fr)
    st=mat('#7d766c',.9,scale=2.2,kind='brick',color2='#5f5850',bump=.6); X=3.2; box(X,5.6,0,2.4,1.0,5.2,st,bev=.1); box(X,5.08,.4,1.3,.1,1.05,mat('#150a05',.9)); fl=[mat('#ff7a1c',emit=16),mat('#ffb040',emit=26)]
    for i in range(26): a=R.gauss(0,.24); cyl(X+a,4.98,.48,.07,R.uniform(.25,.75)*(1-abs(a)),R.choice(fl),0,n=10)
    [cyl(X,4.95-.12*k,.45,.07,1.0,fr,rot=(0,math.pi/2,0)) for k in (0,1)]; area(X,4.6,1,1,.8,150,'#ff8a3a',to=(0,0,.6)); box(X,5.0,1.7,2.8,.6,.14,fr); [lathe(X-1+i*.4,5.0,1.84,[(0,0),(.09,0),(.13,.12),(.07,.24),(.08,.3)],mat(R.choice(['#b5552e','#d8c7a5','#3f6b75']),.4),24) for i in range(6)]
    shelf(-6,5.6,.2,2,3.4,5,fr,['#b5552e','#d8c7a5','#3f6b75','#c79a4b']); shelf(6.2,5.6,.2,2,3.4,5,fr,['#b5552e','#d8c7a5','#3f6b75','#c79a4b']); [bulb(x,5.2,3.9,.09,e=90) for x in (-5,.6,5.2)]; area(0,-2,4,8,4,190,'#ffdcb0'); camera(1.5,.26,70,-3); return dict(blur=6,exposure=1.2)
def s21():  # физика кабинеті
    room(14,7,4.6,mat('#dfe0d6',.8,var=.04),WOOD('#a8794c',.3),mat('#f2f2ee')); fr=mat('#f4f4f0',.4,var=0,bump=0)
    for x in (-5.4,-3.6): window(x,6.9,1,1.6,2.8,fr,'#d8ebff',5,1,2); area(x,6.6,2.4,1.5,2.6,110,'#e2f0ff',to=(0,1,.5))
    for k in range(9): ball(-6+k*.4,6.88,1.3+R.uniform(0,.3),.35,mat('#6f9a4a',emit=1.2),(1,.02,1),16)
    box(.6,6.92,1.4,4.4,.08,2.1,WOOD('#7a5230')); box(.6,6.86,1.5,4.2,.04,1.9,mat('#1f4a3a',.7,var=.18,scale=2)); [box(4.9,6.8,1.1+k*.95,1.5,.3,.8,mat('#e8eef2',.4)) for k in range(3)]; shelf(5,6.6,.1,2.2,3.4,4,WOOD('#a06c3c'),['#8c3b2a','#39506b','#d8cdb4','#5d7a6c','#c9a45c'])
    for x in (-3,.6,4): box(x,4.6,0,2.4,.9,.95,WOOD('#b98a58',.35)); lathe(x+.5,4.5,.95,[(0,0),(.14,0),(.16,.3),(.05,.42),(.05,.6)],mat('#bfe0ea',.05,glass=True),32); ball(x-.5,4.5,1.25,.22,mat('#2f7fb8',.3,var=.5,scale=5,color2='#7ab05a',bump=0)); cyl(x-.5,4.5,.95,.1,.1,gold())
    [box(x,3,4.5,1.6,.4,.06,mat('#ffffff',emit=9)) for x in (-3,0,3)]; area(0,1,4.4,8,4,260,'#fffaf0',to=(0,3,0)); camera(1.6,.4,70,-3); return dict(blur=7)
def s22():  # Арасан моншасы
    til=mat('#1f8a86',.12,scale=3.2,kind='brick',color2='#2f9c94',bump=.1); mr=mat('#efe4d2',.12,var=.14,scale=1.2,bump=0); room(20,9,8,mat('#e2bf96',.6,var=.1),mr); g=gold()
    for x in (-7.5,-2.5,2.5,7.5): arch(x,8.92,.4,3.4,5.4,g,'#127a78',0,True,False); mesh([(x-1.5,8.85,.4),(x+1.5,8.85,.4),(x+1.5,8.85,3.6),(x-1.5,8.85,3.6)],[(0,1,2,3)],til); arch(x,8.8,1.4,1.7,2.9,g,'#fff0c8',4,True); area(x,8,3,1.6,2,90,'#ffe8c0',to=(x,3,0))
    for x in (-10,-5,0,5,10): cyl(x,8.2,0,.42,5,mr); lathe(x,8.2,5,[(.42,0),(.7,.35),(.75,.5),(.42,.55)],g)
    [bulb(3.9*math.cos(a*math.pi/12),6+3*math.sin(a*math.pi/12),6.1+(-.3),.1,e=60) for a in range(24)]; [bulb(2.6*math.cos(a*math.pi/8),5+2*math.sin(a*math.pi/8),5.4,.09,e=60) for a in range(16)]
    lathe(0,6.2,0,[(0,0),(1.7,0),(1.9,.7),(1.7,.75),(1.6,.5),(0,.5)],mr); box(0,6.2,.55,2.8,1.6,.03,mat('#3fb8b4',.05,var=0,bump=0)); area(0,0,7,8,4,500,'#ffeccc',to=(0,7,1)); camera(1.8,.24,74,-4); return dict(blur=6)
def s23():  # Түркістан
    dome('#3f92dc','#f4efdc',1.0,clouds=.35); sun(34,-135,4,'#ffeccc'); ground(mat('#a3a457',.95,var=.35,scale=.12,color2='#8c8a48')); grass(26000,45,2.5,70,.4,('#a9ae58','#c4b566')); br=mat('#cf9f66',.85,scale=1.4,kind='brick',color2='#bd8c55',bump=.2); tl=mat('#1f9ab0',.15,var=.25,scale=1.5,bump=0); X=-22;Y=105
    box(X,Y,0,34,26,15,br); box(X,Y-14,0,18,6,20,br); arch(X,Y-17.1,0,9,16,mat('#c08a50'),'#4a3018',0,True,False); [cyl(X+s*10.5,Y-14,0,2.6,19,br,2.0) for s in (-1,1)]; [lathe(X+s*10.5,Y-14,19,[(2,0),(2.4,1),(1.4,2.6),(0,3.4)],br) for s in (-1,1)]
    cyl(X+2,Y+2,15,7.4,10,tl); lathe(X+2,Y+2,25,[(7.6,0),(8.3,2.8),(7.4,6.2),(4.2,9.9),(0,12.2)],tl); [box(X-15+i*3,Y-13.1,12.4,2,.2,1.6,tl) for i in range(11) if abs(-15+i*3)>9]; cyl(X+13,Y+6,15,3,4,tl); lathe(X+13,Y+6,19,[(3.1,0),(3.3,1.4),(2,3.6),(0,5)],tl)
    for x,y,z,s,c in ((6,120,26,6,('#e0452c','#f4c030')),(22,170,36,7,('#2f7fd0','#f2f2ee')),(42,130,22,6,('#e87a20','#8a2f70')),(58,190,50,7,('#3aa060','#f4e060')),(-62,170,44,7,('#c03050','#f0ece0')),(-4,230,58,7,('#7a4ab0','#f4c030'))):
        pr=[(.5,-1.3),(1.1,-.8),(1.7,.1),(1.75,.7),(1.4,1.4),(.8,1.8),(0,1.95)]
        for k in range(16): a,b=2*math.pi*k/16,2*math.pi*(k+1)/16; v=[(x+s*r*math.cos(t),y+s*r*math.sin(t),z+s*h) for r,h in pr for t in (a,b)]; mesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(6)],mat(c[k%2],.55,var=0,bump=0),smooth=True)
        box(x,y,z-s*1.9,s*.42,s*.42,s*.3,WOOD('#7a5230')); [tube([(x+a*s*.2,y+b*s*.2,z-s*1.6),(x+a*s*.4,y+b*s*.4,z-s*1.28)],.05,mat('#333333')) for a in (-1,1) for b in (-1,1)]
    scatter([leafy(7,'#6a8a38',k) for k in (1,2)],[(R.uniform(-150,150),R.uniform(140,200),0) for _ in range(120)]); mist(.0012,'#efe6d0'); camera(2.4,.34,62,-4); return dict(blur=3.4)
def s24():  # паровоз депосы
    br=mat('#7c4a36',.9,scale=2.2,kind='brick',color2='#6a3c2c',bump=.4); room(24,12,9,br,mat('#3a3532',.5,var=.3,scale=2),mat('#2a2420')); fr=mat('#2a2a2a',.4)
    for x in (-8.5,-3.5,1.5,6.5): arch(x,11.9,3,3,5,fr,'#ffe9b8',4.5); area(x,11.4,5.5,2.6,4,320,'#ffe4b0',to=(x-3,4,0))
    k=mat('#15181a',.28,.5,var=.1,bump=0); rd=mat('#a8241c',.4,var=.05,bump=0); g=gold(); X=5;Y=8.4
    cyl(X-1,Y,2.35-3.2,1.05,6.4,k,rot=(0,math.pi/2,0)).location=(X-1,Y,2.4); cyl(X-4.5,Y,0,.98,.7,k,rot=(0,math.pi/2,0)).location=(X-4.5,Y,2.4); box(X+3.3,Y,1.2,2.6,2.6,3,k); box(X+3.3,Y,4.2,3,3,.2,k); cyl(X-3.8,Y,3.3,.3,1.4,k,.42); lathe(X-1.6,Y,3.3,[(.4,0),(.42,.5),(.2,.75),(0,.8)],g); lathe(X+.4,Y,3.3,[(.32,0),(.34,.4),(.15,.6),(0,.66)],g); box(X,Y,1,9.4,2.2,.25,rd); ball(X-4.9,Y-.1,3.5,.28,mat('#fff0c8',emit=14))
    [tor(X-2.8+q,Y,2.4,1.07,.04,g,(0,math.pi/2,0)) for q in (0,1.5,3)]
    for q in (-3,-1.2,.6,2.4): tor(X+q,Y-1.15,.85,.75,.09,rd,(math.pi/2,0,0)); cyl(X+q,Y-1.15,.75,.18,.2,rd,rot=(math.pi/2,0,0)); [tube([(X+q,Y-1.15,.85),(X+q+.72*math.cos(a),Y-1.15,.85+.72*math.sin(a))],.04,rd) for a in [i*math.pi/5 for i in range(10)]]
    tube([(X-3,Y-1.35,.6),(X+2.4,Y-1.35,.6)],.08,steel()); [box(0,Y+s,.0,24,.12,.12,steel('#8a8a8a')) for s in (-1.1,1.1)]
    [cyl(-9+i*1.1,9,0,.42,1.1,mat(['#5a4030','#3a4a4a'][i%2],.5)) for i in range(4)]; shelf(-6,10.5,0,3,2.6,3,WOOD('#4a3020'),['#8a6a3a','#5a5a5a','#7a3a2a']); [bulb(x,6,6.6,.13,e=90) for x in (-7,0,7)]; area(0,-1,6,10,4,420,'#ffd9a8',to=(0,8,1)); camera(1.9,.2,72,-4); return dict(blur=6,exposure=1.5)
def frond(L=3,c='#3f8a3a',seed=1):
    q=random.Random(seed); v=[];f=[]
    for k in range(9):
        a=2*math.pi*k/9+q.random()*.4; ca,sa=math.cos(a),math.sin(a)
        for i in range(16):
            t=i/16; x=L*t; z=L*(.75*t-1.0*t*t); w=L*.24*math.sin(math.pi*(t*.9+.08)); 
            for s in (-1,1): b=len(v); p=lambda u,y,h:(u*ca-y*sa,u*sa+y*ca,h); v+=[p(x,0,z),p(x+L*.05,0,z),p(x+L*.1,s*w,z-w*.35)]; f.append((b,b+1,b+2))
    d=bpy.data.meshes.new('fr'); d.from_pydata(v,[],f); d.materials.append(mat(c,.45,var=.3,scale=1,bump=0)); return d
def s25():  # жылыжай
    dome('#8fc8e4','#e8f6ee',1.3); sun(50,-140,3.6); ground(mat('#6a5a44',.9,var=.3,scale=2)); w=mat('#f0f5f2',.35,var=0,bump=0)
    for j in range(7):
        y=4+j*3; tube([(9*math.cos(math.pi*i/30),y,9*math.sin(math.pi*i/30)) for i in range(31)],.09,w)
    for i in range(13): a=math.pi*i/12; tube([(9*math.cos(a),4,9*math.sin(a)),(9*math.cos(a),22,9*math.sin(a))],.06,w); tube([(0,22,0),(9*math.cos(a),22,9*math.sin(a))],.07,w)
    tube([(4.5*math.cos(math.pi*i/24),22,4.5*math.sin(math.pi*i/24)) for i in range(25)],.07,w); fr=[frond(2.4,c,k) for k,c in enumerate(('#3f8a3a','#2f7440','#66a044'))]
    for x,y,h in ((-4.6,12,4.2),(4.6,12,4.6),(0,18,4),(-7,17,5),(7,17,5)): tube([(x,y,0),(x+.15,y,h*.5),(x+.3,y,h)],.17,mat('#7a5c3c',.9,scale=6,bump=.6)); scatter(fr,[(x+.3,y,h)]*2,1,1.2)
    scatter([frond(1.1,c,k) for k,c in enumerate(('#4c9a40','#2f7a48','#88b048','#5aa858'))],[(R.choice((-1,1))*R.uniform(1.6,8),R.uniform(6,19),R.uniform(.1,.6)) for _ in range(170)],.6,1.5)
    for c in ('#e85a8a','#f0c040','#ffffff','#d0402c'): [ball(R.choice((-1,1))*R.uniform(1.6,7),R.uniform(6,12),R.uniform(.5,1.3),.09,mat(c,.6,var=0,bump=0),n=10) for _ in range(22)]
    scatter([leafy(9,'#5a8a48',5)],[(R.uniform(-40,40),R.uniform(34,50),0) for _ in range(24)]); mist(.004,'#dcefe2'); camera(1.9,.22,74,-3); return dict(blur=5)

from s3 import *
def clock(x,y,z,r,c,t=None):
    tor(x,y,z,r,r*.1,c,(math.pi/2,0,0)); cyl(x,y+.05,z-.02,r,.04,mat('#fbf6e8',.4,var=.02,bump=0),rot=(math.pi/2,0,0)); d=mat('#1c1c1c',.4,var=0,bump=0); [box(x+r*.8*math.sin(a),y-.02,z+r*.8*math.cos(a)-r*.05,r*.05,.02,r*.12,d) for a in [k*math.pi/6 for k in range(12)]]; t=t if t is not None else R.random()*6; [tube([(x,y-.05,z),(x+r*l*math.sin(q),y-.05,z+r*l*math.cos(q))],r*w,d) for l,w,q in ((.5,.045,t),(.74,.03,t*5))]
def s40():  # сағат шеберханасы
    room(14,6,5.2,mat('#2f5a47',.85,var=.1,scale=3,stretch=(9,1,.2)),WOOD('#7a4626',.35),mat('#22281f')); w=WOOD('#6b3a1e',.3); g=gold(); [box(-7+i*.7,5.96,0,.05,.05,5.2,mat('#254a3a',.8)) for i in range(21)]
    for x in (-5.3,5.4): box(x,5.5,0,1.1,.7,3.5,w,bev=.06); box(x,5.1,1.0,.7,.04,1.4,mat('#1a120c',.1,.3)); tube([(x,5.05,2.3),(x+.1,5.05,1.3)],.02,g); ball(x+.1,5.04,1.25,.13,g,(1,.3,1)); clock(x,5.08,2.95,.38,g); box(x,5.5,3.5,1.3,.8,.16,w)
    for x,z,r in ((-3.6,3.5,.46),(-2.6,2.5,.34),(-1.6,3.7,.36),(-.7,2.75,.52),(.55,3.75,.42),(1.4,2.7,.36),(2.4,3.5,.5),(3.6,2.7,.42),(3.7,3.9,.3),(-3.7,2.3,.26)): clock(x,5.85,z,r,g if R.random()<.5 else w)
    box(0,5.65,1.55,7,.5,.08,w); [ (lathe(x,5.6,1.63,[(0,0),(.22,0),(.22,.05),(.08,.12),(.08,.5),(0,.5)],g,32),clock(x,5.5,2.0,.17,g)) for x in (-3,-1.9,-.8,.4,1.5,2.8)]; [area(x,2.5,4.9,1,1,190,'#ffd9a4',to=(x,5.8,2.4)) for x in (-4.4,0,4.4)]; area(0,-1,4,6,3,100,'#ffe6c4'); camera(1.6,.24,72,-3); return dict(blur=6,exposure=.4)
def s41():  # Орталық саябақ
    dome('#3f8ade','#e4eef4',1.0,clouds=.35); sun(44,-135,3.8,'#fff0d8'); mountains(600,150,19,slopemat(('#4c6a48','#6a8458'),('#5d6470','#828994'),'#f2f6fc',46,16),w=1700,d=420,scale=180,n=900); ground(mat('#5b8a3c',.95,var=.3,scale=.2)); grass(26000,40,2.5,50,.25,('#6f9c3f','#8ab14c'),flowers=('#f4f2ea','#f0d040')); cs=['#e6dfd2','#cfd4d8','#d9c4a4']
    [box(R.uniform(-170,170),R.uniform(150,220),0,R.uniform(9,18),12,R.uniform(14,34),mat(R.choice(cs),.7,scale=.5,kind='checker',color2='#8a98a4',bump=0),bev=0) for _ in range(34)]; tr=[leafy(11,c,k) for k,c in enumerate(('#4a7c34','#5f9440','#3d6c30','#7a9c3c'))]; scatter(tr,[(R.uniform(-100,100),R.uniform(48,90),0) for _ in range(150)]); scatter(tr,[(-22,24,0),(24,27,0),(-33,33,0),(35,35,0)]); 
    for x in (-13,-5,6,14): box(x,38,.45,2.4,.6,.1,WOOD('#a86a3a')); box(x,38.3,.6,2.4,.08,.6,WOOD('#a86a3a')); cyl(x+3,38,0,.06,4,mat('#22282c',.4)); ball(x+3,38,4.1,.25,mat('#fff6e0',emit=1.5))
    box(0,42,.0,120,3,.04,mat('#d8c9a8',.9)); mist(.0011,'#c9dbee'); camera(2,.32,62,-4); return dict(blur=3.4)
def s42():  # Қазақконцерт сахнасы: ағаш қабықша
    w=WOOD('#b0723a',.3,2); f=WOOD('#8a5228',.18); box(0,2,-.2,34,16,.2,f,bev=0); g=gold()
    for i in range(13):
        a=math.pi*(.08+.84*i/12); x,y=11.5*math.cos(a),1+8.5*math.sin(a); o=box(x,y,0,2.5,.3,8.6,w,rot=a-math.pi/2+(.22 if i%2 else -.22),bev=.06); area(x*.93,1+(y-1)*.9,.15,.8,.3,55,'#ffb868',to=(x*.93,1+(y-1)*.9,6)); bulb(x*.9,1+(y-1)*.9,.08,.07,e=40)
    for j in range(4): o=box(0,2+j*2.1,7.9-j*.45,17-j*1.6,1.7,.12,w,bev=.05); o.rotation_euler=(.2,0,0); [bulb(-6+k*2,1.6+j*2.1,7.75-j*.45,.1,e=70) for k in range(7)]
    bk=mat('#15161a',.12,var=0,bump=0); box(-4.6,6,.75,2.6,1.7,.5,bk,bev=.08); [cyl(-4.6+a,6+b,0,.07,.8,bk) for a,b in ((-1,-.6),(1,-.6),(0,.7))]; o=box(-4.6,6.7,1.2,2.6,.06,1.5,bk); o.rotation_euler=(-.5,0,0)
    for x in (-1.4,0,1.4,2.8,4.2,5.6): cyl(x,6.2,0,.24,.5,mat('#7a1c24',.8)); cyl(x-.4,5.6,0,.02,1.15,bk); o=box(x-.4,5.55,1.1,.55,.03,.4,bk); o.rotation_euler=(-.4,0,0); lathe(x+.15,6.0,.5,[(0,0),(.2,.1),(.24,.3),(.13,.55),(.03,.7),(.03,1.3),(0,1.32)],w,28)
    [area(x,0,8,1,1,420,'#ffdcb0',to=(x*.5,6,0)) for x in (-6,0,6)]; camera(1.7,.24,76,-6); return dict(blur=6)
def s43():  # Алакөл
    shore('#e6d6a8','#0f93a8',far=('#6f8a9a','#8aa2ae'),h=62); w=mat('#fbfbf8',.6,var=0,bump=0)
    for x,y,s in ((30,130,1),(-52,190,1.1),(74,240,1)): mesh([(x-5*s,y,.6),(x+5*s,y,.6),(x+6.4*s,y,2.2*s),(x-6*s,y,2.2*s)],[(0,1,2,3)],mat('#b8322a',.5)); mesh([(x,y,3*s),(x+5*s,y,3*s),(x,y,19*s)],[(0,1,2)],w); mesh([(x-.5,y,3*s),(x-4.6*s,y,3*s),(x-.5,y,16*s)],[(0,1,2)],w); tube([(x-.2,y,1),(x-.2,y,20*s)],.16,WOOD())
    for x,c in ((-15,'#e0482f'),(17,'#f0b828')): cyl(x,9.5,.4,.05,3.2,w); [mesh([(x,9.5,3.8),(x+1.9*math.cos(a),9.5+1.9*math.sin(a),3.1),(x+1.9*math.cos(a+math.pi/6),9.5+1.9*math.sin(a+math.pi/6),3.1)],[(0,1,2)],[mat(c,.7,var=0,bump=0),w][k%2]) for k,a in enumerate([k*math.pi/6 for k in range(12)])]
    mist(.0006,'#d2e4ee'); camera(3,.38,62,-4); return dict(blur=3)
def yurt(x,y,s=1):
    f=mat('#efe8d8',.9,scale=3,var=.08,bump=.2); lathe(x,y,0,[(3*s,0),(3.05*s,1.7*s),(2.4*s,2.7*s),(.7*s,3.5*s),(.6*s,3.7*s),(0,3.75*s)],f); r=mat('#a8322a',.9,scale=4,kind='checker',color2='#d8a63a',bump=0); cyl(x,y,1.62*s,3.09*s,.26*s,r); box(x,y-3*s,0,1.1*s,.2*s,1.6*s,mat('#a8502a',.6)); box(x,y-3.1*s,.1,.8*s,.05,1.4*s,mat('#ffcf80',emit=2.2))
def s44():  # Ұлытау бөктері
    dome('#3f4f9c','#ffb48c',1.0,clouds=.5,cloudc='#f7b0a8',cscale=1.8,mid='#c98ab0'); sun(6,40,2.6,'#ffb080',2); sun(35,-150,.5,'#9ab0ff',8); terrain(-400,400,-5,520,340,lambda X,Y:-.3+10*fbm(X/80,Y/80,6,5)*np.clip(Y/100-.35,0,1.4),mat('#a8924e',.95,var=.35,scale=.12,color2='#7f7040')); grass(26000,50,2.5,70,.5,('#c4a860','#9c8a48')); mountains(560,74,23,slopemat(('#7a6488','#927a9c'),('#5c4c74','#776290')),w=1700,d=280,scale=140); ball(250,640,46,17,mat('#fff0c8',emit=9)); yurt(-22,58,1.3); yurt(-34,70,1.2); yurt(25,66,1.2)
    b=mat('#4a3024',.8); 
    for x,y in ((10,52),(14,55),(-8,60),(4,64)): ball(x,y,1.5,.6,b,(1.7,.7,.8)); [cyl(x+a,y+c,0,.09,1.3,b) for a in (-.7,.7) for c in (-.2,.2)]; ball(x+1.35,y,2.2,.28,b,(1,.6,1.6)); ball(x+1.65,y,2.6,.2,b,(1.6,.7,.8))
    mist(.0012,'#dba0a4'); camera(2.4,.3,60,-4); return dict(blur=3)
def dish(x,y,s,el=.9,az=-.4):
    w=mat('#f2f5f7',.4,var=.03,bump=0); g=steel('#8a96a0'); d=Vector((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el))); q=d.to_track_quat('Z','Y').to_euler(); lathe(x,y,0,[(2.2*s,0),(1.5*s,3*s),(1.2*s,4.2*s),(0,4.3*s)],w); c=Vector((x,y,5.4*s))+d*.8*s; pts=[(4.8*s*k/12,1.5*s*(k/12)**2) for k in range(13)]; o=lathe(0,0,0,pts,w); o.rotation_euler=q; o.location=c; o=lathe(0,0,0,[(p,h-.12*s) for p,h in pts],g); o.rotation_euler=q; o.location=c
    f=c+d*4*s; ux=d.cross(Vector((0,0,1))).normalized(); uy=ux.cross(d); [tube([tuple(c+d*1.0*s+(ux*math.cos(a)+uy*math.sin(a))*3.6*s),tuple(f)],.07*s,g) for a in (0,2.1,4.2)]; ball(*f,.38*s,g)
def s45():  # Ақкөл антенналары
    dome('#5fa8c4','#eef4ee',1.05,clouds=.35); sun(22,-70,3.6,'#ffeccc'); terrain(-400,400,-5,480,320,lambda X,Y:-.6+2.4*fbm(X/50,Y/40,2,6)*np.clip(Y/60-.2,0,1),mat('#eef4f8',.75,var=.07,scale=.06,bump=.25)); mountains(620,40,8,slopemat(('#9fb4bc','#c0d0d4'),('#7f959e','#9fb2b8'),'#ffffff',8,10),w=1700,d=220,scale=140); scatter([spruce(9,True,k) for k in (1,2)],[(R.uniform(-190,190),R.uniform(120,280),-.6) for _ in range(330)]); dish(-32,72,1.7); dish(9,82,2.2); dish(-13,108,1.6); dish(40,96,1.8); dish(-62,110,1.7); box(-4,96,0,20,7,4.4,mat('#d8dde0',.6)); [box(-12+i*2.6,92.4,1.4,1.5,.1,1.6,mat('#ffe0a0',emit=1.6)) for i in range(7)]; mist(.0011,'#d9e8ea'); camera(2.6,.28,62,-4); return dict(blur=3)
def s46():  # Алматы метросы
    wm=mat('#e9e2d2',.18,var=.1,scale=1.5,bump=0); dk=mat('#20324f',.2,var=.2,scale=2,bump=0); fl=mat('#8d8f95',.1,scale=1.0,kind='checker',color2='#7a7d86',bump=0); g=gold(); box(0,20,-.2,17,60,.2,fl,bev=0); hz=3.3; arcp=lambda r,y:[(r*math.cos(math.pi*i/40),y,hz+r*.92*math.sin(math.pi*i/40)) for i in range(41)]
    for i in range(11):
        y=2+i*4
        for s in (-1,1): box(s*4.6,y,0,1.0,1.4,hz+.4,wm,bev=.08); box(s*4.6,y,0,1.1,1.5,.35,dk); box(s*4.05,y,2.3,.08,.9,.6,mat('#ffe2a8',emit=7)); box(s*4.6,y,hz+.2,1.2,1.6,.2,g)
        tube(arcp(4.75,y),.13,g); tube(arcp(4.8,y+2),.05,mat('#eaf2ff',emit=11))
    a,b=arcp(4.95,-5),arcp(4.95,46); mesh(a+b,[(i,i+1,42+i,41+i) for i in range(40)],mat('#2c4a80',.4,var=.35,scale=.6,bump=.1),smooth=True)
    for s in (-1,1): box(s*8.4,20,0,.2,60,6,dk); box(s*7.1,14,.3,2.0,34,2.7,mat('#d3dbe2',.2,.7,var=0,bump=0),bev=.25); box(s*6.08,14,1.45,.05,33,.9,mat('#fff2d8',emit=3)); box(s*6.07,14,.9,.05,33,.14,mat('#e0a020',.4,var=0,bump=0)); mesh([(s*4.9,-5,hz+.2),(s*8.5,-5,hz+.2),(s*8.5,46,hz+.2),(s*4.9,46,hz+.2)],[(0,1,2,3)],mat('#27406e',.5))
    mu=mat('#d9b66a',emit=.9); box(0,46,0,17,.2,10,mu); [area(0,y,7.4,3,6,260,'#fff0d8',to=(0,y+1,0)) for y in (2,14,26)]; camera(1.9,.28,76,-3); return dict(blur=4.5)
def s47():  # океанариум
    s=bpy.context.scene; dome('#38c0dc','#06405e',.55,mid='#0f7fa4'); q=mat('#d8c79a',.95,var=.2,scale=.5); terrain(-60,60,5,70,240,lambda X,Y:-1.2+1.5*fbm(X/9,Y/9,4,5),q); rk=mat('#3a5560',.9,var=.5,scale=.7,bump=.8); [ball(R.uniform(-28,28),R.uniform(17,42),-.4,R.uniform(1,3.4),rk,(1.3,1,R.uniform(.6,1.4)),24) for _ in range(26)]
    cs=['#ff6a4a','#ff9a5a','#e04a7a','#c060c0','#f0c860','#ff8a80']
    for _ in range(80):
        x,y,c=R.uniform(-22,22),R.uniform(13,32),mat(R.choice(cs),.6,var=.2,scale=3); k=R.random()
        if k<.5: [tube([(x,y,-.6),(x+math.sin(a)*.3,y+math.cos(a)*.2,.5),(x+math.sin(a)*R.uniform(.6,1),y+math.cos(a)*.5,R.uniform(1,2.1))],.11,c) for a in [i*1.05 for i in range(6)]]
        elif k<.8: ball(x,y,.2,R.uniform(.4,.9),c,(1,1,.8),20)
        else: [tube([(x+i*.18,y,-.6),(x+i*.18+.2,y,1.4),(x+i*.18-.1+R.uniform(-.2,.2),y,R.uniform(2.4,4.6))],.06,mat('#3a9a5a',.6)) for i in range(5)]
    for _ in range(46):
        x,y,z=R.uniform(-17,17),R.uniform(11,28),R.uniform(1.2,9); c=mat(R.choice(['#ffb02a','#ff7a3a','#f4f0e0','#4a8ae0','#ffd860']),.35,var=.25,scale=6,bump=0); a=R.choice((-1,1)); L=R.uniform(.35,.75); ball(x,y,z,L,c,(1,.28,.55),20); mesh([(x-a*L*.85,y,z),(x-a*L*1.5,y,z+L*.45),(x-a*L*1.35,y,z),(x-a*L*1.5,y,z-L*.45)],[(0,1,2,3)],c); ball(x+a*L*.68,y-L*.2,z+L*.12,L*.09,mat('#101010',.2,var=0,bump=0),n=10)
    sh=mat('#4a6a80',.4,var=.1,bump=0); ball(6,30,7,3,sh,(1,.26,.3)); mesh([(6.4,30,7.6),(5.2,30,9.2),(5.0,30,7.6)],[(0,1,2)],sh); mesh([(3.4,30,7),(1.8,30,8.6),(2.4,30,7),(2,30,6)],[(0,1,2,3)],sh)
    sun(74,-30,3.2,'#c8f4ff',4); fr=mat('#0d1c26',.4,.3,var=0,bump=0); [box(x,5.6,-1,.55,.5,16,fr) for x in (-9.4,-3.2,3.2,9.4)]; box(0,5.6,-1.6,24,.6,1.5,fr); f=mat('#123244',.12,var=.1,bump=0); box(0,1,-1.5,40,9.5,.1,f,bev=0); mist(.028,'#1286aa'); camera(1.9,.36,74,-4); return dict(blur=4.5,sat=1.15,exposure=.3)
def s48():  # обсерватория
    dome('#1f1f5c','#f08a72',1.0,clouds=.4,cloudc='#8a5a9a',cscale=1.7,mid='#7a4a90'); sun(4,-30,1.6,'#ff9a78',3); sun(40,-150,.7,'#8a90ff',8); terrain(-400,400,-5,520,340,lambda X,Y:-.3+16*fbm(X/80,Y/80,6,5)*np.clip(Y/100-.35,0,1.4),mat('#666844',.95,var=.35,scale=.12,color2='#4c5038')); grass(22000,50,2.5,70,.4,('#7f7e4c','#62683e')); mountains(600,130,31,slopemat(('#5a4a78','#70608e'),('#43375e','#5c4c78'),'#c8b4d8',46,16),w=1800,d=380,scale=170,n=800); w=mat('#eeeaf2',.45,var=.03,bump=0); g=steel()
    for x,y,s in ((-28,80,1.5),(-8,104,1.05),(24,86,1.3),(46,110,1.0)):
        cyl(x,y,0,5*s,5*s,w); lathe(x,y,5*s,[(5.2*s*math.cos(t*math.pi/28),5.2*s*math.sin(t*math.pi/28)) for t in range(15)],w); tor(x,y,5*s,5.15*s,.2,g); o=box(x+1.1*s,y-3.7*s,6.6*s,1.7*s,2.4*s,3.4*s,mat('#1a1626',.8),bev=0); o.rotation_euler=(-.62,0,.25); box(x-2*s,y-4.85*s,0,1.1*s,.4,2.2*s,mat('#ffd080',emit=3)); cyl(x+1.4*s,y-4.4*s,7.6*s,.55*s,2.6*s,g,rot=(.75,0,.25))
    [bulb(R.uniform(-900,900),1200,R.uniform(260,900),R.uniform(.8,2.0),'#ffffff',9) for _ in range(260)]; mist(.0009,'#9a6a90'); camera(2.6,.27,60,-4); return dict(blur=2.6,exposure=.5)
def s49():  # Бәйтерек ішіндегі алтын шар
    g=mat('#d89a24',.28,.9,var=.1,scale=1,bump=0); dome('#6fb0e6','#ffe0a4',1.5); n=16;m=7; r=13; P=lambda i,j:(r*math.cos(math.pi*(i+.5*(j%2))/n)*math.cos(j*.17),2+r*math.sin(math.pi*(i+.5*(j%2))/n)*math.cos(j*.17),.7+r*.95*math.sin(j*.17)); gl=mat('#ffc24a',emit=.8); gm=mat('#e8a83a',.12,.6,var=0,bump=0)
    for j in range(m):
        for i in range(-1,n+1):
            a,b=P(i,j),P(i+1,j); c=P(i+(j%2),j+1); d=P(i+1+(j%2),j+1); tube([a,b],.12,g); tube([a,c],.12,g); tube([b,c],.12,g)
            if j>0: (R.random()<.55) and mesh([a,b,c],[(0,1,2)],gl if R.random()<.5 else gm)
            (j>0 and R.random()<.4) and mesh([b,d,c],[(0,1,2)],gm)
    box(0,4,-.2,34,30,.2,mat('#17505a',.1,var=.15,scale=1,bump=0),bev=0); tor(0,2,1.1,12.2,.07,gold()); [cyl(12.2*math.cos(math.pi*i/26),2+12.2*math.sin(math.pi*i/26),0,.05,1.1,gold()) for i in range(27)]
    [box(R.uniform(-130,130),R.uniform(90,150),-60,R.uniform(9,16),10,R.uniform(50,69),mat(R.choice(['#cfd8de','#e4dccb','#8fb0c4']),.3,.3,scale=.6,kind='checker',color2='#6f8aa0',bump=0),bev=0) for _ in range(40)]; area(0,0,11,8,6,900,'#ffe0a0',to=(0,8,1)); area(0,-2,4,8,3,260,'#fff0d0'); camera(1.8,.27,76,-6); return dict(blur=5)
def s50():  # әуежай
    dome('#5f98dc','#e6eef8',1.0,clouds=.4); sun(38,-150,3); y=6; ground(mat('#a8aeb8',.6,var=.08,scale=.15),-1.2); wh=mat('#f2f4f6',.25,.1,var=0,bump=0); te=mat('#1590a0',.3,var=0,bump=0); f=mat('#c2c8d2',.08,scale=1,kind='checker',color2='#b4bac6',bump=0); box(0,0,-.2,44,13,.2,f,bev=0); st=steel('#dde2e8',.3)
    for i in range(-7,8): box(i*2.9,6,0,.16,.35,8,st); 
    for z in (.0,2.6,5.2,7.6): box(0,6,z,44,.3,.12,st)
    box(0,2,7.8,44,9,.2,wh); [box(x,3,7.7,.35,7,.05,mat('#ffffff',emit=7)) for x in range(-18,19,4)]; nv=mat('#16284a',.4,var=0,bump=0); [ (box(x,5.4,5.7,4.4,.2,.9,nv),[box(x-1.7+k*.42,5.28,6.05,.28,.02,.22,mat('#ffd040',emit=5)) for k in range(9) if k!=5]) for x in (-7,6)]
    for X,Y,s,a in ((2,46,1,1),(-34,70,1,-1),(40,84,1,1)):
        o=[]; cyl(X,Y,2.6-15,2.0,30,wh,rot=(0,math.pi/2,0)).location=(X,Y,3.4); ball(X-a*15,Y,3.4,2.0,wh,(2.3,1,1)); cyl(X,Y,0,2.0,7,wh,.35,rot=(0,a*math.pi/2,0)).location=(X+a*18.4,Y,3.9); mesh([(X+a*15,Y,4.8),(X+a*20.8,Y,4.8),(X+a*22.5,Y,11.5),(X+a*19.6,Y,11.5)],[(0,1,2,3)],te); mesh([(X-a*3,Y-1.6,2.6),(X+a*3,Y-1.6,2.6),(X+a*8,Y-15,3.6),(X+a*5.8,Y-15,3.6)],[(0,1,2,3)],st); cyl(X,Y,0,1.0,3.2,te,rot=(0,math.pi/2,0)).location=(X-a*1,Y-6,1.7); [box(X-a*11+a*k*1.05,Y-1.96,3.7,.45,.08,.5,mat('#22303c',.1,.3,var=0,bump=0),bev=.02) for k in range(23)]; box(X,Y-1.98,2.9,28,.05,.3,te); [cyl(X+q,Y-1,-1.2,.35,1.4,nv) for q in (-a*11,a*2)]
    for x in (-9,-3,3.6,10): [box(x+k*.75,4.2,.42,.66,.6,.1,mat('#1f4a6a',.5),bev=.04) for k in range(4)]; [box(x+k*.75,4.5,.5,.66,.08,.6,mat('#1f4a6a',.5),bev=.04) for k in range(4)]; box(x+1.1,4.3,.3,3,.08,.08,st); [box(x+k,4.3,0,.06,.5,.3,st) for k in (0,2.2)]
    area(0,-3,6,14,4,420,'#ffffff',to=(0,5,0)); mist(.0007,'#dce6f2'); camera(1.7,.28,72,-5); return dict(blur=4)
def s51():  # таза бөлме
    wh=mat('#eef3f3',.3,var=.03,bump=0); room(20,10,5,wh,mat('#d4e0de',.12,scale=1,kind='checker',color2='#c8d6d4',bump=0),wh); st=steel('#ccd5d8',.25); [box(x,y,4.95,1.8,.6,.06,mat('#ffffff',emit=7)) for x in (-7.5,-4.5,-1.5,1.5,4.5,7.5) for y in (1.5,4.5,7.5)]
    [box(-10+i*2.5,9.9,0,.1,.1,5,st) for i in range(9)]; box(2.6,9.86,.9,5.4,.06,2.9,mat('#ffb640',emit=1.8)); [box(2.6+k*1.35-2.7,9.8,.9,.07,.08,2.9,st) for k in range(5)]; box(-5,9.86,1,5.6,.06,2.6,mat('#cfeef2',emit=1.1)); [box(-7.8+k*1.4,9.8,1,.07,.08,2.6,st) for k in range(5)]
    for i,x in enumerate((-8,-6.2,-4.4,-2.6,6.6,8.4)): box(x,8.2,0,1.5,1.2,2.5,wh,bev=.05); box(x,7.58,1.3,1.1,.04,.8,mat('#1c3a44',.1,.3,var=0,bump=0)); box(x,7.55,1.45,.8,.03,.4,mat(['#40d0c0','#ffb640'][i%2],emit=3)); [bulb(x-.5+k*.2,7.56,2.25,.03,['#50f090','#ffb040'][k%2],16) for k in range(4)]
    for x,yy in ((-1,7.2),(1.8,7.8),(4.4,7.0)): s=mat('#f8fafa',.7,scale=3,var=.05); lathe(x,yy,0,[(0,0),(.3,0),(.34,.8),(.4,1.3),(.18,1.55)],s,32); ball(x,yy,1.76,.21,s,(1,1,1.15)); box(x,yy-.17,1.7,.26,.1,.1,mat('#2a4a58',.1),bev=.04); [tube([(x+a*.36,yy,1.4),(x+a*.45,yy-.25,1.05),(x+a*.18,yy-.5,1.1)],.1,s) for a in (-1,1)]
    box(1.8,6.9,0,7.5,.8,.92,st,bev=.04); [lathe(x,6.8,.92,[(0,0),(.16,0),(.16,.1),(.06,.14),(.06,.5),(.13,.52),(.13,.72),(0,.74)],wh,28) for x in (-.6,3,5)]; area(0,-1,4.6,10,4,240,'#ffffff'); camera(1.6,.27,72,-3); return dict(blur=5,exposure=-.3)

// Алғашқы 53 үлгінің тәуелсіз тексерісі
const sim=(v0,a,cond,x=0)=>{let v=v0,t=0,d=1e-4,p=0;while(cond(x,v,t)&&t<200){v+=a*d;x+=v*d;p+=Math.abs(v)*d;t+=d}return{x,v,t,p}};
const C={ hand:['r7','s7','s9','a9','f8','t8','t9','c8'], // id: v => жауап (сан)
r1:v=>v.a+v.b,r2:v=>sim(v.v+v.w,0,x=>x<v.s).t,r3:v=>{const t=sim(v.vb,0,x=>x<v.d).t;return v.w*t},r4:v=>Math.hypot(v.p,v.q),r5:v=>sim(v.a+v.b,0,x=>x<v.L).t,
r6:v=>{let b=0;for(let a=0;a<1.57;a+=1e-4)if(Math.abs(v.vb*Math.sin(a)-v.w)<Math.abs(v.vb*Math.sin(b)-v.w))b=a;return v.d/(v.vb*Math.cos(b))},r8:v=>1/(1/v.a+1/v.b),
s1:v=>v.v*1000/3600,s2:v=>v.a-v.b*v.t,s3:v=>100/(50/v.a+50/v.b),s4:v=>(v.a*1+v.b*1)/2,s5:v=>Math.hypot(v.a,v.b),s6:v=>v.a*v.t1+v.b*v.t2,s8:v=>{let t=0;while(v.b*t<v.a*(t+v.t0))t+=1e-4;return t},
a1:v=>(v.v-v.v0)/v.t,a2:v=>sim(0,v.a,(x,w,t)=>t<v.t).x,a3:v=>{const X=t=>v.k*t*t;return X(2)-2*X(1)+X(0)},a4:v=>sim(v.v0,-v.a,(x,w)=>w>0).x,a5:v=>sim(0,v.a,(x,w,t)=>t<v.k).x-sim(0,v.a,(x,w,t)=>t<v.k-1).x,a6:v=>sim(v.v0,-v.a,(x,w,t)=>w>0&&t<v.t).x,a7:v=>{const a=2*v.s/v.t**2;return sim(0,a,(x,w,t)=>t<2*v.t).x-v.s},a8:v=>sim(v.v0,(v.v-v.v0)/v.t,(x,w,t)=>t<v.t).x,
f1:v=>sim(0,-10,x=>x>0,v.h).t,f2:v=>-sim(0,-10,x=>x>0,v.h).v,f3:v=>sim(v.v0,-10,(x,w)=>w>0).x,f4:v=>sim(v.v0,-10,(x,w,t)=>x>0||t<.01).t,f5:v=>5*v.T**2-5*(v.T-1)**2,f6:v=>{for(let T=1;T<50;T++)if(5*T*T-5*(T-1)**2===v.s)return 5*T*T},f7:v=>sim(v.v0,-10,x=>x>0,v.h).t,f9:v=>sim(10,-v.g,(x,w)=>w>0).x/sim(10,-10,(x,w)=>w>0).x,
t1:v=>v.v*sim(0,-10,x=>x>0,v.h).t,t2:v=>{const a=v.al*Math.PI/180;return v.v*Math.cos(a)*sim(v.v*Math.sin(a),-10,(x,w,t)=>x>0||t<.01).t},t3:v=>sim(v.v*Math.sin(v.al*Math.PI/180),-10,(x,w)=>w>0).x,t4:v=>sim(v.v*.5,-10,(x,w,t)=>x>0||t<.01).t,t5:v=>v.v*Math.cos(Math.PI/3),t6:v=>Math.hypot(v.v,sim(0,-10,x=>x>0,v.h).v),t7:v=>sim(0,-10,(x,w)=>-w<v.v).t,
c1:v=>v.t/v.N,c2:v=>{const w=v.v/v.R,d=1e-4,p=t=>[v.R*Math.cos(w*t),v.R*Math.sin(w*t)],a=p(0),b=p(d),e=p(2*d);return Math.hypot(e[0]-2*b[0]+a[0],e[1]-2*b[1]+a[1])/d/d},c3:v=>v.k/60*2,c4:v=>Math.hypot(v.R-(-v.R),0),c5:v=>(v.k**2/v.m),c6:v=>v.w*v.R1/v.R2,c7:v=>v.v+v.v,c9:v=>(v.k/1)/(1/12)};
module.exports=C;

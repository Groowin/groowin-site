/*
  Ертегі әлемі: бүкіл беттің артындағы бір ғана WebGL кенеп. Қиылған қағаздай қабат таулар, өзен, бұлт, шұғыла, ғарыш.
  Сегіз сахна бір шейдерде: параметрлері араласып, бірінен біріне жұмсақ ауысады.
    UBT.world.go(3.5)      сахна (бөлшек сан екі сахнаның арасы)
    UBT.world.quiet(1)     есеп пен формула беті: күңгірт, қозғалмайды
    UBT.world.pulse()      дұрыс жауап: күннен жарық толқыны тарайды
  Әлсіз телефонда өзі ұсақ кенепке көшеді. WebGL жоқ болса, сол сахнаның CSS градиенті қалады.
*/
(function () {
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  // түстер: аспан төбесі, ортасы, көкжиек, күн, алыс тау, жақын тау
  // sun: x, y, радиус, орбита | sky: жұлдыз, шұғыла, бұлт, су деңгейі | land: көкжиек, биіктік, үшкірлік, жел
  const SCENES = [
    { c: ['#17124A', '#8A3A8E', '#FFB079', '#FFEDBE', '#7A4696', '#150C33'], sun: [.13, .47, .12, 0], sky: [.5, 0, .55, .2], land: [.31, .2, .75, 0] },     // таң
    { c: ['#07304F', '#157F93', '#A9EBD0', '#FFF8D2', '#2E95A0', '#04202F'], sun: [-.12, .66, .065, 0], sky: [.15, 0, .7, .4], land: [.44, .13, .25, 0] },  // өзен
    { c: ['#4B1739', '#C54A2C', '#FFC364', '#FFF3C4', '#B9502F', '#2E0C1E'], sun: [0, .44, .17, 0], sky: [.1, 0, .35, 0], land: [.28, .1, 0, 1] },         // дала
    { c: ['#2C0E45', '#B02E60', '#FF9467', '#FFE3B5', '#8C2C62', '#1E0829'], sun: [.16, .6, .075, 0], sky: [.3, 0, .2, 0], land: [.26, .34, 1, .5] },       // шыңдар
    { c: ['#15114F', '#4F45B8', '#CDB2FF', '#FFFFFF', '#6A5BC4', '#120D3C'], sun: [-.15, .74, .06, 0], sky: [.6, 0, 1.6, 0], land: [.16, .2, .9, 0] },      // бұлт үсті
    { c: ['#030F26', '#0A3650', '#1F8C7C', '#E9FFF2', '#155A63', '#020B18'], sun: [.15, .8, .035, 0], sky: [1, 1, 0, .2], land: [.29, .17, .6, 0] },        // шұғыла
    { c: ['#170A36', '#64287A', '#FF92B8', '#FFF1E0', '#6F3382', '#12072A'], sun: [0, .58, .1, 1], sky: [.8, 0, .3, 0], land: [.22, .16, .4, 0] },          // ай мен орбита
    { c: ['#04051A', '#171250', '#3C2A86', '#FFD98A', '#1A1450', '#04051A'], sun: [.1, .36, .1, 1], sky: [1.5, .45, 0, 0], land: [-.3, .1, .3, 0] },        // ғарыш
  ];
  const N = SCENES.length, FLAT = SCENES.map((s) => [...s.c.flatMap(hex), ...s.sun, ...s.sky, ...s.land]);

  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 R; uniform vec2 M; uniform float T,Q,P,Y;
uniform vec3 C[6]; uniform vec4 A,B,D;
float h1(float x){x=fract(x*.1031);x*=x+33.33;x*=x+x;return fract(x);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n1(float x,float s){float i=floor(x),f=x-i;f=mix(f*f*(3.-2.*f),f,s);return mix(h1(i),h1(i+1.),f);}
float n2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float px;
float ridge(float x,float s,float k){return n1(x*k,s)*.62+n1(x*k*2.3+7.,s)*.27+n1(x*k*5.1+3.,s)*.11;}

vec3 stars(vec2 p,float k,float d){
  vec2 g=p*k,i=floor(g),f=g-i-.5;float r=h2(i+d*17.);
  if(r<.8)return vec3(0);
  vec2 o=vec2(h2(i+3.1),h2(i+8.7))-.5;f-=o*.7;
  float tw=.55+.45*sin(T*(.6+r*2.)+r*90.),l=length(f);
  float s=smoothstep(.07,.0,l)*1.2;
  if(r>.965){vec2 q=abs(f);s+=smoothstep(.05,0.,q.x*q.y*26.+max(q.x,q.y)*.12)*.9;}
  return mix(vec3(1),C[3],h2(i+1.7))*s*tw;
}
float cloud(vec2 p,float k,float sp,float d,out float sh){
  p.x+=T*sp;vec2 g=vec2(p.x*k,0.);float i=floor(g.x);float a=0.;sh=0.;
  for(int j=0;j<2;j++){
    float c=i+float(j)-.5+(fract(g.x)>.5?.5:-.5)+.5;float r=h1(c*13.7+d);
    if(r>.72)continue;
    vec2 q=vec2(g.x-c-.5+(h1(c+d)-.5)*.3,(p.y-(.56+.36*h1(c*3.3+d)))*k);
    float w=.16+.12*r,l=length(q-vec2(0,.02))-w*.62;
    l=min(l,length(q-vec2(-w*.72,-.01))-w*.42);l=min(l,length(q-vec2(w*.78,-.005))-w*.46);l=min(l,length(q-vec2(-w*1.25,-.015))-w*.24);l=min(l,length(q-vec2(w*1.32,-.015))-w*.26);
    l=max(l,-q.y-.035);
    float m=smoothstep(px*k,-px*k,l);
    if(m>a){a=m;sh=clamp((q.y+.035)/(w*.7+.05),0.,1.);}
  }
  return a;
}
vec3 sky(vec2 p){
  float y=clamp((p.y-D.x)/(1.02-D.x),0.,1.);
  vec3 c=mix(C[2],C[1],smoothstep(0.,.42,y));c=mix(c,C[0],smoothstep(.3,1.,y));
  if(B.x>.01){float up=smoothstep(.12,.7,y);c+=(stars(p,15.,1.)*.75+stars(p+3.3,28.,2.)*.4)*min(B.x,1.)*up;if(B.x>1.)c+=stars(p+7.7,48.,3.)*.45*(B.x-1.)*2.;}
  if(B.y>.01){
    float a=0.;vec3 ac=vec3(0);
    for(int k=0;k<3;k++){float f=float(k);
      float b=.5+f*.1+.09*sin(p.x*(2.1+f)+T*.11+f*2.)+.05*sin(p.x*5.3-T*.17+f);
      float u=p.y-b;float s=.45+.55*n2(vec2(p.x*(13.+f*5.)+T*.12,T*.18+f*9.));
      float v=smoothstep(-.015,.02,u)*exp(-max(u,0.)*(6.5-f))*s;
      ac+=v*mix(vec3(.25,1.,.62),vec3(.62,.36,1.),clamp(u*4.+f*.22,0.,1.));}
    c+=ac*.62*B.y;
    if(B.x>1.){float nb=n2(p*2.4+4.)*.6+n2(p*5.1+T*.01)*.4;c+=mix(vec3(.42,.12,.5),vec3(.08,.3,.55),n2(p*1.7))*smoothstep(.42,.95,nb)*.55;}
  }
  vec2 s=p-A.xy-vec2(0.,Y*.05);float d=length(s);
  float an=atan(s.y,s.x);
  float ray=smoothstep(.25,1.,.5+.5*sin(an*14.+T*.05))*smoothstep(.75,.05,d);
  c+=C[3]*(exp(-d*4.2)*.34+ray*.045);
  for(int k=3;k>0;k--){float r=A.z*(1.+float(k)*.42+.02*sin(T*.5+float(k)));c=mix(c,C[3],smoothstep(r+px,r-px,d)*.13);}
  float disc=smoothstep(A.z+px,A.z-px,d);
  c=mix(c,mix(C[3],mix(C[3],C[2],B.y>.9?.12:.5),smoothstep(-A.z,A.z,-s.y+s.x*.25)),disc);
  if(A.w>.01){
    for(int k=0;k<3;k++){float f=float(k),r=A.z*(1.75+f*.95),w=T*(.32-.08*f)+f*2.2;vec2 e=s;e.y*=1.;
      float l=abs(length(e)-r);c=mix(c,C[3],smoothstep(px*1.6,0.,l)*.5*A.w);
      vec2 o=r*vec2(cos(w),sin(w));float q=length(e-o),z=.012+.006*f;
      c=mix(c,mix(C[3],C[2],f*.4),smoothstep(z+px,z-px,q)*A.w);}
  }
  if(P>.001){float r=(1.-P)*1.5;c+=C[3]*smoothstep(.16,0.,abs(d-r))*P*.55;c+=C[3]*exp(-d*3.)*P*.4;}
  if(B.z>.01){
    float sh;float a=cloud(p+vec2(M.x*.01,0.),1.35,.004,3.,sh);
    c=mix(c,mix(mix(C[1],C[2],.55),mix(C[2],C[3],.6),sh),a*.5*min(B.z,1.)*smoothstep(A.z,A.z+.1,d));
    a=cloud(p*vec2(1.,1.)+vec2(.4+M.x*.02,.08),1.9,.008,11.,sh);
    c=mix(c,mix(mix(C[1],C[2],.75),C[3],sh*.85),a*.88*min(B.z,1.));
  }
  return c;
}
void layer(inout vec3 c,vec2 p,float i,float base,float amp,float k,float forest){
  float x=p.x+M.x*(.006+.012*i)+i*3.71+T*.0015*(i+1.);
  float s=D.z*(1.-i*.12);
  float h=base+amp*(ridge(x,s,k)-.35),h0=h;
  if(forest>.01){float w=smoothstep(.42,.62,n1(x*4.3,0.))*forest;
    for(int j=0;j<3;j++){float jj=float(j),g=x*(21.+i*3.+jj*4.3)+jj*.37,f=floor(g),z=h1(f*1.7+jj*31.+i*7.),t=abs(fract(g)-.5+(z-.5)*.3)*(3.1-z*.7);
      float u=(1.-t+.2*(fract(t*3.2)-.5)*step(.12,t))*(.022+.036*z);h=max(h,h0-.003+u*w*step(.3,z)*step(t,1.));}}
  float d=h-p.y,m=smoothstep(-px,px,d);
  c*=1.-(.05+.05*i)*smoothstep(.035,0.,-d)*(1.-m);
  float q=i/3.;
  vec3 l=mix(C[4],C[5],q*.82);
  l=mix(l,C[2],(1.-q)*.34*smoothstep(.0,.22,d));
  float near=exp(-(p.x-A.x)*(p.x-A.x)*6.76);
  l+=C[3]*(.1+.2*near)*exp(-max(d,0.)*46.)*(1.-q*.45);
  d=h0-p.y;float e=.02+.004*i;
  l=mix(l,l+C[2]*.11,smoothstep(px*1.4,0.,abs(d-e)-.0011)*step(.6,i));
  l=mix(l,l+C[2]*.06,smoothstep(px*1.4,0.,abs(d-e*2.1)-.0011)*step(.6,i));
  if(D.z>.7&&i<.5){float sn=.028+.03*n1(x*k*9.,1.);float pk=smoothstep(base+amp*.08,base+amp*.3,h);l=mix(l,mix(C[2],vec3(1),.45),smoothstep(px,-px,d-sn)*pk*(D.z-.7)*2.4*(1.-q*.4));}
  c=mix(c,l,m);
}
void main(){
  vec2 uv=gl_FragCoord.xy/R;px=1.1/R.y;
  float asp=R.x/R.y;
  vec2 p=vec2((uv.x-.5)*asp,uv.y);
  p.y+=Y*.03;
  vec2 o=p;float w=0.;
  if(B.w>.01&&p.y<B.w){w=1.;float dp=B.w-p.y;p.y=B.w+dp*.92;p.x+=(n2(vec2(p.x*7.,dp*95.-T*.55))-.5)*(.012+dp*.16);p.y+=(n2(vec2(p.x*4.,dp*70.+T*.3))-.5)*dp*.12;}
  vec3 c=sky(p);
  if(D.x>-.2){
    layer(c,p,0.,D.x+.03,D.y*1.5,5.2,0.);
    layer(c,p,1.,D.x-.01,D.y*1.05,6.1,0.);
    layer(c,p,2.,D.x-.055,D.y*.62,4.6,w>.5?0.:1.);
  }
  if(w>.5){float dp=B.w-o.y;c=mix(c,mix(C[1],C[5],.45),.22+dp*.5);
    float g=smoothstep(.72,.9,n2(vec2(o.x*5.+T*.1,dp*120.-T*.7)));c+=C[3]*g*.24*exp(-(o.x-A.x)*(o.x-A.x)*10.24)*smoothstep(0.,.03,dp);
    c+=C[2]*.35*smoothstep(px*2.,0.,dp);}
  if(D.w>.01){float r=floor(o.y*46.),z=h1(r*7.3);float x=fract(o.x*.42+T*(.05+.16*z)+z*9.);float s=smoothstep(.0,.16,x)*smoothstep(.34,.16,x)*step(.62,z)*smoothstep(.35,0.,abs(fract(o.y*46.)-.5));c+=C[3]*s*.22*D.w*smoothstep(.1,.3,o.y)*smoothstep(.95,.6,o.y);}
  if(D.x>-.2){
    float b=B.w>.01?B.w*.3:D.x-.13;
    layer(c,o,3.,min(b,.15),max(D.y*.4,.07),2.6,1.);
    vec2 g=o*17.+vec2(T*.05,-T*.09);vec2 i=floor(g);float r=h2(i);
    if(r>.78&&o.y<D.x+.16){vec2 f=g-i-.5-(vec2(h2(i+2.),h2(i+5.))-.5)*.6-.12*vec2(sin(T*.7+r*40.),cos(T*.5+r*70.));c+=C[3]*(exp(-dot(f,f)*420.)*.9+exp(-dot(f,f)*60.)*.2)*(.5+.5*sin(T*1.3+r*60.));}
  }
  if(B.z>1.){
    for(int k=0;k<4;k++){float f=float(k),x=o.x+T*(.003+.004*f)+f*1.37,e=0.,b=.25-f*.068+.03*sin(o.x*3.1+f*2.+T*.03);
      for(int j=0;j<3;j++){float q=6.-float(j)*1.4+f*.4,g=x*q+float(j)*1.73,z=h1(floor(g)+f*9.+float(j)*41.),v=fract(g)*2.-1.;e=max(e,sqrt(max(1.-v*v,0.))/q*(.34+.5*z));}
      e=e*.78+b-.05;float d=e-o.y,m=smoothstep(-px,px,d)*min((B.z-1.)*1.7,1.);c*=1.-.16*smoothstep(.04,0.,-d)*(1.-m)*(B.z-1.)*1.6;
      c=mix(c,mix(mix(C[2],vec3(1),.5-f*.1),mix(C[1],C[2],.5),smoothstep(0.,.15,d)),m);}
  }
  vec2 v=uv-.5;c*=1.-dot(v,v)*.45;
  c=mix(c,mix(C[0],C[5],.4)*.62+c*.13,Q);
  c+=(h2(gl_FragCoord.xy+fract(T)*61.)-.5)*.022;
  gl_FragColor=vec4(c,1.);
}`;

  const still = () => window.UBT_STILL || (window.UBT.calm ? window.UBT.calm() : matchMedia('(prefers-reduced-motion: reduce)').matches);
  let cv, gl, U = {}, scale = 1, raf = 0, last = 0, slow = 0, seen = 0, clock = 6, dead = false;
  let at = 0, to = 0, q = 0, qTo = 0, pulse = 0, par = 0, parTo = 0, m = [0, 0], mTo = [0, 0];
  const mix = (s) => { const i = Math.max(0, Math.min(N - 1, Math.floor(s))), j = Math.min(N - 1, i + 1), k = Math.max(0, Math.min(1, s - i)); return FLAT[i].map((v, x) => v + (FLAT[j][x] - v) * k); };
  const css = (v, i, k = 1) => `rgb(${[0, 1, 2].map((x) => Math.round(v[i * 3 + x] * 255 * k)).join(' ')})`;

  // CSS реңктері: парақ пен градиент сахнаға ілеседі
  let tinted = -1;
  function tint() {
    const s = Math.round(at * 6) / 6; if (s === tinted) return; tinted = s;
    const v = mix(s), r = document.documentElement.style, deep = [0, 1, 2].map((x) => Math.round((v[x] * .55 + v[15 + x] * .45) * 255 * .62));
    r.setProperty('--deep', deep.join(' ')); r.setProperty('--sky', `linear-gradient(${css(v, 0)}, ${css(v, 1)} 48%, ${css(v, 2)} 74%, ${css(v, 5)} 76%)`);
    const t = document.querySelector('meta[name=theme-color]'); if (t) t.content = css(v, 0);
  }
  function program() {
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    U = {}; ['R', 'M', 'T', 'Q', 'P', 'Y', 'C', 'A', 'B', 'D'].forEach((k) => { U[k] = gl.getUniformLocation(p, k); });
  }
  function size() {
    const w = innerWidth, h = Math.max(innerHeight, cv.clientHeight || 0), d = Math.min(devicePixelRatio || 1, 1.5), cap = Math.min(1, Math.sqrt(9e5 / (w * h * d * d)));
    const W = Math.max(2, Math.round(w * d * cap * scale)), H = Math.max(2, Math.round(h * d * cap * scale));
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
  }
  function draw() {
    tint(); if (!gl || dead) return; size(); const v = mix(at);
    gl.uniform2f(U.R, cv.width, cv.height); gl.uniform2f(U.M, m[0], m[1]); gl.uniform1f(U.T, clock); gl.uniform1f(U.Q, q); gl.uniform1f(U.P, pulse); gl.uniform1f(U.Y, par);
    gl.uniform3fv(U.C, new Float32Array(v.slice(0, 18))); gl.uniform4fv(U.A, v.slice(18, 22)); gl.uniform4fv(U.B, v.slice(22, 26)); gl.uniform4fv(U.D, v.slice(26, 30));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const moving = () => Math.abs(to - at) > .004 || Math.abs(qTo - q) > .004 || pulse > .002;
  function loop(now) {
    raf = 0; if (document.hidden) return; if (still()) { wake(); return; }
    const dt = now - last;
    if (dt > 30) {
      // Баяу телефон: кенеп кішірейеді, сурет сол қалпы
      if (last && dt < 400) { slow = slow * .9 + dt * .1; if (++seen > 25 && slow > 48 && scale > .4) { scale *= .78; seen = 0; slow = 34; } }
      last = now; const k = 1 - Math.exp(-Math.min(dt, 80) / 260); clock += Math.min(dt, 80) / 1000;
      at += (to - at) * k; q += (qTo - q) * k; par += (parTo - par) * k * 1.6; m = m.map((x, i) => x + (mTo[i] - x) * k); pulse *= Math.exp(-Math.min(dt, 80) / 620); if (pulse < .002) pulse = 0;
      draw();
    }
    if (qTo < 1 || moving()) raf = requestAnimationFrame(loop); // есеп бетінде сурет тоқтайды: батарея мен назар үшін
  }
  const wake = () => { if (still() || !gl) { at = to; q = qTo; par = parTo; pulse = 0; draw(); return; } if (!raf && !document.hidden) { last = 0; raf = requestAnimationFrame(loop); } };

  function init() {
    cv = document.createElement('canvas'); cv.id = 'world'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv);
    const go = () => { try { gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); if (gl) program(); } catch (e) { console.warn('Шейдер ашылмады: ' + e.message); gl = null; } cv.hidden = !gl; };
    go();
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; cv.hidden = true; });
    cv.addEventListener('webglcontextrestored', () => { dead = false; try { program(); cv.hidden = false; wake(); } catch (e) { gl = null; } });
    document.addEventListener('visibilitychange', wake); addEventListener('resize', () => wake());
    if (matchMedia('(pointer: fine)').matches) addEventListener('pointermove', (e) => { if (still()) return; mTo = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; }, { passive: true });
    wake();
  }
  window.UBT.world = {
    SCENES, init,
    go(s, now) { to = Math.max(0, Math.min(N - 1, s)); if (now) at = to; wake(); },
    quiet(v) { qTo = v; wake(); },
    parallax(v) { parTo = v; wake(); },
    pulse() { if (!still()) { pulse = 1; wake(); } },
    state: () => ({ at, to, q, scale, gl: !!gl, running: !!raf }),
  };
})();

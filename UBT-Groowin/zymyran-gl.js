/*
  «Байқоңыр» лендингінің шейдерлері.
    sky(THREE)        жерден орбитаға дейін бір шейдер: атмосферада жарықтың шашырауы, дала, бұлт, жұлдыз, күн. Биіктігі км
    puffs(THREE, R)   түтін шумақтарының текстурасы (4 түрі: r, g қалыпты, b биіктігі, a тығыздығы), бір рет салынады
    smoke, flame, trail, cone  материалдар
    post(THREE, R)    HDR кадр → жарқырау (bloom) → түс, көмескі жиек, түйір
*/
// Квадратты sq() арқылы жаз: Metal-да (iPhone, Mac) pow(теріс, 2.) NaN береді де, аспан мен жалын қараяды
const HASH = `
float sq(float x){return x*x;}
uint hu(uvec2 v){v=v*1664525u+1013904223u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;return v.x;}
float h2(vec2 p){return float(hu(uvec2(ivec2(floor(p))))>>8u)/16777216.;}
float n2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+17.3;a*=.5;}return s;}
`;
const TRI = 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,1.,1.);}';

export function tri(THREE, mat) { const m = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), mat); m.frustumCulled = false; return m; }

export function sky(THREE) {
  const u = { uInv: { value: new THREE.Matrix4() }, uSun: { value: new THREE.Vector3() }, uAlt: { value: .01 }, uT: { value: 0 }, uOff: { value: new THREE.Vector2() }, uFire: { value: new THREE.Vector4() }, uPix: { value: .001 }, uCloud: { value: 1 }, uStar: { value: 1 }, uSpin: { value: 0 } };
  const m = tri(THREE, new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: TRI, fragmentShader: `precision highp float;varying vec2 v;${HASH}
  uniform mat4 uInv;uniform vec3 uSun;uniform vec2 uOff;uniform vec4 uFire;uniform float uAlt,uT,uPix,uCloud,uStar,uSpin;
  const float R=6371.,TOP=72.,HR=8.,HM=1.3; const vec3 BR=vec3(.0058,.0135,.0331); const float BM=.0042;
  float ch(float X,float mu){float c=sqrt(1.5708*X); if(mu>=0.) return c/((c-1.)*mu+1.); float s=sqrt(max(0.,1.-mu*mu)),x=s*X; return 2.*sqrt(1.5708*x)*exp(min(X-x,30.))-c/((1.-c)*mu+1.);}
  vec3 sunT(float h,float mu){h=max(h,0.); return exp(-min(BR*HR*exp(-h/HR)*ch((R+h)/HR,mu)+BM*HM*1.1*exp(-h/HM)*ch((R+h)/HM,mu)+vec3(.012,.052,.003)*ch(R/16.,mu)*exp(-max(h-22.,0.)/14.),vec3(40.)));}
  // Сфераға дейінгі қашықтық: H1 биіктігіндегі қабат, камера A биіктікте
  vec2 shell(float b,float A,float H1){float c=(A-H1)*(2.*R+A+H1),d=b*b-c; if(d<0.) return vec2(1e9,-1e9); d=sqrt(d); return b<0.?vec2(c/(-b+d),-b+d):vec2(-b-d,c/(-b-d));}
  vec3 stars(vec3 d){float a=uSpin,ca=cos(a),sa=sin(a);d.xy=mat2(ca,sa,-sa,ca)*d.xy;vec3 q=abs(d);vec2 p;float f;if(q.z>q.x&&q.z>q.y){p=d.xy/d.z;f=d.z>0.?1.:9.;}else if(q.x>q.y){p=d.yz/d.x;f=d.x>0.?21.:33.;}else{p=d.xz/d.y;f=d.y>0.?47.:61.;}
    vec3 c=vec3(0.);for(int i=0;i<2;i++){float k=i==0?48.:120.;vec2 g=p*k+f*37.,id=floor(g);float r=h2(id+f);vec2 o=fract(g)-.5-(vec2(h2(id+5.),h2(id+11.))-.5)*.7;float s=step(i==0?.93:.86,r),w=max(uPix*k*1.1,i==0?.035:.05);c+=s*exp(-dot(o,o)/(w*w))*mix(vec3(.65,.78,1.),vec3(1.,.82,.62),h2(id+19.))*(i==0?1.3:.45)*(.7+.3*sin(uT*2.+r*200.));}
    float mw=exp(-sq(dot(d,normalize(vec3(.55,.5,.67))))*16.);c+=vec3(.05,.045,.085)*mw*(.25+1.5*fbm(p*4.+f));return c;}
  void main(){
    vec4 q=uInv*vec4(v,1.,1.); vec3 rd=normalize(q.xyz/q.w); float A=max(uAlt,.0004),b=rd.y*(R+A);
    vec2 g=shell(b,A,0.),at=shell(b,A,TOP); bool hit=b<0.&&g.x<1e8&&g.x>0.;
    vec3 bg=vec3(0.); float tEnd=at.y,t0=A>TOP?at.x:0.; bool air=A<TOP||(b<0.&&at.x<1e8);
    vec3 sun=uSun; float mus=dot(rd,sun);
    if(hit){
      float t=g.x; tEnd=t; vec3 P=rd*t,N=normalize(P+vec3(0.,R+A,0.)); vec2 p=P.xz+uOff; float mu=dot(N,sun),fp=t*uPix/max(-dot(rd,N),.03);
      // Дала: ұсақ бедер алыстаған сайын жоғалады
      float n=0.,a=.5,f=.9; for(int i=0;i<10;i++){float w=1.-smoothstep(.25,.9,f*fp); if(w>0.) n+=a*w*(n2(p*f+float(i)*13.)-.5); f*=3.1;a*=.62;}
      float big=fbm(p*.0021+3.7),dry=fbm(p*.012+9.),sea=smoothstep(.40,.375,big)*smoothstep(4.,60.,length(P.xz));
      vec3 land=mix(vec3(.17,.105,.055),vec3(.30,.215,.10),clamp(dry*1.6-.3+n*1.1,0.,1.)); land=mix(land,vec3(.10,.115,.05),smoothstep(.52,.68,fbm(p*.0045+31.))*.75); land*=1.+n*1.5;
      vec3 alb=mix(land,vec3(.012,.035,.06),sea);
      vec3 S=sunT(0.,mu); float day=max(mu,0.);
      vec3 E=S*day*18.+vec3(.10,.13,.24)*smoothstep(-.12,.25,mu)*1.6+vec3(.012,.012,.026)+vec3(.20,.13,.17)*smoothstep(-.16,-.05,mu)*smoothstep(.12,-.02,mu)*step(A,60.);
      bg=alb*E*.32;
      vec3 H=normalize(sun-rd); bg+=S*sea*pow(max(dot(N,H),0.),260.)*9.*step(0.,mu);
      // Қала шамдары
      float cs=smoothstep(.56,.8,fbm(p*.03+70.))*(1.-sea); vec2 cg=p*.55; float cl=step(.72,h2(floor(cg)))*exp(-dot(fract(cg)-.5,fract(cg)-.5)*14.); bg+=vec3(1.,.55,.2)*(cl*1.4+.05)*cs*smoothstep(.05,-.12,mu)*smoothstep(40.,160.,A);
      // Жалынның жерге түскен жарығы
      vec3 F=P*1000.-uFire.xyz; float fd=dot(F,F); bg+=alb*vec3(1.,.46,.13)*uFire.w*70./(260.+fd)*(1.+n*3.5);
      // Бұлт үстінен
      if(A>3.&&uCloud>0.){float tc=shell(b,A,3.).x; vec2 c=(rd*tc).xz+uOff; float w1=fbm(c*.004+vec2(uT*.0004,0.)),d=fbm(c*.018+w1*3.+5.),fine=fbm(c*.085+w1*5.); float k=smoothstep(.53,.74,d*.62+w1*.36+fine*.12)*uCloud; float sh=fbm((c+sun.xz*6.)*.018+w1*3.+5.); vec3 cc=sunT(3.,mu)*max(mu+.06,0.)*18.*.20*(1.15-.9*smoothstep(.45,.75,sh))+vec3(.09,.12,.22)*smoothstep(-.12,.25,mu)*.5; bg=mix(bg,cc,k*.93);}
    } else {
      bg=stars(rd)*uStar; float sd=acos(clamp(mus,-1.,1.)); bg+=vec3(1.,.93,.82)*(smoothstep(.0105,.0085,sd)*190.+exp(-sd*30.)*1.2*step(TOP,A));
    }
    vec3 S=vec3(0.),T=vec3(1.);
    if(air){
      float L=max(tEnd-t0,0.); const int N=16; float jit=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*.3+.35,inn=A<TOP?2.:1.; float prev=0.;
      float pr=.0597*(1.+mus*mus),gg=.80,pm=.1194*(1.-gg*gg)*(1.+mus*mus)/((2.+gg*gg)*pow(max(1.+gg*gg-2.*gg*mus,1e-4),1.5));
      for(int i=0;i<N;i++){
        float s1=pow(float(i+1)/float(N),inn),sm=pow((float(i)+jit)/float(N),inn),dt=(s1-prev)*L; prev=s1; float t=t0+sm*L;
        float h=((2.*R+A)*A+t*(t+2.*b))/(R+sqrt(max(0.,(R+A)*(R+A)+t*t+2.*t*b))); h=max(h,0.); vec3 P=rd*t+vec3(0.,R+A,0.); float mu=dot(P,sun)/(R+h);
        float dr=exp(-h/HR),dm=exp(-h/HM); vec3 st=sunT(h,mu); vec3 ex=BR*dr+BM*1.1*dm; vec3 k=exp(-ex*dt);
        vec3 sc=st*(BR*dr*pr+BM*dm*pm)*24.+BR*dr*vec3(1.05,.85,1.1)*(smoothstep(-.22,.12,mu)*.14+.0045);
        S+=T*sc*(1.-k)/max(ex,1e-7); T*=k;
      }
    }
    S*=1.+3.2*smoothstep(.03,-.07,uSun.y)*step(A,60.); if(hit) S*=mix(1.,.55,smoothstep(12.,60.,A)); vec3 c=S+T*bg;
    // Бұлт астынан: таң шапағы астын бояйды
    if(!hit&&A<3.&&rd.y>.0&&uCloud>0.){float tc=shell(b,A,3.).y; vec2 p=(rd*tc).xz+uOff; float w1=fbm(p*.03),d=fbm(vec2(p.x*.05,p.y*.16)+w1*2.+uT*.002); float k=smoothstep(.47,.78,d)*exp(-tc*.012)*uCloud; float mu=sun.y; vec3 cc=sunT(3.,mu+.03)*vec3(1.3,.75,.6)*(.55+1.6*pow(max(mus,0.),5.))*3.+S*.75+vec3(.010,.009,.022); c=mix(c,cc,k*.62);}
    gl_FragColor=vec4(max(c,0.),1.);
  }` }));
  m.renderOrder = -100; return { mesh: m, u };
}

// Түтін шумағы: шардың үсті-басы шумен бүдірленіп, қалыптысы есептеледі
export function puffs(THREE, R) {
  const rt = new THREE.WebGLRenderTarget(512, 512, { type: THREE.UnsignedByteType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthBuffer: false });
  const m = tri(THREE, new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: TRI, fragmentShader: `precision highp float;varying vec2 v;${HASH}
    float H(vec2 p,float s){float r=length(p),w=fbm(p*1.9+s),n=fbm(p*3.1+s*2.+w*1.6),e=fbm(p*8.+s+n*2.);float b=1.-r*1.18+(n-.5)*.85+(e-.5)*.15;return b;}
    void main(){vec2 q=v*.5+.5,c=floor(q*2.),p=(fract(q*2.)*2.-1.)*1.02;float s=13.+c.x*31.+c.y*57.,e=.02,h=H(p,s);float z=sqrt(max(h,0.));
      vec2 g=vec2(sqrt(max(H(p+vec2(e,0.),s),0.))-sqrt(max(H(p-vec2(e,0.),s),0.)),sqrt(max(H(p+vec2(0.,e),s),0.))-sqrt(max(H(p-vec2(0.,e),s),0.)))/(2.*e);
      vec3 n=normalize(vec3(-g*.58,1.)); float a=smoothstep(.0,.42,h)*smoothstep(1.,.80,length(p)); gl_FragColor=vec4(n.xy*.5+.5,clamp(z,0.,1.),a);}` }));
  const s = new THREE.Scene(), old = R.getRenderTarget(); s.add(m); R.setRenderTarget(rt); R.render(s, new THREE.Camera()); R.setRenderTarget(old); return rt.texture;
}

// Түтін: дара квадраттар, орны мен реті JS-те есептеледі. a: x,y,z,өлшем; b: бұрылу, тығыздық, түр, жалынға жақындық
export function smoke(THREE, map, N) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), b = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); [a, b].forEach((x) => x.setUsage(THREE.DynamicDrawUsage)); g.setAttribute('a', a); g.setAttribute('b', b); g.instanceCount = 0;
  const u = { map: { value: map }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunC: { value: new THREE.Color() }, uAmb: { value: new THREE.Color() }, uFire: { value: new THREE.Vector3() }, uFireI: { value: 0 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec4 a,b;varying vec2 q,rot;varying vec4 k;varying vec3 w;varying float s;void main(){vec4 c=viewMatrix*vec4(a.xyz,1.);float r=b.x,z=-c.z;rot=vec2(cos(r),sin(r));c.xy+=mat2(rot.x,rot.y,-rot.y,rot.x)*position.xy*a.w;gl_Position=projectionMatrix*c;q=position.xy;k=b;s=a.w;w=a.xyz;k.y*=smoothstep(a.w*.6,a.w*2.4,z);}`,
    fragmentShader: `precision highp float;uniform sampler2D map;uniform vec3 uSun,uSunC,uAmb,uFire;uniform float uFireI;varying vec2 q,rot;varying vec4 k;varying vec3 w;varying float s;
    void main(){vec2 c=vec2(mod(k.z,2.),floor(k.z*.5));vec4 t=texture2D(map,(c+clamp(q*.5+.5,.01,.99))*.5);float A=t.a*k.y;if(A<.004)discard;
      vec2 nx=t.xy*2.-1.;nx=mat2(rot.x,rot.y,-rot.y,rot.x)*nx;vec3 n=normalize(vec3(nx,sqrt(max(.05,1.-dot(nx,nx)))));
      vec3 N=n.x*vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x)+n.y*vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y)+n.z*vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z);
      float d=dot(N,uSun)*.5+.5; vec3 L=uSunC*(d*d*1.1+(1.-t.b)*(1.-t.b)*.25)+uAmb*(.6+.4*N.y);
      vec3 P=w+N*s*.6,F=uFire-P;float r=length(F);L+=vec3(1.,.42,.12)*uFireI*(max(dot(N,F/r),0.)*.85+.22)*230./(90.+r*r);
      L*=.55+.45*t.b; gl_FragColor=vec4(L*.86*A,A);}` }));
  m.frustumCulled = false; m.renderOrder = 5; return { mesh: m, u, a, b, g };
}

// Жалын: оське бекіген жазықтық, қалыңдығы конус бойынша есептеледі. f: x,y,z (саптама), радиусы; e: ұзындығы, қуаты, тұқымы
export function flame(THREE, N) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const f = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), e = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); g.setAttribute('f', f); g.setAttribute('e', e); g.instanceCount = 0;
  const u = { uAx: { value: new THREE.Vector3(0, -1, 0) }, uT: { value: 0 }, uVac: { value: 0 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'attribute vec4 f,e;uniform vec3 uAx;uniform float uVac;varying vec3 q;varying float W;void main(){vec3 c=normalize(cameraPosition-f.xyz-uAx*e.x*.3),s=normalize(cross(uAx,c));W=mix(2.6,9.,uVac);vec3 p=f.xyz+uAx*(position.y*e.x-f.w*.25)+s*position.x*f.w*W;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);q=vec3(position.xy,e.z);vP=e.y;}'.replace('varying float W;', 'varying float W;varying float vP;'),
    fragmentShader: `precision highp float;${HASH}uniform float uT,uVac;varying vec3 q;varying float W,vP;
    void main(){float y=clamp(q.y,0.,1.),x=q.x*W; float s=q.z*37.,n=fbm(vec2(x*1.1+s,y*9.-uT*13.+s)),m=n2(vec2(x*3.+s,y*26.-uT*34.));
      float r=mix(.80+.62*sin(min(y*2.6,1.57)),1.+7.*pow(y,.55),uVac); float k=1.-sq((x+(n-.5)*.9*y*(1.-uVac))/r); if(k<=0.)discard;
      float th=sqrt(k),end=pow(1.-y,mix(1.25,2.6,uVac)); float body=mix(k*k,th,.35)*end*(.72+.8*(n-.35)+.22*(m-.5))*smoothstep(0.,.035,y);
      float cr=max(0.,1.-abs(x)/(.62*(1.-y*.75))),dia=0.; for(int i=0;i<5;i++){float c=.045+float(i)*.105; dia+=exp(-sq((y-c)*46.))*(1.-float(i)*.17);} 
      float hot=smoothstep(.35,1.,k*(1.-y*1.7)); vec3 c=mix(vec3(1.,.20,.035),vec3(1.,.55,.16),smoothstep(.15,.75,body)); c=mix(c,vec3(1.,.88,.62),hot*hot);
      vec3 o=c*max(body,0.)*(1.9+2.6*hot)+vec3(1.,.80,.55)*(cr*cr*dia*2.6+cr*cr*exp(-y*8.)*3.4)*(1.-uVac)*smoothstep(0.,.03,y);
      o=mix(o,vec3(.42,.55,1.)*pow(max(body,0.),1.6)*2.4+vec3(1.,.8,.6)*cr*cr*exp(-y*14.)*8.,uVac);
      gl_FragColor=vec4(max(o,0.)*vP,1.);}` }));
  m.frustumCulled = false; m.renderOrder = 6; return { mesh: m, u, f, e, g };
}

// Биікте созылған із
export function trail(THREE) {
  const u = { uAx: { value: new THREE.Vector3(0, -1, 0) }, uP: { value: new THREE.Vector3() }, uLen: { value: 300 }, uA: { value: 0 }, uT: { value: 0 }, uSunC: { value: new THREE.Color() }, uAmb: { value: new THREE.Color() }, uFl: { value: 1 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 1, 1, 24).translate(0, .5, 0), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'uniform vec3 uAx,uP;uniform float uLen;varying vec2 q;void main(){float y=position.y*position.y;vec3 p=uP+uAx*y*uLen,s=normalize(cross(uAx,normalize(cameraPosition-p)));p+=s*position.x*(1.8+30.*pow(y,.75));q=vec2(position.x,y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader: `precision highp float;${HASH}uniform float uA,uT,uFl,uLen;uniform vec3 uSunC,uAmb;varying vec2 q;void main(){vec2 q=vec2(q.x,clamp(q.y,0.,1.));float w=1.8+30.*pow(q.y,.75);vec2 p=vec2(q.x*w*.10,q.y*uLen*.05-uT*2.6);float n=fbm(p),m=fbm(p*2.3+n*2.);float r=abs(q.x)+(n-.5)*.7;float a=smoothstep(1.,.35,r)*(.2+.95*m)*smoothstep(.0,.05,q.y)*pow(1.-q.y,1.3)*uA;if(a<.004)discard;a=min(a,1.);
      float l=smoothstep(-.9,.9,q.x+(m-.5)*1.4);vec3 c=uSunC*(.25+.9*l*l)+uAmb*(.6+.5*m)+vec3(1.,.42,.12)*uFl*exp(-q.y*uLen*.030)*(1.2+m*1.6);gl_FragColor=vec4(c*.85*a,a);}` }));
  m.frustumCulled = false; m.renderOrder = 4; return { mesh: m, u };
}

// Прожектор сәулесі
export const cone = (THREE) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { k: { value: 1 } },
  vertexShader: 'varying float y;varying vec3 n,e;void main(){vec4 p=modelViewMatrix*vec4(position,1.);y=uv.y;n=normalMatrix*normal;e=-p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader: 'precision highp float;uniform float k;varying float y;varying vec3 n,e;void main(){float f=abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(vec3(1.,.86,.62)*pow(f,2.4)*pow(clamp(y,0.,1.),2.2)*k,1.);}' });

export function post(THREE, R) {
  const F = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }, L = 5, rt = new THREE.WebGLRenderTarget(4, 4, { ...F, depthBuffer: true, samples: 4 }), dn = [], up = [];
  for (let i = 0; i < L; i++) { dn.push(new THREE.WebGLRenderTarget(4, 4, F)); if (i < L - 1) up.push(new THREE.WebGLRenderTarget(4, 4, F)); }
  const sc = new THREE.Scene(), cam = new THREE.Camera(), mk = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: TRI, fragmentShader: 'precision highp float;varying vec2 v;' + fragmentShader });
  const D = mk({ t: { value: null }, p: { value: new THREE.Vector2() }, f: { value: 0 } }, `uniform sampler2D t;uniform vec2 p;uniform float f;vec3 g(vec2 o){vec3 c=texture2D(t,v*.5+.5+o*p).rgb;c=vec3(c.r>0.?min(c.r,40.):0.,c.g>0.?min(c.g,40.):0.,c.b>0.?min(c.b,40.):0.);if(f>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.75,2.2,l);c/=1.+l*.06;}return c;}
    void main(){vec3 c=g(vec2(0.))*.125+(g(vec2(-1,-1))+g(vec2(1,-1))+g(vec2(-1,1))+g(vec2(1,1)))*.125+(g(vec2(-2,-2))+g(vec2(2,-2))+g(vec2(-2,2))+g(vec2(2,2)))*.03125+(g(vec2(0,-2))+g(vec2(-2,0))+g(vec2(2,0))+g(vec2(0,2)))*.0625;gl_FragColor=vec4(c,1.);}`);
  const Up = mk({ t: { value: null }, s: { value: null }, p: { value: new THREE.Vector2() } }, 'uniform sampler2D t,s;uniform vec2 p;vec3 g(vec2 o){return texture2D(t,v*.5+.5+o*p).rgb;}void main(){vec3 c=(g(vec2(-1,-1))+g(vec2(1,-1))+g(vec2(-1,1))+g(vec2(1,1)))+2.*(g(vec2(0,-1))+g(vec2(-1,0))+g(vec2(1,0))+g(vec2(0,1)))+4.*g(vec2(0));gl_FragColor=vec4(c/16.*.92+texture2D(s,v*.5+.5).rgb*.6,1.);}');
  const C = mk({ t: { value: null }, b: { value: null }, x: { value: 1 }, bl: { value: .16 }, T: { value: 0 }, fog: { value: new THREE.Vector4() }, ht: { value: new THREE.Vector4() }, asp: { value: 1 }, sat: { value: 1.12 }, wh: { value: 0 } }, `uniform sampler2D t,b;uniform float x,bl,T,asp,sat,wh;uniform vec4 fog,ht;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    vec3 aces(vec3 c){c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
    void main(){vec2 u=v*.5+.5,q=(u-ht.xy)*vec2(asp,1.);float d=exp(-dot(q,q)/max(ht.z*ht.z,1e-4))*ht.w;u+=d*vec2(sin(u.y*190.+T*31.)+sin(u.y*83.-T*23.),cos(u.x*150.+T*27.))*.0011;
      vec3 c=texture2D(t,u).rgb;c=vec3(c.r>0.?c.r:0.,c.g>0.?c.g:0.,c.b>0.?c.b:0.)+texture2D(b,u).rgb*bl; c=mix(c,fog.rgb,fog.a); c*=x; float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,sat),0.); c=aces(c*1.5);
      c=mix(c,vec3(1.,.96,.88),wh); c=pow(c,vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.22); c*=1.-dot(v,v)*.13; c+=(h(gl_FragCoord.xy+fract(T)*61.)-.5)*.022; gl_FragColor=vec4(c,1.);}`);
  const m = tri(THREE, D); sc.add(m); let W = 0, H = 0;
  const pass = (mat, to) => { m.material = mat; R.setRenderTarget(to); R.render(sc, cam); };
  return { rt, C: C.uniforms, bloom: true,
    size(w, h) { if (w === W && h === H) return; W = w; H = h; rt.setSize(w, h); dn.forEach((x, i) => x.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); up.forEach((x, i) => x.setSize(dn[i].width, dn[i].height)); C.uniforms.asp.value = w / h; },
    samples(n) { if (rt.samples !== n) { rt.dispose(); rt.samples = n; } },
    render() {
      let s = rt.texture, w = W, h = H;
      for (let i = 0; i < L; i++) { D.uniforms.t.value = s; D.uniforms.p.value.set(1 / w, 1 / h); D.uniforms.f.value = i ? 0 : 1; pass(D, dn[i]); s = dn[i].texture; w = dn[i].width; h = dn[i].height; }
      for (let i = L - 2; i >= 0; i--) { Up.uniforms.t.value = s; Up.uniforms.s.value = dn[i].texture; Up.uniforms.p.value.set(1 / w, 1 / h); pass(Up, up[i]); s = up[i].texture; w = up[i].width; h = up[i].height; }
      C.uniforms.t.value = rt.texture; C.uniforms.b.value = s; pass(C, null);
    } };
}

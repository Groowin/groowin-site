/* ===== Ортақ 3D зертхана ортасы (kit.js) =====
   Физика кабинеті (Sculta моделі), терезеден түсетін күн сәулесі, сыртқы көрініс,
   анимациялар (сағат, глобус, гүл, ағаштар, шаң), камера, сапа, дыбыс, көмек, тур, хабарламалар.
   Бұл файл build.py арқылы әр зертхана бетінің <script type="module"> ішіне енгізіледі. */
const $=id=>document.getElementById(id);
const fmt=(x,n=3)=>(+x).toFixed(n).replace(".",",").replace(/^-(0,0*)$/,"$1");
function nice(v){if(!(v>0))return 1;const p=Math.pow(10,Math.floor(Math.log10(v))),f=v/p;return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p}
function b64(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
const _gltf=new GLTFLoader();
const parseGLB=s=>new Promise((res,rej)=>_gltf.parse(b64(s),"",res,rej));
function canvasTex(w,h,draw){const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");draw&&draw(x,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return {tex:t,ctx:x,cv:c}}
function shadowAll(o,cast=true,recv=true){o.traverse(m=>{if(m.isMesh){m.castShadow=cast;m.receiveShadow=recv}});return o}
function rnd(seed){let s=seed>>>0||1;return ()=>((s=(s*1664525+1013904223)>>>0)/4294967296)}

/* --- Дыбыс --- */
const SND={on:localStorage.getItem("fizlab-sound")!=="0",ac:null};
function _ac(){if(!SND.on)return null;try{SND.ac=SND.ac||new (window.AudioContext||window.webkitAudioContext)();return SND.ac}catch(e){return null}}
function beep(f=1800,d=.05,v=.06,type="sine"){const A=_ac();if(!A)return;const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(A.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,A.currentTime+d);o.stop(A.currentTime+d+.02)}
function noiseBurst(d=.12,freq=600,v=.35,type="lowpass"){const A=_ac();if(!A)return;const n=Math.floor(A.sampleRate*d),buf=A.createBuffer(1,n,A.sampleRate),dt=buf.getChannelData(0);for(let i=0;i<n;i++)dt[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);
  const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();f.type=type;f.frequency.value=freq;g.gain.value=v;s.buffer=buf;s.connect(f);f.connect(g);g.connect(A.destination);s.start()}
const thud=()=>noiseBurst(.12,600,.35);
const chime=()=>{beep(880,.12,.06);setTimeout(()=>beep(1320,.16,.06),120)};

/* --- Хабарламалар --- */
const _toasts=document.createElement("div");_toasts.className="toasts";_toasts.setAttribute("aria-live","polite");document.body.appendChild(_toasts);
function toast(html,kind="",ms=3600){const t=document.createElement("div");t.className="toast "+kind;t.innerHTML=html;_toasts.appendChild(t);setTimeout(()=>{t.style.transition="opacity .4s";t.style.opacity="0";setTimeout(()=>t.remove(),400)},ms)}

/* --- Тапсырмалар --- */
function makeMissions({list,count,items,save,key,onRender}){
  let st={};try{st=JSON.parse(localStorage.getItem(key)||"{}")}catch(e){}
  const persist=()=>{try{localStorage.setItem(key,JSON.stringify(st))}catch(e){}};
  const api={st,persist,
    done(id){if(st[id])return;st[id]=1;persist();api.render();chime();const m=items.find(x=>x.id===id);if(m)toast("✓ Тапсырма орындалды: <b>"+m.t+"</b>","ok")},
    reset(id){delete st[id];persist();api.render()},
    render(){const n=items.filter(m=>st[m.id]).length;count.textContent=`· ${n}/${items.length}`;
      list.innerHTML=items.map((m,i)=>`<li class="${st[m.id]?"done":""}"><i>${st[m.id]?"✓":i+1}</i><div><b>${m.t}</b><small>${m.d}</small>${m.extra?m.extra(!!st[m.id]):""}</div></li>`).join("");onRender&&onRender()}};
  return api}

/* --- Графиктің осьтері --- */
function graphCtx(cv){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(r.width<10)return null;cv.width=r.width*d;cv.height=r.height*d;const c=cv.getContext("2d");c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,r.width,r.height);
  const G={c,W:r.width,H:r.height,L:50,B:28,T:8,R:12};G.X=(v,xm,x0=0)=>G.L+(v-x0)/(xm-x0)*(G.W-G.L-G.R);G.Y=(v,ym,y0=0)=>G.H-G.B-(v-y0)/(ym-y0)*(G.H-G.B-G.T);
  G.axes=(xm,ym,xl,yl,x0=0,y0=0)=>{c.font="11px 'IBM Plex Mono',monospace";c.strokeStyle="#27304a";c.fillStyle="#93a0b8";c.lineWidth=1;
    for(let i=0;i<=5;i++){const x=G.L+i/5*(G.W-G.L-G.R),y=G.H-G.B-i/5*(G.H-G.B-G.T),vx=x0+(xm-x0)*i/5,vy=y0+(ym-y0)*i/5;
      c.beginPath();c.moveTo(x,G.T);c.lineTo(x,G.H-G.B);c.stroke();c.beginPath();c.moveTo(G.L,y);c.lineTo(G.W-G.R,y);c.stroke();
      c.textAlign="center";c.fillText(fmt(vx,Math.abs(xm-x0)<1?2:1),x,G.H-G.B+14);c.textAlign="right";c.fillText(fmt(vy,Math.abs(ym-y0)<2?2:1),G.L-6,y+4)}
    if(y0<0&&ym>0){const y=G.Y(0,ym,y0);c.strokeStyle="#4a5677";c.beginPath();c.moveTo(G.L,y);c.lineTo(G.W-G.R,y);c.stroke()}
    c.textAlign="right";c.fillStyle="#93a0b8";c.fillText(xl,G.W-G.R,G.H-4);c.textAlign="left";c.fillText(yl,4,G.T+10)};
  G.line=(pts,col,w=2,dash)=>{c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash||[]);c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();c.setLineDash([])};
  G.dot=(x,y,col,r=4)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
  return G}

/* --- Қалыпты зертхана бөлмесі --- */
async function makeLab(o){
  const stage=o.stage,saveQ="fizlab-quality";
  /* Пән түсі мен оқулық параграфы белгісі */
  {const MODN=["","Кинематика","Динамика","Статика және айналу","Сақталу заңдары","Сұйықтар мен газдар механикасы","МКТ және газ заңдары","Жылу алмасу және агрегаттық күйлер","Термодинамика","Сұйық және қатты денелер","Электростатика","Тұрақты ток","Әртүрлі ортадағы ток","Магнит өрісі","Электромагниттік индукция"];
   const mod=parseInt(o.id)||1,subj=mod<=5?"mech":mod<=9?"mol":"el";document.body.dataset.subj=subj;
   const ICON={mech:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 27h26L3 11z"/><path d="M10 15.5l4.5-2.6 2.6 4.5-4.5 2.6z"/><path d="M20 9l5-3m0 0l-1 3m1-3l-3-.6"/></svg>',
     mol:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M13 19V6a3 3 0 016 0v13a5.5 5.5 0 11-6 0z"/><path d="M16 10v12"/><circle cx="26" cy="7" r="2"/><circle cx="25" cy="16" r="1.6"/><circle cx="6" cy="10" r="1.8"/></svg>',
     el:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M18 3L7 18h8l-2 11 12-16h-8z"/></svg>'};
   const hd=document.querySelector("header>div:not(.hb)");if(hd&&!hd.querySelector(".para")){const d=document.createElement("div");d.className="para";d.innerHTML=ICON[subj]+`<b>§ ${o.id}</b><span>${MODN[mod]||""}</span>`;hd.prepend(d);
     const sb=hd.querySelector(".sub");if(sb)sb.textContent=sb.textContent.replace(/^[^·]{2,40}·\s*\d+\.\d+\s*·\s*/,"")}}
  let Q=localStorage.getItem(saveQ)||"auto";
  const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.9;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  stage.prepend(renderer.domElement);
  const scene=new THREE.Scene();scene.background=new THREE.Color(0xbcd6ee);
  const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new RoomEnvironment(),0.04).texture;scene.environmentIntensity=.45;
  const camera=new THREE.PerspectiveCamera(40,16/9,.01,120);
  const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.08;controls.maxPolarAngle=Math.PI*.49;controls.minDistance=.18;controls.maxDistance=5.5;controls.zoomToCursor=true;
  const BOX={x0:-3.75,x1:3.75,y0:.12,y1:3.0,z0:-2.35,z1:4.35};

  /* Жарық: терезеден күн, аспан, төбедегі шамдар, тәжірибеге бағытталған прожектор */
  const hemi=new THREE.HemisphereLight(0xe8f0ff,0x6b5a48,.72);scene.add(hemi);
  const sun=new THREE.DirectionalLight(0xfff0d8,4.2);sun.position.set(-9,6.2,2.2);sun.target.position.set(0,0,.6);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:26});sun.shadow.bias=-.0003;sun.shadow.normalBias=.03;scene.add(sun,sun.target);
  const lampL=[];[[-1.8,-1.4],[1.8,-1.4],[-1.8,1.4],[1.8,1.4]].forEach(([x,z])=>{const l=new THREE.PointLight(0xfff4e6,5,9,1.6);l.position.set(x,2.95,z);scene.add(l);lampL.push(l)});
  const f=o.focus||new THREE.Vector3(0,1,0);
  const spot=new THREE.SpotLight(0xfff6ea,32,9,.62,.55,1.4);spot.position.set(f.x+.6,3.1,f.z+1.3);spot.target.position.copy(f);spot.castShadow=true;spot.shadow.mapSize.set(1024,1024);spot.shadow.bias=-.0004;spot.shadow.normalBias=.02;scene.add(spot,spot.target);

  /* Бөлме (Sculta) */
  const room=(await parseGLB(GLB_ROOM)).scene;
  room.traverse(m=>{if(!m.isMesh)return;const n=m.name;m.receiveShadow=true;m.castShadow=!/^(lamp|lamps)$/.test(n);
    if(/glass|flask|beaker|prism/.test(n)){m.castShadow=false;m.material.depthWrite=false}
    if(n==="lamps"){m.material.emissiveIntensity=1.6;m.material.toneMapped=false}});
  scene.add(room);
  // Еден (винил плитка) және төбе
  const fl=canvasTex(1024,1024,(x,w,h)=>{const R=rnd(7);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const s=128+R()*14|0;x.fillStyle=`rgb(${s},${s+4},${s+10})`;x.fillRect(i*128,j*128,128,128);
      for(let k=0;k<40;k++){x.fillStyle=`rgba(${R()<.5?255:60},${R()<.5?255:70},${R()<.5?255:90},.10)`;x.fillRect(i*128+R()*128,j*128+R()*128,2+R()*6,1+R()*3)}
      x.strokeStyle="rgba(40,45,55,.35)";x.lineWidth=2;x.strokeRect(i*128,j*128,128,128)}});
  fl.tex.wrapS=fl.tex.wrapT=THREE.RepeatWrapping;fl.tex.repeat.set(4,4);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(8.2,7.4),new THREE.MeshStandardMaterial({map:fl.tex,roughness:.55,metalness:0}));floor.rotation.x=-Math.PI/2;floor.position.set(0,0,1.0);floor.receiveShadow=true;scene.add(floor);
  const ceil=new THREE.Mesh(new THREE.PlaneGeometry(8.4,7.6),new THREE.MeshStandardMaterial({color:0xf2f2ee,roughness:.95,side:THREE.DoubleSide}));ceil.rotation.x=Math.PI/2;ceil.position.set(0,3.2,1.0);ceil.castShadow=true;ceil.receiveShadow=true;scene.add(ceil);
  // Терезе шынысы
  const glassM=new THREE.MeshPhysicalMaterial({color:0xe6f3ff,transparent:true,opacity:.1,roughness:.02,metalness:0,clearcoat:1,depthWrite:false,side:THREE.DoubleSide});
  [-1.5,.6,2.7].forEach(z=>{const g=new THREE.Mesh(new THREE.PlaneGeometry(1.36,1.61),glassM);g.rotation.y=Math.PI/2;g.position.set(-4.03,1.8,z);scene.add(g)});

  /* Сыртқы көрініс: аспан, шөп, ағаштар, алыстағы үйлер */
  const skyT=canvasTex(16,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,"#3f7fcf");g.addColorStop(.45,"#8dbbe9");g.addColorStop(.52,"#dcebf7");g.addColorStop(.56,"#a9c38a");g.addColorStop(1,"#5c7d45");x.fillStyle=g;x.fillRect(0,0,w,h)});
  const sky=new THREE.Mesh(new THREE.SphereGeometry(60,32,16),new THREE.MeshBasicMaterial({map:skyT.tex,side:THREE.BackSide,fog:false}));sky.position.set(-6,0,1);scene.add(sky);
  const grass=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshStandardMaterial({color:0x6c9a4a,roughness:1}));grass.rotation.x=-Math.PI/2;grass.position.set(-34.2,-.6,1);grass.receiveShadow=true;scene.add(grass);
  const path=new THREE.Mesh(new THREE.PlaneGeometry(3,60),new THREE.MeshStandardMaterial({color:0xb8b2a4,roughness:1}));path.rotation.x=-Math.PI/2;path.position.set(-7,-.59,1);scene.add(path);
  const trees=[];const R=rnd(11);const leafM=[0x3f7d34,0x4f8f3c,0x356b2c].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.9,flatShading:true}));const barkM=new THREE.MeshStandardMaterial({color:0x5a4030,roughness:1});
  for(let i=0;i<16;i++){const t=new THREE.Group(),h=2.4+R()*2.2;const tr=new THREE.Mesh(new THREE.CylinderGeometry(.09,.15,h,8),barkM);tr.position.y=h/2;t.add(tr);
    for(let k=0;k<3;k++){const s=new THREE.Mesh(new THREE.IcosahedronGeometry(.9+R()*.7,1),leafM[k%3]);s.position.set((R()-.5)*.9,h+(R()-.2)*.9,(R()-.5)*.9);t.add(s)}
    t.position.set(-9.5-R()*14,-.6,-9+R()*22);t.userData.ph=R()*6;shadowAll(t,true,false);scene.add(t);trees.push(t)}
  const bm=new THREE.MeshStandardMaterial({color:0xd7d0c4,roughness:.9});
  for(let i=0;i<5;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(4+R()*3,4+R()*6,5),bm);b.position.set(-30-R()*8,1.4,-14+i*7);scene.add(b)}

  /* Бор тақтасы */
  const boardT=canvasTex(1320,600,null);
  const board=new THREE.Mesh(new THREE.PlaneGeometry(2.64,1.2),new THREE.MeshStandardMaterial({map:boardT.tex,roughness:.92}));board.position.set(1.9,1.7,-2.535);scene.add(board);
  function drawBoard(fn){const x=boardT.ctx,w=1320,h=600;x.fillStyle="#22402f";x.fillRect(0,0,w,h);const R2=rnd(3);for(let i=0;i<900;i++){x.fillStyle=`rgba(255,255,255,${R2()*.035})`;x.fillRect(R2()*w,R2()*h,30+R2()*80,2+R2()*6)}
    x.fillStyle="rgba(244,244,230,.9)";x.strokeStyle="rgba(244,244,230,.8)";x.lineCap="round";fn&&fn(x,w,h);boardT.tex.needsUpdate=true}
  drawBoard(o.board);

  /* Плакаттар */
  function poster(w,h,pos,ry,draw){const t=canvasTex(Math.round(w*600),Math.round(h*600),draw);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t.tex,roughness:.8}));m.position.copy(pos);m.rotation.y=ry;m.receiveShadow=true;scene.add(m);return m}
  const pTitle=(x,w,s,col)=>{x.fillStyle=col;x.fillRect(0,0,w,92);x.fillStyle="#fff";x.font="700 46px 'IBM Plex Sans',sans-serif";x.fillText(s,36,62)};
  poster(1.0,1.3,new THREE.Vector3(3.99,1.95,-1.05),-Math.PI/2,(x,w,h)=>{x.fillStyle="#f7f5ee";x.fillRect(0,0,w,h);pTitle(x,w,"SI бірліктері","#2d5aa8");
    x.fillStyle="#1d2433";x.font="34px 'IBM Plex Sans',sans-serif";[["Ұзындық","метр","м"],["Масса","килограмм","кг"],["Уақыт","секунд","с"],["Ток күші","ампер","А"],["Температура","кельвин","К"],["Зат мөлшері","моль","моль"],["Жарық күші","кандела","кд"]]
      .forEach((r,i)=>{const y=170+i*82;x.fillText(r[0],36,y);x.fillText(r[1],290,y);x.font="700 34px 'IBM Plex Mono',monospace";x.fillText(r[2],500,y);x.font="34px 'IBM Plex Sans',sans-serif";x.fillStyle="rgba(0,0,0,.08)";x.fillRect(30,y+22,w-60,2);x.fillStyle="#1d2433"})});
  poster(1.0,1.3,new THREE.Vector3(3.99,1.95,1.25),-Math.PI/2,(x,w,h)=>{x.fillStyle="#f4f0e4";x.fillRect(0,0,w,h);pTitle(x,w,"Ньютон заңдары","#a8452d");
    x.fillStyle="#1d2433";const L=[["I","Сыртқы әсер болмаса,","дене тыныштықта немесе","бірқалыпты қозғалады."],["II","F = m·a"],["III","F₁₂ = −F₂₁"]];let y=180;
    L.forEach(r=>{x.font="700 54px 'IBM Plex Mono',monospace";x.fillText(r[0],36,y+10);x.font=(r.length>2?"32px":"700 48px")+" 'IBM Plex Sans',sans-serif";r.slice(1).forEach((s,k)=>x.fillText(s,130,y+k*42));y+=r.length>2?190:120});
    x.font="italic 28px 'IBM Plex Sans',sans-serif";x.fillStyle="#6a6455";x.fillText("Исаак Ньютон, 1687",36,h-40)});
  poster(1.4,0.95,new THREE.Vector3(-1.2,1.85,4.52),Math.PI,(x,w,h)=>{x.fillStyle="#eef3f8";x.fillRect(0,0,w,h);pTitle(x,w,"Физикалық тұрақтылар","#2f7d5b");x.fillStyle="#1d2433";
    [["g","9,81 м/с²","еркін түсу үдеуі"],["G","6,67·10⁻¹¹ Н·м²/кг²","гравитациялық"],["c","3,00·10⁸ м/с","жарық жылдамдығы"],["e","1,60·10⁻¹⁹ Кл","элементар заряд"],["k","1,38·10⁻²³ Дж/К","Больцман"]]
      .forEach((r,i)=>{const y=160+i*72;x.font="700 38px 'IBM Plex Mono',monospace";x.fillText(r[0],40,y);x.font="34px 'IBM Plex Mono',monospace";x.fillText(r[1],110,y);x.font="28px 'IBM Plex Sans',sans-serif";x.fillStyle="#5b6577";x.fillText(r[2],520,y);x.fillStyle="#1d2433"})});
  poster(1.1,0.8,new THREE.Vector3(1.4,1.85,4.52),Math.PI,(x,w,h)=>{x.fillStyle="#fbf7ee";x.fillRect(0,0,w,h);pTitle(x,w,"Қауіпсіздік ережесі","#b07a1f");x.fillStyle="#1d2433";x.font="30px 'IBM Plex Sans',sans-serif";
    ["1. Аспапты мұғалімнің рұқсатымен қос.","2. Жұмыс орнын таза ұста.","3. Шыны ыдыспен абай бол.","4. Ақаулық болса — мұғалімге айт."].forEach((s,i)=>x.fillText(s,36,160+i*62))});

  /* Сағат (нақты уақытпен жүреді) */
  const clk=new THREE.Group();clk.position.set(-.9,2.62,-2.535);scene.add(clk);
  const faceT=canvasTex(256,256,(x)=>{x.fillStyle="#fbfbf7";x.beginPath();x.arc(128,128,124,0,7);x.fill();x.fillStyle="#1b1b1b";x.font="600 28px 'IBM Plex Sans',sans-serif";x.textAlign="center";x.textBaseline="middle";
    for(let i=1;i<=12;i++){const a=i/12*Math.PI*2;x.fillText(String(i),128+Math.sin(a)*96,128-Math.cos(a)*96)}for(let i=0;i<60;i++){const a=i/60*Math.PI*2,r1=i%5?116:110;x.fillRect(128+Math.sin(a)*r1-1,128-Math.cos(a)*r1-1,2,2)}});
  const face=new THREE.Mesh(new THREE.CircleGeometry(.185,48),new THREE.MeshStandardMaterial({map:faceT.tex,roughness:.5}));clk.add(face);
  const hand=(len,w,col,z)=>{const g=new THREE.Group(),m=new THREE.Mesh(new THREE.BoxGeometry(w,len,.004),new THREE.MeshStandardMaterial({color:col,roughness:.5}));m.position.y=len*.42;g.add(m);g.position.z=z;clk.add(g);return g};
  const hH=hand(.1,.012,0x161616,.004),hM=hand(.15,.008,0x161616,.008),hS=hand(.16,.003,0xd02a1f,.012);

  /* Глобус */
  const gT=canvasTex(512,256,(x,w,h)=>{x.fillStyle="#2a6db5";x.fillRect(0,0,w,h);const R3=rnd(5);x.fillStyle="#6ea858";for(let i=0;i<26;i++){const cx=R3()*w,cy=40+R3()*(h-80),r=10+R3()*34;x.beginPath();for(let k=0;k<14;k++){const a=k/14*7,rr=r*(.6+R3()*.6);x.lineTo(cx+Math.cos(a)*rr*1.4,cy+Math.sin(a)*rr)}x.fill()}
    x.fillStyle="#eef4f8";x.fillRect(0,0,w,14);x.fillRect(0,h-14,w,14);x.strokeStyle="rgba(255,255,255,.25)";for(let i=1;i<12;i++){x.beginPath();x.moveTo(i*w/12,0);x.lineTo(i*w/12,h);x.stroke()}});
  const globe=new THREE.Mesh(new THREE.SphereGeometry(.14,40,24),new THREE.MeshStandardMaterial({map:gT.tex,roughness:.45}));globe.position.set(3.45,1.17,-1.8);globe.rotation.z=.41;globe.castShadow=true;scene.add(globe);

  /* Гүл (жапырақтары тербеледі) */
  const plant=new THREE.Group();plant.position.set(-3.55,.38,-2.2);scene.add(plant);
  const lm=new THREE.MeshStandardMaterial({color:0x3f8a3a,roughness:.7,side:THREE.DoubleSide});
  const lgeo=(()=>{const s=new THREE.Shape();s.moveTo(0,0);s.bezierCurveTo(.07,.12,.06,.38,0,.55);s.bezierCurveTo(-.06,.38,-.07,.12,0,0);return new THREE.ShapeGeometry(s,10)})();
  for(let i=0;i<14;i++){const p=new THREE.Group(),l=new THREE.Mesh(lgeo,lm);l.rotation.x=-.5-Math.random()*.6;l.castShadow=true;p.add(l);p.rotation.y=i/14*Math.PI*2+Math.random()*.3;p.scale.setScalar(.7+Math.random()*.6);p.userData.ph=Math.random()*6;plant.add(p)}

  /* Күн сәулесіндегі шаң */
  const NDUST=260,dg=new THREE.BufferGeometry(),dp=new Float32Array(NDUST*3);const R4=rnd(9);
  for(let i=0;i<NDUST;i++){dp[i*3]=-3.9+R4()*3.2;dp[i*3+1]=.3+R4()*2.5;dp[i*3+2]=-2.2+R4()*6}
  dg.setAttribute("position",new THREE.BufferAttribute(dp,3));
  const dust=new THREE.Points(dg,new THREE.PointsMaterial({color:0xfff3d6,size:.012,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(dust);

  /* Камера */
  camera.position.copy(o.cam[0]);controls.target.copy(o.cam[1]);
  let fly=null,follow=null;
  function flyTo(p,t,dur=.9){follow=null;fly={p0:camera.position.clone(),t0:controls.target.clone(),p1:p.clone(),t1:t.clone(),u:0,dur}}
  controls.addEventListener("start",()=>{fly=null});
  function clampCam(){const p=camera.position;p.x=Math.min(BOX.x1,Math.max(BOX.x0,p.x));p.y=Math.min(BOX.y1,Math.max(BOX.y0,p.y));p.z=Math.min(BOX.z1,Math.max(BOX.z0,p.z))}

  /* Сапа */
  function applyQ(level){const d=devicePixelRatio||1;const L=level==="auto"?"high":level;
    renderer.setPixelRatio(L==="high"?Math.min(2,d):L==="mid"?Math.min(1.25,d):1);
    renderer.shadowMap.enabled=L!=="low";sun.shadow.mapSize.set(L==="high"?2048:1024,L==="high"?2048:1024);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
    if(spot.shadow.map){spot.shadow.map.dispose();spot.shadow.map=null}
    dust.visible=L!=="low";trees.forEach(t=>t.traverse(m=>{if(m.isMesh)m.castShadow=L==="high"}));lampL.forEach(l=>l.visible=L!=="low");
    renderer.shadowMap.needsUpdate=true;scene.traverse(m=>{if(m.material&&m.material.needsUpdate!==undefined)m.material.needsUpdate=true});resize()}
  let curQ=Q;applyQ(Q);

  /* SVG белгішелер */
  const IC={help:'<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 015.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',q:'<path d="M20 7h-9"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>',
    on:'<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 010 7"/><path d="M19 5a10 10 0 010 14"/>',off:'<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M22 9l-6 6M16 9l6 6"/>',
    fs:'<path d="M8 3H5a2 2 0 00-2 2v3m18 0V5a2 2 0 00-2-2h-3m0 18h3a2 2 0 002-2v-3M3 16v3a2 2 0 002 2h3"/>',
    hand:'<path d="M18 11V6a2 2 0 00-4 0v5M14 10V4a2 2 0 00-4 0v6M10 10.5V6a2 2 0 00-4 0v8"/><path d="M18 8a2 2 0 014 0v6a8 8 0 01-8 8h-2c-2.8 0-4.5-.9-6-2.3l-3.6-3.6a2 2 0 012.8-2.8L7 15"/>',
    chart:'<path d="M3 3v18h18"/><path d="M19 9l-5 5-4-4-3 3"/>',cam:'<path d="M16 13l5.2 3.5a.5.5 0 00.8-.4V7.9a.5.5 0 00-.8-.4L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>',x:'<path d="M18 6L6 18M6 6l12 12"/>'};
  const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
  /* Құралдар батырмалары: көмек, сапа, дыбыс, толық экран */
  const tools=document.createElement("div");tools.className="tools";
  tools.innerHTML=`<button data-t="help" title="Көмек (H)" aria-label="Көмек">${svg("help")}</button><button data-t="q" title="Сурет сапасы" aria-label="Сурет сапасы">${svg("q")}</button><button data-t="snd" title="Дыбыс (M)" aria-label="Дыбыс">${svg(SND.on?"on":"off")}</button><button data-t="fs" title="Толық экран (F)" aria-label="Толық экран">${svg("fs")}</button>`;
  stage.appendChild(tools);
  function fullscreen(){const a=$("app");if(document.fullscreenElement)document.exitFullscreen();else if(a.requestFullscreen)a.requestFullscreen()}
  function sound(){SND.on=!SND.on;localStorage.setItem("fizlab-sound",SND.on?"1":"0");tools.querySelector('[data-t="snd"]').innerHTML=svg(SND.on?"on":"off");toast(SND.on?"Дыбыс қосылды":"Дыбыс өшірілді")}
  function modal(html){const m=document.createElement("div");m.className="modal";m.innerHTML=`<div class="box" role="dialog" aria-modal="true">${html}<div class="row2"><button data-close>Жабу</button></div></div>`;document.body.appendChild(m);
    const close=()=>{m.remove();removeEventListener("keydown",esc)},esc=e=>{if(e.key==="Escape")close()};m.addEventListener("click",e=>{if(e.target===m||e.target.closest("[data-close]"))close()});addEventListener("keydown",esc);m.querySelector("button").focus();return m}
  function help(){const keys=[["Тышқан / саусақ","сахнаны айналдыру, жылжыту (оң батырма), жақындату (дөңгелек)"],["✋ сүйреу","жарқыраған аспап бөлшектерін тышқанмен ұстап жылжытуға, бұруға болады; 👆 — басуға болады"],["H","осы көмек"],["F","толық экран"],["M","дыбысты қосу/өшіру"],["1…"+o.cams.length,"камера көріністері"],...(o.keys||[])];
    const m=modal(`<h3>Көмек</h3>${o.help||""}<div class="keys">${keys.map(k=>`<kbd>${k[0]}</kbd><span>${k[1]}</span>`).join("")}</div><div class="row2"><button data-tour>Таныстыру турын қайта көру</button></div>`);
    m.querySelector("[data-tour]").onclick=()=>{m.remove();tour(true)}}
  function quality(){const m=modal(`<h3>Сурет сапасы</h3><p class="sub">Компьютер баяу болса, сапаны төмендетіңіз. «Авто» кадр жиілігіне қарап өзі таңдайды.</p><div class="qrow">${[["auto","Авто"],["high","Жоғары"],["mid","Орташа"],["low","Төмен"]].map(q=>`<button data-q="${q[0]}" aria-pressed="${curQ===q[0]}">${q[1]}</button>`).join("")}</div>`);
    m.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{curQ=b.dataset.q;localStorage.setItem(saveQ,curQ);applyQ(curQ);m.querySelectorAll("[data-q]").forEach(x=>x.setAttribute("aria-pressed",x===b))})}
  const handB=document.createElement("button");handB.dataset.t="hand";handB.title="Қолмен басқаруға болатын заттар";handB.setAttribute("aria-label",handB.title);handB.innerHTML=svg("hand");handB.hidden=true;tools.prepend(handB);
  function handInfo(){pulse();const L=grabs.filter(g=>gVis(g.obj)&&(!g.enabled||g.enabled())).map(g=>{const t=typeof g.tip==="function"?g.tip():g.tip||(gS(g)&&gS(g).getAttribute("aria-label"))||"";return`<li>${g.click?"👆 басыңыз":"✋ сүйреңіз"} — ${t}</li>`});
    toast(L.length?"<b>Жарқыраған заттарды қолмен басқарыңыз:</b><ul style='margin:6px 0 0;padding-left:18px'>"+[...new Set(L)].join("")+"</ul>":"Бұл тәжірибеде қолмен басқарылатын зат жоқ","",6500)}
  /* Шағын график: төмендегі үлкен графиктің көшірмесі сахна бұрышында */
  const gSrc=document.getElementById("graph");let pip=null;
  function pipSet(on){if(!pip)return;pip.hidden=!on;stage.classList.toggle("haspip",on);localStorage.setItem("fizlab-pip",on?"1":"0");const b=tools.querySelector('[data-t="pip"]');if(b)b.setAttribute("aria-pressed",on?"true":"false")}
  if(gSrc){pip=document.createElement("div");pip.className="pip";pip.innerHTML=`<div class="pt"><span></span><button aria-label="Шағын графикті жабу" title="Жабу">${svg("x")}</button></div><canvas title="Үлкейту үшін басыңыз"></canvas>`;stage.appendChild(pip);
    const pc=pip.querySelector("canvas"),pt=pip.querySelector(".pt span");
    pip.querySelector("button").onclick=()=>pipSet(false);pc.onclick=()=>{const c=gSrc.closest(".card")||gSrc;c.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth",block:"center"})};
    ["pointerdown","wheel"].forEach(ev=>pip.addEventListener(ev,e=>e.stopPropagation()));
    const pb=document.createElement("button");pb.dataset.t="pip";pb.title="Шағын график";pb.setAttribute("aria-label",pb.title);pb.innerHTML=svg("chart");tools.prepend(pb);
    setInterval(()=>{if(pip.hidden||document.hidden||!gSrc.width)return;const w=pc.clientWidth;if(w<10)return;const d=Math.min(2,devicePixelRatio||1),h=Math.round(w*gSrc.height/gSrc.width);
      if(pc.width!==Math.round(w*d)){pc.width=Math.round(w*d);pc.height=Math.round(h*d);pc.style.height=h+"px"}const c=pc.getContext("2d");c.clearRect(0,0,pc.width,pc.height);c.drawImage(gSrc,0,0,pc.width,pc.height);
      const tt=document.getElementById("gTitle");pt.textContent=tt?tt.textContent:"График"},300);
    const sv=localStorage.getItem("fizlab-pip");pipSet(sv?sv==="1":stage.clientWidth>=860)}
  tools.onclick=e=>{const b=e.target.closest("button");if(!b)return;({help,q:quality,snd:sound,fs:fullscreen,hand:handInfo,pip:()=>pipSet(pip.hidden)})[b.dataset.t]()};
  addEventListener("keydown",e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
    if(k==="h"||k==="?"||k==="р")help();else if(k==="f"||k==="а")fullscreen();else if(k==="m"||k==="ь")sound();else if(/^[1-9]$/.test(k)&&o.cams[+k-1])api.cam(+k-1)});

  /* Камера батырмалары */
  const camsEl=document.createElement("div");camsEl.className="cams";camsEl.setAttribute("aria-label","Камера");
  camsEl.innerHTML=`<button class="camb" aria-expanded="false" title="Камера көрінісі (1…${o.cams.length})">${svg("cam")}<b>${o.cams[0].name}</b><i>▾</i></button><div class="cl">`+o.cams.map((c,i)=>`<button data-c="${i}"><kbd>${i+1}</kbd>${c.name}</button>`).join("")+`</div>`;stage.appendChild(camsEl);
  const camB=camsEl.querySelector(".camb"),camOpen=v=>{camsEl.classList.toggle("open",v);camB.setAttribute("aria-expanded",v?"true":"false")};
  camsEl.onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b===camB)return camOpen(!camsEl.classList.contains("open"));api.cam(+b.dataset.c);camOpen(false)};
  ["pointerdown","wheel"].forEach(ev=>camsEl.addEventListener(ev,e=>e.stopPropagation()));
  document.addEventListener("pointerdown",e=>{if(!camsEl.contains(e.target))camOpen(false)});
  /* HUD: басқанда жиналады/ашылады */
  {const hud=stage.querySelector(".hud");if(hud){const hb=document.createElement("button");hb.className="hudb";stage.appendChild(hb);const hk="fizlab-hud",sv=localStorage.getItem(hk);
    const upd=()=>{const m=hud.classList.contains("min");hb.textContent=m?"▸":"▾";hb.title=m?"Көрсеткіштерді толық ашу":"Көрсеткіштерді жинау";hb.setAttribute("aria-label",hb.title);hb.setAttribute("aria-expanded",m?"false":"true")};
    if(sv?sv==="min":stage.clientWidth<560)hud.classList.add("min");upd();
    hb.onclick=()=>{hud.classList.toggle("min");localStorage.setItem(hk,hud.classList.contains("min")?"min":"full");upd()}}}
  /* Тақта биіктігі (сахна терезеге сыю үшін) */
  {const hd=document.querySelector("header");if(hd){const h1=hd.querySelector("h1");if(h1)h1.title=h1.textContent;const sb=hd.querySelector(".sub");if(sb)sb.title=sb.textContent;
    const setH=()=>document.documentElement.style.setProperty("--hh",hd.getBoundingClientRect().height+"px");setH();new ResizeObserver(setH).observe(hd)}}

  /* Таныстыру туры */
  const tourKey="fizlab-tour-"+o.id;
  function tour(force){if(!o.tour||(!force&&localStorage.getItem(tourKey)))return;let i=0;const ring=document.createElement("div");ring.className="tring";const box=document.createElement("div");box.className="tour";document.body.append(ring,box);
    const end=()=>{ring.remove();box.remove();localStorage.setItem(tourKey,"1");removeEventListener("resize",show)};
    function show(){const s=o.tour[i],el=document.querySelector(s.sel);if(!el){i++;if(i<o.tour.length)return show();return end()}el.scrollIntoView({block:"nearest"});const r=el.getBoundingClientRect();
      Object.assign(ring.style,{left:r.left-5+"px",top:r.top-5+"px",width:r.width+10+"px",height:r.height+10+"px"});
      box.innerHTML=`<div class="tn">${i+1} / ${o.tour.length}</div>${s.text}<div class="tb"><button data-x>Өткізу</button><button class="go" data-n style="font-size:13px;padding:6px 12px">${i<o.tour.length-1?"Келесі →":"Бастау!"}</button></div>`;
      const bw=300,bh=box.offsetHeight||130;let x=r.right+14,y=r.top;if(x+bw>innerWidth-8)x=Math.max(8,r.left-bw-14);if(x<8||(r.width>innerWidth*.5)){x=Math.min(innerWidth-bw-8,Math.max(8,r.left+20));y=r.bottom+12;if(y+bh>innerHeight-8)y=Math.max(8,r.top-bh-12)}
      y=Math.min(innerHeight-bh-8,Math.max(8,y));Object.assign(box.style,{left:x+"px",top:y+"px"});box.querySelector("[data-n]").onclick=()=>{i++;i<o.tour.length?show():end()};box.querySelector("[data-x]").onclick=end;box.querySelector("[data-n]").focus()}
    addEventListener("resize",show);setTimeout(show,400)}

  /* Кеңес жолағы */
  const hint=document.createElement("div");hint.className="hint";stage.appendChild(hint);let hintT=0;
  function setHint(s,ms=0){hint.textContent=s;hint.style.opacity=s?"1":"0";hintT=ms?performance.now()+ms:0}

  /* Өлшем */
  function resize(){const r=stage.getBoundingClientRect();if(r.width<2)return;renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;
    /* Сахна 16:9-дан тар болса, көлденең кадр сақталсын: тік көру бұрышын ұлғайту (ең көбі 70°) */
    camera.fov=Math.min(70,camera.aspect<16/9?2*Math.atan(Math.tan(20*Math.PI/180)*(16/9)/camera.aspect)*180/Math.PI:40);camera.updateProjectionMatrix()}
  new ResizeObserver(resize).observe(stage);

  /* Басты цикл */
  const clock=new THREE.Clock();const updates=[];let fpsAcc=0,fpsN=0,fpsT=0,autoDone=Q!=="auto";
  function frame(){requestAnimationFrame(frame);const dt=Math.min(.05,clock.getDelta());if(document.hidden)return;const t=clock.elapsedTime;
    // Сағат тілдері — нақты уақыт
    const now=new Date(),s=now.getSeconds()+now.getMilliseconds()/1000,mi=now.getMinutes()+s/60,h=now.getHours()%12+mi/60;
    hS.rotation.z=-s/60*Math.PI*2;hM.rotation.z=-mi/60*Math.PI*2;hH.rotation.z=-h/12*Math.PI*2;
    globe.rotation.y+=dt*.25;
    plant.children.forEach(p=>{p.rotation.z=Math.sin(t*.9+p.userData.ph)*.04});
    trees.forEach(tr=>{tr.rotation.z=Math.sin(t*.7+tr.userData.ph)*.02;tr.rotation.x=Math.cos(t*.5+tr.userData.ph)*.015});
    if(dust.visible){const a=dg.attributes.position.array;for(let i=0;i<NDUST;i++){a[i*3]+=Math.sin(t*.3+i)*.0006;a[i*3+1]+=Math.sin(t*.2+i*1.7)*.0004+.0002;if(a[i*3+1]>2.9)a[i*3+1]=.3}dg.attributes.position.needsUpdate=true}
    updates.forEach(u=>u(dt,t));gUpdate(dt);
    if(follow){const fp=follow();if(follow.last){const d=fp.t.clone().sub(follow.last);camera.position.add(d);controls.target.add(d)}follow.last=fp.t.clone();if(follow.k<1){follow.k+=dt/2;const f=1-Math.exp(-dt*5);controls.target.lerp(fp.t,f);camera.position.lerp(fp.p,f);if(follow.k>=1){camera.position.copy(fp.p);controls.target.copy(fp.t)}}}
    if(fly){fly.u=Math.min(1,fly.u+dt/fly.dur);const e=1-Math.pow(1-fly.u,3);camera.position.lerpVectors(fly.p0,fly.p1,e);controls.target.lerpVectors(fly.t0,fly.t1,e);if(fly.u>=1)fly=null}
    controls.update();clampCam();renderer.render(scene,camera);api.after&&api.after(dt,t);
    if(hintT&&performance.now()>hintT){hint.style.opacity="0";hintT=0}
    // Авто сапа: алғашқы 4 секундта кадр жиілігін өлшеу
    if(!autoDone&&t>1.5){fpsAcc+=dt;fpsN++;if(fpsAcc>3){const fps=fpsN/fpsAcc;autoDone=true;if(fps<22){applyQ(fps<14?"low":"mid");toast("Компьютер баяу: сурет сапасы автоматты түрде төмендетілді (⚙)","warn",5000)}}}}
  /* Терезе сыртындағы «әлем»: басқа планетаны таңдағанда аспан мен жер түсі өзгереді */
  const WORLDS={earth:[0xffffff,0x6c9a4a,true,1],moon:[0x141418,0x8a8a88,false,.25],mars:[0xe0a070,0xb5683e,false,.7],jupiter:[0xd9b48a,0x8a6a4a,false,.5],x:[0x9a7ad0,0x4a5a8a,false,.6]};
  function setWorld(k){const w=WORLDS[k]||WORLDS.earth;sky.material.color.setHex(w[0]);grass.material.color.setHex(w[1]);path.visible=w[2];trees.forEach(t=>t.visible=w[2]);
    scene.background.setHex(w[0]===0xffffff?0xbcd6ee:w[0]);sun.intensity=4.2*w[3]}
  /* Бөлмені қараңғылату (стробоскоп, оптика тәжірибелері үшін): f = 1 — қалыпты, 0 — толық қараңғы */
  const base0={h:hemi.intensity,s:null,l:lampL.map(l=>l.intensity),sp:spot.intensity,e:scene.environmentIntensity};let darkF=1;
  const lampMesh=[];room.traverse(m=>{if(m.isMesh&&m.name==="lamps")lampMesh.push(m)});
  function setDark(f){darkF=f;hemi.intensity=base0.h*(.08+.92*f);sun.intensity=(base0.s??=sun.intensity)*f;lampL.forEach((l,i)=>l.intensity=base0.l[i]*f);spot.intensity=base0.sp*(.05+.95*f);
    scene.environmentIntensity=base0.e*(.15+.85*f);lampMesh.forEach(m=>m.material.emissiveIntensity=1.6*f+.02)}

  /* Қолмен басқару: тышқанмен/саусақпен сүйрелетін және басылатын 3D заттар */
  const grabs=[],gray=new THREE.Raycaster(),gndc=new THREE.Vector2(),cvs=renderer.domElement;
  const gtip=document.createElement("div");gtip.className="gtip";stage.appendChild(gtip);
  let ghov=null,gdrag=null,gclick=null,gpulse=0;
  const haloM=new THREE.MeshBasicMaterial({color:0xffd23c,transparent:true,opacity:0,depthWrite:false,depthFunc:THREE.LessEqualDepth,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:false});
  function gRay(e){const r=cvs.getBoundingClientRect();gndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);gray.setFromCamera(gndc,camera);return r}
  const gVis=o=>{for(let q=o;q;q=q.parent)if(q.visible===false)return false;return true};
  function gPick(){let best=null;for(const g of grabs){if(!gVis(g.obj)||(g.enabled&&!g.enabled()))continue;const h=gray.intersectObject(g.obj,true).find(x=>!x.object.userData.halo&&x.object.isMesh&&gVis(x.object));if(h&&(!best||h.distance<best.d))best={g,d:h.distance,p:h.point.clone()}}return best}
  function gHalo(g){if(g.halo)return g.halo;g.halo=[];const list=[];g.obj.traverse(m=>{if(m.isMesh&&!m.userData.halo)list.push(m)});
    list.forEach(m=>{const h=new THREE.Mesh(m.geometry,g.hm||(g.hm=haloM.clone()));h.userData.halo=1;h.raycast=()=>{};h.renderOrder=9;m.add(h);g.halo.push(h)});return g.halo}
  function gSet(g,o){gHalo(g);g.hm.opacity=o}
  function gParam(g){if(g.line){const a=g.line[0],b=g.line[1],d1=b.clone().sub(a),d2=gray.ray.direction,w=a.clone().sub(gray.ray.origin);const A=d1.dot(d1),B=d1.dot(d2),C=d2.dot(d2),D=d1.dot(w),E=d2.dot(w),den=A*C-B*B;return Math.abs(den)<1e-12?null:(B*E-C*D)/den}
    if(g.angle){const {c,n,ref,a0,a1}=g.angle,pl=new THREE.Plane().setFromNormalAndCoplanarPoint(n,c),p=new THREE.Vector3();if(!gray.ray.intersectPlane(pl,p))return null;const v=p.sub(c);const ang=Math.atan2(ref.clone().cross(v).dot(n),ref.dot(v));
      if(g.lastA!=null){let d=ang-g.lastA;d-=Math.round(d/(2*Math.PI))*2*Math.PI;g.acc+=d}else g.acc=ang;g.lastA=ang;return(g.acc-a0)/(a1-a0)}
    return null}
  const gS=g=>typeof g.slider==="string"?$(g.slider):g.slider;
  function gGet(g){if(g.get)return g.get();const s=gS(g);if(s)return(+s.value-+s.min)/(+s.max-+s.min);return 0}
  function gApply(g,t){t=Math.max(0,Math.min(1,t));const s=gS(g);if(s){const mn=+s.min,mx=+s.max,stp=+s.step||(mx-mn)/100;let v=mn+t*(mx-mn);v=+(Math.round((v-mn)/stp)*stp+mn).toFixed(6);
      if(+s.value!==v){s.value=v;s.dispatchEvent(new Event("input",{bubbles:true}));s.dispatchEvent(new Event("change",{bubbles:true}));if(SND.on&&performance.now()-(g.tk||0)>60){g.tk=performance.now();beep(1500,.012,.02)}}}
    if(g.set)g.set(t)}
  function gText(g){const s=gS(g);const v=g.val?g.val():s?(($(s.id+"V")||$(s.id+"v")||{}).textContent||s.value):"";const t=typeof g.tip==="function"?g.tip():g.tip||(s&&s.getAttribute("aria-label"))||"";
    return (g.click?"👆 ":"✋ ")+t+(v!==""&&v!=null?`<i>${v}</i>`:"")}
  function gTip(g,e){if(!g){gtip.classList.remove("on");return}const r=stage.getBoundingClientRect();gtip.innerHTML=gText(g);gtip.style.left=(e.clientX-r.left)+"px";gtip.style.top=(e.clientY-r.top)+"px";gtip.classList.add("on")}
  function gHover(g,e){if(ghov&&ghov!==g)gSet(ghov,0);ghov=g;if(g){gSet(g,.3);cvs.style.cursor=g.click?"pointer":"grab"}else cvs.style.cursor="";gTip(g,e)}
  stage.addEventListener("pointermove",e=>{if(gdrag||e.pointerType==="touch")return;if(e.target!==cvs){if(ghov)gHover(null,e);return}gRay(e);const h=gPick();gHover(h&&h.g,e)});
  stage.addEventListener("pointerleave",e=>{if(!gdrag&&ghov)gHover(null,e)});
  stage.addEventListener("pointerdown",e=>{if(e.target!==cvs||e.button>0||!grabs.length)return;gRay(e);const h=gPick();if(!h)return;const g=h.g;
    if(g.click){gclick={g,x:e.clientX,y:e.clientY,p:h.p};return}
    e.stopPropagation();e.preventDefault();fly=null;
    g.lastA=null;g.acc=0;g.start&&g.start();const p=gParam(g);if(p==null)return;gdrag={g,p0:p,t0:gGet(g)};cvs.style.cursor="grabbing";gSet(g,.42);gTip(g,e);try{cvs.setPointerCapture(e.pointerId)}catch(_){}},true);
  addEventListener("pointermove",e=>{if(!gdrag)return;gRay(e);const p=gParam(gdrag.g);if(p==null)return;gApply(gdrag.g,gdrag.t0+(p-gdrag.p0));gTip(gdrag.g,e)});
  addEventListener("pointerup",e=>{if(gclick){const c=gclick;gclick=null;if(Math.hypot(e.clientX-c.x,e.clientY-c.y)<6&&(!c.g.enabled||c.g.enabled())){c.g.click(c.p);beep(1100,.03,.04);gSet(c.g,.55);setTimeout(()=>gSet(c.g,ghov===c.g?.3:0),180);gTip(c.g,e)}}
    if(!gdrag)return;const g=gdrag.g;gdrag=null;g.end&&g.end();gSet(g,0);gHover(null,e)});
  function gUpdate(dt){if(gpulse>0){gpulse=Math.max(0,gpulse-dt);const o=gpulse>0?.34*Math.max(0,Math.sin(gpulse*7.5)):0;grabs.forEach(g=>{if(g!==ghov&&(!gdrag||gdrag.g!==g)&&gVis(g.obj)&&(!g.enabled||g.enabled()))gSet(g,o)})}
    document.querySelectorAll('input[type=range]').forEach(r=>{const f=((+r.value-+r.min)/(+r.max-+r.min)*100||0).toFixed(1)+"%";if(r.style.getPropertyValue("--p")!==f)r.style.setProperty("--p",f)})}
  function pulse(){gpulse=2.6}
  const api={renderer,scene,camera,controls,sun,spot,room,BOX,setHint,flyTo,toast,modal,tour,drawBoard,setWorld,setDark,
    onUpdate:fn=>updates.push(fn),
    _grabs:grabs,_pickAt(x,y){gRay({clientX:x,clientY:y});const h=gPick();return h?grabs.indexOf(h.g):-1},
    grab(obj,opt){const g=Object.assign({obj},opt);grabs.push(g);handB.hidden=false;return g},
    clickable(obj,fn,tip,enabled){const g={obj,click:fn,tip,enabled};grabs.push(g);handB.hidden=false;return g},
    pulse,
    zone(pos,size){const m=new THREE.Mesh(new THREE.BoxGeometry(size.x,size.y,size.z),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));m.position.copy(pos);scene.add(m);return m},
    follow:fn=>{fly=null;follow=fn;fn.last=null;fn.k=0},
    cam(i){const c=o.cams[i];camsEl.querySelectorAll("[data-c]").forEach((b,k)=>b.setAttribute("aria-pressed",k===i?"true":"false"));camB.querySelector("b").textContent=c.name;if(c.follow)api.follow(c.follow);else flyTo(c.p,c.t);c.on&&c.on()},
    start(){resize();frame();const l=$("loading");if(l)l.hidden=true;window.__lab3d=true;window.__labApi=api;if(grabs.length)setTimeout(pulse,1400);setTimeout(()=>tour(false),600)}};
  return api}

/*
  Лендинг сахнасы: аспан, дала, темір тұлпар, ұшқын, найзағай. Сырғыту камераны бөліктен бөлікке апарады.
  Әр section[data-k] бір көрініс: төмендегі K тізімі камераны, аттың күйін және аспанды береді.
  Дыбыс sound.js-те. Қозғалысты азайту қосулы болса, көрініс секіріп ауысады; WebGL жоқ болса, стикер шығады.
*/
import * as THREE from '../platform/vendor/three.module.min.js';
import { tulpar } from './tulpar3d.js?v=5';

const $ = (s) => document.querySelector(s), { min, max, exp, sin, cos, random, PI, tan } = Math, snd = window.UBT.sound;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), ease = (x) => x * x * (3 - 2 * x);

// cam, at: камера мен нысана; fit: экран енінің жартысына сыюы керек нәрсе; sky: түн → таң; lift: жерден биіктігі
const K = {
  hero: { cam: [1.6, 1.7, 11], at: [.5, 2.35, 0], fit: 3.45, run: 0, heart: .15, wing: 0, sky: 0, lift: 0 },
  eye: { cam: [4.6, 4.5, 4.7], at: [2.25, 4.15, 0], fit: 1.4, run: 0, heart: .3, wing: 0, sky: .05, lift: 0 },
  heart: { cam: [1.1, 1.8, 4.9], at: [.08, 2.45, 0], fit: 1.5, run: 0, heart: 1.25, wing: .3, sky: .1, lift: 0 },
  knee: { cam: [4, 1.2, 5.4], at: [.75, 1.45, 0], fit: 1.7, run: .32, heart: .7, wing: .06, sky: .16, lift: 0 },
  leg: { cam: [3.2, 1.6, 11.2], at: [.35, 2.35, 0], fit: 3.6, run: 1, heart: .8, wing: .04, sky: .26, lift: 0 },
  hoof: { cam: [-2.9, .42, 5.6], at: [.15, 1.1, 0], fit: 2.2, run: 1, heart: .8, wing: .04, sky: .34, lift: 0 },
  wing: { cam: [-4.6, 4.6, 10], at: [0, 3.05, 0], fit: 3.1, run: .8, heart: .9, wing: 1, sky: .5, lift: 0 },
  fly: { cam: [5.2, .7, 11.5], at: [.1, 3, 0], fit: 3.5, run: .75, heart: 1, wing: 1, sky: .8, lift: 3.4 },
  steps: { cam: [-6.5, 5.6, 13], at: [0, 2.6, 0], fit: 3.6, run: .55, heart: 1, wing: 1, sky: .9, lift: 5 },
  end: { cam: [1.5, 1.6, 14], at: [.2, 2.7, 0], fit: 3.6, run: .6, heart: 1, wing: 1, sky: 1, lift: 5.5 },
};
const secs = [...document.querySelectorAll('section')].map((el) => ({ el, say: el.querySelector('.say'), pin: el.querySelector('.pin'), k: K[el.dataset.k], id: el.dataset.k })), PARTS = ['eye', 'heart', 'knee', 'leg', 'hoof', 'wing'], STEP = 40;

/* ---------- Мәтін, санағыш, дыбыс ---------- */
$('.snd-slot').innerHTML = snd.button();
const san = $('.san'), num = san.querySelector('b'); let done = 0, stopCount = () => {}, shown = 0, awake = false, woke = false, wokeAt = -1, flew = false;
function part(n) { // n бөлік қосылды
  if (n <= done) return; done = n; san.hidden = false; stopCount();
  const id = PARTS[n - 1], k = n / 6; flash(id); snd.play('toggle');
  stopCount = snd.count(shown, n * STEP, k, (x) => { shown = x; num.textContent = x; if (x === n * STEP) { san.classList.remove('bump'); void san.offsetWidth; san.classList.add('bump'); } }, 950);
  const own = { eye: 'beep', heart: 'motor', knee: 'zap', leg: 'gallop', hoof: 'gallop', wing: 'wing' }[id]; snd.play(own, id === 'heart' ? .55 : .8, .12);
}
function wake(byHand) {
  if (awake) return; awake = true; woke = true; wokeAt = byHand && !calm ? 0 : 9;
  $('[data-oyat]').classList.add('on');
  if (byHand) { snd.unlock(); snd.play('motor'); snd.play('zap', 1, 1.25); snd.play('zap', .7, 1.8); snd.play('beep', 1, 2.35); setTimeout(() => snd.hum(true), 2600); }
  setTimeout(() => { $('[data-hero]').textContent = 'Оянды. Енді бөліктерін бір-бірлеп қосамыз, әрқайсысы бір тақырып.'; $('[data-oyat]').hidden = true; $('.down').hidden = false; }, byHand && !calm ? 2500 : 0);
}
$('[data-oyat]').onclick = () => wake(true);
$('[data-top]').onclick = () => scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
document.querySelectorAll('.skip, .go').forEach((a) => a.addEventListener('click', () => { try { localStorage.setItem('ubt-tulpar', '1'); } catch (e) { /* жеке режим */ } }));

// Сырғыту → көрініс нөмірі (бөлшек): бекіген кезде бүтін сан, арасында жылжиды
let pos = 0;
function scroll() {
  const H = secs[0].pin.offsetHeight; pos = secs.length - 1;
  for (let i = 0; i < secs.length; i++) { const r = secs[i].el.getBoundingClientRect(); if (r.bottom > 1) { pos = i + clamp((H - r.bottom) / H); break; } }
  pos = clamp(pos, 0, secs.length - 1); if (pos > .4) wake(false);
  secs.forEach((s, i) => { const d = Math.abs(pos - i), o = clamp(1 - (d - .12) * 2.6); s.pin.style.opacity = o; s.pin.style.visibility = o ? 'visible' : 'hidden'; });
  const near = Math.round(pos); part(min(6, near));
  if (secs[near].id === 'fly' && !flew) { flew = true; snd.play('wing', .8); snd.play('fanfare', 1, .15); burst = 1; }
}
let burst = 0;

/* ---------- Сахна ---------- */
let flash = () => {};
const cv = $('#sahna'); let R = null; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { R = null; }
if (R) start(); else flat();
addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', scroll); scroll();

function flat() {
  cv.remove(); document.body.classList.add('flat'); const s = document.createElement('script'); s.src = 'stickers.js?v=5';
  s.onload = () => { document.body.insertAdjacentHTML('afterbegin', `${window.UBT.stickerDefs}<div class="flat-art">${window.UBT.sticker('tulpar')}</div>`); }; document.head.append(s);
}

function start() {
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 400), col = (c, k = 1) => new THREE.Color(c).multiplyScalar(k);

  /* Металда шағылатын аспан */
  const env = new THREE.Scene(); {
    const g = new THREE.SphereGeometry(20, 32, 24), a = g.attributes.position, c = new Float32Array(a.count * 3);
    const st = [[-1, '#07041A', 1], [-.3, '#1C0F3C', 1], [-.04, '#C4552E', 1.3], [.05, '#FFC07A', 2.4], [.2, '#7A3F8E', .9], [.55, '#2C2470', .8], [1, '#6F6CD8', 1.4]];
    for (let i = 0; i < a.count; i++) { const y = a.getY(i) / 20; let k = 1; while (k < st.length - 1 && y > st[k][0]) k++; const p = st[k - 1], q = st[k], C = col(p[1], p[2]).lerp(col(q[1], q[2]), clamp((y - p[0]) / (q[0] - p[0]))); c.set([C.r, C.g, C.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); env.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    [['#FFE2B8', 11, 3, 9, 7, 7, .3, 4], ['#FFB27A', 6, 10, 2, 4, .3, 5, 6], ['#8F9CFF', 6, -9, 5, 4, .3, 6, 5], ['#6FE8EE', 4, -3, 2, -9, 8, 2, .3], ['#C9BCFF', 2.2, -3, 4.5, 12, 8, 1.6, .3], ['#FFD9B0', 2.4, 5, 1, 12, 5, 1.2, .3]].forEach(([c, k, x, y, z, a1, b, d]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(a1, b, d), new THREE.MeshBasicMaterial({ color: col(c, k) })); m.position.set(x, y, z); env.add(m); });
  }
  const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(env, .02).texture; pm.dispose();
  const key = new THREE.DirectionalLight('#FFD9A8', 2), rim = new THREE.DirectionalLight('#8A7BFF', 1.6); key.position.set(3, 6, 5); rim.position.set(-5, 3, -4); scene.add(key, rim);

  /* Аспан мен таулар: экранды түгел жабатын бір үшбұрыш. Шаңырақ күннің орнында */
  const NOISE = 'float h1(float x){return fract(sin(x*127.1)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}';
  const PAL = 'uniform float N,W,T,O;vec3 top(){return mix(vec3(.035,.03,.15),vec3(.17,.13,.46),N);}vec3 mid(){return mix(vec3(.13,.07,.30),vec3(.80,.32,.46),N);}vec3 hor(){return mix(vec3(.36,.15,.36),vec3(1.,.70,.40),N);}';
  const U = { N: { value: 0 }, W: { value: 0 }, T: { value: 0 }, O: { value: 0 }, A: { value: 1 }, H: { value: 0 }, S: { value: new THREE.Vector2() }, Z: { value: 1 }, Y: { value: 0 } };
  const sky = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), new THREE.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader: `precision highp float;varying vec2 v;uniform float A,H,Z,Y;uniform vec2 S;${PAL}${NOISE}
    float ridge(float x,float f,float a){return (n1(x*f)*.6+n1(x*f*2.3+7.)*.28+n1(x*f*5.1+3.)*.12)*a;}
    float ln(float d,float w){return smoothstep(w,w*.35,abs(d));}
    void main(){
      vec2 p=vec2(v.x*A,v.y-H)/Z; float y=p.y;
      vec3 c=mix(hor(),mid(),smoothstep(0.,.55,y)); c=mix(c,top(),smoothstep(.3,1.5,y));
      vec2 g=vec2(p.x+Y,y)*46.; vec2 id=floor(g); float r=h2(id); vec2 q=fract(g)-.5-(vec2(h2(id+3.),h2(id+9.))-.5)*.6;
      c+=vec3(1.,.93,.8)*smoothstep(.07,.0,length(q))*step(.955,r)*(.55+.45*sin(T*1.7+r*90.))*(1.-N*.92)*smoothstep(.05,.5,y);
      vec2 s=vec2(v.x*A-S.x*A,v.y-S.y)/Z; float d=length(s), R=.62, L=.25+.75*W;
      c+=mix(vec3(.42,.24,.62),vec3(1.,.55,.25),N)*exp(-d*2.1)*(.30+.55*N)*L;
      c=mix(c,vec3(1.,.90,.66),smoothstep(R*.905,R*.89,d)*N*N*.95);
      float a=T*.03; vec2 u=mat2(cos(a),-sin(a),sin(a),cos(a))*s/R; float e=length(u), k=0.;
      k+=ln(e-1.,.016)+ln(e-.93,.008); float inr=step(e,.93);
      for(int i=0;i<3;i++){float o=(float(i)-1.)*.2; k+=inr*(ln(u.x-o-o*1.1*(1.-u.y*u.y)*.6,.012)+ln(u.y-o-o*1.1*(1.-u.x*u.x)*.6,.012));}
      float an=atan(u.y,u.x)*24./6.28318; k+=ln(fract(an)-.5,.06)*step(1.02,e)*step(e,1.13);
      c=mix(c,mix(vec3(1.,.72,.34),vec3(.66,.24,.12),N),clamp(k,0.,1.)*(.10+.75*W)*smoothstep(-.02,.12,y));
      for(int i=0;i<3;i++){float f=float(i); float x=(p.x+Y)*(1.+f*.25)+O*(.004+.012*f)+f*17.; float h=ridge(x,2.1+f*1.3,.42-f*.13)-.02;
        vec3 m=mix(mix(hor(),vec3(.09,.05,.22),.45+f*.22),mix(hor(),vec3(.30,.12,.34),.35+f*.27),N); c=mix(c,m,smoothstep(.004,-.004,y-h));}
      c=mix(c,mix(vec3(.055,.03,.13),vec3(.26,.10,.24),N),smoothstep(.004,-.01,y));
      c*=.62+.38*W; gl_FragColor=vec4(c,1.);
    }` }));
  sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

  /* Дала: жылжып отырған шөп пен жер */
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 160).rotateX(-PI / 2), new THREE.ShaderMaterial({ uniforms: { N: U.N, W: U.W, T: U.T, O: U.O }, transparent: true, toneMapped: false,
    vertexShader: 'varying vec3 w;varying float z;void main(){vec4 a=modelMatrix*vec4(position,1.);w=a.xyz;vec4 b=viewMatrix*a;z=-b.z;gl_Position=projectionMatrix*b;}',
    fragmentShader: `precision highp float;varying vec3 w;varying float z;${PAL}${NOISE}
    void main(){
      vec2 p=vec2(w.x+O,w.z); float a=n2(vec2(p.x*.55,p.y*3.2)),b=n2(vec2(p.x*2.6,p.y*13.)),g=n2(p*.16);
      vec3 lo=mix(vec3(.045,.025,.11),vec3(.24,.085,.20),N),hi=mix(vec3(.17,.08,.22),vec3(.86,.42,.30),N);
      vec3 c=mix(lo,hi,a*a*.55+b*b*.35*exp(-z*.05)+g*.22-.08);
      float d=length(vec2(w.x*.55,w.z)); c+=vec3(1.,.52,.20)*exp(-d*.62)*.42*W*(1.-N*.6); c*=1.-.62*exp(-dot(w.xz*vec2(.42,1.35),w.xz*vec2(.42,1.35))*.55);
      c=mix(c,mix(vec3(.055,.03,.13),vec3(.26,.10,.24),N),smoothstep(16.,60.,z)); c*=.62+.38*W; gl_FragColor=vec4(c,1.);
    }` })); ground.position.y = .02; scene.add(ground);

  const horse = tulpar(THREE); scene.add(horse.root);

  /* Жарқылдар */
  const tex = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const dotT = tex(128, (c, n) => { const g = c.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); [[0, 1], [.12, .75], [.35, .22], [.7, .04], [1, 0]].forEach(([a, o]) => g.addColorStop(a, `rgba(255,255,255,${o})`)); c.fillStyle = g; c.fillRect(0, 0, n, n); });
  const sprite = (map, color) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); s.visible = false; scene.add(s); return s; };
  const eyeG = [sprite(dotT, '#7FF0FF'), sprite(dotT, '#7FF0FF')], heartG = sprite(dotT, '#FF9A3C'), hit = sprite(dotT, '#FFE0A0'); heartG.material.depthTest = false;
  const bolts = [0, 1, 2].map(() => tex(256, (c, n) => { c.lineCap = 'round'; c.lineJoin = 'round'; const go = (x, y, X, Y, w, d) => { let pts = [[x, y], [X, Y]]; for (let k = 0; k < 5; k++) { const o = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); o.push(a, [(a[0] + b[0]) / 2 + (random() - .5) * L * .5, (a[1] + b[1]) / 2 + (random() - .5) * L * .5]); } o.push(pts.at(-1)); pts = o; } [[w * 5, 'rgba(110,170,255,.25)'], [w * 2, 'rgba(150,220,255,.6)'], [w, '#fff']].forEach(([l, s]) => { c.lineWidth = l; c.strokeStyle = s; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.stroke(); }); if (d) [.3, .55, .75].forEach((k) => { const p = pts[Math.floor(k * pts.length)]; go(p[0], p[1], p[0] + (random() - .5) * n * .5, p[1] + random() * n * .3, w * .6, 0); }); }; go(n * .5, n * .06, n * (.35 + random() * .3), n * .94, 3, 1); }));
  const arcs = [0, 1, 2, 3].map((i) => sprite(bolts[i % 3], '#CFE9FF')); let arcT = 0, arcAt = null, arcR = 1, arcN = 0;

  // Ұшқындар: бір қойма
  const N = 260, pp = new Float32Array(N * 3), pc = new Float32Array(N * 3), pv = Array.from({ length: N }, () => ({ l: 0, x: 0, y: 0, z: 0, d: 1, c: [1, .7, .3] })); let pi = 0; pp.fill(-99);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('color', new THREE.BufferAttribute(pc, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ map: dotT, size: .22, vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); pts.frustumCulled = false; scene.add(pts);
  const spark = (p, x, y, z, d = .7, c = [1, .62, .22]) => { const i = pi = (pi + 1) % N; pp.set([p.x, p.y, p.z], i * 3); Object.assign(pv[i], { l: d, d, x, y, z, c }); };
  const V = new THREE.Vector3(), at = (o) => o.getWorldPosition(V);
  flash = (id) => { const o = { eye: horse.spots.eye, heart: horse.spots.heart, knee: horse.spots.knee, leg: horse.spots.knee, hoof: horse.spots.hoof[0], wing: horse.spots.wing }[id]; arcAt = o; arcR = id === 'wing' || id === 'leg' ? 1.5 : .8; arcT = calm ? 0 : .5; const p = at(o).clone(); for (let i = 0; i < 26 && !calm; i++) spark(p, (random() - .5) * 5, random() * 4, random() * 3, .5 + random() * .5); };

  /* Кадр */
  const S = { ...flatten(K.hero), wake: 0 }, m = [0, 0], mt = [0, 0]; let last = 0, raf = 0, W = 0, Hh = 0, dpr = min(devicePixelRatio || 1, 2), slow = 16, seen = 0, wakeV = 0, first = true;
  function flatten(k) { return { cx: k.cam[0], cy: k.cam[1], cz: k.cam[2], ax: k.at[0], ay: k.at[1], az: k.at[2], fit: k.fit, run: k.run, heart: k.heart, wing: k.wing, sky: k.sky, lift: k.lift }; }
  function size() { const w = innerWidth, h = max(innerHeight, cv.clientHeight); if (w !== W || h !== Hh) { W = w; Hh = h; R.setPixelRatio(dpr); R.setSize(w, h, false); cam.aspect = w / h; } }
  function frame(now) {
    raf = 0; if (document.hidden) return;
    const raw = now - last, dt = last ? min(.05, raw / 1000) : .016; if (last && raw < 400) { slow = slow * .92 + raw * .08; if (++seen > 40 && slow > 30 && dpr > .8) { dpr *= .82; seen = 0; slow = 16; W = 0; } } last = now;
    size(); step(calm ? 0 : dt); R.render(scene, cam);
    if (first) { first = false; document.body.classList.add('ready'); }
    if (!calm) raf = requestAnimationFrame(frame);
  }
  const L = secs.map((s) => flatten(s.k));
  function step(dt) {
    const p = calm ? Math.round(pos) : pos, i = min(L.length - 2, Math.floor(p)), k = ease(clamp(p - i)), g = calm || !dt ? 1 : 1 - exp(-dt * 5.5);
    for (const q in L[0]) S[q] += (L[i][q] + (L[i + 1][q] - L[i][q]) * k - S[q]) * g;
    // Ояну: мотор, ток, көз, бас көтеру
    if (awake && wokeAt >= 0 && wokeAt < 9) wokeAt += dt; const t = wokeAt;
    const tw = !awake ? 0 : t >= 9 || t > 3.4 ? 1 : t < 2.2 ? .16 * clamp(t / 1.2) * (.6 + .4 * sin(t * 47)) : ease(clamp((t - 2.2) / 1.2)); wakeV += (tw - wakeV) * (calm ? 1 : 1 - exp(-dt * 14));
    if (awake && t > 1.2 && t < 2.25) { arcT = .2; arcAt = horse.spots.heart; arcR = 2.3; }
    horse.set({ wake: wakeV, run: S.run * wakeV, heart: S.heart * wakeV, wing: S.wing * wakeV }); horse.tick(dt);
    const shake = awake && t < 2.4 ? sin(t * 90) * .018 * clamp(t * 2) : 0; horse.root.position.set(shake, 0, 0); ground.position.y = .02 - S.lift;

    U.T.value += dt; U.O.value += dt * S.run * wakeV * 13; U.N.value = S.sky; U.W.value = wakeV;
    scene.environmentIntensity = .24 + .85 * wakeV; key.intensity = .3 + 2 * wakeV + S.sky; rim.intensity = 2.2 - S.sky;

    // Камера: тік экранда ат жоғарғы бөлікте, кең экранда оң жақта тұрады
    m[0] += (mt[0] - m[0]) * g * .5; m[1] += (mt[1] - m[1]) * g * .5;
    const wide = W >= 900 && W >= Hh, D = Math.hypot(S.cx - S.ax, S.cy - S.ay, S.cz - S.az), th = tan(16 * PI / 180), use = wide ? .72 : 1, f = max(1, S.fit / (D * th * cam.aspect * use)), ang = m[0] * .1, dx = S.cx - S.ax, dz = S.cz - S.az;
    cam.position.set(S.ax + (dx * cos(ang) + dz * sin(ang)) * f, max(.3 - S.lift, S.ay + (S.cy - S.ay) * f - m[1] * .3), S.az + (dz * cos(ang) - dx * sin(ang)) * f); cam.lookAt(S.ax, S.ay, S.az);
    cam.setViewOffset(W, Hh, wide ? -W * .19 : 0, wide ? 0 : Hh * .17, W, Hh); cam.updateMatrixWorld();
    // Көкжиек пен шаңырақтың экрандағы орны
    cam.getWorldDirection(V); const yaw = Math.atan2(V.x, -V.z), fl = Math.hypot(V.x, V.z) || 1; V.set(cam.position.x + V.x / fl * 900, cam.position.y, cam.position.z + V.z / fl * 900).project(cam); U.H.value = V.y; U.A.value = cam.aspect; U.Z.value = 1; U.Y.value = yaw * 1.7;
    V.set(cam.position.x - 40 * (1 - S.sky), cam.position.y + 250, cam.position.z - 900).project(cam); U.S.value.set(V.x, V.y);

    // Жарық дақтары
    const fl2 = .9 + .1 * sin(U.T.value * 9);
    horse.spots && [horse.spots.eye, horse.spots.eye2].forEach((o, j) => { eyeG[j].visible = wakeV > .05; eyeG[j].position.copy(at(o)); eyeG[j].scale.setScalar(.5 * wakeV * fl2); eyeG[j].material.opacity = .8; });
    heartG.visible = wakeV > .05; heartG.position.copy(at(horse.spots.heart)); heartG.scale.setScalar((1.1 + S.heart * 1.5) * wakeV * fl2); heartG.material.opacity = .34 + .22 * S.heart;
    arcT = max(0, arcT - dt); arcN += dt;
    arcs.forEach((s, j) => { s.visible = arcT > 0 && random() > .35; if (s.visible && arcAt) { const o = at(arcAt); s.position.set(o.x + (random() - .5) * arcR * 1.3, o.y + (random() - .5) * arcR, o.z + .25); s.scale.setScalar(arcR * (.6 + random() * .7)); s.material.rotation = random() * 6.3; s.material.map = bolts[(j + Math.floor(arcN * 30)) % 3]; } });
    hit.visible = arcT > 0; if (hit.visible && arcAt) { hit.position.copy(at(arcAt)); hit.scale.setScalar(arcR * 2.6 * clamp(arcT * 3)); }

    // Тұяқтан ұшқын
    if (dt && S.run * wakeV > .5 && S.lift < .3) horse.spots.hoof.forEach((o) => { const q = at(o); if (q.y < .2) for (let j = 0; j < 2; j++) spark(q, -3 - random() * 5, 1 + random() * 2.6, (random() - .3) * 2.4, .3 + random() * .4); });
    if (burst > 0 && dt) { burst -= dt; for (let j = 0; j < 5; j++) spark(V.set((random() - .5) * 7, 1 + random() * 4, (random() - .5) * 3), (random() - .5) * 4 - 2, 1 + random() * 3, random() * 2, .9 + random() * .8, random() < .5 ? [1, .8, .35] : [.55, .9, 1]); }
    pv.forEach((q, j) => { if (q.l <= 0) return; q.l -= dt; q.y -= 7 * dt; const a = j * 3; pp[a] += q.x * dt; pp[a + 1] += q.y * dt; pp[a + 2] += q.z * dt; const e = max(0, q.l / q.d); pc.set(q.c.map((x) => x * e), a); if (q.l <= 0) pp[a + 1] = -99; }); pg.attributes.position.needsUpdate = pg.attributes.color.needsUpdate = true;
  }
  const go = () => { if (!raf && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
  document.addEventListener('visibilitychange', go); addEventListener('resize', go); if (calm) addEventListener('scroll', go, { passive: true });
  if (calm) $('[data-oyat]').addEventListener('click', go);
  if (matchMedia('(pointer: fine)').matches) addEventListener('pointermove', (e) => { mt[0] = e.clientX / innerWidth * 2 - 1; mt[1] = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 1; }); cv.addEventListener('webglcontextrestored', () => location.reload());
  // Шейдерлер алдын ала дайындалады, бірінші кадр кідірмейді
  size(); step(0); (R.compileAsync ? R.compileAsync(scene, cam) : Promise.resolve()).catch(() => {}).then(go);
  window.TULPAR = { S, get info() { return { calls: R.info.render.calls, tri: R.info.render.triangles, dpr, slow: Math.round(slow), wake: +wakeV.toFixed(2), pos: +pos.toFixed(2), done, shown }; } };
}

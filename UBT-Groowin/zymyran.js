/*
  «Байқоңыр»: батырма басылады, зымыран өзі ұшады. Бүкіл көрініс t уақытының функциясы (t = 0 батырма басылған сәт),
  сондықтан тоқтату, кез келген кезеңге өту және сынақтағы ZYMYRAN.seek(t) дәл бірдей кадр береді.
    0–10 кері санақ (7-де тұтану) · T[0]… алты тақырып · END орбита
  Алғашқы екі кезеңде экрандағы v мен h зымыранды қозғап тұрған формуланың өзінен шығады: v = 8t, h = 4t².
  Модельдер zymyran3d.js, шейдерлер zymyran-gl.js, дыбыс sound.js.
*/
import * as THREE from '../platform/vendor/three.module.min.js';
import { zymyran, alan, orda } from './zymyran3d.js?v=6';
import * as GL from './zymyran-gl.js?v=6';

const $ = (s, r = document) => r.querySelector(s), { min, max, exp, sin, cos, PI, tan, abs, floor, hypot, asin } = Math, snd = window.UBT.sound;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

const UP = 10, IGN = 7, T = [10.7, 15.4, 21, 26.6, 32.2, 37.8], END = 43.6, A = 8;
const SEP = T[2] + .7, CUT = T[3] + .5, DROP = CUT + .7, FAIR = CUT + 1.7, FREE = CUT + 2.9;
const CAPS = [
  ['Теңүдемелі қозғалыс', 'Үдеу тұрақты: 8 м/с². Әр секунд сайын жылдамдық 8 м/с-қа артады, ал биіктік барған сайын тезірек өседі.'],
  ['Жылдамдық және графиктер', 'Осы ұшудың жылдамдық графигі. Сызық неғұрлым тік болса, үдеу соғұрлым үлкен. Астындағы аудан жүрілген жолға тең.'],
  ['Лақтырылған дене', 'Бөлінген сатылар бірден құламайды. Инерциямен жоғары әрі алға ұшады, содан кейін ғана төмен түседі.'],
  ['Еркін түсу', 'Қозғалтқыш сөнді. Енді бәріне тек ауырлық күші әсер етеді, сондықтан кеме ішіндегі заттар салмақсыз қалқиды.'],
  ['Шеңбер бойымен қозғалыс', 'Кеме Жерді шамамен 90 минутта бір айналады. Жылдамдығының модулі өзгермейді, ал бағыты үздіксіз бұрылып отырады.'],
  ['Салыстырмалы қозғалыс', 'Кеме де, станция да секундына 7 км-ден астам ұшып барады. Жылдамдықтары бірдей, сондықтан бір-біріне қарағанда қозғалмайды.'],
];

/* ---------- Ұшу: уақыттан күйге ---------- */
const simT = (t) => { const x = max(0, t - UP), u = clamp((t - T[1]) / (T[2] - T[1])); return x + 50 * u * u; };       // екінші кезеңде уақыт жылдамдатылған
const height = (t) => { const s = simT(min(t, T[2])), h = A / 2 * s * s; return t <= T[2] ? h : exp(mix(Math.log(h), Math.log(230e3), sm(T[2] - 2.6, T[4] + 2.6, t) * 1.0 - sm(T[2] - 2.6, T[4] + 2.6, T[2]))); };
const pitch = (t) => .38 * sm(16.5, T[2], t) + .5 * sm(T[2], T[3], t) + .69 * sm(T[3], T[4], t);
function state(t, awake) {
  if (!awake) t = 0;
  const h = height(t), vac = sm(9, 42, h / 1000), pw = t < IGN ? 0 : t < 8.4 ? sm(IGN, 8.4, t) * .75 : t < CUT ? mix(.75, 1, sm(9.4, 10, t)) : 1 - sm(CUT, CUT + .35, t);
  return { t, h, vac, pw, bpw: t < SEP - .25 ? pw : 0, pitch: pitch(t), petal: sm(3.1, 6.2, t), light: awake ? 1 : .82, F: mix(14, 27.6, sm(DROP, FREE + .6, t)), wing: sm(FREE + .5, T[4] - .5, t) };
}

/* ---------- Мәтін, санағыш, дыбыс ---------- */
const body = document.body, san = $('.san'), num = $('b', san), cap = $('.cap'), cnt = $('.count'), yol = $('.yol'), segs = [], tel = $('.tele'), graf = $('.graf');
$('.snd-slot').innerHTML = snd.button();
$('.yol ol').innerHTML = CAPS.map((c, i) => `<li><button type="button" data-k="${i}" aria-label="${i + 1}-кезең: ${c[0]}"><i></i></button></li>`).join(''); document.querySelectorAll('.yol i').forEach((x) => segs.push(x));
const PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.4"/><rect x="13.5" y="5" width="4" height="14" rx="1.4"/></svg>', PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6c0 .8.9 1.3 1.6.8l9.6-6.8c.6-.4.6-1.2 0-1.6L9.6 4.4C8.9 3.9 8 4.400 8 5.200z"/></svg>';
let t = 0, awake = false, play = true, ph = -2, shown = 0, stopCount = () => {}, flash = 0;
const pb = $('[data-pause]'); const icon = () => { pb.innerHTML = play ? PAUSE : PLAY; pb.setAttribute('aria-label', play ? 'Тоқтата тұру' : 'Жалғастыру'); };
icon(); play = false;
const COUNT = ['Кері санақ басталды', '', '', 'Тіреуіштер ашылып жатыр', '', '', '', 'Қозғалтқыш іске қосылды', '', ''];
const HOLD = [13.3, 19.8, 23.4, 30.6, 35, 41, 47];   // қозғалыс азайтылғанда көрсетілетін қозғалмайтын кадрлар

const EV = [[1.2, 'toggle', .8], [1.9, 'toggle', .6], [3.1, 'clamp', 1], [5.9, 'clamp', .5], [IGN - .1, 'ignite', 1], [SEP - .05, 'sep', 1], [DROP, 'sep', .7], [FAIR, 'sep', .45], [FREE, 'toggle', .6], [END + .3, 'fanfare', 1]];
for (let i = 0; i < 10; i++) EV.push([i + .02, 'pip', i / 9]);

function phase(n, jump) { // n: -1 кері санақ, 0..5 тақырып, 6 соңы
  if (n === ph) return; ph = n; stopCount();
  body.dataset.s = n < 0 ? 'count' : n > 5 ? 'end' : 'fly'; $('.hero').hidden = true; cnt.hidden = n >= 0; cap.hidden = n < 0 || n > 5; $('.end').hidden = n < 6; yol.hidden = n < 0 || n > 5; san.hidden = n < 0;
  if (n < 0) { shown = 0; return; }
  if (n < 6) { $('h2', cap).textContent = CAPS[n][0]; $('.txt p', cap).textContent = CAPS[n][1]; cap.classList.remove('in'); void cap.offsetWidth; cap.classList.add('in'); tel.hidden = n > 1; graf.toggleAttribute('hidden', n !== 1); }
  const to = min(6, n + 1) * 40; if (to === shown) return;
  stopCount = snd.count(jump && to < shown ? to : shown, to, (n + 1) / 6, (x) => { shown = x; num.textContent = x; if (x === to) { san.classList.remove('bump'); void san.offsetWidth; san.classList.add('bump'); } }, 900);
}
const phaseOf = (x) => (x < T[0] ? -1 : x >= END ? 6 : T.findLastIndex((y) => x >= y));
let beat = -1;
function hud() {
  if (ph === -1) { const n = min(9, floor(t)); if (n !== beat) { beat = n; $('output', cnt).textContent = t >= UP ? '' : 10 - n; if (COUNT[n]) $('p', cnt).textContent = COUNT[n]; cnt.classList.remove('beat'); void cnt.offsetWidth; cnt.classList.add('beat'); } if (t >= UP && beat !== 99) { beat = 99; $('output', cnt).textContent = '0'; $('p', cnt).textContent = 'Ұшты!'; } }
  if (ph === 0 || ph === 1) { const s = simT(t), h = A / 2 * s * s, km = h >= 1000; $('[data-t]').textContent = s < 10 ? s.toFixed(1).replace('.', ',') : floor(s); $('[data-v]').textContent = Math.round(A * s); $('[data-h]').textContent = km ? (h / 1000).toFixed(1).replace('.', ',') : Math.round(h); $('[data-hu]').textContent = km ? 'км' : 'м';
    if (ph === 1) { const k = s / simT(T[2]), x = 22 + 184 * k, y = 88 - 74 * k; $('.ln').setAttribute('d', `M22 88L${x} ${y}`); $('.ar').setAttribute('d', `M22 88L${x} ${y}V88z`); $('circle', graf).setAttribute('cx', x); $('circle', graf).setAttribute('cy', y); } }
  if (ph >= 0 && ph < 6) segs.forEach((x, i) => { const a = T[i], b = T[i + 1] || END; x.style.setProperty('--k', clamp((t - a) / (b - a)).toFixed(3)); });
}
function advance(dt) {
  const a = t; t += dt; for (const [x, id, k] of EV) if (x >= a && x < t) { snd.play(id, k); if (id === 'ignite') flash = 1; }
  phase(phaseOf(t)); if (t > END && t - dt <= END) play = true;
}
const mute = () => snd.engine(0);
function toPhase(i, jump = true) { t = calm ? HOLD[i] : (T[i] || END) + .01; held = 0; phase(i, jump); hud(); kick(); }
let held = 0;
function launch() { awake = true; play = true; ph = -2; beat = -1; held = 0; snd.unlock(); icon(); if (calm) { toPhase(0, false); return; } t = 0; snd.play('toggle'); snd.hum(true); phase(-1); $('main').focus({ preventScroll: true }); hud(); kick(); }
// Сахна дайындалып жатқанда (немесе осы файл әлі жүктелмей тұрғанда, window.USH) басылса, ұшу дайын болған сәтте басталады
let warming = true, want = false, gone = false;
function ush() { if (gone) return; $('[data-ush]').classList.add('on'); snd.unlock(); if (!R) { gone = awake = true; phase(6); } else if (warming) want = true; else { gone = true; setTimeout(launch, calm ? 0 : 160); } }
$('[data-ush]').onclick = ush;
$('[data-again]').onclick = () => { shown = 0; num.textContent = 0; if (R) launch(); else phase(6); };
pb.onclick = () => { play = !play; icon(); if (!play) mute(); kick(); };
yol.addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) { play = true; icon(); toPhase(+b.dataset.k); } });
document.querySelectorAll('.skip, .go').forEach((a) => a.addEventListener('click', () => { mute(); try { localStorage.setItem('ubt-zymyran', '1'); } catch (e) { /* жеке режим */ } }));
addEventListener('pagehide', mute); document.addEventListener('ubt-sound', () => { if (!snd.on) mute(); });

let kick = () => {};
const cv = $('#sahna'); let R = null; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance', depth: false, stencil: false }); } catch (e) { R = null; }
if (R) document.fonts.load('900 200px Alegreya', 'ҰБТ').catch(() => {}).then(start); else flat();
if (window.USH) ush();

function flat() { // WebGL жоқ: сурет пен мәтін қалады
  cv.remove(); body.classList.add('flat'); body.insertAdjacentHTML('afterbegin', '<svg class="flat-art" viewBox="0 0 120 300" aria-hidden="true"><path fill="#FFB24A" d="M44 214h32l-9 40-7 40-7-40z"/><path fill="#FFF0B8" d="M52 214h16l-8 44z"/><path fill="#E2A33A" d="M46 172 22 216h18zM74 172l24 44H80z"/><path fill="#F1E9DA" d="M60 6c12 16 18 34 18 58v150H42V64c0-24 6-42 18-58z"/><path fill="#C8432F" d="M60 6c7 9 12 19 15 30H45C48 25 53 15 60 6z"/><path fill="#2B2070" d="M42 92h36v26H42zM42 196h36v18H42z"/><circle cx="60" cy="66" r="9" fill="#2B2070" stroke="#E2A33A" stroke-width="4"/><path fill="none" stroke="#E2A33A" stroke-width="3" d="M60 114V98m0 0c-6-8-14-2-10 4m10-4c6-8 14-2 10 4"/></svg>');
}

function start() {
  R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.info.autoReset = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, .5, 6000), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), col = (c, k = 1) => new THREE.Color(c).multiplyScalar(k);
  const FX = GL.post(THREE, R), sky = GL.sky(THREE); scene.add(sky.mesh);

  /* Металда шағылатын орта: екі түрі, жер мен орбита */
  const envOf = (st, boxes) => { const e = new THREE.Scene(), g = new THREE.SphereGeometry(20, 32, 24), a = g.attributes.position, c = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { const y = a.getY(i) / 20; let k = 1; while (k < st.length - 1 && y > st[k][0]) k++; const p = st[k - 1], q = st[k], C = col(p[1], p[2]).lerp(col(q[1], q[2]), clamp((y - p[0]) / (q[0] - p[0]))); c.set([C.r, C.g, C.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); e.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }))); boxes.forEach(([c2, k, x, y, z, w, h, d]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: col(c2, k) })); m.position.set(x, y, z); e.add(m); }); const pm = new THREE.PMREMGenerator(R), t2 = pm.fromScene(e, .02).texture; pm.dispose(); return t2; };
  const env0 = envOf([[-1, '#0B0708', 1], [-.05, '#3A2018', 1], [.02, '#E07A3E', 1.2], [.14, '#6B4A8E', .7], [.5, '#1C2358', .6], [1, '#0B0F30', .6]], [['#FFD9A0', 14, 12, 7, 9, 3, 2, 2], ['#FFD9A0', 14, -12, 8, 6, 3, 2, 2], ['#8CA0FF', 1.6, -8, 6, -12, 6, 9, .4]]);
  const env1 = envOf([[-1, '#4E8FE0', 1.5], [-.25, '#9CC4F5', 1.4], [-.12, '#DDEBFF', 1.2], [-.08, '#0A1430', .6], [.2, '#02030A', 1], [1, '#02030A', 1]], [['#FFF2DC', 46, 12, 9, 6, 2.4, 2.4, 2.4], ['#C9D8FF', 1.4, -13, 3, 5, .4, 12, 7]]);

  const sunL = new THREE.DirectionalLight('#fff', 0), fill = new THREE.HemisphereLight('#7F8CFF', '#3A2418', .3), fire = new THREE.PointLight('#FF7A2C', 0, 0, 1.55), fl = [0, 1].map(() => new THREE.SpotLight('#FFE3B4', 0, 0, .5, .6, 1.1));
  sunL.castShadow = true; sunL.shadow.mapSize.set(1024, 1024); Object.assign(sunL.shadow.camera, { left: -16, right: 16, top: 24, bottom: -20, near: 1, far: 160 }); sunL.shadow.bias = -.0008; sunL.shadow.normalBias = .05;
  scene.add(sunL, sunL.target, fill, fire, ...fl, ...fl.map((x) => x.target));

  const Z = zymyran(THREE), G = alan(THREE), O = orda(THREE); scene.add(Z.root, G.root, O.root); O.root.scale.setScalar(.92);
  const coneM = GL.cone(THREE); G.lamps.forEach((l, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 9, 46, 28, 1, true).rotateX(-PI / 2).translate(0, 0, 25), coneM); m.renderOrder = 3; m.visible = i % 2 === 0; l.add(m); });

  // Дала шөбі: бірінші кадрдың алдыңғы қатары
  const grass = (() => { const n = 2600, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, -.55, .55, 0, .55, .55, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]); const a = new Float32Array(n * 4); let s = 9; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < n; i++) { const d = 3.5 + 26 * Math.pow(r(), 1.3), q = (r() - .5) * 1.25; a.set([sin(q) * d, -cos(q) * d, .32 + r() * .55, r()], i * 4); } g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    const u = { uT: { value: 0 }, uL: { value: 0 }, uW: { value: 0 } }, m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: 'attribute vec4 a;uniform float uT,uW;varying float y,s;void main(){y=position.y;s=a.w;float h=a.z,b=(sin(uT*1.6+a.x*.7+a.y*.4+a.w*4.)*.10+.16*(a.w-.5)+uW*(.55+.2*sin(uT*17.+a.x*3.)))*y*y;vec3 p=vec3(a.x+position.x*.013*(1.+a.w)+b,y*h*(1.-uW*.3),a.y+uW*y*.3);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'precision highp float;uniform float uL;varying float y,s;void main(){vec3 c=mix(vec3(.010,.007,.012),vec3(.085,.055,.040),y*y)*(.5+s);c+=vec3(1.,.42,.12)*uL*y*(.05+.1*s);gl_FragColor=vec4(c,1.);}' })); m.frustumCulled = false; scene.add(m); return { m, u }; })();

  // Орбита сызығы: артта қалғаны жарық, алдағысы үзік
  const OR = 420, orb = new THREE.Mesh(new THREE.TorusGeometry(OR, .16, 6, 400, PI * 1.2).rotateZ(-PI * .1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying float a;void main(){a=atan(position.y,position.x);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'precision highp float;uniform float k;varying float a;void main(){float d=a-1.5708;float past=smoothstep(0.,.004,d)*exp(-d*1.7),next=step(d,-.006)*step(.5,fract(a*46.))*exp(d*2.2)*.55;gl_FragColor=vec4(vec3(1.,.72,.26)*(past*2.6+next)*k,1.);}' })); orb.frustumCulled = false; orb.renderOrder = 2; scene.add(orb);

  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 1], [.08, .7], [.25, .2], [.6, .03], [1, 0]].forEach(([a, o]) => g.addColorStop(a, `rgba(255,255,255,${o})`)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const spr = (c) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: c, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.renderOrder = 7; scene.add(s); return s; };
  const glow = spr(col('#FF9A48', 3)), lampG = G.lamps.map(() => spr(col('#FFD9A0', 2.4))), beacG = G.beacons.map(() => spr(col('#FF2A18', 3)));

  const NS = 330, SM = GL.smoke(THREE, GL.puffs(THREE, R), NS), FL = GL.flame(THREE, 5), TR = GL.trail(THREE); scene.add(SM.mesh, FL.mesh, TR.mesh);
  // Бөлшектердің тұрақты кездейсоқ сандары
  const RN = new Float32Array(NS * 6); { let s = 77; for (let i = 0; i < RN.length; i++) { s = (s * 48271) % 2147483647; RN[i] = s / 2147483647; } }
  const buf = Array.from({ length: NS }, () => new Float32Array(9));

  function smokeAt(S, now, lod) { // түтіннің барлық шумағы: орны, өлшемі, тығыздығы
    let n = 0; const tt = S.t, h = S.h, C = cam.position; const put = (x, y, z, s, a, kind, rot) => { const b = buf[n]; b[0] = x; b[1] = y; b[2] = z; b[3] = s; b[4] = rot; b[5] = a; b[6] = kind; b[7] = 0; b[8] = -((x - C.x) ** 2 + (y - C.y) ** 2 + (z - C.z) ** 2); n++; };
    if (h < 6000 && tt > IGN && tt < 24) {
      const N1 = floor(150 * lod); for (let i = 0; i < N1; i++) { const r = i * 6, b = IGN + .15 + i / N1 * 5.4, a = tt - b; if (a < 0) continue; const side = i % 3 ? -.72 + (RN[r] < .5 ? 0 : PI) + (RN[r + 1] - .5) * .9 : -.72 - RN[r] * PI, far = (26 + 62 * RN[r + 2]) * (1 - exp(-a * (.55 + .5 * RN[r + 3]))), s = 2.6 + 15 * (1 - exp(-a * .42)) * (.6 + .7 * RN[r + 4]); put(cos(side) * (5 + far), -h - 1.5 + s * .62 + a * (.5 + 2.4 * RN[r + 5]) * (1 + a * .06), sin(side) * (5 + far) * .92, s, sm(0, .25, a) * (.96 - .055 * a), i % 4, RN[r + 3] * 6.3 + a * .07 * (i % 2 ? 1 : -1)); }
      const N2 = floor(110 * lod); for (let i = 0; i < N2; i++) { const r = (i + 150) * 6, b = UP + .25 + Math.sqrt(i / N2) * 5.2, a = tt - b; if (a < 0) continue; const hb = height(b), s = 2.6 + 7 * (1 - exp(-a * .55)) * (.6 + .8 * RN[r + 1]), q = RN[r] * 6.283, w = (1 + 5 * (1 - exp(-a * .7))) * RN[r + 2]; put(cos(q) * w + a * .8, max(hb - 9 - 15 * (1 - exp(-a * 1.6)) * RN[r + 3], -1 + s * .4) - h, sin(q) * w, s, sm(0, .3, a) * (.62 - .03 * a), i % 4, RN[r + 4] * 6.3 + a * .1); }
    }
    if (tt < 13 && n < NS - 50) for (let i = 0; i < 46; i++) { const r = (i + 262) * 6, p = (now * (.17 + .08 * RN[r]) + RN[r + 1]) % 1, src = [[1.6, 17.5], [-1.5, 9], [1.4, 3.4], [-1.6, 23]][i % 4], z = (RN[r + 3] - .5) * 2.2, s = .28 + 2.5 * p; put(src[0] * (1 + p * .6) + p * p * 7, src[1] - p * 3.2 + h * 0 + (RN[r + 2] - .5) * 1.1, z + p * 1.5, s, .34 * sm(0, .12, p) * (1 - p) * (1 - sm(10.4, 12.5, tt)), i % 4, RN[r + 4] * 6.3 + p); }
    if (tt > UP && tt < 13.4) for (let i = 0; i < 70 && n < NS; i++) { const r = i * 6, b = UP - .3 + RN[r] * 1.6, a = tt - b; if (a < 0 || a > 1.6) continue; const q = RN[r + 1] * 6.283; put(cos(q) * (1.6 + a * .7), 6 + RN[r + 2] * 17 - .5 * 15 * a * a, sin(q) * (1.6 + a * .7), .07 + .1 * RN[r + 3], 1, i % 4, a * 9 * RN[r + 4]); } // қырау сынықтары
    [[SEP, 5.5, 12], [DROP, 19.6, 9], [FAIR, 27, 8]].forEach(([b, y, k], j) => { const a = tt - b; if (a > 0 && a < 2.4) for (let i = 0; i < k * 2 && n < NS; i++) { const r = (i + j * 30) * 6, q = RN[r] * 6.283, d = (1.6 + a * (4 + 9 * RN[r + 1])), P = local(S, cos(q) * d, y + (RN[r + 2] - .5) * 3 * (1 + a), sin(q) * d); put(P.x, P.y, P.z, .5 + a * 2.2, .5 * exp(-a * 2.1), i % 4, RN[r + 3] * 6); } });
    const l = buf.slice(0, n).sort((p, q) => p[8] - q[8]); for (let i = 0; i < n; i++) { const b = l[i], j = i * 4; SM.a.array[j] = b[0]; SM.a.array[j + 1] = b[1]; SM.a.array[j + 2] = b[2]; SM.a.array[j + 3] = b[3]; SM.b.array[j] = b[4]; SM.b.array[j + 1] = b[5]; SM.b.array[j + 2] = b[6]; } SM.a.needsUpdate = SM.b.needsUpdate = true; SM.g.instanceCount = n;
  }
  const LP = V(); const local = (S, x, y, z) => { const c = cos(S.pitch), s = sin(S.pitch), Y = y - S.F; return LP.set(x * c + Y * s, S.F + Y * c - x * s, z); };

  /* Камера: әр кадрдың бағыты (az, el), нысанасы, экранға сыюы керек жартылай ені мен биіктігі */
  function shot(S, now) {
    const q = S.t, h = S.h, o = { az: .44, el: -.04, x: 0, y: 0, z: 0, hw: 8, hh: 20, gy: null, fov: 34, sun: [PI + .62, -4.4], ev: 1.15, env: 0, alt: null, star: 1, roll: 0, cloud: 1 };
    if (q < 3) { Object.assign(o, { az: .44 + .02 * q + (awake ? 0 : .03 * sin(now * .13)), y: 17, hh: 20.5 - q * .7, hw: 7.5, gy: 1.7 }); }
    else if (q < 6.6) { const k = (q - 3) / 3.6; Object.assign(o, { az: 1.02 - .5 * k, el: .1 - .06 * k, y: 15 + 5 * k, hh: 13.5, hw: 9.5 }); }
    else if (q < 12) { const k = q - 6.6; Object.assign(o, { az: .72 - k * .02, y: 5.4 + max(0, h * .8), hh: 8.6 + k * .3 + max(0, q - UP) * 5, hw: 7.6, gy: 1.8, fov: 40 }); }
    else if (q < T[1]) { const k = (q - 12) / (T[1] - 12); Object.assign(o, { az: -.5 - .06 * k, y: h + 6 - 5 * k, hh: 26 + 4 * k, hw: 13, gy: 2.4, fov: 30, sun: [PI - .75, -3.9] }); }
    else if (q < T[2]) { const k = sm(T[1], T[2], q); Object.assign(o, { az: .75 - 1.35 * k, el: mix(-.26, .22, k), y: S.F - mix(-1, 3, k), hh: 24, hw: 12, sun: [PI + .1 + .5 * k, mix(-2.6, 7, k)], ev: mix(1, .72, k) }); }
    else if (q < T[3]) { const k = (q - T[2]) / (T[3] - T[2]); Object.assign(o, { az: -.6 - .35 * k, el: mix(.22, .30, k), x: -2.5, y: S.F - 4, hh: 21 + 3 * k, hw: 14, sun: [mix(PI + .6, PI * .5 + .7, k), mix(7, 20, k)], ev: mix(.72, .6, k) }); }
    else if (q < T[4]) { const k = (q - T[3]) / (T[4] - T[3]); Object.assign(o, { az: mix(.95, .42, k), el: mix(.42, .12, k), y: S.F - (1 - k) * 2, hh: mix(15, 6.8, sm(0, .85, k)), hw: mix(15.5, 8.6, sm(0, .85, k)), sun: [1.35, 27], ev: mix(.5, .56, k), env: 1 }); }
    else if (q < T[5]) { const k = (q - T[4]) / (T[5] - T[4]); Object.assign(o, { az: .5 - .3 * k, el: .46 - .05 * k, x: 3, y: S.F - 4, hh: 24, hw: 20, sun: [mix(1.6, 2.3, k), 20], ev: .55, env: 1, alt: 1000 }); }
    else if (q < END) { const k = (q - T[5]) / (END - T[5]); Object.assign(o, { az: -.42 + .16 * k, el: .21, x: 6.4, y: S.F + 1.6, z: -8, hh: 15.5, hw: 17, sun: [.9, 30], ev: .58, env: 1, alt: 420 }); }
    else { const k = q - END, wide = W >= 900 && W >= H ? 1.12 : 1, e = 1 - exp(-k * .16); Object.assign(o, { az: .30 - .16 * e + .02 * sin(now * .1), el: .285, x: 6.4, y: S.F + 1.4, z: -8, hh: 16.5 * wide, hw: 17.4, sun: [PI + .30 - .16 * e + .02 * sin(now * .1) - .055, mix(-21, -17.9, 1 - exp(-k * .42))], ev: mix(1.3, .72, sm(0, 4, k)), env: 1, alt: 420 }); }
    return o;
  }

  let W = 0, H = 0, dpr = min(devicePixelRatio || 1, 1.75), lod = 1, slow = 16, seen = 0, tier = 0, now = 0, last = 0, raf = 0, first = true, gset = false; const mo = [0, 0], mt = [0, 0], sunV = V(), dirV = V(), M4 = new THREE.Matrix4(), ax = V();
  function size() { const w = innerWidth, h = innerHeight; if (w === W && h === H) return; W = w; H = h; R.setPixelRatio(dpr); R.setSize(w, h, false); FX.size(R.domElement.width, R.domElement.height); cam.aspect = w / h; gset = false; }
  const sunCol = (el) => { const k = sm(-1, 14, el); return [1, mix(.44, .95, k), mix(.18, .88, k)]; };

  function frame() {
    const S = state(t, awake), o = shot(S, now), tt = S.t, orbit = tt >= T[4], ground = S.h < 1500, vert = W < 900 || W < H;
    // Камера
    const th = tan(o.fov * PI / 360), D = max(o.hh / (th * (vert ? .60 : .9)), o.hw / (th * cam.aspect * (vert ? .94 : .55))), az = o.az + mo[0] * .06, el = o.el + mo[1] * .025; dirV.set(sin(az) * cos(el), sin(el), cos(az) * cos(el));
    const ox = 0, oy = 0; cam.position.set(o.x + ox + dirV.x * D, o.y - (o.gy != null || tt < 6.6 ? S.h : 0) * (tt < 6.6 || tt >= 12 && tt < T[1] ? 0 : 0) + oy + dirV.y * D, o.z + dirV.z * D);
    let ty = o.y; if (tt < T[1]) { ty = o.y - S.h; cam.position.y = o.gy != null ? o.gy - S.h : ty + dirV.y * D; }
    const sh = calm ? 0 : (tt < 13 ? S.pw * (tt < 12 ? .05 : .16) : S.pw * .07 * (1 - S.vac)) + (tt > SEP && tt < SEP + .5 ? .16 : 0); cam.position.x += sin(now * 71) * sh; cam.position.y += sin(now * 87 + 1) * sh; cam.lookAt(o.x + sin(now * 63) * sh * .6, ty, o.z);
    cam.fov = o.fov; cam.setViewOffset(W, H, vert ? 0 : -W * .185, vert ? H * .175 : 0, W, H); cam.updateMatrixWorld();

    // Күн, ауа, жер
    const ea = o.sun[1] * PI / 180; sunV.set(sin(o.sun[0]) * cos(ea), sin(ea), cos(o.sun[0]) * cos(ea)); const alt = o.alt || max(.002, (S.h + cam.position.y) / 1000), dip = -Math.acos(6371 / (6371 + alt)) * 180 / PI, vis = sm(dip - .4, dip + 2.2, o.sun[1]), sc = sunCol(o.sun[1] - dip);
    const su = sky.u; su.uInv.value.multiplyMatrices(M4.extractRotation(cam.matrixWorld), cam.projectionMatrixInverse); su.uSun.value.copy(sunV); su.uAlt.value = alt; su.uT.value = now; su.uPix.value = 2 * th / H / dpr; su.uStar.value = orbit ? .9 : mix(.5, 1, S.vac); su.uOff.value.set(orbit ? 640 + (tt - T[4]) * 26 : 40 + S.h / 1000 * .5, orbit ? 900 : 0); su.uCloud.value = o.cloud;
    const flick = .9 + .1 * sin(now * 47) * sin(now * 31), Fp = S.pw * flick; su.uFire.value.set(-cam.position.x, -S.h - cam.position.y + max(6, S.h * .9), -cam.position.z, Fp * 26 * exp(-S.h / 260));

    // Модельдер
    G.root.visible = ground; G.root.position.y = -S.h; G.petals.forEach((p, i) => { p.rotation.z = mix(.19, -.78, sm(0, 1, clamp(S.petal * 1.15 - i * .05))); });
    G.beacons.forEach((b, i) => { const k = (now * .55 + i * .13) % 1 < .5 ? 1 : .08; beacG[i].visible = ground; beacG[i].position.copy(b.position).setY(b.position.y - S.h); beacG[i].scale.setScalar(5 * k); });
    const li = S.light * (awake && tt < 2.4 && !calm ? (sin(now * 60) > -.3 || tt > 2 ? 1 : .5) : 1); G.lampM.color.setRGB(9 * li, 7.6 * li, 5.4 * li); coneM.uniforms.k.value = .05 * li;
    lampG.forEach((s, i) => { s.visible = ground; if (ground) { G.lamps[i].getWorldPosition(s.position); s.position.y = G.lamps[i].position.y - S.h; s.position.addScaledVector(ax.set(0, 12 - G.lamps[i].position.y, 0).sub(G.lamps[i].position).setY(0).normalize(), 2.4); s.scale.setScalar(9 * li); } });
    Z.root.position.set(0, S.F, 0).sub(ax.set(sin(S.pitch), cos(S.pitch), 0).multiplyScalar(S.F)); Z.root.rotation.z = -S.pitch;
    const a1 = max(0, tt - SEP); Z.boost.forEach((b, i) => { const [x, z] = b.userData.dir, d = 1.9 * a1 + 1.25 * a1 * a1; b.visible = a1 < 7; b.position.set(x * (2.72 + d), -(2.2 * a1 + 2.6 * a1 * a1), z * (2.72 + d)); b.rotation.set(0, -PI / 4 - i * PI / 2, -a1 * .34 - a1 * a1 * .05); b.rotateY(a1 * .25); });
    const a2 = max(0, tt - DROP); Z.core.visible = tt < T[4]; Z.core.position.y = -(1.7 * a2 + 1.5 * a2 * a2); Z.core.rotation.set(a2 * .05, 0, a2 * .035);
    const a3 = max(0, tt - FAIR); Z.fair.forEach((f) => { const k = f.userData.dir; f.visible = tt < T[4]; f.position.set(a3 * .2, a3 * .5 - (a3 > 0 ? 24.9 * 0 : 0), 0); f.rotation.set(k * (a3 * .30 + a3 * a3 * .06), 0, 0); f.position.z = k * (1.5 * a3 + .9 * a3 * a3); f.position.y -= a3 * a3 * .5; });
    const a4 = max(0, tt - FREE); Z.upper.visible = tt < T[4]; Z.upper.position.y = -(1.4 * a4 + 1.3 * a4 * a4); Z.upper.rotation.z = a4 * .04; Z.ship.visible = tt > FAIR - .1;
    Z.wings.forEach(({ w, seg, k }) => { const e = S.wing; w.visible = e > .001; seg[0].rotation.y = -k * (1 - sm(0, .5, e)) * 1.45; seg[1].rotation.y = k * (1 - sm(.25, .75, e)) * 3; seg[2].rotation.y = -k * (1 - sm(.5, 1, e)) * 3; });
    Z.hot.emissiveIntensity = Fp * 2.2;
    const near = tt >= T[5]; O.root.visible = near; if (near) { const a = 1 - sm(T[5], T[5] + 2.2, tt), nod = calm ? 0 : sin(now * .25) * .02; O.root.position.set(13 + a * 19, S.F + 7.6 + a * 2, -20); O.root.rotation.set(.16, .5 + a * .2, nod * .5 - .05); O.sun.forEach((p) => { p.rotation.x = .5; }); }
    orb.visible = orbit && !near; if (orb.visible) { orb.position.set(0, S.F - OR, 0); orb.material.uniforms.k.value = sm(T[4], T[4] + 1.6, tt); }

    // Жарық
    sunL.color.setRGB(...sc); sunL.intensity = orbit || tt > T[2] ? 4.4 * vis : 2.6 * vis; sunL.position.copy(sunV).multiplyScalar(70).add(ax.set(0, S.F, 0)); sunL.target.position.set(0, S.F, 0);
    // Таң алдында көлеңкені прожектор түсіреді
    if (vis < .05) { sunL.position.set(-27, 30 - S.h * .0, 38); sunL.color.set('#FFE0AE'); sunL.intensity = 1.9 * li * exp(-S.h / 60) + .12; }
    const shOn = ground || tt > T[3]; if (sunL.castShadow !== (shOn && tier < 2)) sunL.castShadow = shOn && tier < 2;
    fl[0].position.set(30, 22 - S.h, -26); fl[1].position.set(-34, 14 - S.h, -20); fl.forEach((x) => { x.intensity = 150 * li * exp(-S.h / 90); x.visible = S.h < 500; x.target.position.set(0, 14, 0); });
    fire.position.set(0, tt < UP ? -.5 : -5, 0); fire.intensity = Fp * (1 - S.vac * .8) * 520 * (tt < SEP ? 1 : .3); fire.visible = Fp > .001;
    const dayl = sm(-6, 10, o.sun[1]) * (orbit ? .5 : 1 - S.vac * .6); fill.intensity = .32 + 1.1 * dayl; fill.color.setRGB(.42, .5, 1); fill.groundColor.setRGB(orbit || S.vac > .5 ? .35 : .4, orbit || S.vac > .5 ? .55 : .26, orbit || S.vac > .5 ? .95 : .2);
    scene.environment = o.env ? env1 : env0; scene.environmentIntensity = o.env ? .6 * max(.5, vis) : .5 + .3 * dayl; scene.environmentRotation.y = o.env ? o.sun[0] - 1.1 : 0;

    // Жалын мен түтін
    const c = cos(S.pitch), s = sin(S.pitch); FL.u.uAx.value.set(-s, -c, 0); FL.u.uT.value = now; FL.u.uVac.value = S.vac; let n = 0;
    Z.nozzles.forEach(([x, y, z, r], i) => { const p = i ? S.bpw : S.pw; if (p < .01) return; const q = local(S, x, y, z), L = (i ? 17 : 21) * p * (.93 + .07 * sin(now * 53 + i * 9)) * (tt < UP ? .55 : 1) * mix(1, 1.9, S.vac); FL.f.setXYZW(n, q.x, q.y, q.z, r); FL.e.setXYZW(n, L, p * mix(1, .8, S.vac), i, 0); n++; }); FL.g.instanceCount = n; FL.f.needsUpdate = FL.e.needsUpdate = true;
    { const q = local(S, 0, -1.6, 0); glow.position.copy(q); glow.scale.setScalar((tt < UP ? 15 : 24) * (1 - .55 * S.vac)); glow.material.opacity = Fp * .55; glow.visible = Fp > .01; }
    TR.mesh.visible = tt > 15 && tt < 25; if (TR.mesh.visible) { TR.u.uAx.value.set(-s, -c, 0); TR.u.uP.value.copy(local(S, 0, -13, 0)); TR.u.uLen.value = min(mix(90, 520, sm(15, 18.5, tt)), S.h * .8); TR.u.uA.value = sm(15, 16.2, tt) * .9 * (1 - sm(20.6, 24.4, tt)) * S.pw; TR.u.uT.value = now; TR.u.uFl.value = Fp * 1.5; }
    [SM.u, TR.u].forEach((u) => { u.uSunC.value.setRGB(sc[0], sc[1], sc[2]).multiplyScalar(max(vis * 2.3, 0)); u.uAmb.value.setRGB(.10 + .32 * dayl, .10 + .36 * dayl, .19 + .5 * dayl); if (vis < .05) { u.uSunC.value.setRGB(.5, .4, .27).multiplyScalar(li * exp(-S.h / 90)); } });
    SM.u.uSun.value.copy(vis < .05 ? ax.set(-.5, .55, .66) : sunV).normalize(); SM.u.uFire.value.copy(local(S, 0, tt < UP ? -.4 : -6, 0)); if (S.h > 0 && S.h < 90) SM.u.uFire.value.y = max(-S.h + 2, -9); SM.u.uFireI.value = Fp * 4.6 * (1 - S.vac); smokeAt(S, now, lod);

    // Шөп
    grass.m.visible = tt < 3 && ground; if (grass.m.visible) { if (!gset && tt === 0) { grass.m.position.set(cam.position.x, 0, cam.position.z); grass.m.rotation.y = az; gset = true; } grass.u.uT.value = now; grass.u.uL.value = li; }

    // Кадрдың түсі
    const cu = FX.C; cu.T.value = now % 100; cu.x.value = o.ev * (tt > IGN && tt < 13 ? 1 - .22 * S.pw : 1); cu.bl.value = orbit ? .10 : .15; cu.wh.value = flash * .5; { const ck = exp(-(((S.h / 1000 - 3) / .55) ** 2)) * (tt < T[2] ? 1 : 0), d = .25 + .6 * dayl; cu.fog.value.set(d * .95, d * .72, d * .78, ck * .82); }
    { const q = local(S, 0, -9, 0).project(cam); cu.ht.value.set(q.x * .5 + .5, q.y * .5 + .5, .16, calm || tier > 1 ? 0 : S.pw * (1 - S.vac) * (q.z < 1 ? 1 : 0)); }
    R.info.reset(); R.setRenderTarget(FX.rt); R.clear(); R.render(scene, cam); FX.render();
  }

  function loop(ts) {
    raf = 0; if (document.hidden) { last = 0; return; }
    const raw = last ? ts - last : 16, dt = min(.12, raw / 1000); last = ts;
    if (raw < 500) { slow = slow * .9 + raw * .1; if (++seen > 24 && slow > 25 && tier < 5) { tier++; seen = 0; slow = 16; lod = [1, .85, .7, .55, .5, .4][tier]; if (tier === 1) FX.samples(2); if (tier === 3) FX.samples(0); dpr = max(.6, dpr * (tier === 1 ? .85 : .8)); W = 0; } }
    size(); if (!calm) now += dt; flash = max(0, flash - dt * 2.2);
    mo[0] += (mt[0] - mo[0]) * .04; mo[1] += (mt[1] - mo[1]) * .04;
    if (awake && play) { if (calm) { held += dt; if (held > 7.5 && ph < 6) toPhase(ph + 1, false); } else advance(dt); hud(); }
    if (awake) { const S = state(t, true), q = t < 12 ? 1 : t < T[1] ? .85 : t < T[2] ? .62 : .5; if (play && !calm) snd.engine(S.pw * q, clamp(1 - S.vac * .92)); }
    frame(); if (first) { first = false; body.classList.add('ready'); }
    if (!calm || (awake && play && ph < 6)) raf = requestAnimationFrame(loop);
  }
  kick = () => { if (!raf && !document.hidden) { last = 0; raf = requestAnimationFrame(loop); } };
  document.addEventListener('visibilitychange', kick); addEventListener('resize', kick);
  if (matchMedia('(pointer: fine)').matches && !calm) addEventListener('pointermove', (e) => { mt[0] = e.clientX / innerWidth * 2 - 1; mt[1] = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 1; mute(); }); cv.addEventListener('webglcontextrestored', () => location.reload());

  // Барлық шейдер мен текстура алдын ала дайындалады: тұтану сәтінде кадр кідірмейді
  const warm = [9, 14, 19, T[3] + 2.6, T[5] + 3]; size();
  (async () => { for (const x of warm) { awake = true; t = x; frame(); await new Promise((r) => setTimeout(r)); } awake = false; t = 0; warming = false; snd.log.length = 0; kick(); if (want) ush(); })();
  window.ZYMYRAN = { T, END, HOLD, get info() { return { t: +t.toFixed(2), ph, shown, tier, dpr: +dpr.toFixed(2), slow: Math.round(slow), calls: R.info.render.calls, tri: R.info.render.triangles, play }; },
    seek(x, clock = 3.3) { cancelAnimationFrame(raf); raf = 1; awake = x > 0; play = false; t = x; now = clock + x; flash = 0; if (awake) { phase(phaseOf(x), true); stopCount(); shown = min(6, max(0, ph + 1)) * 40; num.textContent = shown; hud(); } size(); frame(); body.classList.add('ready'); } };
}

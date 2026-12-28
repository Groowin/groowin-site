/*
  «Байқоңыр» модельдері: бәрі кодпен құралады, файл жүктелмейді. Өлшемі метр, зымыранның табаны y = 0.
    zymyran(THREE) → { root, boost[4], core, fair[2], ship, wings[2], nozzles: [x, y, z, радиус] }
    alan(THREE)    → { root, petals[4], lamps[], cones[], beacons[] } старт алаңы
    orda(THREE)    → { root, sun[] } орбитадағы киіз үй станциясы
*/
const { PI, cos, sin, max } = Math;
const C = { ak: '#F1E9DA', kk: '#2B2070', alt: '#E2A33A', kyz: '#C8432F', tun: '#15122E', temir: '#8D93A6' };

function canvas(THREE, w, h, f, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
// Қошқар мүйіз: екі ширатпа мен сабағы
function orn(g, x, y, s, col, flip) {
  g.save(); g.translate(x, y); g.scale(s, flip ? -s : s); g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = .13;
  [-1, 1].forEach((k) => { g.beginPath(); g.moveTo(0, .5); g.lineTo(0, -.02); for (let i = 0; i <= 40; i++) { const a = -PI / 2 + i / 40 * PI * 1.75 + PI * .5, r = .27 * (1 - i / 40 * .62); g.lineTo(k * (.29 - cos(a) * r), -.06 - sin(a) * r * 1.05); } g.stroke(); });
  g.beginPath(); g.moveTo(0, -.52); g.lineTo(.1, -.36); g.lineTo(0, -.2); g.lineTo(-.1, -.36); g.fill(); g.restore();
}
const band = (g, y, h, w, n, bg, fg) => { g.fillStyle = bg; g.fillRect(0, y, w, h); g.fillStyle = fg; g.fillRect(0, y + h * .04, w, h * .035); g.fillRect(0, y + h * .925, w, h * .035); for (let i = 0; i < n; i++) orn(g, (i + .5) * w / n, y + h * .52, h * .66, fg, i % 2); };
const rnd = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

// Арқалықтар: екі нүктені қосатын ұзын қораптардың бір жиыны
function beams(THREE) {
  const L = []; const up = new THREE.Vector3(0, 0, 1);
  return { add(a, b, r = .08) { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p), m = new THREE.Matrix4().compose(p.add(q).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(up, d.clone().normalize()), new THREE.Vector3(r, r, d.length())); L.push(m); },
    // Торлы бағана: a-дан b-ға, төрт қыры мен қиғаштары
    mast(a, b, w0, w1, n, r = .1) { const at = (k, i) => { const w = w0 + (w1 - w0) * k, s = [[-1, -1], [1, -1], [1, 1], [-1, 1]][i % 4]; return [a[0] + (b[0] - a[0]) * k + s[0] * w, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k + s[1] * w]; }; for (let i = 0; i < 4; i++) { this.add(at(0, i), at(1, i), r * 1.5); for (let j = 0; j < n; j++) { this.add(at(j / n, i), at((j + 1) / n, i + 1), r); this.add(at((j + 1) / n, i), at((j + 1) / n, i + 1), r); } } },
    done(mat) { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, L.length); L.forEach((x, i) => m.setMatrixAt(i, x)); m.castShadow = true; m.computeBoundingSphere(); return m; } };
}
const mesh = (THREE, g, m, p, par) => { const x = new THREE.Mesh(g, m); if (p) x.position.set(...p); x.castShadow = x.receiveShadow = true; if (par) par.add(x); return x; };
const lathe = (THREE, pts, n = 56, a = 0, b = PI * 2) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(max(r, .0001), y)), n, a, b);

export function zymyran(THREE) {
  const root = new THREE.Group(), R = 1.5, r = rnd(7);
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: .42, metalness: .15, ...o });
  // Беттің кедір-бұдыры: панель жігі, тойтарма, қырау
  const bump = canvas(THREE, 1024, 1024, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4a4a4a'; g.lineWidth = 3; for (let y = 0; y < h; y += 128) { g.beginPath(); g.moveTo(0, y + .5); g.lineTo(w, y + .5); g.stroke(); g.fillStyle = '#b8b8b8'; for (let x = 8; x < w; x += 16) g.fillRect(x, y + 8, 4, 4); for (let k = 0; k < 6; k++) { const x = Math.floor(r() * 16) * 64; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 128); g.stroke(); } } }, false);
  const grime = (g, w, h, k) => { for (let i = 0; i < 240; i++) { const x = r() * w, y = r() * h, l = 30 + r() * 240 * k; const q = g.createLinearGradient(0, y, 0, y + l); q.addColorStop(0, `rgba(40,30,60,${.05 + r() * .07})`); q.addColorStop(1, 'rgba(40,30,60,0)'); g.fillStyle = q; g.fillRect(x, y, 1 + r() * 5, l); } };
  const coreT = canvas(THREE, 1024, 2048, (g, w, h) => {
    g.fillStyle = C.ak; g.fillRect(0, 0, w, h); band(g, 0, 236, w, 8, C.kk, C.alt);
    for (let i = 0; i < 8; i++) { g.fillStyle = C.kk; g.fillRect((i + .5) * w / 8 - 9, 300, 18, 800); orn(g, (i + .5) * w / 8, 330, 90, C.alt, 0); }
    g.fillStyle = C.kyz; g.fillRect(0, 1130, w, 26); g.fillStyle = C.kk; g.fillRect(0, 1170, w, 10);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { g.fillStyle = (i + j) % 2 ? C.kk : C.ak; g.fillRect(i * w / 8, 1720 + j * 60, w / 8, 60); }
    grime(g, w, h, 1); const q = g.createLinearGradient(0, h, 0, h - 300); q.addColorStop(0, 'rgba(20,14,20,.75)'); q.addColorStop(1, 'rgba(20,14,20,0)'); g.fillStyle = q; g.fillRect(0, h - 300, w, 300);
  });
  const boostT = canvas(THREE, 512, 1024, (g, w, h) => { g.fillStyle = C.ak; g.fillRect(0, 0, w, h); g.fillStyle = C.kk; g.fillRect(0, 0, w, 210); g.fillStyle = C.alt; g.fillRect(0, 214, w, 12); band(g, 640, 120, w, 6, C.kyz, C.ak); grime(g, w, h, .7); const q = g.createLinearGradient(0, h, 0, h - 260); q.addColorStop(0, 'rgba(16,10,16,.9)'); q.addColorStop(1, 'rgba(16,10,16,0)'); g.fillStyle = q; g.fillRect(0, h - 260, w, 260); });
  const upT = canvas(THREE, 1024, 512, (g, w, h) => { g.fillStyle = C.ak; g.fillRect(0, 0, w, h); g.fillStyle = C.kyz; g.fillRect(0, h * .04, w, 16); g.fillRect(0, h * .9, w, 16); g.fillStyle = C.kk; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 150px Alegreya, Georgia, serif'; for (let i = -1; i < 5; i++) { g.save(); g.translate(w * (i / 4 + .07), h * .5); g.scale(.72, 2.1); g.fillText('ҰБТ', 0, 0); g.restore(); } grime(g, w, h, .5); });
  const fairT = canvas(THREE, 1024, 1024, (g, w, h) => { g.fillStyle = C.ak; g.fillRect(0, 0, w, h); band(g, h * .79, 170, w, 10, C.kk, C.alt); g.fillStyle = C.kyz; g.fillRect(0, 0, w, h * .11); g.fillStyle = C.alt; g.fillRect(0, h * .11, w, 10); [0.25, .75].forEach((x) => { g.save(); g.translate(w * x, h * .57); g.strokeStyle = C.alt; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 92, 0, 7); g.stroke(); g.lineWidth = 6; for (let i = -1; i < 2; i++) { g.beginPath(); g.ellipse(0, 0, 92, 30 + Math.abs(i) * 0, 0, 0, 7); g.moveTo(i * 34, -86); g.quadraticCurveTo(i * 58, 0, i * 34, 86); g.stroke(); } g.restore(); }); grime(g, w, h, .4); });
  const paint = (map, bs = 1.2) => std({ map, bumpMap: bump, bumpScale: bs, roughness: .38, metalness: .12 }), metal = std({ color: '#A9AEBD', metalness: .92, roughness: .32 }), dark = std({ color: '#2A2838', metalness: .7, roughness: .5 }), truss = std({ color: C.alt, metalness: .6, roughness: .4 });
  const hot = new THREE.MeshStandardMaterial({ color: '#6B5648', metalness: .95, roughness: .28, side: THREE.DoubleSide, emissive: '#FF5A1A', emissiveIntensity: 0 });
  const bell = (rr, h, par, p) => mesh(THREE, lathe(THREE, [[rr * .34, h], [rr * .36, h * .86], [rr * .58, h * .6], [rr * .8, h * .3], [rr * .95, h * .08], [rr, 0], [rr * .95, 0], [rr * .76, h * .3], [rr * .52, h * .6], [rr * .3, h * .9]], 32), hot, p, par);
  const nozzles = [];

  // Орталық саты
  const core = new THREE.Group(); root.add(core);
  mesh(THREE, lathe(THREE, [[1.28, 1.5], [1.36, 2.2], [R * .94, 6], [R, 11], [R, 19]]), paint(coreT), null, core);
  { const g = lathe(THREE, [[0, 1.52], [1.28, 1.5]]); mesh(THREE, g, dark, null, core); }
  [[0, 0], [.62, .62], [-.62, .62], [.62, -.62], [-.62, -.62]].forEach(([x, z], i) => { bell(i ? .3 : .66, i ? 1.1 : 1.7, core, [x * 1.3, i ? .55 : 0, z * 1.3]); }); nozzles.push([0, .1, 0, .8]);
  [2.2, 11, 19].forEach((y) => mesh(THREE, new THREE.TorusGeometry((y < 5 ? 1.36 : R) + .02, .055, 8, 56).rotateX(PI / 2), metal, [0, y, 0], core));
  // Кабель науасы мен бак түтігі
  [.4, 2.75].forEach((a) => mesh(THREE, new THREE.BoxGeometry(.2, 15.5, .16), std({ color: '#D9CFBE', roughness: .5 }), [cos(a) * 1.52, 10.6, sin(a) * 1.52], core));
  const B = beams(THREE); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, b = (i + 1) / 12 * PI * 2, p = (q, y) => [cos(q) * R * .95, y, sin(q) * R * .95]; B.add(p(a, 19), p(b, 20.6), .1); B.add(p(b, 19), p(a, 20.6), .1); } core.add(B.done(truss));

  // Бүйір үдеткіштер
  const boost = [0, 1, 2, 3].map((i) => {
    const o = new THREE.Group(), a = PI / 4 + i * PI / 2, tilt = .088; o.position.set(cos(a) * 2.72, 0, sin(a) * 2.72); o.rotation.set(0, -a, 0); const t = new THREE.Group(); t.rotation.z = tilt; o.add(t);
    mesh(THREE, lathe(THREE, [[1.12, .95], [1.2, 1.3], [1.2, 2.6], [.98, 7], [.6, 12], [.4, 13.7], [.2, 14.5], [0, 14.9]], 40), paint(boostT, .8), null, t); mesh(THREE, lathe(THREE, [[0, 1], [1.12, .95]], 32), dark, null, t);
    [[-.45, 0], [.45, 0], [0, .45], [0, -.45]].forEach(([x, z]) => bell(.36, 1.05, t, [x, 0, z])); mesh(THREE, new THREE.TorusGeometry(1.21, .05, 8, 40).rotateX(PI / 2), metal, [0, 2.6, 0], t);
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(1.35, -.7); s.lineTo(1.35, .15); s.lineTo(0, 2.3); mesh(THREE, new THREE.ExtrudeGeometry(s, { depth: .09, bevelEnabled: false }).translate(1.1, 1.2, -.045), std({ color: C.kk }), null, t);
    o.userData.dir = [cos(a), sin(a)]; root.add(o); nozzles.push([cos(a) * 2.72, 0, sin(a) * 2.72, .95]); return o;
  });

  // Екінші саты мен кеме
  const upper = new THREE.Group(); root.add(upper); mesh(THREE, lathe(THREE, [[R * .92, 20.6], [R, 20.9], [R, 24.4], [1.62, 24.9]]), paint(upT), null, upper); bell(.62, 1.5, upper, [0, 19.3, 0]); mesh(THREE, lathe(THREE, [[0, 20.7], [R * .92, 20.6]]), dark, null, upper);
  mesh(THREE, new THREE.TorusGeometry(R + .02, .06, 8, 56).rotateX(PI / 2), metal, [0, 20.9, 0], upper);
  const prof = [[1.62, 24.9], [1.95, 25.7], [1.95, 28.9], [1.86, 30], [1.58, 31.1], [1.12, 32.1], [.62, 32.8], [.3, 33.1]], fairM = paint(fairT, .6), inM = std({ color: '#B9B2A2', side: THREE.BackSide, roughness: .8 });
  const fair = [0, 1].map((i) => { const g = new THREE.Group(), ge = lathe(THREE, prof, 28, i * PI, PI); const uv = ge.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, uv.getX(k) * .5 + i * .5); mesh(THREE, ge, fairM, null, g); mesh(THREE, ge, inM, null, g); g.userData.dir = i ? -1 : 1; root.add(g); return g; });
  const tip = new THREE.Group(); mesh(THREE, lathe(THREE, [[.3, 33.05], [.26, 33.5], [.13, 33.7], [.13, 35.8], [.22, 36], [.2, 36.3], [0, 37]], 24), std({ color: C.kyz }), null, tip); fair[0].add(tip);

  const ship = new THREE.Group(); ship.position.y = 25; root.add(ship);
  const foil = canvas(THREE, 512, 512, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { const x = r() * w, y = r() * h, s = 10 + r() * 46, v = 70 + r() * 120; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * s * 2, y + r() * s); g.lineTo(x + r() * s, y - r() * s); g.fill(); } }, false);
  const gold = std({ color: '#E8AE4A', metalness: 1, roughness: .3, bumpMap: foil, bumpScale: 2.4 }), white = std({ color: '#F4EEE2', roughness: .5, bumpMap: bump, bumpScale: .5 }), glass = std({ color: '#0C1030', metalness: .3, roughness: .06, emissive: '#FFB45A', emissiveIntensity: .9 });
  mesh(THREE, lathe(THREE, [[.9, .2], [1.3, .5], [1.3, 3]], 40), gold, null, ship); mesh(THREE, lathe(THREE, [[1.3, 3], [1.36, 3.1], [1.36, 3.35], [1.28, 3.5], [.72, 5], [.5, 5.25]], 40), white, null, ship); mesh(THREE, lathe(THREE, [[.5, 5.25], [.5, 5.6], [.42, 5.62], [.42, 5.3], [0, 5.3]], 32), metal, null, ship); bell(.55, .9, ship, [0, -.6, 0]);
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .5, m = mesh(THREE, new THREE.CylinderGeometry(.2, .2, .08, 20).rotateX(PI / 2), glass, [cos(a) * 1.07, 4.15, sin(a) * 1.07], ship); m.lookAt(ship.position.x + cos(a) * 9, 4.15 + 4.6, sin(a) * 9); m.castShadow = false; }
  mesh(THREE, new THREE.CylinderGeometry(1.375, 1.375, .2, 40, 1, true), std({ map: canvas(THREE, 1024, 64, (g, w, h) => band(g, 0, h, w, 20, C.kk, C.alt)), roughness: .4 }), [0, 3.22, 0], ship);
  const cell = panelTex(THREE), wings = [-1, 1].map((k) => { const w = new THREE.Group(); w.position.set(k * 1.32, 1.7, 0); ship.add(w); const seg = []; let par = w; for (let j = 0; j < 3; j++) { const s = new THREE.Group(); if (j) s.position.x = k * 2.3; mesh(THREE, new THREE.BoxGeometry(2.24, 2, .05), cell, [k * 1.15, 0, 0], s); par.add(s); par = s; seg.push(s); } return { w, seg, k }; });
  return { root, core, boost, upper, fair, ship, wings, nozzles, hot };
}

function panelTex(THREE) { return new THREE.MeshStandardMaterial({ metalness: .55, roughness: .22, map: canvas(THREE, 512, 512, (g, w, h) => { g.fillStyle = '#C9A24A'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const q = g.createLinearGradient(i * 64, j * 64, i * 64 + 64, j * 64 + 64); q.addColorStop(0, '#26308E'); q.addColorStop(1, '#10144A'); g.fillStyle = q; g.fillRect(i * 64 + 3, j * 64 + 3, 58, 58); g.fillStyle = 'rgba(180,190,255,.28)'; g.fillRect(i * 64 + 22, j * 64 + 3, 1.5, 58); g.fillRect(i * 64 + 42, j * 64 + 3, 1.5, 58); } }) }); }

export function alan(THREE) {
  const root = new THREE.Group(), std = (o) => new THREE.MeshStandardMaterial({ roughness: .8, metalness: .1, ...o }), r = rnd(23);
  const conc = canvas(THREE, 2048, 2048, (g, w, h) => { g.fillStyle = '#6E675F'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 70 + r() * 70; g.fillStyle = `rgba(${v},${v * .94},${v * .86},.25)`; g.fillRect(r() * w, r() * h, 2 + r() * 22, 2 + r() * 12); } g.strokeStyle = 'rgba(30,26,26,.8)'; g.lineWidth = 3; for (let i = 0; i <= 16; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } for (let i = 0; i < 46; i++) { g.strokeStyle = 'rgba(24,18,20,.5)'; g.lineWidth = 1.5; let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (r() - .5) * 60; y += (r() - .5) * 60; g.lineTo(x, y); } g.stroke(); } const q = g.createRadialGradient(w / 2, h / 2, 60, w / 2, h / 2, 560); q.addColorStop(0, 'rgba(12,8,10,.95)'); q.addColorStop(.5, 'rgba(18,12,14,.55)'); q.addColorStop(1, 'rgba(18,12,14,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(226,163,58,.85)'; g.lineWidth = 8; [340, 900].forEach((q2) => { g.beginPath(); g.arc(w / 2, h / 2, q2, 0, 7); g.stroke(); }); g.save(); g.translate(w / 2, h / 2); for (let i = 0; i < 16; i++) { g.rotate(PI / 8); g.save(); g.translate(0, 620); orn(g, 0, 0, 120, 'rgba(226,163,58,.55)', 0); g.restore(); } g.restore(); });
  const pad = mesh(THREE, new THREE.CylinderGeometry(47, 49, 1.6, 12).rotateY(PI / 8), [std({ color: '#4B443F' }), std({ map: conc }), std({})], [0, -1.62, 0], root); pad.castShadow = false;
  const steel = std({ color: '#6A6F86', metalness: .75, roughness: .45 }), yel = std({ color: '#D99A34', metalness: .4, roughness: .5 }), red = std({ color: '#B4402E', metalness: .4, roughness: .55 });
  mesh(THREE, lathe(THREE, [[5.4, -.82], [5.4, .25], [4.7, .45], [4.3, .1], [4.3, -.8]], 40), steel, null, root); { const h = mesh(THREE, new THREE.CircleGeometry(4.3, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#050308' }), [0, -.78, 0], root); h.castShadow = false; }
  // Тіреуіш жапырақтар: старт алдында қызғалдақтай ашылады
  const petals = [0, 1, 2, 3].map((i) => {
    const o = new THREE.Group(), a = i * PI / 2; o.position.set(cos(a) * 6.6, 0, sin(a) * 6.6); o.rotation.y = -a; const h = new THREE.Group(); o.add(h); const b = beams(THREE), y = beams(THREE), H = 21;
    for (const s of [-1, 1]) { b.add([0, 0, s * 1.5], [0, H, s * .8], .3); b.add([1.7, 0, s * 1.5], [.5, H, s * .8], .22); for (let j = 0; j < 10; j++) { const k = j / 10, q = (j + 1) / 10, z = (u) => s * (1.5 - .7 * u), x = (u) => 1.7 - 1.2 * u; b.add([0, k * H, z(k)], [x(q), q * H, z(q)], .11); b.add([x(k), k * H, z(k)], [0, q * H, z(q)], .11); } }
    for (let j = 1; j < 11; j++) { const k = j / 10, z = 1.5 - .7 * k; b.add([0, k * H, -z], [0, k * H, z], .13); b.add([1.7 - 1.2 * k, k * H, -z], [1.7 - 1.2 * k, k * H, z], .11); }
    [6, 12, 18].forEach((v) => { y.add([-1.2, v, -2.1], [-1.2, v, 2.1], .16); y.add([.8, v, -2.1], [.8, v, 2.1], .16); y.add([-1.2, v, -2.1], [.8, v, -2.1], .16); y.add([-1.2, v, 2.1], [.8, v, 2.1], .16); y.add([-1.2, v + 1, -2.1], [-1.2, v + 1, 2.1], .06); }); y.add([-1.5, H - .6, 0], [0, H - .6, 0], .4);
    h.add(b.done(red), y.done(yel)); mesh(THREE, new THREE.BoxGeometry(2.6, 2.2, 4.4), steel, [.8, .4, 0], o); mesh(THREE, new THREE.BoxGeometry(3.4, 2.4, 2.4), std({ color: '#3E3A4A' }), [3.6, .4, 0], o); root.add(o); return h;
  });
  // Найзағай ұстағыш бағаналар, прожекторлар
  const M = beams(THREE), lampM = new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 7.6, 5.4) }), lamps = [], cones = [], beacons = [];
  [[-27, -20, 47], [28, -24, 52], [-34, 17, 44], [37, 15, 40]].forEach(([x, z, h], i) => {
    M.mast([x, -.8, z], [x, h, z], 1.5, .35, 13, .12); M.add([x, h, z], [x, h + 7, z], .12); [.42, .66].forEach((k) => { const p = new THREE.Group(); p.position.set(x, h * k, z); p.lookAt(0, 12, 0); for (let j = 0; j < 6; j++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.72, .6, .3), lampM); m.position.set((j % 3 - 1) * .95, j > 2 ? .8 : 0, 1.8); p.add(m); } root.add(p); lamps.push(p); });
    const b = new THREE.Mesh(new THREE.SphereGeometry(.28, 10, 8), new THREE.MeshBasicMaterial({ color: '#FF3322' })); b.position.set(x, h + 7, z); root.add(b); beacons.push(b);
  });
  // Жанармай қоймасы, бункер, көлік жолы
  const w = std({ color: '#9A93A4', metalness: .5, roughness: .4 }); [[-50, -48, 5], [-38, -58, 5], [54, -52, 6.2]].forEach(([x, z, q]) => { mesh(THREE, new THREE.SphereGeometry(q, 28, 18), w, [x, q + 1, z], root); for (let j = 0; j < 6; j++) { const a = j / 6 * PI * 2; M.add([x + cos(a) * q * .8, -1, z + sin(a) * q * .8], [x + cos(a) * q * .8, q + 1, z + sin(a) * q * .8], .3); } });
  root.add(M.done(steel)); mesh(THREE, new THREE.BoxGeometry(18, 6, 9), std({ color: '#5A5360' }), [62, 2, -30], root); mesh(THREE, new THREE.BoxGeometry(150, .3, 7), std({ color: '#3F3A3A' }), [-100, -1.55, 0], root).castShadow = false;
  return { root, petals, lamps, cones, beacons, lampM };
}

export function orda(THREE) {
  const root = new THREE.Group(), std = (o) => new THREE.MeshStandardMaterial({ roughness: .5, metalness: .15, ...o }), glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2, .85) });
  const wall = canvas(THREE, 2048, 256, (g, w, h) => { g.fillStyle = '#EDE4D2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#A8552F'; g.lineWidth = 6; for (let i = -4; i < 68; i++) { g.beginPath(); g.moveTo(i * 32, h * .3); g.lineTo(i * 32 + 128, h); g.moveTo(i * 32 + 128, h * .3); g.lineTo(i * 32, h); g.stroke(); } band(g, 0, h * .36, w, 28, C.kyz, '#F4E3BC'); }), dome = canvas(THREE, 2048, 512, (g, w, h) => { g.fillStyle = '#F3ECDD'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#E9DFCB' : '#F6F0E3'; g.fillRect(i * 128, 0, 128, h); g.fillStyle = C.kyz; g.beginPath(); g.moveTo(i * 128, h); g.lineTo(i * 128 + 64, h * .5); g.lineTo(i * 128 + 128, h); g.fill(); orn(g, i * 128 + 64, h * .82, 62, '#F4E3BC'); g.fillStyle = C.alt; g.fillRect(i * 128 - 3, 0, 6, h); } });
  const metal = std({ color: '#B7BBC9', metalness: .9, roughness: .3 });
  mesh(THREE, lathe(THREE, [[5.2, 0], [5.4, .2], [5.4, 3.4]], 64), std({ map: wall }), null, root); mesh(THREE, lathe(THREE, [[5.55, 3.35], [5.5, 3.7], [4.7, 5], [3.5, 6.1], [2.2, 6.8], [1.5, 7]], 64), std({ map: dome, roughness: .7 }), null, root); mesh(THREE, lathe(THREE, [[0, -.4], [3.4, -.3], [5.2, 0]], 48), metal, null, root);
  // Шаңырақ: ішінен жарық түсіп тұрады
  mesh(THREE, new THREE.TorusGeometry(1.5, .16, 10, 48).rotateX(PI / 2), std({ color: C.kyz }), [0, 7.05, 0], root); mesh(THREE, new THREE.CircleGeometry(1.45, 32).rotateX(-PI / 2), glow, [0, 6.98, 0], root).castShadow = false;
  const b = beams(THREE); for (let i = -1; i < 2; i++) for (const s of [0, 1]) for (let j = 0; j < 6; j++) { const p = (t) => { const x = -1.45 + t / 6 * 2.9, y = 7.05 + .5 * (1 - (x / 1.45) ** 2); return s ? [i * .42, y, x] : [x, y, i * .42]; }; b.add(p(j), p(j + 1), .1); }
  // Ферма, күн панельдері, түйісу торабы
  b.mast([0, -1, 0], [0, -9, 0], .7, .7, 8, .09); b.mast([-13, -5, 0], [13, -5, 0], 0, 0, 1, .2); for (let i = 0; i < 26; i++) { const x = -13 + i; b.add([x, -5.5, -.5], [x + 1, -4.5, .5], .08); b.add([x, -4.5, .5], [x + 1, -5.5, -.5], .08); b.add([x, -5.5, -.5], [x, -4.5, .5], .08); } [[-5.5, -.5], [-4.5, .5]].forEach(([y, z]) => b.add([-13, y, z], [13, y, z], .12));
  root.add(b.done(std({ color: C.alt, metalness: .7, roughness: .4 }))); const cell = panelTex(THREE), sun = []; cell.map.repeat.set(1, 3); cell.map.wrapT = THREE.RepeatWrapping;
  [-12.6, -8.4, 8.4, 12.6].forEach((x) => [-1, 1].forEach((k) => { const p = mesh(THREE, new THREE.BoxGeometry(3.4, .07, 11), cell, [x, -5, k * 6.4], root); sun.push(p); }));
  mesh(THREE, new THREE.CylinderGeometry(1.1, 1.1, 5, 32), std({ color: '#E8E0D0' }), [0, -11, 0], root); mesh(THREE, new THREE.CylinderGeometry(.7, 1, .9, 32), metal, [0, -13.9, 0], root);
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + .2, m = mesh(THREE, new THREE.BoxGeometry(.7, .8, .1), glow, [cos(a) * 5.42, 1.7, sin(a) * 5.42], root); m.lookAt(cos(a) * 20, 1.7, sin(a) * 20); m.castShadow = false; }
  return { root, sun };
}

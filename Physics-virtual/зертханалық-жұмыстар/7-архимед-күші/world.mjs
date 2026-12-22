import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { clamp, sunkShare, moveBody, SHIP } from "./model.mjs";

export const POOL = { x: 3.6, z: 2.1, floor: -4.0 };
const TANK = { x: 5.05, base: -2.35, height: 2.15 }, BEAM = 5.1, QUAY = 0.5;
const rnd = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);

/* ── Материалдар мен пішіндер ── */
const paint = (color, rough = 0.62, metal = 0, more = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...more });
const M = {
  crane: paint("#f7a41d", 0.45), navy: paint("#17365c", 0.5), steel: paint("#9fb0bd", 0.34, 0.75), dark: paint("#2a323c", 0.6), white: paint("#fbfaf5", 0.6), red: paint("#d3402f", 0.55),
  concrete: paint("#b9b6ae", 0.92), rope: paint("#3b434c", 0.7), sand: paint("#ecd6a4", 0.95), rock: paint("#a9987c", 0.95), weed: paint("#3f8f5d", 0.8), wood: paint("#c08a52", 0.8), woodEnd: paint("#e9c893", 0.85),
  ice: paint("#dff4fb", 0.14, 0, { transparent: true, opacity: 0.82 }), granite: paint("#8d8683", 0.85), green: paint("#2f9b6c", 0.55), blue: paint("#2a6fc0", 0.55), yellow: paint("#ffd23e", 0.45), pave: paint("#d9d6cc", 0.9),
};
const STRATA = ["#f3e6c8", "#e7cf9f", "#f6ecd6", "#dcbd88", "#efddb6"].map((c) => paint(c, 0.95));
const round = (w, h, d, r = 0.05, s = 3) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const at = (geo, x, y, z, rx = 0, ry = 0, rz = 0) => { const g = geo.index ? geo.toNonIndexed() : geo; g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1))); return g; };
const joinUp = (list) => mergeGeometries(list.map((g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!["position", "normal", "uv"].includes(k)) n.deleteAttribute(k); return n; }));
function mesh(geo, mat, parent, x = 0, y = 0, z = 0, shadow = true) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; parent?.add(m); return m; }
const bar = (a, b, t) => { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p), g = new THREE.BoxGeometry(t, d.length(), t).toNonIndexed(); g.applyMatrix4(new THREE.Matrix4().compose(p.add(q).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1))); return g; };
function drawn(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const g = c.getContext("2d"); draw(g, w, h); return { c, g, t }; }

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.36; pm.dispose();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.5, 90);
  const sun = new THREE.DirectionalLight("#fff3dc", 2.7); sun.position.set(-6, 12, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.03; sun.shadow.bias = -0.0002; Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 1, far: 34 }); scene.add(sun);
  const sky = new THREE.HemisphereLight("#dff3ff", "#e9d3a6", 0.75); scene.add(sky);

  /* ── Жер, айлақ ── */
  const land = new THREE.Group(); scene.add(land);
  mesh(round(15.4, 0.55, 5.2, 0.22), STRATA[3], land, -0.75, POOL.floor - 0.4, 0);
  const strata = (x0, x1, y0, y1, n) => { const h = (y1 - y0) / n; for (let i = 0; i < n; i++) { const o = (rnd() - 0.5) * 0.16; mesh(round(x1 - x0 - Math.abs(o), h * 1.02, 4.72 + o, 0.07), STRATA[i % 5], land, (x0 + x1) / 2 - Math.abs(o) / 2 * Math.sign(x0 + 1), y0 + h * (i + 0.5), 0); } };
  strata(-8.2, -POOL.x - 0.06, POOL.floor - 0.15, QUAY - 0.2, 7); strata(POOL.x + 0.06, 6.7, POOL.floor - 0.15, TANK.base - 0.16, 3);
  mesh(round(4.62, 0.24, 4.86, 0.05), M.pave, land, -5.96, QUAY - 0.12, 0); mesh(round(3.06, 0.2, 4.86, 0.05), M.pave, land, 5.18, TANK.base - 0.1, 0);
  const stripe = []; for (let i = 0; i < 12; i++) stripe.push(at(new THREE.BoxGeometry(0.16, 0.012, 0.2), -3.8, QUAY + 0.006, -2.2 + i * 0.4)); mesh(joinUp(stripe), M.crane, land, 0, 0, 0, false);
  for (const z of [-1.5, 0.1, 1.7]) { mesh(new THREE.TorusGeometry(0.26, 0.1, 10, 22), M.dark, land, -POOL.x + 0.02, 0.02, z).rotation.y = Math.PI / 2; }
  for (const z of [-0.9, 1.1]) { mesh(joinUp([at(new THREE.CylinderGeometry(0.09, 0.11, 0.24, 14), 0, 0.12, 0), at(new THREE.CylinderGeometry(0.15, 0.15, 0.07, 14), 0, 0.26, 0)]), M.navy, land, -4.05, QUAY, z); }

  /* Ақтаудағы үй төбесіндегі маяк */
  const house = new THREE.Group(); house.position.set(-6.75, QUAY, -1.35); land.add(house);
  const face = drawn(256, 256, (g) => { g.fillStyle = "#f4efe3"; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) { g.fillStyle = "#cfd8dc"; g.fillRect(14 + c * 48, 14 + r * 49, 34, 30); g.fillStyle = (r * 3 + c) % 4 ? "#3b5f7d" : "#ffdc87"; g.fillRect(17 + c * 48, 17 + r * 49, 28, 24); g.fillStyle = "#d8a64f"; if (c % 2) g.fillRect(12 + c * 48, 40 + r * 49, 38, 7); } });
  mesh(new THREE.BoxGeometry(2.1, 2.05, 1.3), paint("#ffffff", 0.85, 0, { map: face.t }), house, 0, 1.025, 0); mesh(round(2.24, 0.14, 1.44, 0.03), M.white, house, 0, 2.1, 0);
  const rings = [["#fbfaf5", 0.36], ["#d3402f", 0.34], ["#fbfaf5", 0.32], ["#d3402f", 0.3], ["#fbfaf5", 0.28]]; rings.forEach(([c, r], i) => mesh(new THREE.CylinderGeometry(r - 0.02, r, 0.34, 26), paint(c, 0.55), house, 0.35, 2.34 + i * 0.34, 0));
  mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.06, 26), M.navy, house, 0.35, 3.9, 0); const lampMat = paint("#fff3bf", 0.3, 0, { emissive: "#ffd56a", emissiveIntensity: 0.5 }); mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 20), lampMat, house, 0.35, 4.08, 0); mesh(new THREE.ConeGeometry(0.31, 0.26, 26), M.red, house, 0.35, 4.36, 0);
  const beamTex = drawn(4, 128, (g) => { const f = g.createLinearGradient(0, 0, 0, 128); f.addColorStop(0, "#fff"); f.addColorStop(1, "#000"); g.fillStyle = f; g.fillRect(0, 0, 4, 128); }).t;
  const rayMat = new THREE.MeshBasicMaterial({ color: "#ffdf86", alphaMap: beamTex, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), rays = new THREE.Group(); rays.position.set(0.35, 4.08, 0); house.add(rays);
  for (const s of [1, -1]) { const r = new THREE.Mesh(new THREE.ConeGeometry(0.5, 4.4, 28, 1, true), rayMat); r.rotation.z = s * Math.PI / 2; r.position.x = s * 2.2; rays.add(r); }

  const boxGeo = (l, h, d) => { const p = [at(new THREE.BoxGeometry(l, h, d), 0, 0, 0)], n = Math.round(l / 0.13); for (let i = 1; i < n; i++) for (const s of [1, -1]) p.push(at(new THREE.BoxGeometry(0.05, h * 0.84, 0.03), -l / 2 + i * l / n, 0, s * d / 2)); for (const s of [1, -1]) for (const k of [1, -1]) p.push(at(new THREE.BoxGeometry(l * 1.015, 0.06, 0.05), 0, k * (h / 2 - 0.02), s * d / 2)); return joinUp(p); };
  const CARGO = { l: 0.94, h: 0.62, d: 0.66 }, cargoGeo = boxGeo(CARGO.l, CARGO.h, CARGO.d), cargoPaint = [M.red, M.blue, M.green, M.crane, M.white, M.navy];
  [[-7.3, 0, 1.55, 0], [-6.25, 0, 1.6, 1], [-6.75, 1, 1.55, 2]].forEach(([x, l, z, c]) => mesh(cargoGeo, cargoPaint[c], land, x, QUAY + CARGO.h * (l + 0.5), z));

  /* ── Кран ── */
  const crane = new THREE.Group(); scene.add(crane); const iron = [], trim = [];
  const leg = (x, y) => { for (const s of [1, -1]) { iron.push(bar([x, y, s * 1.95], [x, BEAM, s * 0.62], 0.24)); trim.push(at(new THREE.BoxGeometry(0.62, 0.22, 0.46), x, y + 0.11, s * 1.95)); } iron.push(bar([x, y + (BEAM - y) * 0.42, 1.4], [x, y + (BEAM - y) * 0.42, -1.4], 0.15), bar([x, y + (BEAM - y) * 0.42, 1.4], [x, BEAM - 0.2, -0.7], 0.09), bar([x, y + (BEAM - y) * 0.42, -1.4], [x, BEAM - 0.2, 0.7], 0.09)); };
  leg(-7.75, QUAY); leg(6.25, TANK.base);
  for (const s of [1, -1]) { iron.push(at(new THREE.BoxGeometry(15, 0.17, 0.17), -0.75, BEAM - 0.1, s * 0.55), at(new THREE.BoxGeometry(15, 0.13, 0.13), -0.75, BEAM + 0.55, s * 0.55)); for (let i = 0; i < 20; i++) { const x = -8.2 + i * 0.75; iron.push(bar([x, BEAM - 0.05, s * 0.55], [x + 0.375, BEAM + 0.52, s * 0.55], 0.07), bar([x + 0.375, BEAM + 0.52, s * 0.55], [x + 0.75, BEAM - 0.05, s * 0.55], 0.07)); } }
  for (const x of [-8.2, 6.7]) iron.push(at(new THREE.BoxGeometry(0.17, 0.17, 1.2), x, BEAM - 0.1, 0), at(new THREE.BoxGeometry(0.13, 0.13, 1.2), x, BEAM + 0.55, 0));
  mesh(joinUp(iron), M.crane, crane); mesh(joinUp(trim), M.navy, crane);
  const trolley = new THREE.Group(); crane.add(trolley); mesh(round(1.1, 0.3, 1.36, 0.06), M.navy, trolley, 0, BEAM + 0.76, 0); mesh(round(1.2, 0.12, 0.2, 0.03), M.navy, trolley, -1.0, BEAM + 0.8, 0.7); mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.8, 20), M.steel, trolley, 0, BEAM + 1.0, 0).rotation.x = Math.PI / 2;
  const cab = new THREE.Group(); cab.position.set(-1.5, BEAM + 0.62, 0.95); trolley.add(cab); mesh(round(0.72, 0.72, 0.6, 0.07), M.white, cab); mesh(round(0.6, 0.36, 0.5, 0.03), paint("#23577f", 0.15, 0.2), cab, 0, 0.07, 0.09);
  const ropes = [0.14, -0.14].map((x) => { const r = mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 8), M.rope, scene); r.userData.dx = x; return r; });
  const gauge = new THREE.Group(); scene.add(gauge); mesh(round(1.72, 0.86, 0.36, 0.12, 4), M.crane, gauge);
  const lcd = drawn(512, 230, () => {}); mesh(new THREE.PlaneGeometry(1.46, 0.655), new THREE.MeshBasicMaterial({ map: lcd.t, toneMapped: false }), gauge, 0, 0, 0.186, false); const back = mesh(new THREE.PlaneGeometry(1.46, 0.655), gauge.children[1].material, gauge, 0, 0, -0.186, false); back.rotation.y = Math.PI;
  let shownText = ""; const setGauge = (text) => { if (text === shownText) return; shownText = text; const g = lcd.g; g.fillStyle = "#0e2a22"; g.fillRect(0, 0, 512, 230); g.fillStyle = "#7dffc0"; g.font = "700 150px Onest, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 256, 124); lcd.t.needsUpdate = true; };
  const hook = new THREE.Group(); scene.add(hook); mesh(new THREE.TorusGeometry(0.13, 0.04, 10, 20, Math.PI * 1.55), M.steel, hook, 0, -0.12, 0).rotation.z = -Math.PI * 0.8; mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 12), M.steel, hook, 0, 0.06, 0);
  const slings = [0, 1, 2, 3].map(() => mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 6), M.rope, scene));

  /* ── Су ── */
  const water = new THREE.Group(); scene.add(water); const NX = 46, NZ = 27, tint = { top: new THREE.Color("#7fe3dc"), deep: new THREE.Color("#0f6d9c") }, want = { top: tint.top.clone(), deep: tint.deep.clone() };
  const topGeo = new THREE.PlaneGeometry(POOL.x * 2, POOL.z * 2, NX, NZ).rotateX(-Math.PI / 2), topMat = new THREE.MeshPhysicalMaterial({ color: "#58cfd2", roughness: 0.08, metalness: 0, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.6 }); const surface = new THREE.Mesh(topGeo, topMat); surface.renderOrder = 3; surface.receiveShadow = true; water.add(surface);
  const rim = []; for (let i = 0; i <= NX; i++) rim.push([-POOL.x + i * 2 * POOL.x / NX, POOL.z]); for (let i = 1; i <= NZ; i++) rim.push([POOL.x, POOL.z - i * 2 * POOL.z / NZ]); for (let i = 1; i <= NX; i++) rim.push([POOL.x - i * 2 * POOL.x / NX, -POOL.z]); for (let i = 1; i <= NZ; i++) rim.push([-POOL.x, -POOL.z + i * 2 * POOL.z / NZ]);
  const wall = new THREE.BufferGeometry(), wp = new Float32Array(rim.length * 9), wc = new Float32Array(rim.length * 9), wi = []; rim.forEach(([x, z], i) => { [0, -1.4, POOL.floor].forEach((y, k) => wp.set([x, y, z], (i * 3 + k) * 3)); if (i) for (const k of [0, 1]) { const a = (i - 1) * 3 + k, b = i * 3 + k; wi.push(a, a + 1, b, b, a + 1, b + 1); } });
  wall.setAttribute("position", new THREE.BufferAttribute(wp, 3)); wall.setAttribute("color", new THREE.BufferAttribute(wc, 3)); wall.setIndex(wi);
  const backdrop = new THREE.Mesh(wall, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, transparent: true, opacity: 0.93 })), front = new THREE.Mesh(wall, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.FrontSide, transparent: true, opacity: 0.27, depthWrite: false })); backdrop.renderOrder = 0; front.renderOrder = 4; water.add(backdrop, front);
  const tintWall = () => { const mid = tint.top.clone().lerp(tint.deep, 0.42); for (let i = 0; i < rim.length; i++) [tint.top, mid, tint.deep].forEach((c, k) => wc.set([c.r, c.g, c.b], (i * 3 + k) * 3)); wall.attributes.color.needsUpdate = true; topMat.color.copy(tint.top).lerp(tint.deep, 0.18); tankWater.material.color.copy(topMat.color); stream.material.color.copy(tint.top); };
  const glass = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }), edge = paint("#eef8fa", 0.2, 0.1, { transparent: true, opacity: 0.85 });
  const frame = []; for (const sx of [1, -1]) for (const sz of [1, -1]) frame.push(at(new THREE.BoxGeometry(0.07, 4.3, 0.07), sx * POOL.x, POOL.floor + 2.15, sz * POOL.z)); for (const sz of [1, -1]) frame.push(at(new THREE.BoxGeometry(POOL.x * 2, 0.06, 0.07), 0, 0.29, sz * POOL.z), at(new THREE.BoxGeometry(POOL.x * 2, 0.08, 0.09), 0, POOL.floor + 0.02, sz * POOL.z)); mesh(joinUp(frame), edge, water, 0, 0, 0, false);

  const bed = new THREE.PlaneGeometry(POOL.x * 2 - 0.04, POOL.z * 2 - 0.04, 40, 24).rotateX(-Math.PI / 2); { const p = bed.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, 0.1 + 0.05 * Math.sin(p.getX(i) * 2.3 + p.getZ(i)) + 0.04 * Math.sin(p.getZ(i) * 4.1)); bed.computeVertexNormals(); } mesh(bed, M.sand, water, 0, POOL.floor, 0, false);
  for (let i = 0; i < 9; i++) { const s = 0.13 + rnd() * 0.24, r = mesh(new THREE.DodecahedronGeometry(s, 1), i % 2 ? M.rock : STRATA[3], water, (rnd() * 2 - 1) * 3.2, POOL.floor + 0.1 + s * 0.4, -1.7 + rnd() * 0.9); r.scale.y = 0.65; r.rotation.y = rnd() * 6; }
  const weeds = []; for (let i = 0; i < 13; i++) { const h = 0.5 + rnd() * 0.9, g = new THREE.ConeGeometry(0.055, h, 6, 6).translate(0, h / 2, 0), w = mesh(g, M.weed, water, (rnd() > 0.5 ? 1 : -1) * (2 + rnd() * 1.4), POOL.floor + 0.08, -1.8 + rnd() * 0.8, false); w.userData.phase = rnd() * 6; weeds.push(w); }
  const fishGeo = joinUp([at(new THREE.SphereGeometry(0.13, 14, 10).scale(1.7, 1, 0.55), 0, 0, 0), at(new THREE.ConeGeometry(0.11, 0.2, 4).scale(1, 1, 0.3), -0.27, 0, 0, 0, 0, -Math.PI / 2)]), fish = [0, 1, 2, 3, 4].map((i) => { const f = mesh(fishGeo, paint(["#ff8a3c", "#ffd23e", "#ff8a3c", "#f2f2f2", "#ffd23e"][i], 0.5), water, 0, 0, 0, false); f.userData = { r: 1.6 + rnd() * 1.4, y: -1.6 - rnd() * 1.6, s: 0.16 + rnd() * 0.12, p: rnd() * 6 }; return f; });
  const caustic = drawn(256, 256, (g, w) => { const pts = Array.from({ length: 22 }, () => [rnd() * w, rnd() * w]), img = g.createImageData(w, w); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { let a = 1e9, b = 1e9; for (const [px, py] of pts) { const dx = Math.min(Math.abs(x - px), w - Math.abs(x - px)), dy = Math.min(Math.abs(y - py), w - Math.abs(y - py)), d = dx * dx + dy * dy; if (d < a) { b = a; a = d; } else if (d < b) b = d; } const v = Math.max(0, 1 - (Math.sqrt(b) - Math.sqrt(a)) / 9) ** 2 * 255, k = (y * w + x) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = v; img.data[k + 3] = 255; } g.putImageData(img, 0, 0); });
  const lights = [1, 0.7].map((s, i) => { const t = caustic.t.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.4 * s, 1.4 * s); const m = new THREE.Mesh(bed, new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.075, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.y = POOL.floor + 0.02 + i * 0.01; m.renderOrder = 1; water.add(m); return t; });

  /* Мөлшерлі ыдыс: табаны 1 дм², сондықтан 1 дм биіктік = 1000 см³ */
  const tank = new THREE.Group(); tank.position.set(TANK.x, TANK.base, 0); scene.add(tank); const pane = mesh(new THREE.BoxGeometry(1.08, TANK.height, 1.08), glass, tank, 0, TANK.height / 2, 0, false); pane.renderOrder = 6; mesh(round(1.3, 0.12, 1.3, 0.04), M.navy, tank, 0, 0.02, 0);
  const posts = []; for (const a of [1, -1]) for (const b of [1, -1]) posts.push(at(new THREE.BoxGeometry(0.05, TANK.height, 0.05), a * 0.54, TANK.height / 2, b * 0.54)); for (let i = 1; i <= 20; i++) { const l = i % 5 ? 0.18 : 0.4; for (const s of [1, -1]) posts.push(at(new THREE.BoxGeometry(l, 0.022, 0.02), -0.52 + l / 2, 0.08 + i * 0.1, s * 0.55)); } mesh(joinUp(posts), M.navy, tank, 0, 0, 0, false);
  const tankWater = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshPhysicalMaterial({ color: "#58cfd2", roughness: 0.1, transparent: true, opacity: 0.8 })); tankWater.position.y = 0.08; tankWater.renderOrder = 5; tank.add(tankWater);
  mesh(joinUp([at(new THREE.BoxGeometry(1.15, 0.05, 0.5), 0, 0, 0), at(new THREE.BoxGeometry(1.15, 0.18, 0.04), 0, 0.08, 0.25), at(new THREE.BoxGeometry(1.15, 0.18, 0.04), 0, 0.08, -0.25)]), M.steel, scene, POOL.x + 0.5, -0.1, 0).rotation.z = -0.16;
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.07, 1, 12).translate(0, -0.5, 0), new THREE.MeshBasicMaterial({ color: "#8fe8e2", transparent: true, opacity: 0.8 })); stream.position.set(TANK.x - 0.28, -0.2, 0); stream.visible = false; scene.add(stream); tintWall();

  /* ── Денелер ── */
  const speck = (base, dots, n) => drawn(256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (let i = 0; i < n; i++) { g.fillStyle = dots[i % dots.length]; g.globalAlpha = 0.5; g.beginPath(); g.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 3.4, 0, 7); g.fill(); } }).t;
  const skin = { concrete: paint("#ffffff", 0.95, 0, { map: speck("#c3c0b8", ["#a29f97", "#dcd9d1", "#8e8b84"], 520) }), granite: paint("#ffffff", 0.7, 0, { map: speck("#a08f8a", ["#4d4644", "#e6d6cf", "#7a6a66"], 1300) }), steel: paint("#a9b7c3", 0.26, 0.9), ice: M.ice, birch: M.wood };
  function makeLoad({ kind, size: [w, h, d] }) {
    const g = new THREE.Group();
    if (kind === "birch") { mesh(new THREE.CylinderGeometry(h / 2, h / 2, w, 30).rotateZ(Math.PI / 2), paint("#f1ece2", 0.85), g); for (const s of [1, -1]) mesh(new THREE.CylinderGeometry(h / 2 - 0.05, h / 2 - 0.05, 0.02, 30).rotateZ(Math.PI / 2), M.woodEnd, g, s * w / 2, 0, 0, false); const marks = []; for (let i = 0; i < 16; i++) { const a = rnd() * 6.28; marks.push(at(new THREE.BoxGeometry(0.05, 0.02, 0.2), (rnd() - 0.5) * w * 0.86, Math.cos(a) * h / 2, Math.sin(a) * h / 2, a, 0, 0)); } mesh(joinUp(marks), M.dark, g, 0, 0, 0, false); }
    else if (kind === "sub") { mesh(new THREE.CapsuleGeometry(h / 2, w - h, 10, 28).rotateZ(Math.PI / 2), M.yellow, g); mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.26, 22), M.yellow, g, 0, h / 2 + 0.06, 0); mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 8), M.dark, g, 0.06, h / 2 + 0.3, 0); for (const x of [-0.32, 0.05, 0.42]) for (const s of [1, -1]) { mesh(new THREE.TorusGeometry(0.105, 0.028, 10, 22), M.navy, g, x, 0.06, s * h * 0.485, false); mesh(new THREE.CircleGeometry(0.1, 20), paint("#9fe7ff", 0.1, 0, { emissive: "#4fb8dd", emissiveIntensity: 0.4, side: THREE.DoubleSide }), g, x, 0.06, s * h * 0.486, false); } const prop = new THREE.Group(); prop.position.x = -w / 2 - 0.05; g.add(prop); mesh(joinUp([at(new THREE.BoxGeometry(0.04, 0.56, 0.11), 0, 0, 0), at(new THREE.BoxGeometry(0.04, 0.11, 0.56), 0, 0, 0)]), M.steel, prop); g.userData.prop = prop; mesh(joinUp([at(new THREE.BoxGeometry(0.28, 0.5, 0.04), -w / 2 + 0.2, 0.32, 0), at(new THREE.BoxGeometry(0.28, 0.04, 1.1), -w / 2 + 0.22, 0, 0)]), M.navy, g); }
    else { mesh(round(w, h, d, kind === "steel" ? 0.03 : 0.07), skin[kind], g); if (kind !== "ice") for (const s of [1, -1]) mesh(new THREE.TorusGeometry(0.08, 0.024, 8, 16), M.steel, g, s * w * 0.32, h / 2 + 0.04, 0); }
    return g;
  }

  /* ── Кеме ── */
  const ship = new THREE.Group(); ship.visible = false; scene.add(ship);
  const plan = (e = 0) => { const s = new THREE.Shape(), b = 1 - e; s.moveTo(-2.5 + e, -b + 0.12); s.quadraticCurveTo(-2.5 + e, -b, -2.36, -b); s.lineTo(1.7, -b); s.quadraticCurveTo(2.55, -b * 0.72, 2.95 - e, 0); s.quadraticCurveTo(2.55, b * 0.72, 1.7, b); s.lineTo(-2.36, b); s.quadraticCurveTo(-2.5 + e, b, -2.5 + e, b - 0.12); s.closePath(); return s; };
  const tier = (y0, y1, mat, e = 0) => { const g = new THREE.ExtrudeGeometry(plan(e), { depth: y1 - y0, bevelEnabled: false, curveSegments: 14 }).rotateX(-Math.PI / 2); return mesh(g, mat, ship, 0, y0, 0); };
  tier(0, SHIP.line - 0.03, M.red); tier(SHIP.line - 0.03, SHIP.line + 0.03, M.white, -0.012); tier(SHIP.line + 0.03, SHIP.height, M.navy); tier(SHIP.height, SHIP.height + 0.02, M.wood, 0.06);
  const bridge = new THREE.Group(); bridge.position.set(-1.98, SHIP.height, 0); ship.add(bridge); mesh(round(0.78, 0.7, 1.5, 0.07), M.white, bridge, 0, 0.35, 0); mesh(round(0.62, 0.46, 1.24, 0.06), M.white, bridge, 0.02, 0.9, 0); mesh(round(0.66, 0.2, 1.28, 0.03), paint("#1f4e74", 0.15, 0.2), bridge, 0.02, 0.96, 0); mesh(round(0.76, 0.07, 1.42, 0.02), M.crane, bridge, 0.02, 1.15, 0); mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.5, 20), M.crane, bridge, -0.16, 1.4, 0); mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.12, 20), M.navy, bridge, -0.16, 1.55, 0);
  const rail = []; for (let i = 0; i < 9; i++) for (const s of [1, -1]) rail.push(at(new THREE.CylinderGeometry(0.013, 0.013, 0.2, 6), -1.45 + i * 0.4, SHIP.height + 0.1, s * 0.93)); for (const s of [1, -1]) rail.push(at(new THREE.BoxGeometry(3.24, 0.02, 0.02), 0.15, SHIP.height + 0.2, s * 0.93)); mesh(joinUp(rail), M.white, ship, 0, 0, 0, false);
  mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.9, 8), M.white, ship, 2.5, SHIP.height + 0.45, 0); const flags = new THREE.Group(); ship.add(flags); { const a = new THREE.Vector3(2.5, SHIP.height + 0.88, 0), b = new THREE.Vector3(-1.95, SHIP.height + 1.7, 0), tri = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.1, 0, 0), new THREE.Vector3(0.1, 0, 0), new THREE.Vector3(0, -0.24, 0)]); tri.computeVertexNormals(); for (let i = 1; i < 16; i++) { const f = new THREE.Mesh(tri, new THREE.MeshBasicMaterial({ color: ["#ffd23e", "#2a9fd6", "#d3402f", "#2f9b6c"][i % 4], side: THREE.DoubleSide })); f.position.lerpVectors(a, b, i / 16); f.position.y -= Math.sin(i / 16 * Math.PI) * 0.18; flags.add(f); } flags.visible = false; }
  const cargo = [], slot = (i) => { const layer = Math.floor(i / 6), k = i % 6; return new THREE.Vector3(-0.92 + (k % 3) * 0.99, SHIP.height + 0.02 + CARGO.h * (layer + 0.5), k < 3 ? 0.36 : -0.36); };

  /* ── Күш нұсқарлары ── */
  const label = (text, color) => { const d = drawn(300, 110, (g) => { g.font = "800 82px Onest, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 14; g.strokeStyle = "#fff"; g.lineJoin = "round"; g.strokeText(text[0], 62, 50); g.fillStyle = color; g.fillText(text[0], 62, 50); g.font = "800 50px Onest, sans-serif"; g.textAlign = "left"; g.strokeText(text.slice(1), 88, 74); g.fillText(text.slice(1), 88, 74); }); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: d.t, depthTest: false, transparent: true, toneMapped: false })); s.scale.set(1.5, 0.55, 1); s.renderOrder = 21; return s; };
  const arrow = (color, text, dir) => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true, toneMapped: false }), shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1, 14).translate(0, 0.5, 0), m), head = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.32, 20).translate(0, 0.16, 0), m), tag = label(text, color); shaft.renderOrder = head.renderOrder = 20; g.add(shaft, head, tag); g.visible = false; scene.add(g); return { g, set(len) { g.visible = len > 0.04; const l = Math.max(0.02, len - 0.3); shaft.scale.y = l * dir; head.position.y = l * dir; head.rotation.x = dir > 0 ? 0 : Math.PI; tag.position.set(0.95, (l + 0.12) * dir, 0); } }; };
  const up = arrow("#0b57c9", "FA", 1), down = arrow("#c8281c", "Fауыр", -1);

  /* ── Шашырау, көпіршік, шағала ── */
  const drops = [], dropMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 8, 6), new THREE.MeshPhysicalMaterial({ color: "#c9f6f4", roughness: 0.1 }), 90), bubbles = [], bubbleMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.05, transparent: true, opacity: 0.7 }), 70), dummy = new THREE.Object3D(); dropMesh.frustumCulled = bubbleMesh.frustumCulled = false; scene.add(dropMesh, bubbleMesh);
  const ripples = []; const ripple = (x, z, a) => { ripples.push({ x, z, a, t: 0 }); if (ripples.length > 5) ripples.shift(); };
  const splash = (x, z, size) => { ripple(x, z, 0.16 * size); for (let i = 0; i < 34 * size && drops.length < 90; i++) { const a = Math.random() * 6.28, v = 0.7 + Math.random() * 1.6; drops.push({ p: [x + Math.cos(a) * 0.5, 0.05, z + Math.sin(a) * 0.5], v: [Math.cos(a) * v, 2 + Math.random() * 3.2 * size, Math.sin(a) * v] }); } };
  const bubble = (x, y, z, n = 1) => { for (let i = 0; i < n && bubbles.length < 70; i++) bubbles.push({ p: [x + (Math.random() - 0.5) * 0.9, y + (Math.random() - 0.5) * 0.5, z + (Math.random() - 0.5) * 0.9], s: 0.5 + Math.random(), w: Math.random() * 6 }); };
  const wingGeo = new THREE.BufferGeometry(); wingGeo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0.09, 0, 0, -0.09, 0.42, 0.05, -0.05], 3)); wingGeo.computeVertexNormals(); const wingMat = paint("#ffffff", 0.7, 0, { side: THREE.DoubleSide }), gulls = [0, 1, 2].map((i) => { const g = new THREE.Group(); mesh(new THREE.SphereGeometry(0.07, 10, 8).scale(0.8, 0.8, 2.3), M.white, g, 0, 0, 0, false); const l = new THREE.Mesh(wingGeo, wingMat), r = new THREE.Mesh(wingGeo, wingMat); r.scale.x = -1; g.add(l, r); g.userData = { l, r, p: i * 2.1, rad: 3 + i * 0.9 }; scene.add(g); return g; });

  /* ── Күй ── */
  const W = { t: 0, fast: 1, trolleyX: 0.4, loadY: 2.2, goalX: 0.4, goalY: 2.2, load: null, spec: null, held: true, body: null, tankVolume: 0, rho: 1, speed: 0, sway: 0, swayV: 0, ship: { y: 0, v: 0, tilt: 0, mass: SHIP.mass, on: false, sunk: false }, night: 0, wantNight: 0, showUp: false, showDown: false, forceScale: 0.62 / 9.8 };
  const view = { theta: 0.42, phi: 1.3, zoom: 1, target: new THREE.Vector3(0.6, 0.1, 0), need: [9, 11], goal: null, w: 1, h: 1 };
  const distance = () => { const t = Math.tan(camera.fov * Math.PI / 360) * 2; return Math.max(view.need[0] / t, view.need[1] / (t * camera.aspect)) * view.zoom; };
  function placeCamera() { const d = distance(), s = Math.sin(view.phi); camera.position.set(view.target.x + d * s * Math.sin(view.theta), view.target.y + d * Math.cos(view.phi), view.target.z + d * s * Math.cos(view.theta)); camera.lookAt(view.target); }
  const wave = (x, z) => { let y = 0.022 * Math.sin(1.4 * x + 1.2 * W.t) + 0.018 * Math.sin(2.1 * z - 1.5 * W.t + x); for (const r of ripples) { const d = Math.hypot(x - r.x, z - r.z), f = r.t * 2.3; if (d < f + 0.4) y += r.a * Math.exp(-d * 0.55 - r.t * 1.5) * Math.cos(6 * (d - f)); } return y; };
  const sunk = () => (W.spec ? sunkShare(W.held ? W.loadY : W.body.y, W.spec.size[1]) : 0);
  const loadPlace = () => (W.held ? W.loadY : W.body.y);
  function stretch(m, a, b) { const d = b.clone().sub(a), l = Math.max(0.001, d.length()); m.position.copy(a).addScaledVector(d, 0.5); m.scale.y = l; m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.divideScalar(l)); }
  let lastShare = 0;

  function update(dt, draw = true) {
    W.t += dt; const k = Math.min(1, dt * 3);
    W.night += (W.wantNight - W.night) * k * 0.4; sun.color.set("#fff3dc").lerp(new THREE.Color("#ffb377"), W.night); sun.intensity = 2.7 - 0.7 * W.night; rayMat.opacity = 0.55 * W.night; lampMat.emissiveIntensity = 0.5 + 2 * W.night; rays.rotation.y = W.t * 0.5;
    tint.top.lerp(want.top, k); tint.deep.lerp(want.deep, k); if (Math.abs(tint.top.r - want.top.r) + Math.abs(tint.deep.b - want.deep.b) > 0.002) tintWall();
    const dx = clamp(W.goalX - W.trolleyX, -2.6 * dt * W.fast, 2.6 * dt * W.fast), dy = clamp(W.goalY - W.loadY, -1.9 * dt * W.fast, 1.9 * dt * W.fast); W.trolleyX += dx; W.loadY += dy; W.speed = dt ? Math.hypot(dx, dy) / dt : 0; W.swayV += (-9 * W.sway - 1.6 * W.swayV + dx / Math.max(dt, 0.001) * -0.35) * dt; W.sway += W.swayV * dt;
    if (!W.held && W.body) W.body = moveBody(W.body, { mass: W.spec.mass, volume: W.spec.volume, height: W.spec.size[1], rho: W.rho, floor: POOL.floor + 0.12 }, dt);
    trolley.position.x = W.trolleyX;
    const h = W.spec && W.held ? W.spec.size[1] / 2 : 0.31, pack = 0.62, hx = W.trolleyX + W.sway * 0.35, hz = W.liftZ || 0, hookY = W.loadY + h + pack; hook.position.set(hx, hookY, hz); gauge.position.set(hx, hookY + 0.62, hz); gauge.rotation.y = view.theta;
    ropes.forEach((r) => stretch(r, new THREE.Vector3(hx + r.userData.dx * 0.6, hookY + 1.02, hz), new THREE.Vector3(W.trolleyX + r.userData.dx, BEAM + 0.7, 0)));
    const hung = W.held && (W.load || W.lifting); slings.forEach((s, i) => { s.visible = !!hung; if (hung) { const [w, sh] = W.load ? W.spec.size : [CARGO.l, CARGO.h, CARGO.d]; stretch(s, new THREE.Vector3(hx, hookY - 0.16, hz), new THREE.Vector3(hx + (i % 2 ? 1 : -1) * w * 0.32, W.loadY + sh / 2, hz + (W.load ? 0 : (i < 2 ? 1 : -1) * 0.25))); } });
    if (W.load) { W.load.position.set(W.held ? hx : W.trolleyDrop, loadPlace(), 0); W.load.rotation.z = W.held ? -W.sway * 0.06 : W.load.rotation.z * (1 - k); if (W.load.userData.prop) W.load.userData.prop.rotation.x += dt * 9; }
    if (W.lifting) { W.lifting.position.set(hx, W.loadY, hz); }
    const share = sunk(); if (W.load && Math.abs(share - lastShare) > 0.0001) { if (share > 0.02 && share < 0.98 && Math.random() < 0.35) ripple(W.load.position.x, 0, 0.02); if (share > 0.3 && Math.random() < 0.25) bubble(W.load.position.x, loadPlace() - 0.2, 0); } lastShare = share;
    if (W.spec && W.measure) { const v = share * W.spec.volume; if (v > W.poured) W.poured = v; }
    const flow = W.poured - W.tankVolume, add = clamp(flow, -3 * dt, Math.max(0.12, flow * 2.2) * dt); W.tankVolume = Math.max(0, W.tankVolume + add); stream.visible = flow > 0.004; if (stream.visible) { stream.scale.y = Math.max(0.1, TANK.height - 0.02 - W.tankVolume); stream.scale.x = stream.scale.z = 0.6 + Math.min(1, flow * 3); } tankWater.scale.y = Math.max(0.001, W.tankVolume); tankWater.visible = W.tankVolume > 0.003;
    const s = W.ship; if (s.on) { const rest = s.sunk ? POOL.floor + 0.1 : -s.mass / (W.rho * SHIP.area); if (s.sunk) { s.v += (-0.55 - s.v) * dt; s.y = Math.max(rest, s.y + s.v * dt); if (s.y <= rest) s.v = 0; s.tilt += (0.16 - s.tilt) * dt * 0.8; if (s.y > rest + 0.05 && Math.random() < 0.6) bubble(-0.5 + Math.random() * 2.4, s.y + 0.8, 0); } else { s.v += ((rest - s.y) * 26 - s.v * 3.4) * dt; s.y += s.v * dt; s.tilt += ((s.lean || 0) - s.tilt) * k; } ship.position.set(0, s.y + (s.sunk ? 0 : 0.018 * Math.sin(W.t * 1.3)), 0); ship.rotation.z = s.tilt + (s.sunk ? 0 : 0.008 * Math.sin(W.t * 0.9)); ship.rotation.x = s.sunk ? s.tilt * 0.6 : 0.012 * Math.sin(W.t * 1.1); flags.children.forEach((f, i) => { f.rotation.y = 0.5 * Math.sin(W.t * 4 + i); }); }
    for (let i = ripples.length; i--;) if ((ripples[i].t += dt) > 4) ripples.splice(i, 1);
    const p = topGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, wave(p.getX(i), p.getZ(i))); p.needsUpdate = true; topGeo.computeVertexNormals(); rim.forEach(([x, z], i) => { wp[i * 9 + 1] = wave(x, z); }); wall.attributes.position.needsUpdate = true;
    lights[0].offset.set(W.t * 0.02, W.t * 0.013); lights[1].offset.set(-W.t * 0.016, W.t * 0.02); weeds.forEach((w) => { w.rotation.z = 0.13 * Math.sin(W.t * 1.1 + w.userData.phase); });
    fish.forEach((f) => { const u = f.userData, a = u.p + W.t * u.s; f.position.set(Math.cos(a) * u.r, u.y + 0.1 * Math.sin(a * 3), -1.15 + Math.sin(a) * 0.55); f.rotation.y = Math.atan2(-Math.cos(a) * 0.55, -Math.sin(a) * u.r); });
    gulls.forEach((g) => { const u = g.userData, a = u.p + W.t * 0.32, f = 0.5 * Math.sin(W.t * 7 + u.p); g.position.set(-2 + Math.cos(a) * u.rad * 1.5, 6.55 + 0.25 * Math.sin(a * 2), Math.sin(a) * u.rad - 1.5); g.rotation.y = -a; u.l.rotation.z = f; u.r.rotation.z = -f; });
    for (let i = drops.length; i--;) { const d = drops[i]; d.v[1] -= 9.8 * dt; d.p = d.p.map((v, j) => v + d.v[j] * dt); if (d.p[1] < 0) drops.splice(i, 1); }
    for (let i = 0; i < 90; i++) { const d = drops[i]; if (d) dummy.position.set(...d.p); dummy.scale.setScalar(d ? 1 : 0); dummy.updateMatrix(); dropMesh.setMatrixAt(i, dummy.matrix); } dropMesh.instanceMatrix.needsUpdate = true;
    for (let i = bubbles.length; i--;) { const b = bubbles[i]; b.p[1] += (0.9 + b.s * 0.5) * dt; b.p[0] += Math.sin(W.t * 5 + b.w) * 0.15 * dt; if (b.p[1] > -0.03) bubbles.splice(i, 1); } for (let i = 0; i < 70; i++) { const b = bubbles[i]; if (b) dummy.position.set(...b.p); dummy.scale.setScalar(b ? b.s : 0); dummy.updateMatrix(); bubbleMesh.setMatrixAt(i, dummy.matrix); } bubbleMesh.instanceMatrix.needsUpdate = true;
    const lx = W.load ? W.load.position.x : 0; up.g.position.set(lx, loadPlace(), 0); down.g.position.set(lx, loadPlace(), 0); up.set(W.load && W.showUp ? W.rho * 9.8 * W.spec.volume * share * W.forceScale : 0); down.set(W.load && W.showDown ? W.spec.mass * 9.8 * W.forceScale : 0);
    if (view.goal) { const g = view.goal, q = Math.min(1, dt * 2.6); view.theta += (g.theta - view.theta) * q; view.phi += (g.phi - view.phi) * q; view.zoom += (1 - view.zoom) * q; view.target.lerp(g.target, q); view.need = view.need.map((v, i) => v + (g.need[i] - v) * q); }
    placeCamera(); if (draw) renderer.render(scene, camera);
  }

  const ray = new THREE.Raycaster(); W.measure = true; W.poured = 0; W.trolleyDrop = 0;
  return {
    W, view, scene, camera, renderer, update, setGauge, splash, bubble, sunk,
    resize(w, h) { view.w = w; view.h = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
    look(name) { view.goal = name === "ship" ? { theta: 0.5, phi: 1.27, target: new THREE.Vector3(-0.8, 0.75, 0), need: [11, 15.4] } : { theta: 0.42, phi: 1.3, target: new THREE.Vector3(0.75, 0.75, 0), need: [11.2, 12.2] }; },
    rotate(dx, dy) { view.goal = null; view.theta -= dx * 0.008; view.phi = clamp(view.phi - dy * 0.006, 0.35, 1.52); }, zoom(f) { view.goal = null; view.zoom = clamp(view.zoom * f, 0.45, 1.5); },
    unitsPerPixel: () => distance() * Math.tan(camera.fov * Math.PI / 360) * 2 / view.h,
    hits(x, y) { if (!W.load || !W.held) return false; ray.setFromCamera(new THREE.Vector2(x / view.w * 2 - 1, 1 - y / view.h * 2), camera); if (ray.intersectObject(W.load, true).length) return true; const v = W.load.position.clone().project(camera), px = (v.x + 1) / 2 * view.w, py = (1 - v.y) / 2 * view.h; return Math.hypot(px - x, py - y) < 34; },
    setLoad(spec) { if (W.load) scene.remove(W.load); W.load = null; W.spec = spec; W.held = true; W.body = null; if (spec) { W.load = makeLoad(spec); scene.add(W.load); } lastShare = 0; },
    release() { W.held = false; W.trolleyDrop = W.load.position.x; W.body = { y: W.loadY, v: 0 }; },
    drain() { W.poured = 0; }, liquid(name) { const glycerin = name === "glycerin"; W.rho = glycerin ? 1.26 : 1; want.top.set(glycerin ? "#f3dfa0" : "#7fe3dc"); want.deep.set(glycerin ? "#b98a3e" : "#0f6d9c"); }, night(v) { W.wantNight = v; },
    showShip(on) { ship.visible = on; W.ship = { y: -SHIP.mass / SHIP.area, v: 0, tilt: 0, mass: SHIP.mass, on, sunk: false }; cargo.splice(0).forEach((c) => c.removeFromParent()); flags.visible = false; if (W.lifting) { W.lifting.removeFromParent(); W.lifting = null; } W.liftZ = 0; },
    party(on) { flags.visible = on; }, pick(i) { W.lifting = mesh(cargoGeo, cargoPaint[i % 6], scene); W.liftZ = slot(i).z; }, slotAt: (i) => { const p = slot(i); return [p.x, p.y + W.ship.y]; },
    drop(i) { const c = W.lifting; W.lifting = null; ship.add(c); c.position.copy(slot(i)); c.rotation.set(0, 0, 0); cargo.push(c); W.ship.mass += SHIP.cargo; W.ship.v -= 0.25; ripple(0, 1, 0.05); ripple(0, -1, 0.05); }, sink() { W.ship.sunk = true; splash(0.4, 0.8, 1); splash(-1, -0.6, 1); },
  };
}

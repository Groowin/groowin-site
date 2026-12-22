import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RULER, PLATE, SCREW, JARS } from "./model.mjs";
import { seeded, paint, rounded, placed, joined, addMesh, drawnTexture } from "../ортақ/three-kit.mjs";

const rnd = seeded(23), X = (mm) => -RULER / 20 + mm / 10, EDGE = 2.6, LANE = 2.12, COUNT = 20;
const M = {
  walnut: paint("#8a5633", 0.55), dark: paint("#5b3520", 0.6), brass: paint("#d9a441", 0.28, 0.85), silver: paint("#dfe6ec", 0.2, 0.92), steel: paint("#aab6c0", 0.3, 0.85), clay: paint("#edc79c", 0.92), clay2: paint("#d99f70", 0.92),
  tile: paint("#12979c", 0.35), tile2: paint("#0b6a78", 0.4), mat: paint("#1d5a4d", 0.85), velvet: paint("#33265e", 0.95), bead: new THREE.MeshPhysicalMaterial({ color: "#d43a1c", roughness: 0.16, clearcoat: 0.9, clearcoatRoughness: 0.12 }), iron: paint("#4a5058", 0.45, 0.6), white: paint("#fbf6ec", 0.7),
};
/* Қошқар мүйіз өрнегі: екі шиыршық пен ортаңғы өсімдік */
export function ornament(g, x, y, s, color) {
  g.save(); g.translate(x, y); g.strokeStyle = color; g.lineWidth = s * 0.13; g.lineCap = "round";
  for (const k of [1, -1]) { g.beginPath(); g.moveTo(0, s * 0.62); g.bezierCurveTo(k * s * 0.1, s * 0.1, k * s * 0.2, -s * 0.5, k * s * 0.58, -s * 0.46); g.bezierCurveTo(k * s * 0.98, -s * 0.4, k * s * 0.95, s * 0.2, k * s * 0.56, s * 0.16); g.bezierCurveTo(k * s * 0.32, s * 0.12, k * s * 0.38, -s * 0.18, k * s * 0.6, -s * 0.12); g.stroke(); }
  g.fillStyle = color; g.beginPath(); g.moveTo(0, -s * 0.62); g.lineTo(s * 0.13, -s * 0.36); g.lineTo(0, -s * 0.1); g.lineTo(-s * 0.13, -s * 0.36); g.fill(); g.restore();
}
const band = (w, h, base, ink, n) => drawnTexture(w, h, (g) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = ink; g.fillRect(0, h * 0.05, w, h * 0.04); g.fillRect(0, h * 0.91, w, h * 0.04); for (let i = 0; i < n; i++) ornament(g, (i + 0.5) * w / n, h * 0.5, h * 0.32, ink); });
const wood = (base, line, w = 1024, h = 512) => drawnTexture(w, h, (g) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const y = rnd() * h, a = 2 + rnd() * 7; g.strokeStyle = line; g.globalAlpha = 0.08 + rnd() * 0.16; g.lineWidth = 1 + rnd() * 3; g.beginPath(); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x / 130 + i) * a); g.stroke(); } });
const rulerFace = (kind) => drawnTexture(2048, 256, (g, w, h) => {
  const fine = kind === "fine", k = w / (RULER + 6), x = (mm) => (mm + 3) * k; g.fillStyle = fine ? "#e8eef2" : "#efc98d"; g.fillRect(0, 0, w, h); g.fillStyle = "#1f1a33"; g.font = "600 78px Rubik, sans-serif"; g.textAlign = "center";
  for (let mm = 0; mm <= RULER; mm += fine ? 1 : 5) { const l = mm % 10 === 0 ? 92 : mm % 5 === 0 ? 68 : 42; g.fillRect(x(mm) - (mm % 10 ? 1.5 : 2.5), 0, mm % 10 ? 3 : 5, l); if (mm % 10 === 0) g.fillText(String(mm / 10), x(mm) + (mm === 0 ? 10 : mm === RULER ? -12 : 0), 178); }
});
const arch = (w, h, r = 0) => { const s = r ? new THREE.Path() : new THREE.Shape(), b = h * 0.58; s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, b); s.quadraticCurveTo(w * 0.46, h * 0.86, 0, h); s.quadraticCurveTo(-w * 0.46, h * 0.86, -w / 2, b); s.closePath(); return s; };
const city = () => drawnTexture(1024, 860, (g, w, h) => {
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#2b2a6b"); sky.addColorStop(0.5, "#a65b8c"); sky.addColorStop(0.82, "#ffb27a"); g.fillStyle = sky; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; for (let i = 0; i < 46; i++) { g.globalAlpha = 0.4 + rnd() * 0.6; g.beginPath(); g.arc(rnd() * w, rnd() * h * 0.42, 1 + rnd() * 2.2, 0, 7); g.fill(); } g.globalAlpha = 1;
  g.fillStyle = "#fff4d2"; g.beginPath(); g.arc(800, 170, 46, 0, 7); g.fill(); g.fillStyle = "#4b3478"; g.beginPath(); g.arc(822, 156, 42, 0, 7); g.fill();
  g.fillStyle = "#7d4d63"; for (let i = 0; i < 9; i++) g.fillRect(i * 120 - 20, 640 + rnd() * 60, 112, 300);
  const dome = (x, y, r, c1, c2, ribs) => { g.fillStyle = "#c98a5b"; g.fillRect(x - r * 0.86, y, r * 1.72, r * 0.5); g.fillStyle = c2; g.fillRect(x - r * 0.86, y + r * 0.08, r * 1.72, r * 0.12); for (let i = 0; i < ribs; i++) { const a = -1 + 2 * i / ribs, b = -1 + 2 * (i + 1) / ribs; g.fillStyle = i % 2 ? c1 : c2; g.beginPath(); g.moveTo(x + a * r, y); g.bezierCurveTo(x + a * r * 1.12, y - r * 0.8, x + a * r * 0.45, y - r * 1.1, x, y - r * 1.36); g.bezierCurveTo(x + b * r * 0.45, y - r * 1.1, x + b * r * 1.12, y - r * 0.8, x + b * r, y); g.fill(); } g.strokeStyle = "#ffe6ae"; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y - r * 1.34); g.lineTo(x, y - r * 1.62); g.stroke(); };
  g.fillStyle = "#d69a66"; g.fillRect(250, 520, 520, 340); g.fillStyle = "#c98a5b"; g.fillRect(300, 400, 180, 460); g.fillRect(560, 400, 180, 460); dome(520, 440, 150, "#19b3b5", "#0f8f9c", 12); dome(210, 610, 74, "#1ba9b0", "#128694", 8); g.fillStyle = "#d69a66"; g.fillRect(396, 520, 250, 340); g.fillStyle = "#5c3550"; g.beginPath(); g.moveTo(440, 860); g.lineTo(440, 660); g.quadraticCurveTo(450, 590, 521, 562); g.quadraticCurveTo(592, 590, 602, 660); g.lineTo(602, 860); g.fill(); g.fillStyle = "#ffd98a"; for (const [x, y] of [[330, 600], [700, 600], [330, 700], [700, 700], [90, 720], [880, 730], [960, 760]]) g.fillRect(x, y, 24, 38);
});

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.42; pm.dispose();
  const camera = new THREE.PerspectiveCamera(26, 1, 1, 140);
  const key = new THREE.DirectionalLight("#ffdcae", 2.5); key.position.set(-9, 17, 12); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.normalBias = 0.03; key.shadow.bias = -0.0002; Object.assign(key.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12, near: 2, far: 45 }); scene.add(key, new THREE.HemisphereLight("#cbb8ff", "#b9743f", 0.55));
  const flameLight = new THREE.PointLight("#ff9a3d", 34, 16, 1.8); flameLight.position.set(1.7, 3.3, -3.4); scene.add(flameLight);

  /* ── Үстел ── */
  const grain = wood("#9a6139", "#4a2a16"); grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  addMesh(rounded(23.4, 0.7, 14, 0.25), paint("#ffffff", 0.5, 0, { map: grain }), scene, 0, -0.35, -0.5); addMesh(rounded(22.4, 2.3, 13, 0.16), M.dark, scene, 0, -1.8, -0.5);
  const carved = band(1024, 256, "#7a4a2b", "#e4b566", 6); for (const x of [-7.4, 0, 7.4]) { addMesh(rounded(7, 1.7, 0.2, 0.08), M.walnut, scene, x, -1.75, 6.02); addMesh(new THREE.PlaneGeometry(6.4, 1.2), paint("#ffffff", 0.6, 0, { map: carved }), scene, x, -1.75, 6.13, false); addMesh(new THREE.SphereGeometry(0.2, 18, 14), M.brass, scene, x, -1.75, 6.26); }
  for (const x of [-10.4, 10.4]) for (const z of [-6, 5]) addMesh(new THREE.CylinderGeometry(0.42, 0.3, 0.7, 18), M.brass, scene, x, -3.25, z);
  addMesh(rounded(18.6, 0.08, 5.6, 0.04), M.mat, scene, 0, 0.04, 2.7); const stitch = joined([...Array(44)].flatMap((_, i) => [placed(new THREE.BoxGeometry(0.22, 0.01, 0.04), -8.9 + i * 0.414, 0.085, 0.12), placed(new THREE.BoxGeometry(0.22, 0.01, 0.04), -8.9 + i * 0.414, 0.085, 5.28)])); addMesh(stitch, M.brass, scene, 0, 0, 0, false);

  /* ── Қабырға: терезе мен екі тақша ── */
  const wallShape = new THREE.Shape(); wallShape.moveTo(-11.4, 0); wallShape.lineTo(11.4, 0); wallShape.lineTo(11.4, 6.5); wallShape.lineTo(-11.4, 6.5); wallShape.closePath(); const HOLES = [[-7.9, 4.3, 4.7], [0, 7.4, 5.7], [7.9, 4.3, 4.7]]; for (const [x, w, h] of HOLES) { const p = arch(w, h, 1).getPoints(20).map((v) => new THREE.Vector2(v.x + x, v.y + 0.35)); wallShape.holes.push(new THREE.Path(p)); }
  addMesh(new THREE.ExtrudeGeometry(wallShape, { depth: 0.7, bevelEnabled: false, curveSegments: 16 }), M.clay, scene, 0, 0, -7.4); addMesh(new THREE.PlaneGeometry(22.8, 6.5), M.clay2, scene, 0, 3.25, -7.95, false); addMesh(new THREE.PlaneGeometry(7.6, 6.3), new THREE.MeshBasicMaterial({ map: city(), toneMapped: false }), scene, 0, 3.25, -7.8, false);
  addMesh(new THREE.BoxGeometry(22.8, 1.05, 0.86), paint("#ffffff", 0.4, 0, { map: band(2048, 96, "#0f8a90", "#ffe2a0", 24) }), scene, 0, 7, -7.05); addMesh(rounded(23.3, 0.26, 1.2, 0.08), M.walnut, scene, 0, 7.62, -7.05); addMesh(new THREE.BoxGeometry(22.8, 0.35, 0.95), M.tile2, scene, 0, 0.17, -7);
  for (const [x, w, h] of HOLES) { const pts = arch(w, h).getPoints(18).map((v) => new THREE.Vector3(v.x + x, v.y + 0.35, -6.68)); addMesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, "catmullrom", 0.05), 120, 0.09, 8, true), M.tile, scene, 0, 0, 0, false); }
  const jug = [[0, 0], [0.62, 0], [0.9, 0.5], [0.98, 0.95], [0.72, 1.45], [0.34, 1.75], [0.3, 2.2], [0.46, 2.4]].map(([a, b]) => new THREE.Vector2(a, b)); addMesh(new THREE.LatheGeometry(jug, 30), paint("#c56b3c", 0.6), scene, -8.6, 0.36, -7.3); addMesh(new THREE.TorusGeometry(0.42, 0.08, 10, 20, Math.PI * 1.1), paint("#c56b3c", 0.6), scene, -7.72, 1.75, -7.3).rotation.z = -Math.PI * 0.55; addMesh(new THREE.CylinderGeometry(0.62, 0.38, 0.5, 26), M.silver, scene, -7, 0.6, -7.2); 
  addMesh(rounded(2, 1.1, 0.9, 0.08), M.walnut, scene, 8.2, 0.92, -7.25); addMesh(rounded(2.1, 0.42, 1, 0.16), M.brass, scene, 8.2, 1.62, -7.25); addMesh(new THREE.TorusGeometry(0.42, 0.13, 14, 30), M.silver, scene, 6.75, 0.86, -7);

  /* ── Шырақ ── */
  const lamp = new THREE.Group(); lamp.position.set(1.7, 0, -3.6); scene.add(lamp); addMesh(new THREE.CylinderGeometry(0.75, 0.85, 0.16, 30), M.brass, lamp, 0, 0.08, 0); addMesh(new THREE.CylinderGeometry(0.13, 0.2, 1.7, 18), M.brass, lamp, 0, 0.95, 0); addMesh(new THREE.LatheGeometry([[0, 0], [0.45, 0.05], [0.78, 0.36], [0.7, 0.52], [0.2, 0.6]].map(([a, b]) => new THREE.Vector2(a, b)), 28), M.brass, lamp, 0, 1.75, 0);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 14).scale(1, 2.1, 1).translate(0, 0.36, 0), new THREE.MeshBasicMaterial({ color: "#ffd873", toneMapped: false })); flame.position.set(0, 2.4, 0); lamp.add(flame); const glowTex = drawnTexture(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, "rgba(255,196,98,.85)"); r.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }), glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glow.position.set(0, 2.8, 0); lamp.add(glow);

  /* ── Аспаптар ── */
  const anvil = new THREE.Group(); anvil.position.set(-9.9, 0, 0.6); scene.add(anvil); addMesh(new THREE.CylinderGeometry(0.72, 0.8, 0.9, 24), M.walnut, anvil, 0, 0.45, 0); addMesh(rounded(1.25, 0.4, 0.66, 0.08), M.iron, anvil, 0, 1.1, 0); addMesh(new THREE.ConeGeometry(0.27, 0.8, 20).rotateZ(Math.PI / 2), M.iron, anvil, -0.95, 1.12, 0);
  const hammer = new THREE.Group(); hammer.position.set(10.1, 0.28, 3); hammer.rotation.y = 0.35; scene.add(hammer); addMesh(new THREE.CylinderGeometry(0.11, 0.15, 3.4, 14).rotateX(Math.PI / 2), M.walnut, hammer); addMesh(rounded(1.3, 0.46, 0.46, 0.09), M.steel, hammer, 0, 0, -1.6);

  /* ── Құтылар ── */
  const ball = new THREE.SphereGeometry(1, 22, 16), dummy = new THREE.Object3D(), jars = {}; let at = 0;
  for (const [name, size] of Object.entries(JARS)) {
    const g = new THREE.Group(), r = size / 20, fill = new THREE.InstancedMesh(ball, M.bead, 78); g.position.set(-7.6 + at++ * 3.2, 0, -2.6); scene.add(g); let n = 0; for (let layer = 0; layer < 6; layer++) for (let i = 0; i < 13; i++) { const ring = i < 9 ? 0.82 : 0.4, a = (i < 9 ? i / 9 : (i - 9) / 4) * 6.283 + layer * 0.5; dummy.position.set(Math.cos(a) * ring, 0.2 + r + layer * 0.37, Math.sin(a) * ring); dummy.scale.setScalar(r); dummy.updateMatrix(); fill.setMatrixAt(n++, dummy.matrix); } fill.castShadow = true; g.add(fill);
    const glass = addMesh(new THREE.CylinderGeometry(1.28, 1.28, 2.75, 36, 1, true), new THREE.MeshPhysicalMaterial({ color: "#eafcff", roughness: 0.04, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false }), g, 0, 1.45, 0, false); glass.renderOrder = 3; addMesh(new THREE.CylinderGeometry(1.32, 1.36, 0.16, 36), M.brass, g, 0, 0.1, 0); addMesh(new THREE.TorusGeometry(1.28, 0.08, 10, 40).rotateX(Math.PI / 2), M.brass, g, 0, 2.82, 0);
    const tag = drawnTexture(128, 128, (c) => { c.fillStyle = "#fffaf0"; c.fillRect(0, 0, 128, 128); c.fillStyle = "#1f1a33"; c.font = "700 104px Rubik, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(name, 64, 72); }); addMesh(rounded(1.02, 1.02, 0.08, 0.04), M.walnut, g, 0, 1.35, 1.32); addMesh(new THREE.PlaneGeometry(0.86, 0.86), new THREE.MeshBasicMaterial({ map: tag, toneMapped: false }), g, 0, 1.35, 1.37, false);
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 3.2, 12), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 1.5; hit.userData.jar = name; g.add(hit); jars[name] = { g, hit, r };
  }

  /* ── Көрме тақтасы: 20 күміс ұя ── */
  const board = new THREE.Group(); board.position.set(7.1, 0.25, -3); board.rotation.x = -0.3; scene.add(board); addMesh(rounded(6.3, 6.1, 0.34, 0.3, 5), M.walnut, board, 0, 2.95, -0.2); addMesh(rounded(5.8, 5.6, 0.3, 0.26, 5), M.velvet, board, 0, 2.95, -0.05);
  const nests = [...Array(COUNT)].map((_, i) => { const u = (i - (COUNT - 1) / 2) / ((COUNT - 1) / 2), a = u * 1.95; return new THREE.Vector3(Math.sin(a) * 2.18, 3.25 - Math.cos(a) * 2.05 * (1 + 0.08 * Math.cos(a)), 0.24); }); addMesh(joined(nests.map((p) => placed(new THREE.TorusGeometry(0.35, 0.06, 8, 22), p.x, p.y, 0.14))), M.silver, board); addMesh(new THREE.TorusGeometry(0.5, 0.09, 12, 30), M.silver, board, 0, 0.55, 0.2).scale.set(1, 0.7, 1);

  /* ── Өлшеу орны ── */
  const rulers = {}; for (const kind of ["coarse", "fine"]) { const g = new THREE.Group(); scene.add(g); const len = (RULER + 6) / 10; addMesh(rounded(len, 0.14, 1.95, 0.03), kind === "fine" ? M.steel : M.walnut, g, 0, 0.16, EDGE + 0.98); const face = addMesh(new THREE.PlaneGeometry(len - 0.02, 1.93).rotateX(-Math.PI / 2), paint("#ffffff", kind === "fine" ? 0.42 : 0.6, 0, { map: rulerFace(kind) }), g, 0, 0.236, EDGE + 0.98, false); face.receiveShadow = true; rulers[kind] = g; }
  const lane = new THREE.Group(); scene.add(lane); addMesh(rounded(17, 0.1, 1.05, 0.03), M.walnut, lane, 0.1, 0.11, LANE - 0.06); addMesh(rounded(17, 0.5, 0.16, 0.05), M.walnut, lane, 0.1, 0.3, LANE - 0.56); addMesh(rounded(0.34, 0.8, 1.05, 0.06), M.brass, lane, X(0) - 0.17, 0.46, LANE - 0.06);
  const pusher = new THREE.Group(); scene.add(pusher); addMesh(rounded(0.36, 0.74, 0.92, 0.07), M.brass, pusher, 0.18, 0.5, LANE - 0.03); addMesh(new THREE.CylinderGeometry(0.1, 0.1, 0.7, 14), M.brass, pusher, 0.18, 1.15, LANE - 0.03); addMesh(new THREE.SphereGeometry(0.3, 20, 16), M.tile, pusher, 0.18, 1.66, LANE - 0.03);
  const plate = new THREE.Group(); scene.add(plate); addMesh(rounded(PLATE / 10, 0.16, 1.2, 0.05), M.silver, plate, X(PLATE / 2), 0.18, EDGE - 0.62); const etched = addMesh(new THREE.PlaneGeometry(PLATE / 10 - 0.2, 1).rotateX(-Math.PI / 2), paint("#ffffff", 0.3, 0.6, { map: band(1024, 170, "#dfe6ec", "#51606e", 6) }), plate, X(PLATE / 2), 0.268, EDGE - 0.62, false); etched.receiveShadow = true;
  const screw = new THREE.Group(); scene.add(screw); { const L = SCREW.length / 10, y = 0.5, z = EDGE - 0.42; addMesh(new THREE.CylinderGeometry(0.29, 0.29, L, 24).rotateZ(Math.PI / 2), M.steel, screw, X(0) + L / 2, y, z); const helix = new THREE.Curve(); helix.getPoint = (t, v = new THREE.Vector3()) => v.set(X(0) + t * L, y + Math.cos(t * SCREW.turns * 6.2832) * 0.32, z + Math.sin(t * SCREW.turns * 6.2832) * 0.32); addMesh(new THREE.TubeGeometry(helix, 480, 0.045, 7), M.silver, screw); addMesh(new THREE.CylinderGeometry(0.26, 0.26, 0.8, 24).rotateZ(Math.PI / 2), M.steel, screw, X(0) + L + 0.4, y, z); addMesh(new THREE.CylinderGeometry(0.62, 0.5, 0.36, 6).rotateZ(Math.PI / 2), M.brass, screw, X(0) + L + 0.95, y, z); }
  const beads = new THREE.InstancedMesh(ball, M.bead, COUNT); beads.castShadow = beads.receiveShadow = true; beads.frustumCulled = false; scene.add(beads);

  /* ── Күй ── */
  const W = { t: 0, items: [], jar: "A", light: 0 }, view = { theta: 0, phi: 1.02, zoom: 1, target: new THREE.Vector3(), need: [16, 25], goal: null, w: 1, h: 1 };
  const VIEWS = { table: { theta: -0.16, phi: 1.02, target: [0, 1.9, -0.6], need: [15.4, 25.4] }, row: { theta: -0.06, phi: 0.82, target: [-0.6, 1.1, 0.4], need: [12, 20.5] }, screw: { theta: 0.12, phi: 0.72, target: [-5.4, 0.3, 2], need: [6, 9.5] }, board: { theta: 0.28, phi: 1.12, target: [5.2, 2.6, -2], need: [9.6, 12.5] } };
  const distance = () => { const t = Math.tan(camera.fov * Math.PI / 360) * 2; return Math.max(view.need[0] / t, view.need[1] / (t * camera.aspect)) * view.zoom; };
  const local = new THREE.Vector3(), slot = (mm, r) => new THREE.Vector3(X(mm) + r, 0.16 + r, LANE);
  function step(b, dt) {
    b.t += dt; if (b.mode === "fly") { const k = Math.min(1, b.t / b.time); if (b.t < 0) return; b.p.lerpVectors(b.from, b.to(), k); b.p.y += Math.sin(k * Math.PI) * b.arc; if (k === 1) { b.mode = b.then || "rest"; b.t = 0; b.landed?.(); } }
    else if (b.mode === "rest") { b.p.lerp(b.to(), Math.min(1, dt * 26)); }
    else if (b.mode === "drop" && b.t > 0) { b.v.y -= 22 * dt; b.p.addScaledVector(b.v, dt); if (b.p.y < b.r + 0.02 && b.p.z < 6.5) { b.p.y = b.r + 0.02; if (b.v.y < -1.5) b.bounced?.(); b.v.y = b.v.y < -1.2 ? -b.v.y * 0.42 : 0; b.v.x *= 0.72; b.v.z *= 0.72; } }
  }
  function update(dt, draw = true) {
    W.t += dt; const f = 1 + 0.1 * Math.sin(W.t * 11) + 0.07 * Math.sin(W.t * 17.3); flame.scale.set(1, f, 1); flame.rotation.z = 0.06 * Math.sin(W.t * 5); flameLight.intensity = (34 + 26 * W.light) * (0.94 + 0.06 * f); glow.scale.setScalar(4.6 * (0.95 + 0.05 * f)); key.intensity = 2.5 + 0.6 * W.light;
    W.items.forEach((b) => step(b, dt)); for (let i = 0; i < COUNT; i++) { const b = W.items[i]; if (b) dummy.position.copy(b.p); dummy.scale.setScalar(b ? b.r : 0); dummy.updateMatrix(); beads.setMatrixAt(i, dummy.matrix); } beads.instanceMatrix.needsUpdate = true;
    for (const [name, j] of Object.entries(jars)) { const y = name === W.lift ? 0.35 : 0; j.g.position.y += (y - j.g.position.y) * Math.min(1, dt * 9); j.g.rotation.z += ((name === W.lift ? -0.16 : 0) - j.g.rotation.z) * Math.min(1, dt * 9); }
    if (view.goal) { const g = view.goal, q = Math.min(1, dt * 3); view.theta += (g.theta - view.theta) * q; view.phi += (g.phi - view.phi) * q; view.zoom += (1 - view.zoom) * q; view.target.lerp(local.set(...g.target), q); view.need = view.need.map((v, i) => v + (g.need[i] - v) * q); }
    const d = distance(), s = Math.sin(view.phi); camera.position.set(view.target.x + d * s * Math.sin(view.theta), view.target.y + d * Math.cos(view.phi), view.target.z + d * s * Math.cos(view.theta)); camera.lookAt(view.target); if (draw) renderer.render(scene, camera);
  }
  const ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.6), aim = (x, y) => ray.setFromCamera(new THREE.Vector2(x / view.w * 2 - 1, 1 - y / view.h * 2), camera);
  return {
    W, view, scene, camera, renderer, update, slot,
    resize(w, h) { view.w = w; view.h = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
    look(name) { view.goal = VIEWS[name]; }, rotate(dx, dy) { view.goal = null; view.theta = Math.min(0.95, Math.max(-0.95, view.theta - dx * 0.006)); view.phi = Math.min(1.4, Math.max(0.2, view.phi - dy * 0.006)); }, zoom(f) { view.goal = null; view.zoom = Math.min(1.35, Math.max(0.4, view.zoom * f)); },
    stage({ ruler, item }) { for (const k in rulers) rulers[k].visible = k === ruler; plate.visible = item === "plate"; screw.visible = item === "screw"; lane.visible = pusher.visible = item === "row"; },
    pushTo(mm) { pusher.position.x = X(mm); }, jarAt(x, y) { aim(x, y); return ray.intersectObjects(Object.values(jars).map((j) => j.hit))[0]?.object.userData.jar || null; },
    onPusher(x, y) { if (!pusher.visible) return false; const v = new THREE.Vector3(pusher.position.x + 0.18, 1.1, LANE).project(camera); return Math.hypot((v.x + 1) / 2 * view.w - x, (1 - v.y) / 2 * view.h - y) < 38; }, mmAt(x, y) { aim(x, y); const p = ray.ray.intersectPlane(ground, local); return p ? (p.x + RULER / 20) * 10 : null; },
    /* to — моншақ баратын орынды беретін функция: қатар жылжыса, моншақ та жылжиды */
    pour(jar, r, to, landed) { W.items.push({ r, mode: "fly", t: 0, time: 0.45, arc: 2.2, from: jars[jar].g.position.clone().add(new THREE.Vector3(1.1, 2.9, 0.4)), p: jars[jar].g.position.clone().add(new THREE.Vector3(1.1, 2.9, 0.4)), v: new THREE.Vector3(), to, landed }); }, clear() { W.items = []; }, lift(name) { W.lift = name; },
    place(r, to) { W.items.push({ r, mode: "rest", t: 0, p: to().clone(), v: new THREE.Vector3(), to }); },
    string(result, landed, bounced) { board.updateMatrixWorld(); W.items.forEach((b, i) => { const goal = nests[i].clone(); goal.z += result === "large" ? 0.36 : 0.05; board.localToWorld(goal); Object.assign(b, { mode: "fly", t: -i * 0.07, time: 0.6, arc: 2.6, from: b.p.clone(), to: () => goal, landed, bounced, then: result === "right" ? "rest" : "drop" }); b.v.set((rnd() - 0.5) * 2.4, result === "large" ? 1.2 : 0, 2.2 + rnd() * 2.4); }); },
  };
}

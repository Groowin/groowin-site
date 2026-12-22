import * as THREE from "three";
import { LENGTH, uniform, duration, pathAt, beats } from "./model.mjs";
import { seeded, paint, rounded, placed, joined, addMesh } from "../ортақ/three-kit.mjs";
import { person } from "../ортақ/people.mjs";
import { createStage } from "../ортақ/stage.mjs";

/* Таң атқан күзгі тау. Арқан түзу, сондықтан кабинаның биіктігі жүрген жолға пропорционал */
const rnd = seeded(31), FOOT = [-3, 2.5], TOP = [3, 9.7], HANG = 0.95;
const cableAt = (s) => [FOOT[0] + (TOP[0] - FOOT[0]) * s / LENGTH, FOOT[1] + (TOP[1] - FOOT[1]) * s / LENGTH];
const glowing = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
const M = { red: paint("#d61f45", 0.4, 0.1), white: paint("#fffaf0", 0.6), steel: paint("#5f6b73", 0.4, 0.6), wood: paint("#a9683a", 0.85), roof: paint("#2c5a48", 0.8), glass: glowing("#ffe2a0") };
/* Баурай: арқанның астымен көтеріледі, артына қарай биіктейді */
function ground(x, z) { const t = THREE.MathUtils.smoothstep(x, -3.4, 4.2), wave = Math.sin(x * 1.7 + z * 1.3) * 0.16 + Math.sin(x * 0.8 - z * 2.1) * 0.13, front = 1 - 0.93 * THREE.MathUtils.smoothstep(z, 0.35, 3.5); return 0.35 + (t * 7.4 + Math.max(0, -z) * 0.22 * (0.4 + t) + wave * Math.min(1, t * 6)) * front; }
function slope(scene) {
  const W = 13.4, D = 6.4, nx = 70, nz = 34, pos = [], col = [], at = (i, k) => { const x = -W / 2 + W * i / nx, z = -D / 2 + D * k / nz; return [x, ground(x, z), z]; }, tint = (y) => new THREE.Color(y < 1.3 ? "#9db04a" : y < 4.9 ? (rnd() < 0.5 ? "#c9a640" : "#b5a445") : y < 6.7 ? (rnd() < 0.5 ? "#a99b86" : "#b8a988") : "#f2f6fb");
  const tri = (a, b, c, color) => { pos.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) col.push(color.r, color.g, color.b); }, soil = new THREE.Color("#7b5138"), base = (p) => [p[0], -0.7, p[2]];
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const a = at(i, k), b = at(i + 1, k), c = at(i, k + 1), d = at(i + 1, k + 1); tri(a, c, b, tint((a[1] + b[1] + c[1]) / 3)); tri(b, c, d, tint((b[1] + c[1] + d[1]) / 3)); }
  const wall = (a, b) => { tri(a, base(a), b, soil); tri(b, base(a), base(b), soil); }; for (let i = 0; i < nx; i++) { wall(at(i, nz), at(i + 1, nz)); wall(at(i + 1, 0), at(i, 0)); } for (let k = 0; k < nz; k++) { wall(at(0, k), at(0, k + 1)); wall(at(nx, k + 1), at(nx, k)); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); addMesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }), scene);
}
function peaks(scene) {
  const stone = [new THREE.Color("#7f8fb3"), new THREE.Color("#92a0c0")], ice = [new THREE.Color("#ffffff"), new THREE.Color("#e6effb")];
  for (const [x, z, r, h, k] of [[-3.6, -4.4, 3, 6.9, 1], [0.1, -5.6, 3.6, 10.4, 2], [4.4, -4.8, 3.3, 11.9, 3], [-6.8, -5.8, 3, 6, 4], [7.6, -5.8, 3.2, 9.4, 5]]) {
    const g = new THREE.ConeGeometry(r, h, 26, 14).toNonIndexed(), p = g.attributes.position, col = []; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), y = p.getY(i) / h + 0.5, ridge = 1 + (Math.abs(Math.sin(a * 2.5 + k * 2)) * 0.34 - 0.17 + Math.sin(a * 7 + y * 13 + k) * 0.09) * Math.min(1, (1 - y) * 5); p.setX(i, p.getX(i) * ridge); p.setZ(i, p.getZ(i) * ridge); if (y > 0.02 && y < 0.97) p.setY(i, p.getY(i) + Math.sin(a * 5 + y * 21 + k * 3) * 0.2); }
    g.computeVertexNormals(); for (let i = 0; i < p.count; i += 3) { const a = Math.atan2(p.getZ(i), p.getX(i)), y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3 / h + 0.5, c = (y > 0.56 + Math.sin(a * 5 + k) * 0.11 ? ice : stone)[(i / 3) % 2]; for (let q = 0; q < 3; q++) col.push(c.r, c.g, c.b); } g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); addMesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }), scene, x, h / 2 - 0.7, z);
  }
}
function forest(scene) {
  const spots = []; for (let i = 0; i < 2600 && spots.length < 120; i++) { const x = -5.2 + rnd() * 10.4, z = -2.9 + rnd() * 5.9, y = ground(x, z), nearLine = Math.abs(z) < 0.55; if (y > 6.4 || (z > -0.5 && y + 1.1 > FOOT[1] + (x - FOOT[0]) * 1.2 - HANG - 0.62) || nearLine || (x < -1.75 && z > -1.5) || spots.some(([a, , b]) => Math.hypot(a - x, b - z) < 0.42)) continue; spots.push([x, y, z, 0.7 + rnd() * 0.5, rnd()]); }
  const birch = spots.filter((q) => q[4] < 0.6), fir = spots.filter((q) => q[4] >= 0.6); for (const [k, c] of [[0, "#f2b01e"], [1, "#ea8a1c"], [2, "#ffd04a"]]) addMesh(joined(birch.filter((_, i) => i % 3 === k).flatMap(([x, y, z, s]) => [placed(new THREE.IcosahedronGeometry(0.27 * s, 1).scale(1, 1.35, 1), x, y + 0.72 * s, z), placed(new THREE.IcosahedronGeometry(0.17 * s, 1), x + 0.12 * s, y + 0.5 * s, z + 0.08)])), paint(c, 0.9, 0, { flatShading: true }), scene);
  addMesh(joined(birch.map(([x, y, z, s]) => placed(new THREE.CylinderGeometry(0.03, 0.04, 0.6 * s, 6), x, y + 0.26 * s, z))), M.white, scene); addMesh(joined(fir.flatMap(([x, y, z, s]) => [[0.25, 0.35], [0.19, 0.62], [0.12, 0.87]].map(([r, h]) => placed(new THREE.ConeGeometry(r * s, 0.42 * s, 8), x, y + h * s, z)))), paint("#2d6a4f", 0.9, 0, { flatShading: true }), scene);
}
function station(scene, s, floor) { const [x, y] = cableAt(s), g = new THREE.Group(), deck = y - HANG - 0.62; g.position.set(x, 0, 0); scene.add(g); const h = deck - floor; addMesh(rounded(1.9, Math.max(0.16, h), 1.7, 0.05, 2), M.wood, g, 0, deck - Math.max(0.16, h) / 2, -0.15); addMesh(joined([[-0.8, -0.85], [0.8, -0.85]].map(([a, b]) => placed(new THREE.BoxGeometry(0.12, 2, 0.12), a, deck + 1, b))), M.wood, g); addMesh(new THREE.BoxGeometry(1.7, 1.5, 0.08), M.white, g, 0, deck + 0.75, -0.92); addMesh(joined([-0.45, 0.45].map((q) => placed(new THREE.BoxGeometry(0.5, 0.55, 0.03), q, deck + 0.95, -0.86))), M.glass, g, 0, 0, 0, false); addMesh(rounded(2.2, 0.14, 1.3, 0.05), M.roof, g, 0, deck + 2.02, -0.72); addMesh(new THREE.CylinderGeometry(0.4, 0.4, 0.12, 30).rotateX(Math.PI / 2), M.steel, g, 0, y, -0.32); }
function line(scene) {
  const [x0, y0] = cableAt(0), [x1, y1] = cableAt(LENGTH), len = Math.hypot(x1 - x0, y1 - y0); addMesh(new THREE.CylinderGeometry(0.028, 0.028, len, 8).rotateZ(Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2), paint("#2b3338", 0.5, 0.3), scene, (x0 + x1) / 2, (y0 + y1) / 2, 0);
  for (const s of [72, 152]) { const [x, y] = cableAt(s), g0 = ground(x, -0.55); addMesh(new THREE.CylinderGeometry(0.06, 0.11, y - g0 + 0.3, 10), M.steel, scene, x, (y + g0) / 2 - 0.05, -0.55); addMesh(new THREE.BoxGeometry(0.12, 0.1, 0.62), M.steel, scene, x, y + 0.06, -0.28); }
}
/* Медеу мұз айдыны — тау етегіндегі ақ сопақ */
function rink(scene) { const y = 0.42; addMesh(new THREE.CylinderGeometry(1, 1, 0.1, 44).scale(1.25, 1, 0.62), M.white, scene, -3.15, y, 1.75); addMesh(new THREE.CylinderGeometry(1, 1, 0.06, 44).scale(1.13, 1, 0.52), paint("#bfe6f5", 0.18, 0.1), scene, -3.15, y + 0.04, 1.75); const people = [["#2466d6", 0.4], ["#7a3fc0", 2.7]].map(([c, k]) => { const p = person(c, 0.3); scene.add(p.g); return { p, k }; }); return (time) => people.forEach(({ p, k }) => { const a = time * 0.5 + k; p.g.position.set(-3.15 + Math.cos(a) * 0.85, y + 0.07, 1.75 + Math.sin(a) * 0.34); p.g.rotation.y = -a; }); }
function cabin(scene) {
  const g = new THREE.Group(); scene.add(g); const w = 1.05, d = 0.8, post = (x, z) => placed(new THREE.BoxGeometry(0.07, 1.02, 0.07), x, 0.02, z); addMesh(rounded(w, 0.46, d, 0.09), M.red, g, 0, -0.33, 0); addMesh(joined([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => post(a * (w / 2 - 0.06), b * (d / 2 - 0.06)))), M.red, g); addMesh(rounded(w + 0.1, 0.16, d + 0.1, 0.07), M.red, g, 0, 0.55, 0); addMesh(new THREE.BoxGeometry(w + 0.02, 0.07, d + 0.02), M.white, g, 0, -0.2, 0); addMesh(new THREE.BoxGeometry(w - 0.14, 0.55, 0.03), M.glass, g, 0, 0.2, -d / 2 + 0.07, false);
  for (const [x, c, hat] of [[-0.22, "#2466d6", "#ffd04a"], [0.23, "#1b8a5f", "#ffffff"]]) { const p = person(c, 0.52, paint(hat, 0.8)); p.g.position.set(x, -0.5, 0.05); p.g.rotation.y = 0.2; g.add(p.g); } addMesh(new THREE.BoxGeometry(0.07, HANG - 0.55, 0.07), M.steel, g, 0, 0.62 + (HANG - 0.55) / 2, 0); addMesh(joined([-0.16, 0.16].map((x) => placed(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 16).rotateX(Math.PI / 2), x, HANG + 0.06, 0))), M.steel, g); return g;
}
export function createWorld(canvas) {
  const st = createStage(canvas, { fov: 7, exposure: 1.02, env: 0.4, key: { color: "#ffdcae", power: 2.9, at: [-8, 15, 11], box: 11 }, hemi: ["#cfe6ff", "#c79a62", 0.75], limits: { theta: 0.5, phi: [1.38, 1.53], zoom: [1, 1] } }), { scene } = st; slope(scene); peaks(scene); forest(scene); line(scene); station(scene, 0, 0.3); station(scene, LENGTH, ground(3, 0) - 0.3); const skate = rink(scene), car = cabin(scene), beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 18, 14), glowing("#d61f45"), 12), dummy = new THREE.Object3D(); beads.count = 0; beads.frustumCulled = false; scene.add(beads);
  const clouds = [[-3.2, 8.7, -3.4, 0.8], [1, 10.6, -3.6, 0.6], [4.6, 6.6, -3.2, 0.7]].map(([x, y, z, k]) => { const c = addMesh(joined([[0, 0, 0.5], [0.55, -0.08, 0.38], [-0.55, -0.1, 0.36], [0.2, 0.22, 0.36]].map(([a, b, r]) => placed(new THREE.SphereGeometry(r, 16, 12), a, b, 0))), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, transparent: true, opacity: 0.9 }), scene, x, y, z, false); c.scale.setScalar(k); c.userData.x = x; return c; });
  const W = { time: 0, t: 0, ride: uniform(4, 60), on: false, marks: false }, spot = new THREE.Vector3(), HOME = { theta: 0.06, phi: 1.46, target: [0, 5.05, 0], need: [12.3, 8.7] }, RATE = 10; st.look(HOME);
  const seat = (s) => { const [x, y] = cableAt(s); return spot.set(x, y - HANG, 0); };
  return {
    W, stage: st, home() { st.look(HOME); }, set(ride, marks = false) { Object.assign(W, { ride, t: 0, on: false, marks }); }, play() { W.t = 0; W.on = true; }, end() { W.t = duration(W.ride); W.on = false; }, hand(ride) { W.ride = ride; W.t = duration(ride); W.on = false; }, get s() { return pathAt(W.ride, W.t); },
    /* Кабина s жолын жүргендегі экрандағы орны: график осімен бір деңгейде тұру үшін */
    onScreen: (s) => st.screen(seat(s)),
    tick(dt, render = true) {
      W.time += dt; if (W.on) { W.t = Math.min(duration(W.ride), W.t + dt * RATE); if (W.t >= duration(W.ride)) W.on = false; } const p = seat(pathAt(W.ride, W.t)); car.position.copy(p); car.rotation.z = W.on ? Math.sin(W.time * 3) * 0.02 : 0; skate(W.time); clouds.forEach((c, i) => { c.position.x = c.userData.x + Math.sin(W.time * 0.08 + i * 2) * 0.5; });
      const list = W.marks ? beats(W.ride, W.t) : []; beads.count = list.length; list.forEach(([, s], i) => { dummy.position.copy(seat(s)); dummy.updateMatrix(); beads.setMatrixAt(i, dummy.matrix); }); beads.instanceMatrix.needsUpdate = true; st.draw(dt, render);
    },
  };
}

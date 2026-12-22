import * as THREE from "three";
import { EDGE, PERIOD, TAU, drop, omega, spot } from "./model.mjs";
import { seeded, paint, rounded, placed, joined, addMesh, drawnTexture } from "../ортақ/three-kit.mjs";
import { createStage } from "../ортақ/stage.mjs";
/* «Сарыарқа» велотрегі: 0,1 м = 1 бірлік; дөңгелек z = 0 жазықтығында */
export const SLOW = 25, DROP_T = 0.2, DROP_TIME = 1.7;
const U = 10, HUB = 4.45, rnd = seeded(41), M = { rubber: paint("#22252b", 0.85), rim: paint("#e9edf1", 0.25, 0.75), steel: paint("#c3cad3", 0.3, 0.8), black: paint("#2c3038", 0.55), yellow: paint("#ffc400", 0.45), wood: paint("#dca765", 0.7) };
function arena(scene) {
  /* Еңіс ағаш жол */
  const deck = drawnTexture(1024, 256, (c, w, h) => { c.fillStyle = "#e2ae6c"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { c.fillStyle = rnd() < 0.5 ? "#d9a25f" : "#e8b87a"; c.fillRect(0, y, w, 7); } c.fillStyle = "#1b1e24"; c.fillRect(0, h * 0.78, w, 7); c.fillStyle = "#d1202f"; c.fillRect(0, h * 0.66, w, 7); c.fillStyle = "#1665c1"; c.fillRect(0, h * 0.4, w, 9); }), track = addMesh(new THREE.PlaneGeometry(64, 9), new THREE.MeshStandardMaterial({ map: deck, roughness: 0.6 }), scene, 0, 2.6, -13); track.rotation.x = -0.75; addMesh(rounded(64, 1, 0.3, 0.05), paint("#f4f6f8", 0.6), scene, 0, 6.3, -16.4);
  /* Орындықтар */
  const seats = [[], [], []]; for (let row = 0; row < 5; row++) for (let i = 0; i < 46; i++) seats[Math.floor(rnd() * 3)].push(placed(new THREE.BoxGeometry(0.72, 0.6, 0.5), -21 + i * 0.93, 7.2 + row * 0.85, -18 - row * 1.1)); seats.forEach((g, i) => addMesh(joined(g), paint(["#ffc400", "#1c9ad6", "#f4f6f8"][i], 0.7), scene, 0, 0, 0, false)); addMesh(new THREE.BoxGeometry(64, 9, 0.4), paint("#cfd8e2", 0.9), scene, 0, 10, -24.5); addMesh(joined(Array.from({ length: 9 }, (_, i) => placed(new THREE.BoxGeometry(0.35, 9, 0.5), -24 + i * 6, 13, -23.8))), paint("#8d99a8", 0.7), scene);
  addMesh(new THREE.BoxGeometry(64, 0.4, 20), paint("#8fb7d0", 0.8), scene, 0, -0.2, -3.2); addMesh(new THREE.BoxGeometry(64, 0.02, 0.35), paint("#f4f6f8", 0.7), scene, 0, 0.02, -7.5);
}
/* Дөңгелектің тұғыры: екі сирақ, табан */
function stand(scene) { addMesh(rounded(4.6, 0.35, 2.6, 0.1), M.black, scene, 0, 0.18, -0.2); for (const z of [-0.62]) { const leg = addMesh(rounded(0.42, HUB - 0.1, 0.24, 0.08), M.yellow, scene, 0, HUB / 2, z); leg.castShadow = true; } addMesh(new THREE.CylinderGeometry(0.16, 0.16, 1.1, 18).rotateX(Math.PI / 2), M.steel, scene, 0, HUB, -0.2); }
function wheel() {
  const g = new THREE.Group(); addMesh(new THREE.TorusGeometry(3.42, 0.2, 18, 96), M.rubber, g); addMesh(new THREE.TorusGeometry(3.16, 0.09, 12, 96), M.rim, g); const spokes = []; for (let i = 0; i < 24; i++) spokes.push(new THREE.CylinderGeometry(0.018, 0.018, 3, 5).translate(0, 1.6, 0).rotateZ(i / 24 * TAU)); addMesh(joined(spokes), M.steel, g); addMesh(new THREE.CylinderGeometry(0.3, 0.3, 0.42, 24).rotateX(Math.PI / 2), M.black, g); addMesh(new THREE.CylinderGeometry(0.13, 0.13, 0.5, 18).rotateX(Math.PI / 2), M.yellow, g);
  /* Жапсырма сырғитын жолақ: 5 см сайын белгісі бар */
  addMesh(rounded(3, 0.3, 0.06, 0.03), paint("#fffdf3", 0.6), g, 1.72, 0, 0.12); addMesh(joined([0.5, 1, 1.5, 2, 2.5, 3].map((x) => placed(new THREE.BoxGeometry(0.035, 0.3, 0.02), x, 0, 0.16))), M.black, g, 0, 0, 0, false); return g;
}
export function createWorld(canvas) {
  const st = createStage(canvas, { fov: 9, exposure: 1.02, env: 0.4, key: { color: "#fff3da", power: 2.6, at: [-6, 13, 12], box: 11 }, hemi: ["#e8f4ff", "#c9a06a", 0.95], limits: { theta: 0.4, phi: [1.25, 1.58], zoom: [1, 1] } }), { scene } = st; arena(scene); stand(scene); const rig = wheel(); rig.position.set(0, HUB, 0); scene.add(rig); const disc = (c) => addMesh(new THREE.CylinderGeometry(0.27, 0.27, 0.12, 30).rotateX(Math.PI / 2), paint(c, 0.4), rig, 0, 0, 0.22), red = disc("#e0182d"), blue = disc("#1665c1"), wet = addMesh(new THREE.SphereGeometry(0.2, 18, 14), new THREE.MeshStandardMaterial({ color: "#1c9ad6", roughness: 0.1, metalness: 0.1 }), scene);
  const HOME = { theta: 0, phi: 1.53, target: [0, 4.6, 0], need: [9.7, 9.8] }, W = { phi: Math.PI / 2, w: 0, r: EDGE, twin: false, time: 0, turned: 0, run: false, held: false, drop: null }, v = new THREE.Vector3(); st.look(HOME); st.view.target.set(...HOME.target); st.view.need = [...HOME.need]; Object.assign(st.view, { theta: 0, phi: HOME.phi });
  const screen = (x, y) => st.screen(v.set(x * U, HUB + y * U, 0.25));
  return {
    W, stage: st, home: () => st.look(HOME), screen,
    set(more = {}) { Object.assign(W, { phi: Math.PI / 2, w: 0, r: EDGE, twin: false, time: 0, turned: 0, held: false, drop: null }, more); }, go(T = PERIOD) { W.w = -omega(T); },
    tick(dt, render = true) { if (!W.held && W.w) { W.phi += W.w * dt; W.turned += Math.abs(W.w * dt); W.time += dt; } if (W.drop) W.drop.t = Math.min(DROP_TIME, W.drop.t + dt); rig.rotation.z = W.phi; red.position.x = W.r * U; blue.visible = W.twin; blue.position.set(1.5, 0, 0.17); wet.visible = Boolean(W.drop); if (W.drop) { const [x, y] = drop(EDGE + 0.05, W.drop.phi, DROP_T, W.drop.t / SLOW); wet.position.set(x * U, HUB + y * U, 0.3); } st.draw(dt, render); },
    redAt: () => spot(W.r, W.phi),
  };
}

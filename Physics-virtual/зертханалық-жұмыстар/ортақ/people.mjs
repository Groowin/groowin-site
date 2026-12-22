import * as THREE from "three";
import { paint, addMesh } from "./three-kit.mjs";
const SKIN = paint("#f0c39b", 0.7), TROUSERS = paint("#27343d", 0.7);
/* Адам: дене, бас, қол-аяқ; аяқ-қолы жүргенде тербеледі */
export function person(shirt, size, hat) {
  const g = new THREE.Group(), body = new THREE.Group(), limbs = []; g.add(body); const cloth = paint(shirt, 0.75); addMesh(new THREE.CapsuleGeometry(0.2, 0.36, 6, 16), cloth, body, 0, 0.98, 0); addMesh(new THREE.SphereGeometry(0.2, 22, 18), SKIN, body, 0, 1.56, 0); addMesh(new THREE.SphereGeometry(0.212, 22, 12, 0, 6.3, 0, 1.35), hat, body, 0, 1.6, 0); addMesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 22), hat, body, 0, 1.6, 0);
  for (const [x, y, len, r, mat, s] of [[-0.1, 0.72, 0.5, 0.085, TROUSERS, 1], [0.1, 0.72, 0.5, 0.085, TROUSERS, -1], [-0.27, 1.2, 0.36, 0.06, cloth, -1], [0.27, 1.2, 0.36, 0.06, cloth, 1]]) { const l = new THREE.Group(); l.position.set(x, y, 0); addMesh(new THREE.CapsuleGeometry(r, len, 4, 10), mat, l, 0, -len / 2, 0); body.add(l); limbs.push([l, s]); }
  g.scale.setScalar(size); g.rotation.y = Math.PI / 2; return { g, body, walk(t, on) { for (const [l, s] of limbs) l.rotation.x = on ? Math.sin(t) * 0.6 * s : l.rotation.x * 0.85; body.position.y = on ? Math.abs(Math.sin(t)) * 0.05 : 0; } };
}

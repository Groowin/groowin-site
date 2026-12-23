import * as THREE from "three";
import { paint, addMesh } from "./three-kit.mjs";
const SKIN = paint("#d9a37c", 0.62), TROUSERS = paint("#27343d", 0.85), HAIR = paint("#1d1512", 0.7), SHOE = paint("#1a1c20", 0.45), SOLE = paint("#e9e6df", 0.7);
const bodyPart = (pts, flat = 1, seg = 28) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(26).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)), seg).scale(1, 1, flat);
/* Адам: нақты пропорция (бойы 1,76), кеудесі, мойны, басы, бас киімі, қол-аяғы; аяқ-қолы жүргенде тербеледі */
export function person(shirt, size, hat) {
  const g = new THREE.Group(), body = new THREE.Group(), limbs = [], cloth = paint(shirt, 0.82); g.add(body);
  addMesh(bodyPart([[0.02, 0.78], [0.15, 0.8], [0.165, 0.9], [0.145, 1.04], [0.175, 1.22], [0.185, 1.34], [0.13, 1.43], [0.058, 1.465]], 0.62), cloth, body); addMesh(bodyPart([[0.0, 0.74], [0.13, 0.76], [0.168, 0.86], [0.155, 0.94]], 0.64), TROUSERS, body); addMesh(new THREE.CylinderGeometry(0.047, 0.054, 0.12, 20), SKIN, body, 0, 1.49, 0);
  addMesh(bodyPart([[0.0, -0.13], [0.045, -0.12], [0.078, -0.05], [0.088, 0.03], [0.07, 0.1], [0.0, 0.125]], 1.14), SKIN, body, 0, 1.635, 0); addMesh(new THREE.SphereGeometry(0.095, 28, 18, 0, 6.3, 0, 1.75).scale(1, 1.08, 1.18), HAIR, body, 0, 1.65, -0.012); addMesh(new THREE.SphereGeometry(0.101, 28, 14, 0, 6.3, 0, 1.3).scale(1, 1.1, 1.16), hat, body, 0, 1.667, 0); addMesh(new THREE.TorusGeometry(0.098, 0.014, 10, 32).rotateX(Math.PI / 2).scale(1, 1, 1.16), hat, body, 0, 1.692, 0);
  for (const [x, y, arm, mat, s] of [[-0.085, 0.84, 0, TROUSERS, 1], [0.085, 0.84, 0, TROUSERS, -1], [-0.205, 1.375, 1, cloth, -1], [0.205, 1.375, 1, cloth, 1]]) {
    const l = new THREE.Group(); l.position.set(x, y, 0); addMesh(bodyPart(arm ? [[0.0, 0.055], [0.052, 0.02], [0.05, -0.12], [0.041, -0.28], [0.036, -0.46], [0.03, -0.5], [0, -0.505]] : [[0.0, 0.03], [0.08, 0], [0.084, -0.12], [0.064, -0.38], [0.058, -0.52], [0.05, -0.74], [0, -0.75]], 1, 20), mat, l); if (arm) { l.rotation.z = Math.sign(x) * 0.1; addMesh(new THREE.SphereGeometry(0.04, 16, 12).scale(0.75, 1.35, 1), SKIN, l, 0, -0.55, 0.005); } else { addMesh(new THREE.SphereGeometry(0.062, 20, 12, 0, 6.3, 0, 1.57).scale(0.82, 1.15, 2.05), SHOE, l, 0, -0.822, 0.055); addMesh(new THREE.CylinderGeometry(0.063, 0.063, 0.02, 24).scale(0.84, 1, 2.05), SOLE, l, 0, -0.83, 0.055); }
    body.add(l); limbs.push([l, s]);
  }
  g.scale.setScalar(size); g.rotation.y = Math.PI / 2; return { g, body, walk(t, on) { for (const [l, s] of limbs) l.rotation.x = on ? Math.sin(t) * 0.6 * s : l.rotation.x * 0.85; body.position.y = on ? Math.abs(Math.sin(t)) * 0.05 : 0; } };
}

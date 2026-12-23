/* Диорама сахнасы: рендерер, жарық, айналатын камера. Әр зертхана өз заттарын scene ішіне қояды. */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
export function createStage(canvas, o = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = o.exposure ?? 1;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = o.env ?? 0.4; pm.dispose();
  const camera = new THREE.PerspectiveCamera(o.fov ?? 26, 1, 1, 200), { color = "#fff1dc", power = 2.6, at = [-9, 17, 12], box = 14 } = o.key || {}, key = new THREE.DirectionalLight(color, power);
  key.position.set(...at); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.normalBias = 0.03; key.shadow.bias = -0.0002; Object.assign(key.shadow.camera, { left: -box, right: box, top: box, bottom: -box, near: 1, far: 60 }); scene.add(key, new THREE.HemisphereLight(...(o.hemi || ["#dff0ff", "#b98f66", 0.6])));
  const view = { theta: 0, phi: 1, zoom: 1, target: new THREE.Vector3(), need: [16, 25], goal: null, w: 1, h: 1, free: 1 }, lim = { theta: 1, phi: [0.12, 1.42], zoom: [0.4, 1.35], ...o.limits }, tmp = new THREE.Vector3(), ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), aim = (x, y) => ray.setFromCamera(new THREE.Vector2(x / view.w * 2 - 1, 1 - y / view.h * 2), camera);
  /* adapt: кадрлар баяуласа, сурет дәлдігі сатылап түседі (әлсіз компьютерде де қозғалыс тегіс) */
  const SLOW_MS = 34, FRAMES = 30, LOWEST = 0.6, pace = { last: 0, sum: 0, n: 0 }, keepPace = () => { const now = performance.now(), gap = now - pace.last; pace.last = now; if (gap > 1000) return; pace.sum += gap; if (++pace.n < FRAMES) return; const slow = pace.sum / pace.n > SLOW_MS, ratio = renderer.getPixelRatio(); pace.sum = pace.n = 0; if (slow && ratio > LOWEST) renderer.setPixelRatio(Math.max(LOWEST, ratio * 0.8)); };
  return {
    scene, camera, renderer, view, key, keepPace,
    /* side — оң жақта карточка жауып тұрған ен: көрініс қалған бөліктің ортасына жылжиды */
    resize(w, h, side = 0) { Object.assign(view, { w, h, free: (w - side) / h }); renderer.setSize(w, h, false); camera.aspect = w / h; if (side) camera.setViewOffset(w, h, side / 2, 0, w, h); else camera.clearViewOffset(); camera.updateProjectionMatrix(); if (view.shown) renderer.render(scene, camera); },
    look(v) { view.goal = v; }, rotate(dx, dy) { view.goal = null; view.theta = clamp(view.theta - dx * 0.006, -lim.theta, lim.theta); view.phi = clamp(view.phi - dy * 0.006, ...lim.phi); }, zoom(f) { view.goal = null; view.zoom = clamp(view.zoom * f, ...lim.zoom); },
    draw(dt, render = true) { view.shown = true; if (o.adapt && render) keepPace();
      const g = view.goal; if (g) { const q = Math.min(1, dt * 3); view.theta += (g.theta - view.theta) * q; view.phi += (g.phi - view.phi) * q; view.zoom += (1 - view.zoom) * q; view.target.lerp(tmp.set(...g.target), q); view.need = view.need.map((v, i) => v + (g.need[i] - v) * q); }
      const t = Math.tan(camera.fov * Math.PI / 360) * 2, d = Math.max(view.need[0] / t, view.need[1] / (t * view.free)) * view.zoom, s = Math.sin(view.phi); camera.position.set(view.target.x + d * s * Math.sin(view.theta), view.target.y + d * Math.cos(view.phi), view.target.z + d * s * Math.cos(view.theta)); camera.lookAt(view.target); if (render) renderer.render(scene, camera);
    },
    pick(x, y, list) { aim(x, y); return ray.intersectObjects(list, true)[0]?.object || null; },
    ground(x, y, height = 0) { aim(x, y); plane.constant = -height; return ray.ray.intersectPlane(plane, tmp) ? tmp.clone() : null; },
    /* Экрандағы нүктенің z = тұрақты тік жазықтықтағы орны */
    wall(x, y, z = 0) { aim(x, y); const { origin: o, direction: d } = ray.ray; if (Math.abs(d.z) < 1e-6) return null; const k = (z - o.z) / d.z; return [o.x + d.x * k, o.y + d.y * k]; },
    screen(v) { const p = v.clone().project(camera); return [(p.x + 1) / 2 * view.w, (1 - p.y) / 2 * view.h]; },
  };
}

/* «Ішіне кіру»: камера заттың ішіне сүңгіп, микроәлемді не қозғалтқыштың ішін көрсетеді.
   doors: [{ tab, when?, at() → [x, y, z], size: басуға болатын радиус, room: insides.mjs-тегі бөлме, data() → күйі, say(күйі) → [тақырып, мәтін] }] */
import * as THREE from "three";
import { byId, el } from "./flow.mjs";
import { runTime } from "./globe.mjs";
const DIVE_IN = 1, DIVE_OUT = 0.6, CLICK_PX = 48, soft = (k) => k * k * (3 - 2 * k);
export function createDive(ui, stage, doors, sound) {
  const box = byId("view"), veil = el("div", "dive-veil"), pill = el("button", "dive-in"), note = el("div", "dive-note"), leave = el("button", "", "Шығу"), head = el("b"), text = el("span"), rooms = new Map(), lens = new THREE.PerspectiveCamera(50, 1, 0.05, 200), spot = new THREE.Vector3(), mid = new THREE.Vector3(), base = { theta: 0, phi: 0, zoom: 1 }, plain = { draw: stage.draw, pick: stage.pick };
  let phase = "out", k = 0, door = null, was = ["", ""]; pill.type = leave.type = "button"; pill.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13M15.5 15.5L21 21M10.5 7.8v5.4M7.8 10.5h5.4"/></svg>Ішіне кіру'; note.setAttribute("aria-live", "polite"); note.append(head, text, leave); note.hidden = pill.hidden = true; box.append(veil, pill, note);
  const here = () => doors.find((d) => d.tab === ui.F.chapter && (!d.when || d.when())), to = (p) => { phase = p; k = 0; box.classList.toggle("diving", p !== "out"); }, room = (d) => { const key = d.room; if (!rooms.has(key)) rooms.set(key, key(stage.scene.environment)); return rooms.get(key); };
  const enter = () => { const d = here(); if (phase !== "out" || !d) return; door = d; room(d); sound?.start(); sound?.burst?.(200, 1800, 0.7, 0.06, 0.8); to("in"); }, exit = () => { if (phase !== "inside") return; sound?.burst?.(1600, 200, 0.4, 0.05, 0.8); to("back"); };
  pill.addEventListener("click", enter); leave.addEventListener("click", exit); addEventListener("keydown", (e) => { if (e.key === "Escape") exit(); });
  /* Заттың өзін басқанда да енеді: сүйреу емес, жай шерту болса */
  let from = null; byId("scene").addEventListener("pointerdown", (e) => { from = [e.clientX, e.clientY]; }); byId("scene").addEventListener("pointerup", (e) => { const d = here(); if (!from || !d || phase !== "out" || Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 5) return; const r = box.getBoundingClientRect(), at = d.at(), [x, y] = stage.screen(spot.set(...at)), reach = Math.abs(stage.screen(spot.set(at[0] + d.size, at[1], at[2]))[0] - x); if (Math.hypot(e.clientX - r.left - x, e.clientY - r.top - y) < Math.max(CLICK_PX, reach)) enter(); });
  stage.pick = (...a) => (phase === "out" ? plain.pick(...a) : null);
  const outer = (dt) => { if (phase === "out") return plain.draw(dt); plain.draw(dt, false); const e = phase === "in" ? soft(Math.min(1, k)) : 0; spot.set(...door.at()); mid.copy(stage.view.target).lerp(spot, Math.min(1, e * 1.8)); stage.camera.position.lerp(spot, e ** 1.6 * 0.95); stage.camera.lookAt(mid); runTime(); stage.renderer.render(stage.scene, stage.camera); };
  const inner = (dt, open) => {
    stage.keepPace(); const r = room(door), v = r.view, s = stage.view, theta = v.theta + (s.theta - base.theta) * 1.3, phi = Math.min(2.6, Math.max(0.5, v.phi + (s.phi - base.phi) * 1.3)), d = v.r * s.zoom; r.tick(ui.F.paused ? 0 : Math.min(0.05, dt) * ui.F.speed, door.data()); lens.aspect = s.w / s.h; lens.fov = v.fov + (1 - open) * 45; lens.updateProjectionMatrix(); lens.position.set(v.target[0] + d * Math.sin(phi) * Math.sin(theta), v.target[1] + d * Math.cos(phi), v.target[2] + d * Math.sin(phi) * Math.cos(theta)); lens.lookAt(...v.target); const shadows = stage.renderer.shadowMap.autoUpdate; stage.renderer.shadowMap.autoUpdate = false; stage.renderer.render(r.scene, lens); stage.renderer.shadowMap.autoUpdate = shadows; const say = door.say(door.data()); if (say.join() !== was.join()) { was = say; [head.textContent, text.textContent] = say; }
  };
  stage.draw = (dt, render = true) => {
    if (phase !== "out" && door.tab !== ui.F.chapter) { to("out"); door = null; }
    const d = phase === "out" ? here() : null; k += Math.min(0.05, dt) / (phase === "back" ? DIVE_OUT : DIVE_IN); veil.style.opacity = phase === "in" ? Math.max(0, k * 2.2 - 1.2) : phase === "inside" ? Math.max(0, 1 - k * 1.6) : phase === "back" ? (k < 0.5 ? k * 2 : 2 - k * 2) : 0; note.hidden = phase !== "inside";
    if (phase === "in" && k >= 1) { Object.assign(base, { theta: stage.view.theta, phi: stage.view.phi, zoom: stage.view.zoom }); Object.assign(stage.view, { zoom: 1, goal: null }); to("inside"); }
    if (phase === "back" && k >= 1) { to("out"); door = null; }
    if (phase === "inside" || (phase === "back" && k < 0.5)) { stage.view.shown = true; inner(dt, phase === "inside" ? soft(Math.min(1, k)) : 1); } else { if (phase === "back") Object.assign(stage.view, base); outer(dt, render); }
    pill.hidden = !d; if (d) { const [x, y] = stage.screen(spot.set(...d.at())), [dx, dy] = d.shift || [0, 0], w = pill.offsetWidth / 2 + 8; pill.style.transform = `translate(${Math.round(Math.min(stage.view.w - w, Math.max(w, x + dx)))}px,${Math.round(Math.min(stage.view.h - 30, Math.max(30, y + dy)))}px) translate(-50%,-50%)`; }
  };
  return { enter, exit, inside: () => phase === "inside" };
}

import { RIDES, SPEEDS, LEG_TIME, POINT_TIMES, POINT_STEP, LENGTH, BEAT, byLegs, path, duration, averageSpeed, sameRide, pointsFit } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { createGraph } from "./gauge.mjs";
import { createWorld } from "./world.mjs";
import { el, byId, fmt, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";

const S = { legs: [2, 2, 2] }, sound = createSound(), pad = byId("pad"), G = { shown: false, marks: false, others: null, target: null, points: null, times: POINT_TIMES }; let world, ui, graph, beat = 0, hum = 0, setPoint = null;
function prepare(ride, more = {}) { world.set(ride, Boolean(more.marks)); Object.assign(G, { shown: false, marks: false, others: null, target: null, points: null }, more); setPoint = null; pad.classList.remove("on"); }
/* Сапарды басынан аяғына дейін көрсетеді, график бірге сызылады */
async function play() { const id = ui.waiter.next(); G.shown = true; ui.lock(true); sound.depart(); world.play(); await ui.waiter.until(() => !world.W.on, id); await ui.waiter.pause(250, id); ui.lock(false); }
function launch(label, api, done) { const b = api.button("go", label, () => { if (!S.busy) play().then(done).catch(ignoreStopped); }); api.body.append(b); api.onRefresh(() => { b.disabled = S.busy; }); return b; }
/* Үш бөліктің жылдамдығын таңдау */
function legs(api, changed) {
  const box = el("div", "legs"); S.legs.forEach((_, i) => { const row = el("div", "leg"), o = el("div", "opts"), name = `${i * LEG_TIME}–${(i + 1) * LEG_TIME} с`; row.setAttribute("role", "group"); row.setAttribute("aria-label", name); for (const v of SPEEDS) { const b = api.button("", String(v), () => { S.legs = S.legs.map((q, k) => (k === i ? v : q)); sound.click(); changed(); api.refresh(); }); b.setAttribute("aria-label", v ? `${v} м/с` : "тоқтау"); o.append(b); api.onRefresh(() => { b.disabled = S.busy || api.frozen; b.setAttribute("aria-pressed", String(S.legs[i] === v)); }); } row.append(el("span", "", name), o); box.append(row); }); api.body.append(el("p", "unit", "Жылдамдық, м/с"), box);
}
const types = {
  ride(t, api) { let asked = false; const b = launch(t.action, api, () => { if (asked) return; asked = true; b.textContent = "Қайта көру"; b.classList.add("quiet"); api.builtin[t.then](t, api); if (t.then === "number" && matchMedia("(hover:hover)").matches) api.body.querySelector("input").focus({ preventScroll: true }); }); },
  points(t, api) {
    const values = POINT_TIMES.map(() => POINT_STEP), box = el("div", "slide"), rows = values.map((_, i) => { const row = el("label", "bar"), input = el("input"), out = el("output"); Object.assign(input, { type: "range", min: 0, max: LENGTH, step: POINT_STEP, value: values[i] }); input.setAttribute("aria-label", `${POINT_TIMES[i]} секундтағы жол, метр`); row.append(el("span", "", `${POINT_TIMES[i]} с`), input, out); box.append(row); input.addEventListener("input", () => put(i, Number(input.value))); return { input, out }; });
    function put(i, s) { if (S.busy || api.frozen) return; const v = Math.min(LENGTH, Math.max(0, Math.round(s / POINT_STEP) * POINT_STEP)); if (v !== values[i]) sound.click(); values[i] = v; world.set(RIDES[t.ride]); G.shown = false; show(); if (!byId("next").hidden) return; api.say("", ""); }
    function show() { G.points = [...values]; rows.forEach(({ input, out }, i) => { input.value = values[i]; out.textContent = `${values[i]} м`; }); }
    setPoint = put; pad.classList.add("on"); show(); api.body.append(box); launch("Тексеру", api, () => { if (api.frozen) return; if (pointsFit(values)) { pad.classList.remove("on"); api.solved(t.good); } else api.fail(t.bad); }); api.onRefresh(() => rows.forEach(({ input }) => { input.disabled = S.busy || api.frozen; }));
  },
  build(t, api) { S.legs = [2, 2, 2]; const target = RIDES[t.target], fresh = () => { world.set(byLegs(S.legs)); G.shown = false; api.say("", ""); }; legs(api, fresh); fresh(); launch("Жүргізу", api, () => { if (api.frozen) return; if (sameRide(byLegs(S.legs), target)) api.solved(t.good); else api.fail(t.bad); }); api.refresh(); },
};
function freeMode(api) {
  api.head(FREE.title, FREE.hint); const fresh = () => { prepare(byLegs(S.legs), { marks: true }); api.say("", ""); }; legs(api, fresh); fresh();
  launch("Жүргізу", api, () => { const r = world.W.ride, v = averageSpeed(r), whole = Math.abs(v * 10 - Math.round(v * 10)) < 1e-6; api.say("good", `Орташа жылдамдық: ${path(r)} : ${duration(r)} ${whole ? "=" : "≈"} ${fmt(v, 1)} м/с.`); }); api.refresh();
}
ui = createLesson({
  id: "speed", steps: STEPS, tasks: TASKS, state: S, sound, types, onFree: freeMode,
  onTask(t) { prepare(RIDES[t.ride || t.target], { marks: Boolean(t.marks), others: t.others || null, target: t.target ? RIDES[t.target] : null }); if (t.ended) { world.end(); G.shown = true; } }, onSolved(t) { if (t.play) { G.others = null; play().catch(ignoreStopped); } },
});
/* Нүктені графиктің өзінен де сүйреуге болады */
{ let held = -1; const at = (e) => { const r = byId("graph").getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }; pad.addEventListener("pointerdown", (e) => { if (!setPoint) return; const [x, y] = at(e), t = graph.timeAt(x); held = POINT_TIMES.reduce((best, q, i) => (Math.abs(q - t) < Math.abs(POINT_TIMES[best] - t) ? i : best), 0); pad.setPointerCapture(e.pointerId); setPoint(held, graph.toPath(y)); }); pad.addEventListener("pointermove", (e) => { if (held >= 0 && setPoint) setPoint(held, graph.toPath(at(e)[1])); }); for (const n of ["pointerup", "pointercancel"]) pad.addEventListener(n, () => { held = -1; }); }
startLab({
  font: ["700 30px Commissioner"], home: () => world.home(),
  create(canvas) { world = createWorld(canvas); graph = createGraph(byId("graph"), document.querySelector(".stage"), document.querySelector(".view")); orbit(canvas, world.stage); ui.go(0); return { stage: world.stage, tick(dt) { world.tick(dt); const W = world.W; if (W.on) { const n = Math.floor(W.t / BEAT); if (n !== beat && W.marks) sound.bell(); beat = n; hum += dt; if (hum > 0.36) { hum = 0; sound.hum(); } } graph.draw({ ...G, ride: W.ride, t: W.t }, world.onScreen); ui.waiter.tick(); } }; },
});

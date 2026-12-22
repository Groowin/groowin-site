import { RUNS, TRAIN_SPEED, makeRun, safeTime, WAGON, EDGE_GAP } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { createAxes } from "./gauge.mjs";
import { createWorld } from "./world.mjs";
import { el, byId, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";

const S = { V: TRAIN_SPEED, v: 1 }, sound = createSound(), who = { platform: byId("seePlatform"), wagon: byId("seeWagon") }; let world, ui, axes, rail = 0;
function see(v) { world.see(v); for (const [k, b] of Object.entries(who)) b.setAttribute("aria-pressed", String(k === v)); }
/* Қозғалысты басынан аяғына дейін көрсетеді */
async function play() { const id = ui.waiter.next(); ui.lock(true); world.play(); if (world.W.ball) sound.toss(); else if (world.W.run.V) sound.horn(); await ui.waiter.until(() => !world.W.on, id); await ui.waiter.pause(250, id); ui.lock(false); }
function launch(label, api, done) { const b = api.button("go", label, () => { if (!S.busy) play().then(done).catch(ignoreStopped); }); api.body.append(b); api.onRefresh(() => { b.disabled = S.busy; }); return b; }
const types = {
  watch: (t, api) => { const b = launch(t.action, api, () => { if (!api.frozen) api.solved(t.good); b.textContent = "Қайта көру"; }); },
  ask: (t, api) => { let asked = false; const b = launch(t.action, api, () => { if (asked) return; asked = true; b.textContent = "Қайта көру"; b.classList.add("quiet"); api.builtin.number(t, api); api.body.querySelector("form").append(b); if (matchMedia("(hover:hover)").matches) api.body.querySelector("input").focus({ preventScroll: true }); }); },
};
function freeMode(api) {
  api.head(FREE.title, FREE.hint); see("platform"); const row = (name, values, k) => { const r = el("div", "speed"), o = el("div", "opts"); r.setAttribute("role", "group"); r.setAttribute("aria-label", name); for (const v of values) { const b = api.button("", v > 0 && k === "v" ? `+${v}` : String(v).replace("-", "−"), () => { S[k] = v; sound.click(); reset(); api.say("", ""); api.refresh(); }); o.append(b); api.onRefresh(() => { b.disabled = S.busy; b.setAttribute("aria-pressed", String(S[k] === v)); }); } r.append(el("span", "", name), o); api.body.append(r); };
  const reset = () => world.set(makeRun({ V: S.V, v: S.v, from: S.v === 0 ? WAGON / 2 : S.v > 0 ? EDGE_GAP : WAGON - EDGE_GAP, T: safeTime(S.v) })); row("Пойыз, м/с", [0, 1, 2], "V"); row("Жолаушы, м/с", [-3, -2, -1, 0, 1, 2, 3], "v"); reset();
  launch("Жүргізу", api, () => { const sum = S.V + S.v, sign = S.v < 0 ? "−" : "+"; api.say("good", `Платформаға қатысты: ${S.V} ${sign} ${Math.abs(S.v)} = ${String(sum).replace("-", "−")} м/с.${sum < 0 ? " Минус — артқа қарай." : sum === 0 ? " Орнында тұр." : ""}`); }); api.refresh();
}
ui = createLesson({
  id: "relativity", steps: STEPS, tasks: TASKS, state: S, sound, types, onFree: freeMode,
  onTask(t, fresh) { const run = t.run || t.start; if (run) { if (t.view) see(t.view); world.set(RUNS[run], Boolean(t.ball)); } else if (fresh) { see(t.view || "platform"); world.set(RUNS.sit); } }, onSolved(t) { if (t.play) play().catch(ignoreStopped); },
});
for (const [k, b] of Object.entries(who)) b.addEventListener("click", () => { sound.click(); see(k); });
startLab({
  font: ["900 40px Nunito"], home: () => see(world.W.view),
  create(canvas) { world = createWorld(canvas); axes = createAxes(byId("axes")); orbit(canvas, world.stage); ui.go(0); return { stage: world.stage, tick(dt) { world.tick(dt); const now = world.now(), beat = Math.floor(now.train / 1.4); if (world.W.on && beat !== rail) sound.rail(); rail = beat; axes(now, world.W.view); byId("clock").textContent = `t = ${now.t.toFixed(1).replace(".", ",")} с`; ui.waiter.tick(); } }; },
});

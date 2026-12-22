import { TAPE, HEIGHTS, PUSHES, accel, makeRun, endTime, snap, nearest, near, mean, labAccel, labAnswer, timingFits } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { createStrip } from "./gauge.mjs";
import { createWorld } from "./world.mjs";
import { el, byId, fmt, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";

const S = { times: [], labT: 4, labA: "0,2" }, sound = createSound(), clock = byId("clock"), D = { show: "", hide: 0, accel: false }, clampTo = (v, a, b) => Math.min(b, Math.max(a, v)); let world, ui, strip, onRelease = null, onPlace = null, watch = { on: false, t: 0, press: null }, beat = 0, noise = 0;
/* Қолмен ұсталатын заттар */
const GRIPS = {
  ball: { name: "Шар", at: () => world.ballAt(), start: () => { stopWatch(); sound.lift(); world.set({ ...world.W.run, s0: world.W.place, v0: 0 }, { held: true }); return world.W.place; }, move: (from, dx) => { world.W.place = clampTo(snap(from + dx / world.pxPerMetre(), 0.05), 0, world.W.run.stop); }, drop: true, nudge: (dir) => { world.W.place = clampTo(snap(world.W.place + dir * 0.05, 0.05), 0, world.W.run.stop); }, up: () => release({ s0: snap(world.W.place, 0.05), v0: 0 }), say: () => `${fmt(world.W.place, 2)} метр` },
  stop: { name: "Цилиндр", at: () => world.stopAt(), start: () => { stopWatch(); return world.W.run.stop; }, move: (from, dx) => { const stop = clampTo(snap(from + dx / world.pxPerMetre(), 0.05), 0.2, TAPE), place = Math.min(world.W.place, stop); if (stop !== world.W.run.stop) world.set({ ...world.W.run, stop, s0: place, v0: 0 }); }, nudge: (dir) => GRIPS.stop.move(world.W.run.stop, dir * 0.05 * world.pxPerMetre()), up: () => onPlace?.(world.W.run), say: () => `${fmt(world.W.run.stop, 2)} метр` },
  end: { name: "Науаның ұшы", at: () => world.endAt(), start: () => { stopWatch(); const { spring } = world.W; world.set({ ...world.W.run, s0: spring ? TAPE : world.W.place, v0: 0 }, { spring }); return world.W.run.h; }, move: (from, dx, dy) => { const h = nearest(HEIGHTS, from - dy / Math.max(150, world.pxPerMetre() * 0.75)); if (h !== world.W.run.h) { world.raise(h); sound.click(); } }, nudge: (dir) => world.raise(clampTo(snap(world.W.run.h + dir * 0.05, 0.05), HEIGHTS[0], HEIGHTS.at(-1))), up: () => {}, say: () => `${Math.round(world.W.run.h * 100)} сантиметр` },
  knob: { name: "Серіппе тұтқасы", at: () => world.knobAt(), start: () => { stopWatch(); world.set({ ...world.W.run, s0: TAPE, v0: 0, stop: TAPE }, { spring: true }); return 0; }, move: (from, dx, dy) => { const pull = clampTo(Math.round(from + Math.max(dx, dy) / 18), 0, PUSHES.length); if (pull !== world.W.pull) sound.click(); world.W.pull = pull; }, drop: true, nudge: (dir) => { world.W.pull = clampTo(world.W.pull + dir, 0, PUSHES.length); }, up: () => { const k = world.W.pull; world.W.pull = 0; if (k) { sound.spring(k); release({ s0: TAPE, v0: -PUSHES[k - 1] }); } }, say: () => `${world.W.pull} бөлік` },
};
function stopWatch() { watch = { on: false, t: 0, press: watch.press }; }
function release(more) { const run = makeRun({ ...world.W.run, ...more }); world.W.held = false; if (endTime(run) < 0.3) { world.set({ ...run, v0: 0 }); ui.fail("Шарды цилиндрден жоғарырақ жібер."); return; } ui.say("", ""); world.go(run); watch.on = true; beat = 0; onRelease?.(run); }
const grips = createGrips(byId("hands"), GRIPS, () => S.busy), arm = grips.arm;
async function rolled(id) { await ui.waiter.until(() => !world.W.on, id); await ui.waiter.pause(250, id); }
const types = {
  hand(t, api) {
    let asked = false; const ask = () => { asked = true; api.head(t.ask, ""); api.builtin[t.then](t, api); if (matchMedia("(hover:hover)").matches) api.body.querySelector("input").focus({ preventScroll: true }); };
    if (t.place) { onPlace = (r) => { if (api.frozen) return; if (t.place(r)) api.solved(t.good); else api.say("", ""); }; return; }
    onRelease = async (run) => { const id = api.waiter.next(); api.lock(true); try { await rolled(id); api.lock(false); if (asked || api.frozen) return; const wrong = t.test(run); if (wrong) api.fail(wrong); else if (t.then) ask(); else api.solved(t.good); } catch (e) { ignoreStopped(e); } };
  },
  /* Секундомерді оқушы өзі тоқтатады; уақыт кадрмен бірге саналады */
  lab(t, api) {
    S.times = []; const list = el("ol", "times"), stop = api.button("go big", "Тоқтат", () => watch.press?.()); const show = () => { list.replaceChildren(...[0, 1, 2].map((i) => el("li", S.times[i] ? "got" : "", S.times[i] ? `${fmt(S.times[i], 1)} с` : `${i + 1}`))); }; show(); api.body.append(list, stop); stop.disabled = true;
    onRelease = (run) => {
      const wrong = run.s0 > 0 ? "Шарды 0 белгісіне дейін апарып жібер." : "", id = api.waiter.next(); api.lock(true); stop.disabled = false; clock.classList.add("ready"); const finish = async (late) => { watch.press = null; watch.on = false; stop.disabled = true; clock.classList.remove("ready"); const time = snap(watch.t, 0.1); try { await rolled(id); } catch (e) { ignoreStopped(e); return; } api.lock(false); if (api.frozen) return; if (wrong) { api.fail(wrong); return; } if (late || !timingFits(time, run)) { api.fail(time < endTime(run) ? "Ерте бастың. Шар цилиндрге тигенде бас." : "Кеш бастың. Қайта жібер."); return; } S.times = [...S.times, time]; show(); sound.good(); if (S.times.length < 3) api.say("good", `${fmt(time, 1)} с. Тағы ${3 - S.times.length} рет өлше.`); else { S.labT = snap(mean(S.times), 0.1); arm([]); api.solved(`Орташа уақыт: ${fmt(S.labT, 1)} с.`); } };
      watch.press = () => finish(false); api.waiter.until(() => watch.t > endTime(run) + 2, id).then(() => { if (watch.press) finish(true); }).catch(ignoreStopped);
    };
  },
  result(t, api) { api.body.append(el("p", "given", `s = 1,6 м, t = ${fmt(S.labT, 1)} с`), el("p", "hint", "Жолды екіге көбейт, уақытқа екі рет бөл.")); const right = labAccel(TAPE, S.labT); api.body.append(api.numberForm(t.label, t.unit, (v, done, again) => { if (api.frozen) return; if (!labAnswer(v, TAPE, S.labT)) { api.fail(near(v, TAPE / S.labT / S.labT, 0.006) ? "Жолды екіге көбейтуді ұмыттың." : `2 · 1,6 = 3,2. Енді ${fmt(S.labT, 1)}-ке екі рет бөл.`); again(); return; } S.labA = fmt(v, 2); done(); api.solved(`Өз өлшемің: ${fmt(right, 2)} м/с². Дәл мәні — 0,2 м/с².`); })); },
};
function freeMode(api) { api.head(FREE.title, FREE.hint); Object.assign(D, { show: "speed", hide: 0, accel: false }); world.set(makeRun({}), { place: 1 }); const mode = el("div", "opts modes"); let spring = false; const draw = () => { for (const [i, b] of [...mode.children].entries()) b.setAttribute("aria-pressed", String((i === 1) === spring)); arm(spring ? ["end", "knob"] : ["end", "ball", "stop"]); }; for (const [i, n] of ["Төмен жіберу", "Жоғары итеру"].entries()) { const b = api.button("", n, () => { spring = i === 1; stopWatch(); world.set(makeRun({ h: world.W.run.h, s0: spring ? TAPE : 0 }), spring ? { spring: true } : { place: 1 }); api.say("", ""); sound.click(); draw(); }); mode.append(b); api.onRefresh(() => { b.disabled = S.busy; }); } api.body.append(mode); draw(); onRelease = async (run) => { const id = api.waiter.next(); api.lock(true); try { await rolled(id); api.lock(false); api.say("good", `Үдеу ${fmt(accel(run.h), 1)} м/с². ${run.v0 < 0 ? "Тоқтағанша" : "Цилиндрге дейін"} ${fmt(endTime(run), 1)} с.`); } catch (e) { ignoreStopped(e); } }; }
clock.addEventListener("pointerdown", () => watch.press?.()); clock.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") watch.press?.(); });
ui = createLesson({
  id: "accel", steps: STEPS, tasks: TASKS, state: S, sound, types, onFree(api) { onRelease = onPlace = null; watch.press = null; stopWatch(); freeMode(api); },
  onTask(t) { onRelease = onPlace = null; watch.press = null; stopWatch(); clock.classList.remove("ready"); Object.assign(D, { show: t.show || "", hide: 0, accel: Boolean(t.accel) }); world.set(t.run, { place: t.rest ?? t.run.s0, spring: Boolean(t.spring) }); if (t.ended) { world.W.t = endTime(t.run); world.W.place = 0; watch.t = world.W.t; } arm(t.hands || []); },
  onSolved(t) { if (t.after) { stopWatch(); world.set(t.after); watch.on = true; world.go(t.after); } },
});
startLab({
  font: ["800 30px Nunito Sans"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); strip = createStrip(byId("strip")); orbit(canvas, world.stage); ui.go(0);
    return { stage: world.stage, tick(dt) {
      const W = world.W, was = W.on; world.tick(dt); if (was) { noise += dt; const v = Math.abs(world.now.v); if (noise > 0.1) { noise = 0; sound.roll(v); } const n = Math.floor(W.t + 1e-6); if (!W.on && W.run.v0 === 0) sound.hit(); if (n > beat) { beat = n; if (!watch.press) sound.tick(); } } if (watch.on) { if (watch.press) watch.t += dt; else { watch.t = W.t; if (!W.on) watch.on = false; } }
      byId("time").textContent = fmt(watch.t, 1); byId("hand").setAttribute("transform", `rotate(${watch.t * 36} 60 66)`); grips.tick(); strip({ ...D, run: W.run, t: W.t, place: W.place, stopper: W.stopper && !W.spring }, world.onTape(0)[0], world.onTape(TAPE)[0]); ui.waiter.tick();
    } };
  },
});

import { TOP, WORLDS, makeDrop, fallTime, featherTime, speedAt, snapHeight } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { createRuler } from "./gauge.mjs";
import { createWorld } from "./world.mjs";
import { el, byId, fmt, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";

const S = {}, sound = createSound(), stageBox = document.querySelector(".stage"), D = { show: "", hide: 0, blind: false }; let world, ui, ruler, onDrop = null, beat = 0, hit = false, air = 0;
/* Тасты қолмен көтеру: метрі сызғышпен бірдей */
const GRIPS = { stone: {
  name: "Тас", drop: true, at: () => world.itemAt(), start: () => { const h = world.W.t > 0 ? 0 : world.W.place; sound.lift(); world.set({ ...world.W.drop, h }, { held: true }); return h; },
  move: (from, dx, dy) => { const perMetre = (world.onScreen(0)[1] - world.onScreen(TOP)[1]) / TOP; raise(from - dy / perMetre); }, nudge: (dir) => raise(world.W.place + dir * 5), up: () => { const h = world.W.place; if (h > 0) release(h); else world.set({ ...world.W.drop, h: 0 }); }, say: () => `${world.W.place} метр`,
} };
function raise(h) { const v = snapHeight(h); if (v !== world.W.place) sound.notch(); world.lift(v); }
function release(h) { const d = makeDrop({ ...world.W.drop, h }); beat = 0; hit = false; ui.say("", ""); world.go(d); onDrop?.(d); }
const grips = createGrips(byId("hands"), GRIPS, () => S.busy);
function scene(d, more = {}) { world.set(d, more); stageBox.dataset.world = d.world; sound.calm(d.world !== "earth"); }
async function fall(d, api) { const id = api.waiter.next(); api.lock(true); await api.waiter.until(() => !world.W.on, id); await api.waiter.pause(350, id); api.lock(false); return d; }
const types = {
  hand(t, api) { let asked = false; onDrop = async (d) => { try { await fall(d, api); if (asked || api.frozen) return; const wrong = t.test(d); if (wrong) api.fail(wrong); else if (!t.then) api.solved(t.good); else { asked = true; question(t, api); } } catch (e) { ignoreStopped(e); } }; },
  /* Биіктігі белгісіз жерден жіберу: орын берілген, оқушы уақытын өлшейді */
  watch(t, api) { let asked = false; const b = api.button("go", t.action, () => { if (S.busy) return; release(t.drop.h); fall(t.drop, api).then(() => { if (asked || api.frozen) return; asked = true; b.textContent = "Қайта көру"; b.classList.add("quiet"); question(t, api); }).catch(ignoreStopped); }); api.body.append(b); api.onRefresh(() => { b.disabled = S.busy; }); },
};
function question(t, api) { api.head(t.ask, ""); api.builtin[t.then](t, api); if (t.then === "number" && matchMedia("(hover:hover)").matches) api.body.querySelector("input").focus({ preventScroll: true }); }
function freeMode(api) {
  api.head(FREE.title, FREE.hint); let at = "earth", feather = false; Object.assign(D, { show: "speed", hide: 0, blind: false }); const places = el("div", "opts"), extra = el("div", "opts"), show = () => { scene(makeDrop({ world: at, feather }), { place: 0 }); api.say("", ""); api.refresh(); };
  for (const [id, { name }] of Object.entries(WORLDS)) { const b = api.button("", name, () => { at = id; sound.click(); show(); }); places.append(b); api.onRefresh(() => { b.disabled = S.busy; b.setAttribute("aria-pressed", String(at === id)); }); } const f = api.button("", "Қауырсын қосу", () => { feather = !feather; sound.click(); show(); }); extra.append(f); api.onRefresh(() => { f.disabled = S.busy; f.setAttribute("aria-pressed", String(feather)); }); api.body.append(places, extra); show(); grips.arm(["stone"]);
  onDrop = async (d) => { try { await fall(d, api); const T = fallTime(d); api.say("good", `${WORLDS[d.world].name}: тас ${fmt(T, 1)} с түсті, жылдамдығы ${fmt(speedAt(d, T), 1)} м/с.${d.feather ? ` Қауырсын ${fmt(featherTime(d), 1)} с түсті.` : ""}`); } catch (e) { ignoreStopped(e); } };
}
ui = createLesson({
  id: "fall", steps: STEPS, tasks: TASKS, state: S, sound, types, onFree(api) { onDrop = null; freeMode(api); },
  onTask(t) { onDrop = null; Object.assign(D, { show: t.show || "", hide: t.hide || 0, blind: Boolean(t.blind) }); scene(t.drop, { place: t.type === "hand" ? 0 : t.drop.h }); grips.arm(t.type === "hand" ? ["stone"] : []); }, onSolved() { D.hide = 0; D.blind = false; },
});
startLab({
  font: ["700 30px Golos Text"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); ruler = createRuler(byId("ruler")); orbit(canvas, world.stage); ui.go(0);
    return { stage: world.stage, tick(dt) {
      const W = world.W, was = W.on; world.tick(dt); const now = world.now, T = fallTime(W.drop);
      if (was) { air += dt; const n = Math.floor(now.stone + 1e-6); if (n > beat) { beat = n; sound.tick(n); } if (air > 0.11 && W.drop.world === "earth" && !hit) { air = 0; sound.whoosh(speedAt(W.drop, W.t)); } if (!hit && W.t >= T) { hit = true; sound.thud(speedAt(W.drop, T)); } }
      byId("time").textContent = `${fmt(now.t > now.stone && !W.drop.feather ? now.stone : now.t, 1)} с`; grips.tick(); ruler({ ...D, drop: W.drop, t: now.stone, place: W.place }, world.onScreen(0)[1], world.onScreen(TOP)[1]); ui.waiter.tick();
    } };
  },
});

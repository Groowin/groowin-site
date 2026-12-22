import { TOWER, aim, makeShot, flight, range, peak } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { createOverlay } from "./gauge.mjs";
import { createWorld } from "./world.mjs";
import { el, byId, fmt, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";

const S = {}, sound = createSound(), PLAIN = { x: false, y: false, v: false, range: false, top: false }; let show = PLAIN, world, ui, overlay, onShot = null, beat = 0;
/* Рәзеңкені кері тарту: қол солға — тас оңға, қол төмен — тас жоғары */
const perSpeed = () => Math.max(1.9, (world.onScreen(10, 0)[0] - world.onScreen(0, 0)[0]) / 10 * 0.28);
function pull(vx, vy) { const next = aim(vx, vy, world.W.shot.h), last = world.W.pull; if (next.vx !== last.vx || next.vy !== last.vy) sound.stretch(next.vx + next.vy); world.W.pull = next; }
const GRIPS = { sling: {
  name: "Рәзеңкедегі тас", drop: true, at: () => world.stoneAt(), start: () => { world.reload(); world.W.held = true; ui.say("", ""); return 0; }, move: (_, dx, dy) => pull(-dx / perSpeed(), dy / perSpeed()),
  nudge(dir, axis) { const { vx, vy } = world.W.pull; if (axis === "y") pull(vx, vy + dir * 5); else pull(vx - dir * 5, vy); }, up() { const p = world.W.pull; world.W.held = false; if (p.vx || p.vy) shoot(makeShot({ ...p, h: world.W.shot.h })); }, say: () => { const { vx, vy } = world.W.pull; return `алға ${vx}, жоғары ${vy} метр секундына`; },
} };
function shoot(s) { beat = 0; world.W.pull = { vx: 0, vy: 0 }; sound.loose(s.vx + s.vy); world.fire(s); onShot?.(s); }
const grips = createGrips(byId("hands"), GRIPS, () => S.busy);
async function flown(api) { const id = api.waiter.next(); api.lock(true); await api.waiter.until(() => !world.W.on, id); await api.waiter.pause(400, id); api.lock(false); }
function question(t, api) { api.head(t.ask, ""); api.builtin[t.then](t, api); if (t.then === "number" && matchMedia("(hover:hover)").matches) api.body.querySelector("input").focus({ preventScroll: true }); }
const types = {
  hand(t, api) { let asked = false; onShot = async (s) => { try { await flown(api); if (asked || api.frozen) return; const wrong = t.test(s, world.W.crash); if (wrong) api.fail(wrong); else if (!t.then) api.solved(t.good); else { asked = true; grips.arm([]); question(t, api); } } catch (e) { ignoreStopped(e); } }; },
  watch(t, api) { let asked = false; const b = api.button("go", t.action, () => { if (S.busy) return; shoot(t.shot); flown(api).then(() => { if (asked || api.frozen) return; asked = true; question(t, api); }).catch(ignoreStopped); }); api.body.append(b); api.onRefresh(() => { b.disabled = S.busy; }); },
};
function freeMode(api) {
  api.head(FREE.title, FREE.hint); let high = false; const box = el("div", "opts"), set = () => { show = { ...PLAIN, v: true }; world.set(makeShot({ h: high ? TOWER : 0 })); api.say("", ""); api.refresh(); }; for (const [name, on] of [["Жерден", false], ["Мұнарадан", true]]) { const b = api.button("", name, () => { high = on; sound.click(); set(); }); box.append(b); api.onRefresh(() => { b.disabled = S.busy; b.setAttribute("aria-pressed", String(high === on)); }); } api.body.append(box); set(); grips.arm(["sling"]);
  onShot = async (s) => { try { await flown(api); api.say("good", `${fmt(flight(s), 1)} с ұшты, ${fmt(range(s), 1)} м-ге түсті. Ең биігі — ${fmt(peak(s), 1)} м.`); } catch (e) { ignoreStopped(e); } };
}
ui = createLesson({
  id: "throw", steps: STEPS, tasks: TASKS, state: S, sound, types, onFree(api) { onShot = null; freeMode(api); },
  onTask(t) { onShot = null; show = { x: Boolean(t.x), y: Boolean(t.y), v: Boolean(t.v), range: Boolean(t.range), top: Boolean(t.top), secret: t.type === "watch" }; world.set(t.type === "hand" ? t.shot : { ...t.shot }, { twin: Boolean(t.twin), target: t.target || 0, wall: t.wall || null }); if (t.ended) { world.fire(t.shot); world.W.t = flight(t.shot); world.W.on = false; world.W.rest = 9; } grips.arm(t.type === "hand" ? ["sling"] : []); },
});
startLab({
  font: ["800 30px Noto Sans"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); overlay = createOverlay(byId("over")); orbit(canvas, world.stage); ui.go(0);
    return { stage: world.stage, tick(dt) {
      const W = world.W, was = W.on; world.tick(dt); if (was) { const n = Math.floor(W.t + 1e-6); if (n > beat) { beat = n; sound.tick(); } if (!W.on) { if (W.crash === null) sound.thud(); else sound.crash(); } }
      const secret = Boolean(show.secret) && !ui.frozen; byId("time").hidden = secret; byId("time").textContent = `${fmt(W.t, 1)} с`; grips.tick(); overlay({ ...show, secret, shot: W.shot, h: W.shot.h, t: W.t, fired: W.fired, done: W.fired && !W.on, pull: W.pull, held: W.held, wall: W.wall }, world.onScreen); ui.waiter.tick();
    } };
  },
});

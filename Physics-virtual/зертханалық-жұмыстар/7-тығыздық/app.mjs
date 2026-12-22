import { WEIGHTS, BIG, CUBES, BLOCK, STONE, GLASS, SAMPLES, WATER, sum, pickWeights } from "./model.mjs";
import { STEPS, TASKS, FREE, comma } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { createGauge } from "./gauge.mjs";
import { createWorld } from "./world.mjs";
import { el, byId, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";

const S = { on: [], weigh: null, sample: -1 }, sound = createSound(); let world, ui, gauge, view = "camp", panel = () => ["scale", { list: [], left: 0, right: 0, empty: true }];
const weightName = (i) => `w${i}`, scalePanel = () => { const list = S.on.map((i) => WEIGHTS[i]).sort((a, b) => b - a), empty = !world.W.left && !world.W.right; return ["scale", { list, left: world.W.left, right: world.W.right, empty }]; }, levelPanel = () => ["cylinder", Math.round(world.W.level)], facts = (...rows) => () => ["facts", rows];
/* Кезең сахналары: қай зат көрінеді, камера қайда, көрсеткіш нені көрсетеді */
const SCENES = {
  cubes: { show: ["iron", "pine"], look: "scale", panel: () => { const [k, d] = scalePanel(); return [k, { ...d, names: ["Темір ауыр", "Қарағай ауыр"] }]; } }, block: { show: ["block"], look: "scale", panel: scalePanel }, ruler: { show: ["block", "edges"], look: "block", panel: () => ["ruler", BLOCK.size] }, stone: { show: ["stone"], look: "cylinder", panel: levelPanel },
  facts: { show: ["block"], look: "table", panel: facts(["Масса", `${BLOCK.mass} г`], ["Көлем", `${BLOCK.volume} см³`]) }, glass: { show: ["beaker"], look: "scale", panel: scalePanel }, brine: { show: ["beaker"], look: "scale", ready: true, panel: scalePanel }, brineDone: { show: ["beaker"], look: "table", brine: true, panel: facts(["Ыдыс, m₁", "80 г"], ["Бәрі, m₂", "140 г"], ["Көлем", "50 см³"]) }, weighStone: { show: ["stone"], look: "scale", panel: scalePanel }, free: { show: ["small", ...SAMPLES.map((_, i) => `s${i}`)], look: "table", panel: facts(["Масса", "?"], ["Көлем", "?"]) },
};
function setScene(name) { const s = SCENES[name]; world.show(s.show); S.on = []; S.weigh = null; S.sample = -1; if (s.brine) world.setBrine(50); if (s.ready) { world.put("beaker", "pan"); S.on = pickWeights(GLASS); S.on.forEach((i) => world.put(weightName(i), "pan")); } panel = s.panel; world.look(view = s.look); }
const act = (label, api, run) => { const b = api.button("go", label, () => { if (!S.busy && !api.frozen) run().catch(ignoreStopped); }); api.body.append(b); api.onRefresh(() => { b.disabled = S.busy || api.frozen; }); };
/* 3D қозғалыс аяқталғанша күтеді; кезең ауысса, күту тоқтайды */
async function carry(id, ...moves) { let left = moves.length; for (const [n, to] of moves) world.move(n, to).then(() => { left -= 1; }); await ui.waiter.until(() => left === 0, id); }
async function toggleWeight(i) {
  const w = S.weigh; if (!w || w.done || S.busy) return; const add = !S.on.includes(i); S.on = add ? [...S.on, i] : S.on.filter((k) => k !== i); ui.say("", ""); ui.refresh(); const id = w.id; await carry(id, [weightName(i), add ? "pan" : "home"]); sound.metal(WEIGHTS[i]); await ui.waiter.pause(250, id);
  if (w.done || S.on.some((k) => world.items[weightName(k)].k < 1) || sum(S.on) !== w.mass) return; await ui.waiter.until(() => world.still(), id); if (w.done || sum(S.on) !== w.mass) return; w.done = true; ui.refresh(); w.ask();
}
const types = {
  cubes: (t, api) => act(t.action, api, async () => { const id = api.waiter.next(); api.lock(true); await carry(id, ["iron", "pan"], ["pine", "pan"]); sound.stone(); await api.waiter.until(() => world.still(), id); api.lock(false); api.solved("Темір жағы төмен түсті."); }),
  sink: (t, api) => act(t.action, api, async () => { const id = api.waiter.next(); api.lock(true); setTimeout(() => sound.splash(), 700); await carry(id, ["stone", "cyl"]); await api.waiter.pause(500, id); api.lock(false); api.solved("Су көтерілді. Көрсеткішке қара."); }),
  weigh(t, api) {
    const box = el("div", "weights"); box.setAttribute("role", "group"); box.setAttribute("aria-label", "Гірлер"); WEIGHTS.slice(0, BIG).forEach((w, i) => { const b = api.button("", `${w} г`, () => toggleWeight(i).catch(ignoreStopped)); box.append(b); api.onRefresh(() => { b.setAttribute("aria-pressed", String(S.on.includes(i))); b.disabled = S.busy || api.frozen || Boolean(S.weigh?.done); }); }); api.body.append(box);
    const ask = () => { sound.good(); api.say("good", "Теңесті! Гірлерді қос."); const f = api.numberForm("m =", "г", (v, done, again) => { if (api.frozen) return; if (v !== t.mass) { api.fail("Көрсеткіштегі гірлерді қосып шық."); again(); return; } done(); api.solved(t.good); }); api.body.append(f); if (matchMedia("(hover:hover)").matches) f.querySelector("input").focus({ preventScroll: true }); };
    const id = api.waiter.next(); S.weigh = null; api.lock(true); (async () => { if (t.scene === "brine") { await api.waiter.pause(900, id); sound.pour(); world.fill(50); await api.waiter.until(() => world.W.brine >= 50 && world.W.pour < 0.1, id); } await api.waiter.pause(300, id); if (world.items[t.item].where !== "pan") { await carry(id, [t.item, "pan"]); sound.stone(); } S.weigh = { mass: t.mass, id, done: false, ask }; api.lock(false); })().catch(ignoreStopped);
  },
};
function freeMode(api) {
  setScene("free"); api.head(FREE.title, FREE.hint); const row = el("div", "weights"), pick = el("div", "pick two"); row.setAttribute("role", "group"); row.setAttribute("aria-label", "Үлгілер"); let ready = false;
  SAMPLES.forEach((s, i) => { const b = api.button("", `${i + 1}`, () => measure(i).catch(ignoreStopped)); b.setAttribute("aria-label", `${i + 1}-үлгі`); row.append(b); api.onRefresh(() => { b.disabled = S.busy; b.setAttribute("aria-pressed", String(S.sample === i)); }); });
  SAMPLES.forEach((s) => { const b = api.button("", `${s.name[0].toUpperCase()}${s.name.slice(1)} · ${comma(s.mass / s.volume)}`, () => { const q = SAMPLES[S.sample]; if (q.name !== s.name) return api.fail(`${comma(q.mass)} : ${q.volume} қанша болады? Қайта есепте.`); sound.good(); api.say("good", `Дұрыс: ${comma(q.mass)} : ${q.volume} = ${comma(q.mass / q.volume)} г/см³.`); }); pick.append(b); api.onRefresh(() => { b.disabled = S.busy || !ready; }); });
  async function measure(i) {
    if (S.busy) return; const id = api.waiter.next(), n = `s${i}`, s = SAMPLES[i]; api.say("", ""); ready = false; api.lock(true); const back = [...SAMPLES.map((_, k) => `s${k}`), ...S.on.map(weightName)].filter((k) => world.items[k].where !== "home").map((k) => [k, "home"]); S.on = []; panel = facts(["Масса", "?"], ["Көлем", "?"]); if (back.length) await carry(id, ...back); S.sample = i; api.refresh(); world.look(view = "scale");
    S.on = pickWeights(s.mass); await carry(id, [n, "pan"], ...S.on.map((k) => [weightName(k), "pan"])); sound.metal(50); await api.waiter.until(() => world.still(), id); panel = facts(["Масса", `${comma(s.mass)} г`], ["Көлем", "?"]); await api.waiter.pause(700, id); world.look(view = "cylinder"); setTimeout(() => sound.splash(), 700); await carry(id, [n, "cyl"]); await api.waiter.pause(600, id); panel = facts(["Масса", `${comma(s.mass)} г`], ["Көлем", `${Math.round(world.W.level) - WATER} см³`]); ready = true; api.lock(false);
  }
  api.body.append(row, el("p", "hint", "Тығыздық кестесі, г/см³. Дұрысын бас:"), pick); api.refresh();
}
ui = createLesson({ id: "density", steps: STEPS, tasks: TASKS.map((t) => (Array.isArray(t.save) ? { ...t, save: () => t.save } : t)), state: S, sound, types, onTask(t, fresh) { if (t.put) { setScene("stone"); world.put("stone", "cyl"); } else if (t.scene && fresh) setScene(t.scene); if (t.type !== "weigh") S.weigh = null; }, onFree: freeMode });
startLab({
  font: ['800 40px "Golos Text"', '700 24px "Montserrat"'], home: () => world.look(view),
  create(canvas) {
    world = createWorld(canvas); gauge = createGauge(byId("gauge")); const mass = { iron: CUBES[0].mass, pine: CUBES[1].mass, block: BLOCK.mass, stone: STONE.mass }; for (const [n, m] of Object.entries(mass)) world.define(n, { mass: () => m }); world.define("pine", { pan: 1 }); world.define("stone", { volume: STONE.volume }); world.define("beaker", { mass: () => GLASS + world.W.brine * 1.2 }); SAMPLES.forEach((s, i) => world.define(`s${i}`, { mass: () => s.mass, volume: s.volume }));
    orbit(canvas, world.stage, { tap: (x, y) => { const i = world.weightAt(x, y); if (i >= 0 && i < BIG) toggleWeight(i).catch(ignoreStopped); }, hover: (x, y) => (S.weigh && !S.weigh.done && world.weightAt(x, y) >= 0 ? "pointer" : "grab") }); ui.go(0); return { stage: world.stage, tick(dt) { world.tick(dt); gauge(...panel()); ui.waiter.tick(); } };
  },
});

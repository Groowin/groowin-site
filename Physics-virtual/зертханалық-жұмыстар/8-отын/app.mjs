import { BOIL, C, FUELS, METALS, START, comma, heated, kettleEnd, share } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { createPlot } from "./gauge.mjs";
import { CLEAR, CUP_X, CUP_Y, FIRE_X, FUEL_X, HOOK, HOT_X, HOT_Y, KETTLE_Y, POT_X, POT_Y, VALVE_OFF, VALVE_ON, VALVE_Y, createWorld } from "./world.mjs";
import { el, byId, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";
import { createMarks } from "../ортақ/marks.mjs";

const INK = "#2b1d4f", CORAL = "#b8321c", SPEED = 10, BURN = 6, CUP_TIME = 7, PAUSE = 700, STEP = 0.5, FUEL_Y = 0.08, NEAR_FIRE = 0.75, FULL = 84, FUEL_NAMES = { wood: "Ағаш", peat: "Шымтезек", coal: "Көмір" }, LIQUIDS = { water: "су", oil: "май" };
/* run — өткен уақыт, stop — қыздыру ұзақтығы (с), tracks — графиктің нүктелері, tried — жағылған отындар */
const CLEAN = { held: "", run: 0, stop: FULL, cooling: false, done: false, tracks: {}, tried: {} }, V = {}, S = {}, sound = createSound();
let world, ui, marks, plot, onHeated = null, onCup = null, onBurnt = null, clock = 0, noise = 0;
const W = () => world.W, within = (v, a, b) => Math.min(b, Math.max(a, v)), away = [-99, -99], say0 = () => ui.say("", ""), unit = () => world.screen(1, 0)[0] - world.screen(0, 0)[0], later = (api, job) => { const id = api.waiter.next(); job(id).catch(ignoreStopped); }, trace = (k, x, t) => { (V.tracks[k] ||= []).push([Math.min(1, x), t]); };
const fuelGrip = (k) => ({ name: FUEL_NAMES[k], tip: "Отынды ұстап, қазанның астына апар.", drop: true, at: () => (W().burn ? away : world.screen(W().fuel[k][0], W().fuel[k][1] + 0.2, 0.35)), start() { say0(); V.held = k; return [...W().fuel[k]]; }, move([x, y], dx, dy) { if (V.held === k) bring(k, x + dx / unit(), y - dy / unit()); }, nudge(dir, axis) { const [x, y] = W().fuel[k]; if (axis === "x") bring(k, x + dir * 0.8, y); }, up() { V.held = ""; }, say: () => (W().burn === k ? "жанып жатыр" : "жерде") });
const levelGrip = (k) => ({ name: k === "left" ? "Сол қазандағы су" : "Оң қазандағы сұйық", tip: "Сұйықтың бетін ұстап, жоғары не төмен жылжыт.", drop: true, at: () => (W().lit || V.held === "valve" ? away : world.screen(POT_X[k], POT_Y + W().kg[k] * 0.566, 0.75)), start() { say0(); V.held = k; fresh(); return W().kg[k]; }, move(from, dx, dy) { if (V.held === k) W().kg[k] = within(from - dy / unit() / 0.566, STEP, 2); }, nudge(dir) { W().kg[k] = within(W().kg[k] + dir * STEP, STEP, 2); }, up() { V.held = ""; W().kg[k] = Math.round(W().kg[k] / STEP) * STEP; sound.tick(); }, say: () => `${comma(W().kg[k])} килограмм` });
const grips = createGrips(byId("hands"), {
  valve: { name: "Газ тұтқасы", tip: "Сары тұтқаны ұстап, оңға жылжыт.", drop: true, at: () => (W().lit ? away : world.screen(W().valve, VALVE_Y - 0.1, 0.95)), start() { say0(); V.held = "valve"; return W().valve; }, move(from, dx) { if (V.held === "valve") twist(from + dx / unit()); }, nudge(dir) { twist(W().valve + dir * 0.35); }, up() { V.held = ""; }, say: () => (W().lit ? "ашық" : "жабық") },
  metal: { name: "Металл", tip: "Сары сақинадан ұстап көтер де, стақанға апар.", drop: true, at: () => world.screen(W().piece[0], W().piece[1] + HOOK + 0.1, 0), start() { say0(); V.held = "metal"; return [...W().piece]; }, move([x, y], dx, dy) { if (V.held === "metal") carry(x + dx / unit(), y - dy / unit()); }, nudge(dir, axis) { const [x, y] = W().piece; if (axis === "y") carry(x, y + dir * 0.6); else carry(x + dir * 1.2, y); }, up() { V.held = ""; }, say: () => (inCup() ? "стақанда" : inHot() ? "қайнаған суда" : "ауада") },
  left: levelGrip("left"), right: levelGrip("right"), wood: fuelGrip("wood"), peat: fuelGrip("peat"), coal: fuelGrip("coal"),
}, () => S.busy);
const inCup = () => W().piece[0] > 0 && W().piece[1] < 0.55, inHot = () => W().piece[0] < 0 && W().piece[1] < 1.1;
/* Жаңа салқын сұйық пен таза график */
function fresh() { W().t = { left: START, right: START }; Object.assign(V, { run: 0, done: false, tracks: {} }); }
function twist(x) { const w = W(); w.valve = within(x, VALVE_OFF, VALVE_ON); if (w.valve >= VALVE_ON - 0.03 && !w.lit) { fresh(); w.lit = true; V.held = ""; sound.gas(); } }
/* Ыдыстың ішінде металл тек тік қозғалады */
function carry(x, y) { const w = W(), [ox, oy] = w.piece, ny = within(y, ox < 0 ? HOT_Y : CUP_Y, CLEAR + 0.2), wall = Math.abs(ox - HOT_X) < 0.3 || Math.abs(ox - CUP_X) < 0.3; if (ny >= CLEAR) { w.piece = [within(x, HOT_X, CUP_X), ny]; return; } if (oy >= CLEAR && Math.abs(x - HOT_X) > 0.35 && Math.abs(x - CUP_X) > 0.3) { w.piece = [within(x, HOT_X, CUP_X), CLEAR]; return; } const well = ox < 0 ? HOT_X : CUP_X; w.piece = [wall || oy < CLEAR ? well : ox, ny]; }
function bring(k, x, y) { const w = W(); w.fuel[k] = [within(x, FIRE_X, FUEL_X.coal), within(y, FUEL_Y, 0.7)]; if (Math.abs(w.fuel[k][0] - FIRE_X) < NEAR_FIRE) { Object.assign(w, { burn: k, kettle: START }); V.tracks[k] = [[0, START]]; Object.assign(V, { run: 0, held: "", cooling: false }); sound.ignite(); } }
const MOVES = {
  pots(w, dt) {
    if (!w.lit) { if (V.held !== "valve") w.valve += (VALVE_OFF - w.valve) * Math.min(1, dt * 8); return; } if (!V.run) for (const k of ["left", "right"]) trace(k, 0, w.t[k]); const step = Math.min(dt * SPEED, V.stop - V.run); V.run += step; for (const k of ["left", "right"]) { w.t[k] = heated(w.t[k], C[w.what[k]], w.kg[k], step, w.what[k] === "oil" ? 200 : BOIL); trace(k, V.run / FULL, Math.min(w.t[k], 104)); }
    if (V.run >= V.stop - 1e-6 || w.t.left > 102 || w.t.right > 102) { w.lit = false; V.done = true; sound.tick(); onHeated?.(); }
  },
  cup(w, dt) {
    if (V.held !== "metal") { const [x, y] = w.piece, cup = Math.abs(x - CUP_X) < 0.45, goal = cup ? [CUP_X, CUP_Y] : [HOT_X, HOT_Y], k = Math.min(1, dt * 6); if (cup || Math.abs(x - HOT_X) < 0.05) w.piece = [goal[0], y + (goal[1] - y) * k]; else w.piece = y < CLEAR ? [x, Math.min(CLEAR, y + dt * 4)] : [x + (HOT_X - x) * k, y]; }
    if (inHot() && V.run) { w.duo = [BOIL, START]; Object.assign(V, { run: 0, done: false, tracks: {} }); } if (!inCup()) return;
    if (V.done) return; if (!V.run) { V.tracks = {}; sound.hiss(); trace("metal", 0, w.duo[0]); trace("bath", 0, w.duo[1]); } V.run += dt; w.duo = share(w.duo, METALS.iron, dt); trace("metal", V.run / CUP_TIME, w.duo[0]); trace("bath", V.run / CUP_TIME, w.duo[1]); if (V.run >= CUP_TIME) { V.done = true; onCup?.(); }
  },
  fire(w, dt) {
    for (const k of Object.keys(FUEL_X)) if (V.held !== k && w.burn !== k) w.fuel[k] = w.fuel[k].map((v, i) => v + ([FUEL_X[k], FUEL_Y][i] - v) * Math.min(1, dt * 7)); if (!w.burn) { w.flame = Math.max(0, w.flame - dt * 3); return; }
    V.run += dt; const part = Math.min(1, V.run / BURN), end = kettleEnd(FUELS[w.burn]); w.kettle = START + (end - START) * part; w.flame = Math.min(1, V.run * 2) * (0.55 + 0.45 * FUELS[w.burn] / FUELS.coal) * (part > 0.9 ? (1 - part) * 8 + 0.2 : 1); trace(w.burn, part, w.kettle); noise += dt; if (noise > 0.16) { noise = 0; sound.crackle(); }
    if (part >= 1) { const k = w.burn; V.tried[k] = true; w.fuel[k] = [FUEL_X[k], FUEL_Y]; w.burn = ""; onBurnt?.(k, end); }
  },
};
/* ---- сабақ ---- */
function reset() { onHeated = onCup = onBurnt = null; Object.assign(V, CLEAN, { tracks: {}, tried: {} }); grips.arm([]); }
const setUp = (mode, more, stop = FULL) => { Object.assign(V, CLEAN, { tracks: {}, tried: {}, stop }); world.set(mode, more); };
function guess(t, api, act) { const box = el("div", "pick"); t.options.forEach((o, i) => box.append(api.button("", o, () => { sound.click(); box.remove(); api.head(t.then, t.thenHint); act(i === t.right); }))); api.body.append(box); }
function askNumber(t, api, act) { const form = api.numberForm(t.label, t.unit, (v, done, again) => { const [ok, text] = t.check(v); if (!ok) { api.fail(text); again(); return; } done(); act(text); }); api.body.append(form); }
const soon = (api, act) => { grips.arm([]); later(api, async (id) => { await api.waiter.pause(PAUSE, id); act(); }); };
const types = {
  pots(t, api) { setUp("pots", { what: { ...t.what }, kg: { ...t.kg } }, t.stop); guess(t, api, (right) => { grips.arm(["valve"]); onHeated = () => { const { left, right: other } = W().t; api.remember(t.logs[0], `${Math.round(left)}\u00a0°C`); api.remember(t.logs[1], `${Math.round(other)}\u00a0°C`); soon(api, () => api.solved(right ? t.good : t.miss)); }; }); },
  metal(t, api) { setUp("cup"); grips.arm(["metal"]); onCup = () => soon(api, () => { api.head(t.ask, t.askHint); askNumber(t, api, () => { sound.good(); api.remember("Судың алған жылуы", "8400\u00a0Дж"); api.say("", ""); api.head(t.askTwo, t.askTwoHint); api.builtin.choice({ ...t, good: t.good }, api); }); }); },
  fire(t, api) { setUp("fire"); guess(t, api, (right) => { grips.arm(Object.keys(FUEL_X)); onBurnt = (k, end) => { api.remember(`100 г ${FUEL_NAMES[k].toLowerCase()}`, `${Math.round(end)}\u00a0°C`); if (Object.keys(V.tried).length < 3) { grips.arm(Object.keys(FUEL_X).filter((q) => !V.tried[q])); return; } soon(api, () => { api.head(t.ask, t.askHint); api.say("good", t.guessed[right ? 0 : 1]); askNumber(t, api, (text) => api.solved(text)); }); }; }); },
};
function freeMode(api) {
  let mode = "water"; const kit = { water: ["pots", ["valve", "left", "right"], { kg: { left: 1, right: 2 } }], oil: ["pots", ["valve", "left", "right"], { what: { left: "water", right: "oil" } }], cup: ["cup", ["metal"]], fire: ["fire", Object.keys(FUEL_X)] }, box = el("div", "opts wrap"), begin = () => { const [scene, ids, more] = kit[mode]; setUp(scene, structuredClone(more || {})); grips.arm(ids); }; api.head(FREE.title, FREE.hint);
  const change = (act) => { sound.click(); api.waiter.next(); act(); begin(); api.refresh(); }; for (const [k, name] of FREE.modes) { const b = api.button("", name, () => change(() => { mode = k; })); box.append(b); api.onRefresh(() => b.setAttribute("aria-pressed", String(mode === k))); } box.append(api.button("", FREE.again, () => change(() => {}))); api.body.append(box); begin();
}
/* ---- белгілер ---- */
const tag = (x, y, z, s, color = INK, side) => { const [a, b] = world.screen(x, y, z); return { x: a, y: b, s, color, ...(side ? { side } : {}) }; }, deg = (t) => `${Math.round(t)} °C`;
const MARKS = {
  pots: (w) => ["left", "right"].flatMap((k) => [tag(POT_X[k], 2.2, 0, deg(w.t[k]), CORAL), tag(POT_X[k], -0.3, 1.05, `${comma(w.kg[k])} кг ${LIQUIDS[w.what[k]]}`)]),
  cup(w) { const [x, y] = w.piece; return [tag(CUP_X + 0.72, 0.78, 0, deg(w.duo[1]), CORAL, "start"), tag(HOT_X - 0.72, 1.3, 0, "100 °C", CORAL, "end"), tag(CUP_X, -0.3, 1.05, "0,2 кг су"), tag(HOT_X, -0.3, 1.05, "қайнаған су"), tag(x - 0.26, y + HOOK + 0.05, 0, "0,26 кг", INK, "end")]; },
  fire: (w) => [tag(FIRE_X, KETTLE_Y + 1.32, 0, deg(w.kettle), CORAL), tag(FIRE_X, KETTLE_Y + 0.32, 0.9, "2 кг су"), ...Object.keys(FUEL_X).map((k) => tag(FUEL_X[k], -0.12, 0.95, FUEL_NAMES[k]))],
};
const line = (name, value, tone, points) => ({ name, value, tone, points: points || [] });
const PLOTS = {
  pots: (w) => ({ series: ["left", "right"].map((k, i) => line(`${comma(w.kg[k])} кг ${LIQUIDS[w.what[k]]}`, deg(w.t[k]), "ab"[i], V.tracks[k])), label: "уақыт →" }),
  cup: (w) => ({ series: [line("металл", deg(w.duo[0]), "b", V.tracks.metal), line("стақандағы су", deg(w.duo[1]), "a", V.tracks.bath)], label: "уақыт →" }),
  fire: () => ({ series: Object.keys(FUEL_X).map((k, i) => line(`100 г ${FUEL_NAMES[k].toLowerCase()}`, V.tracks[k] ? deg(V.tracks[k].at(-1)[1]) : "?", "bca"[i], V.tracks[k])), label: "отынның жануы →" }),
};
ui = createLesson({ id: "heat-amount", steps: STEPS, tasks: TASKS, state: S, sound, types, onSolved() { grips.arm([]); }, onFree(api) { reset(); freeMode(api); }, onTask(t) { reset(); if (t.type === "number") { setUp("pots", { kg: { left: 1, right: 2 }, t: { left: 60, right: 40 } }); V.tracks = { left: [[0, 20], [1, 60]], right: [[0, 20], [1, 40]] }; } if (t.type === "match") { setUp("fire"); for (const k of Object.keys(FUEL_X)) V.tracks[k] = [[0, START], [1, kettleEnd(FUELS[k])]]; } } });
startLab({
  font: ["800 28px 'Roboto Slab'", "700 18px 'Fira Sans'"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); marks = createMarks(byId("over"), INK); plot = createPlot(byId("board")); orbit(canvas, world.stage); ui.go(0);
    return { stage: world.stage, tick(dt) { const w = W(); MOVES[w.mode](w, dt); world.tick(dt); clock += dt; if (clock > 0.03) { clock = 0; marks(JSON.parse(JSON.stringify({ arrows: [], lines: [], tags: MARKS[w.mode](w) }, (k, q) => (typeof q === "number" ? Math.round(q) : q)))); plot(PLOTS[w.mode](w)); } grips.tick(); ui.waiter.tick(); } };
  },
});

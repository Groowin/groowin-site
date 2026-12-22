import { MATTER, OVEN, ROOM, comma, cooled, heatAt, stateAt } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { createCurve } from "./gauge.mjs";
import { HEARTH_X, LADLE_H, LADLE_R, MOULD_X, MOULD_Y, POT_Y, POUR, PUMP_DOWN, PUMP_UP, SHELF, SHELF_Y, createWorld } from "./world.mjs";
import { el, byId, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";
import { createMarks } from "../ортақ/marks.mjs";

const INK = "#1c3039", RED = "#b3260f", EMBERS = 0.12, FADE = 3.5, FORGE = 6300, BLOW = 0.65, SHOW = 8, IRON_TAU = 2.7, IRON_END = 950, COOLING = 7, POUR_TIME = 1.6, CASTING = 300, COLD = 45, OPENED = 0.9, PAUSE = 700, CAST_SPAN = 24, METALS = { tin: "Қалайы", aluminium: "Алюминий", iron: "Темір" };
/* q — алынған жылу (Дж), run — өткен уақыт (с), track — графиктің нүктелері, tried — пешке салынған металдар */
const CLEAN = { held: "", q: 0, run: 0, done: false, track: [], tried: {}, stage: "" }, V = {}, S = {}, sound = createSound();
let world, ui, marks, chart, onMelted = null, onTried = null, onPoured = null, onSpilled = null, onCast = null, clock = 0, noise = 0;
const W = () => world.W, within = (v, a, b) => Math.min(b, Math.max(a, v)), away = [-99, -99], say0 = () => ui.say("", ""), unit = () => world.screen(1, 0)[0] - world.screen(0, 0)[0], later = (api, job) => { const id = api.waiter.next(); job(id).catch(ignoreStopped); }, near = (a, b, d) => Math.abs(a - b) < d;
const lumpGrip = (k) => ({ name: METALS[k], tip: "Металды ұстап, оттағы ыдысқа апар.", drop: true, at: () => (W().inside === k ? away : world.screen(W().lump[k][0], W().lump[k][1] + 0.18)), start() { say0(); V.held = k; return [...W().lump[k]]; }, move([x, y], dx, dy) { if (V.held === k) lift(k, x + dx / unit(), y - dy / unit()); }, nudge(dir, axis) { const [x, y] = W().lump[k]; if (axis === "x") lift(k, x + dir * 0.7, Math.max(y, 2)); else lift(k, x, y + dir * 0.5); }, up() { V.held = ""; }, say: () => "үстелде" });
const grips = createGrips(byId("hands"), {
  pump: { name: "Көріктің тұтқасы", tip: "Тұтқаны ұстап, төмен-жоғары қозға.", at: () => (V.done ? away : world.screen(-2.62, 0.7 + (W().pump - 0.7) * 0.98)), start() { say0(); V.held = "pump"; return W().pump; }, move(from, dx, dy) { if (V.held === "pump") pumpTo(from - dy / unit()); }, nudge(dir) { pumpTo(W().pump + dir * 0.72); }, up() { V.held = ""; }, say: () => `от ${Math.round(W().glow * 100)} %` },
  tin: lumpGrip("tin"), aluminium: lumpGrip("aluminium"), iron: lumpGrip("iron"),
  ladle: { name: "Ожау", tip: "Ожауды ұстап, қалыптың үстіне апар.", drop: true, at: () => (V.stage ? away : world.screen(W().ladle[0], W().ladle[1] + LADLE_H / 2, LADLE_R)), start() { say0(); V.held = "ladle"; return [...W().ladle]; }, move([x, y], dx, dy) { if (V.held === "ladle") carry(x + dx / unit(), y - dy / unit()); }, nudge(dir, axis) { const [x, y] = W().ladle; if (axis === "x") carry(x + dir * 0.7, Math.max(y, POUR[1])); else carry(x, y + dir * 0.5); }, up() { V.held = ""; }, say: () => (V.stage ? "құйылып жатыр" : "отта") },
  lid: { name: "Қалып", tip: "Сары сақинадан ұстап, қалыпты көтер.", drop: true, at: () => (V.stage === "cool" ? world.screen(MOULD_X + 0.4, MOULD_Y + 0.68 + W().open) : away), start() { say0(); V.held = "lid"; return W().open; }, move(from, dx, dy) { if (V.held === "lid") openTo(from - dy / unit()); }, nudge(dir) { openTo(W().open + dir * 0.35); }, up() { V.held = ""; }, say: () => "жабық" },
}, () => S.busy);
/* Тұтқа төмен түскенде ғана ауа үрленеді */
function pumpTo(y) { const w = W(), next = within(y, PUMP_DOWN, PUMP_UP), fall = w.pump - next; if (fall > 0) { w.glow = Math.min(1, w.glow + fall * BLOW); V.air = (V.air || 0) + fall; if (V.air > 0.35) { V.air = 0; sound.blow(); } } w.pump = next; }
function lift(k, x, y) { const w = W(); w.lump[k] = [within(x, HEARTH_X, SHELF.iron + 0.2), within(y, SHELF_Y - 0.05, 2.6)]; if (near(w.lump[k][0], HEARTH_X, 0.5)) { if (w.inside) w.lump[w.inside] = [SHELF[w.inside], SHELF_Y - 0.05]; Object.assign(w, { inside: k, part: 0, t: ROOM }); Object.assign(V, { held: "", q: 0, run: 0, done: false, track: [[0, ROOM]] }); sound.clink(); } }
function carry(x, y) { const w = W(), over = x > 1.05; w.ladle = [within(x, HEARTH_X, 2.1), within(y, over ? 1.9 : POT_Y, 2.7)]; if (w.ladle[0] > POUR[0] - 0.42 && !V.stage) { Object.assign(V, { stage: "pour", held: "", q: heatAt("tin", CASTING), run: 0, track: [] }); Object.assign(w, { t: CASTING, part: 1 }); } }
function openTo(y) { const w = W(); w.open = within(y, 0, OPENED); if (w.open < 0.12) return; V.held = ""; if (w.part > 0) { V.stage = "spill"; sound.sizzle(); } else { V.stage = "open"; sound.reveal(); } }
const refill = () => { Object.assign(W(), { ladle: [HEARTH_X, POT_Y], tilt: 0, fill: 0, spill: 0, open: 0, part: 1, t: CASTING, stream: false }); Object.assign(V, { stage: "", held: "", run: 0, track: [] }); };
const ease = (v, goal, dt, k = 6) => v + (goal - v) * Math.min(1, dt * k);
const METAL_HEAT = { tin: heatAt("tin", OVEN) / SHOW, aluminium: heatAt("aluminium", OVEN) / SHOW };
const MOVES = {
  ice(w, dt) {
    if (V.held !== "pump") w.pump = ease(w.pump, PUMP_UP, dt, 3); w.glow = EMBERS + (w.glow - EMBERS) * Math.exp(-dt / FADE); if (V.done) return; const was = w.part; V.run += dt; V.q += FORGE * w.glow * dt; Object.assign(w, stateAt("ice", V.q)); V.track.push([V.run, w.t]); if (w.part > 0 && Math.floor(was * 9) !== Math.floor(w.part * 9)) sound.drip(); if (w.t >= 20) { V.done = true; V.held = ""; onMelted?.(); }
  },
  metal(w, dt) {
    w.glow = 1; for (const k of Object.keys(SHELF)) if (V.held !== k && w.inside !== k) { const [x, y] = w.lump[k], back = near(x, SHELF[k], 0.06); w.lump[k] = back ? [SHELF[k], ease(y, SHELF_Y - 0.05, dt)] : [ease(x, SHELF[k], dt), ease(y, 1.7, dt)]; }
    const k = w.inside; if (!k || V.done) return; V.run += dt; if (k === "iron") { w.t = OVEN - (OVEN - ROOM) * Math.exp(-V.run / IRON_TAU); w.part = 0; } else { V.q += METAL_HEAT[k] * dt; Object.assign(w, stateAt(k, V.q)); } V.track.push([V.run, w.t]); if (w.t >= (k === "iron" ? IRON_END : OVEN)) { V.done = true; V.tried[k] = true; sound.clink(); onTried?.(k); }
  },
  cast(w, dt) {
    w.glow = 0.3; if (!V.stage && V.held !== "ladle") { const [x, y] = w.ladle; w.ladle = x > 0.05 ? [ease(x, HEARTH_X, dt), Math.max(1.7, y)] : [HEARTH_X, ease(y, POT_Y, dt)]; }
    if (V.stage === "pour") { w.ladle = w.ladle.map((v, i) => ease(v, POUR[i], dt, 9)); const there = near(w.ladle[0], POUR[0], 0.03) && near(w.ladle[1], POUR[1], 0.05); if (there) w.tilt = Math.min(1, w.tilt + dt * 2.2); w.stream = w.tilt >= 1; if (w.stream) { if (!w.fill) sound.sizzle(); w.fill = Math.min(1, w.fill + dt / POUR_TIME); if (w.fill >= 1) { w.stream = false; V.stage = "cool"; onPoured?.(); } } return; }
    if (V.stage) { w.tilt = Math.max(0, w.tilt - dt * 2.5); if (w.tilt === 0) w.ladle = w.ladle[0] > 0.05 ? [ease(w.ladle[0], HEARTH_X, dt, 4), w.ladle[1]] : [HEARTH_X, ease(w.ladle[1], POT_Y, dt)]; }
    if (V.stage === "cool" && V.held !== "lid") w.open = ease(w.open, 0, dt); if (V.stage === "cool" && w.t > COLD) { V.run += dt; V.q = cooled("tin", V.q, dt, COOLING); Object.assign(w, stateAt("tin", V.q)); V.track.push([V.run, w.t]); }
    if (V.stage === "spill") { w.open = ease(w.open, OPENED, dt); w.spill = Math.min(1, w.spill + dt * 2); V.run += dt; if (V.run > V.track.at(-1)[0] + 2.4) { refill(); onSpilled?.(); } }
    if (V.stage === "open") { w.open = ease(w.open, OPENED, dt); if (w.open > OPENED - 0.03) { V.stage = "ready"; onCast?.(); } }
  },
};
/* ---- сабақ ---- */
function reset() { onMelted = onTried = onPoured = onSpilled = onCast = null; Object.assign(V, CLEAN, { track: [], tried: {} }); grips.arm([]); }
const setUp = (mode, more) => { Object.assign(V, CLEAN, { track: [], tried: {} }); world.set(mode, { ...(mode === "ice" ? { t: -20, glow: EMBERS } : mode === "cast" ? { t: CASTING, part: 1 } : {}), ...more }); };
function guess(t, api, act) { const box = el("div", "pick"); t.options.forEach((o, i) => box.append(api.button("", o, () => { sound.click(); box.remove(); api.head(t.then, t.thenHint); act(i === t.right); }))); api.body.append(box); }
const soon = (api, act) => { grips.arm([]); later(api, async (id) => { await api.waiter.pause(PAUSE, id); act(); }); };
const types = {
  ice(t, api) { setUp("ice"); V.done = true; guess(t, api, (right) => { V.done = false; grips.arm(["pump"]); onMelted = () => soon(api, () => api.solved(right ? t.good : t.miss)); }); },
  metal(t, api) { setUp("metal"); guess(t, api, (right) => { grips.arm(Object.keys(SHELF)); onTried = (k) => { api.remember(`${METALS[k]}, 1000 °C пеште`, k === "iron" ? "балқымады" : "балқыды"); if (Object.keys(V.tried).length === 3) soon(api, () => api.solved(right ? t.good : t.miss)); }; }); },
  cast(t, api) { setUp("cast"); grips.arm(["ladle", "lid"]); onPoured = () => api.head(t.wait, t.waitHint); onSpilled = () => { api.head(t.early, t.earlyHint); sound.bad?.(); }; onCast = () => soon(api, () => { api.head(t.ask, t.askHint); api.builtin.choice(t, api); }); },
};
function freeMode(api) {
  let mode = "ice"; const kit = { ice: ["pump"], metal: Object.keys(SHELF), cast: ["ladle", "lid"] }, box = el("div", "opts wrap"), begin = () => { setUp(mode); grips.arm(kit[mode]); }; api.head(FREE.title, FREE.hint); onMelted = () => later(api, async (id) => { await api.waiter.pause(PAUSE * 4, id); begin(); }); onCast = () => later(api, async (id) => { await api.waiter.pause(PAUSE * 4, id); refill(); });
  const change = (act) => { sound.click(); api.waiter.next(); act(); begin(); api.refresh(); }; for (const [k, name] of FREE.modes) { const b = api.button("", name, () => change(() => { mode = k; })); box.append(b); api.onRefresh(() => b.setAttribute("aria-pressed", String(mode === k))); } box.append(api.button("", FREE.again, () => change(() => {}))); api.body.append(box); begin();
}
/* ---- белгілер ---- */
const tag = (x, y, z, s, color = INK, side) => { const [a, b] = world.screen(x, y, z); return { x: a, y: b, s, color, ...(side ? { side } : {}) }; }, deg = (t) => `${comma(t, 0)} °C`, melted = (p) => `${Math.round(p * 100)} %`;
const MARKS = {
  ice: (w) => [tag(0.72, 2.35, 0, deg(w.t), RED, "start"), tag(-0.62, 1.75, 0, "200 г мұз", INK, "end"), tag(0, 0.05, 1, `от ${Math.round(w.glow * 100)} %`)],
  metal: (w) => [...(w.inside ? [tag(HEARTH_X, 2.12, 0, deg(w.t), RED)] : []), tag(HEARTH_X, 0.05, 1, "пеш 1000 °C"), ...Object.keys(SHELF).flatMap((k, i) => [tag(SHELF[k] + (i - 1) * 0.12, 0.66, 0.6, METALS[k]), tag(SHELF[k] + (i - 1) * 0.12, 0.42, 0.6, `${MATTER[k].melt} °C`, RED)])],
  cast: (w) => [tag(MOULD_X, 0.6, 0.6, V.stage === "ready" ? "Асық дайын!" : V.stage && V.stage !== "pour" ? deg(w.t) : "қалып", V.stage ? RED : INK), ...(V.stage ? [] : [tag(w.ladle[0], w.ladle[1] + 0.62, 0, "сұйық қалайы, 300 °C")])],
};
const stateName = (p, down) => (p >= 1 ? "сұйық" : p <= 0 ? "қатты" : down ? `қатайды: ${melted(1 - p)}` : `балқыды: ${melted(p)}`), span = (min) => Math.max(min, V.run);
const CURVES = {
  ice: (w) => ({ value: deg(w.t), state: stateName(w.part), low: -24, high: 30, melt: 0, meltText: "мұз балқиды: 0 °C", span: span(18), axis: "уақыт →" }),
  metal: (w) => { const k = w.inside; return { value: k ? deg(w.t) : "–", state: k ? `${METALS[k].toLowerCase()}, ${stateName(w.part)}` : "ыдыс бос", low: 0, high: 1700, melt: k ? MATTER[k].melt : OVEN, meltText: k ? `балқуы: ${MATTER[k].melt} °C` : "пеш: 1000 °C", span: span(8.3), axis: "қыздыру →" }; },
  cast: (w) => ({ value: deg(w.t), state: `қалайы, ${stateName(w.part, true)}`, low: 0, high: 330, melt: 232, meltText: "қатаяды: 232 °C", span: span(CAST_SPAN), axis: "суу уақыты →" }),
};
ui = createLesson({ id: "melting", steps: STEPS, tasks: TASKS, state: S, sound, types, onSolved() { grips.arm([]); }, onFree(api) { reset(); freeMode(api); }, onTask(t) { reset(); if (t.type === "number") { setUp("ice"); V.q = heatAt("ice", 20); Object.assign(W(), stateAt("ice", V.q)); V.done = true; V.track = [[0, -20], [1.4, 0], [15, 0], [18, 20]]; } if (t.type === "match") { setUp("metal"); } } });
startLab({
  font: ["800 28px Tektur", "700 18px 'Golos Text'"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); marks = createMarks(byId("over"), INK); chart = createCurve(byId("board")); orbit(canvas, world.stage); ui.go(0);
    return { stage: world.stage, tick(dt) { const w = W(); MOVES[w.mode](w, dt); world.tick(dt); noise += dt * (0.3 + w.glow); if (noise > 0.3) { noise = 0; sound.crackle(); } clock += dt; if (clock > 0.03) { clock = 0; marks(JSON.parse(JSON.stringify({ arrows: [], lines: [], tags: MARKS[w.mode](w) }, (k, q) => (typeof q === "number" ? Math.round(q) : q)))); chart({ ...CURVES[w.mode](w), points: V.track }); } grips.tick(); ui.waiter.tick(); } };
  },
});

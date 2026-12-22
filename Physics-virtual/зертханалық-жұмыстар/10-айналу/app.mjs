import { FORCE, IN, OUT, PULL, REACHES, SHAPES, TRACK, actorInertia, actorSpin, comma, finish, nearestReach, rodInertia, spinAfterPull, travel } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { createTriple } from "./gauge.mjs";
import { CORD, CORD_Y, LIFT_UP, ROD_Y, SHOULDER, WHEEL_R, createWorld } from "./world.mjs";
import { el, byId, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";
import { createMarks } from "../ортақ/marks.mjs";

const NAVY = "#17205a", ORANGE = "#b84a00", BLUE = "#1c3fc0", SPOT = 0.9, PUSH = 0.45, RUN_ON = 1700, PAUSE = 2200, GOAL = 4, GOAL_OFF = 0.4, EPS = 0.02;
/* brake — өзекті тоқтату; race — жарыс басталғаннан бергі уақыт; hide — «?» болатын шамалар */
const CLEAN = { held: "", brake: false, race: -1, done: false, hide: [] }, V = {}, S = {}, sound = createSound();
let world, ui, marks, triple, onPull = null, onRace = null, onPush = null, onArm = null, clock = 0, hum = 0;
const W = () => world.W, unit = () => world.screen(1, 0)[0] - world.screen(0, 0)[0], within = (v, a, b) => Math.min(b, Math.max(a, v)), away = [-99, -99], later = (api, job) => { const id = api.waiter.next(); job(id).catch(ignoreStopped); }, say0 = () => ui.say("", ""), still = () => W().w === 0 && !V.brake;
const grips = createGrips(byId("hands"), {
  cord: { name: "Бау", tip: "Көк тұтқаны ұстап, оңға соңына дейін тарт.", drop: true, at: () => (still() || V.held === "cord" ? world.screen(W().cord + 0.1, CORD_Y, 0.15) : away), start() { say0(); V.held = "cord"; sound.zip(); return W().cord; }, move(from, dx) { if (V.held === "cord") haul(from + dx / unit()); }, nudge(dir) { haul(W().cord + dir * 0.2); }, up() { if (V.held !== "cord") return; V.held = ""; const s = W().cord - CORD; if (s > 0) onPull?.(s >= PULL - EPS); }, say: () => `${comma(W().cord - CORD)} метр тартылды` },
  load: { name: "Гирілер", tip: "Гиріні ұстап, өзек бойымен жылжыт.", drop: true, at: () => (still() ? world.screen(W().r, ROD_Y, 0) : away), start() { say0(); V.held = "load"; return W().r; }, move(from, dx) { if (V.held === "load") W().r = within(from + dx / unit(), REACHES[0], REACHES.at(-1)); }, nudge(dir) { W().r = REACHES[within(REACHES.indexOf(nearestReach(W().r)) + dir, 0, REACHES.length - 1)]; }, up() { if (V.held !== "load") return; V.held = ""; W().r = nearestReach(W().r); sound.clack(); }, say: () => `өстен ${comma(nearestReach(W().r), 2)} метр` },
  gate: { name: "Қақпа", tip: "Сары қақпаны ұстап, жоғары көтер.", drop: true, at: () => (V.race < 0 ? world.screen(...world.gateAt()) : away), start() { say0(); V.held = "gate"; return W().gate; }, move(from, dx, dy) { if (V.held === "gate") lift(from - dy / unit()); }, nudge(dir) { lift(W().gate + dir * 0.3); }, up() { if (V.held !== "gate") return; V.held = ""; if (V.race < 0) W().gate = 0; }, say: () => (V.race < 0 ? "жабық" : "ашық") },
  disk: { name: "Тақтаны итеру", tip: "Сары тақтаның шетін ұстап, оңға қарай итер.", drop: true, at: () => (still() || V.held === "disk" ? world.screen(V.push ?? -0.3, 0.22, 0.55) : away), start() { say0(); V.held = "disk"; V.push = -0.3; return -0.3; }, move(from, dx) { if (V.held === "disk") V.push = within(from + dx / unit(), -0.6, 0.6); }, nudge(dir) { V.push = within(V.push + dir * 0.3, -0.6, 0.6); }, up() { if (V.held !== "disk") return; V.held = ""; const strong = V.push + 0.3 >= PUSH; V.push = undefined; if (strong) { W().w = actorSpin(W().r); sound.zip(); } onPush?.(strong); }, say: () => "тақта" },
  arm: { name: "Қолдың орны", tip: "Белгіні ұстап, өске қарай немесе өстен әрі жылжыт.", drop: true, at: () => world.screen(W().r, SHOULDER, SPOT), start() { say0(); V.held = "arm"; return W().r; }, move(from, dx) { if (V.held === "arm") reach(from + dx / unit()); }, nudge(dir) { reach(W().r + dir * 0.05); }, up() { if (V.held !== "arm") return; V.held = ""; sound.clack(); onArm?.(); }, say: () => `өстен ${comma(W().r, 2)} метр` },
}, () => S.busy);
function haul(x) { const w = W(), s = within(x - CORD, w.cord - CORD, PULL); w.cord = CORD + s; w.w = s > 0 ? spinAfterPull(w.r, s) : 0; }
function lift(y) { const w = W(); w.gate = within(y, 0, LIFT_UP); if (w.gate >= LIFT_UP - EPS && V.race < 0) { V.race = 0; V.held = ""; sound.gate(); } }
function reach(r) { const w = W(); w.r = within(r, IN, OUT); if (w.w > 0) w.w = actorSpin(w.r); }
function motion(w, dt) {
  if (V.brake) { w.w = Math.max(0, w.w - dt * 9); w.cord += (CORD - w.cord) * Math.min(1, dt * 8); if (w.w === 0) { const goal = Math.round(w.turn / Math.PI) * Math.PI; w.turn += (goal - w.turn) * Math.min(1, dt * 9); if (Math.abs(w.turn - goal) < 0.01 && w.cord - CORD < 0.01) { w.turn = 0; w.cord = CORD; V.brake = false; } } }
  if (V.race >= 0 && !V.done) { V.race += dt; for (const k of Object.keys(SHAPES)) { const old = w.run[k]; w.run[k] = travel(SHAPES[k], V.race); if (old < TRACK && w.run[k] >= TRACK) sound.clack(); } if (V.race >= finish(SHAPES.hoop) + 0.4) { V.done = true; onRace?.(); } }
  hum += dt * w.w; if (hum > Math.PI) { hum = 0; sound.whirl(w.w); }
}
/* ---- сабақ ---- */
function reset() { onPull = onRace = onPush = onArm = null; Object.assign(V, CLEAN, { hide: [], push: undefined }); grips.arm([]); }
const setUp = (mode, more) => { Object.assign(V, { held: "", brake: false, race: -1, done: false, push: undefined }); world.set(mode, more); };
function guess(t, api, act) { const box = el("div", "pick"); t.options.forEach((o, i) => box.append(api.button("", o, () => { sound.click(); box.remove(); api.head(t.then, t.thenHint); act(i === t.right ? t.good : t.miss); }))); api.body.append(box); }
/* Тартылды: бір сәт айналып тұрады, жазылады, сосын өзі тоқтайды */
const pulled = (api, act) => { grips.arm([]); const { r, w } = W(); api.remember(`r = ${comma(r, 2)} м, сол тартыс`, `${comma(w)}\u00a0рад/с`); later(api, async (id) => { await api.waiter.pause(RUN_ON, id); V.brake = true; await api.waiter.until(() => !V.brake, id); act(); }); };
const types = {
  rod(t, api) {
    setUp("rod"); grips.arm(["cord"]); const weak = (note) => { api.fail(note); V.brake = true; };
    onPull = (full) => { if (!full) { weak(t.short); return; } pulled(api, () => { api.head(t.ask, t.askHint); guess(t, api, (text) => { grips.arm(["load", "cord"]); onPull = (whole) => { if (W().r < 1) { weak(t.far); return; } if (!whole) { weak(t.short); return; } pulled(api, () => api.solved(text)); }; }); }); };
  },
  count(t, api) { setUp("rod", { r: t.r }); V.hide = ["I"]; api.builtin.number(t, api); },
  race(t, api) { setUp("race"); guess(t, api, (text) => { grips.arm(["gate"]); onRace = () => { grips.arm([]); api.remember("Диск", `${comma(finish(SHAPES.disk))}\u00a0с`); api.remember("Құрсау", `${comma(finish(SHAPES.hoop))}\u00a0с`); api.solved(text); }; }); },
  actor(t, api) {
    setUp("actor"); grips.arm(["disk"]); onPush = (strong) => { if (!strong) { api.fail(t.weak); return; } grips.arm([]); api.head(t.ask, t.askHint); const form = api.numberForm(t.label, t.unit, (v, done, again) => { const [ok, text] = t.check(v); if (!ok) { api.fail(text); again(); return; } done(); form.remove(); sound.good(); api.say("", ""); api.head(t.then, t.thenHint); grips.arm(["arm"]); onArm = () => { if (W().r > IN + 0.03) { api.fail("Тағы қыс: қолын денесіне тигенше жақындат."); return; } reach(IN); grips.arm([]); api.solved(t.good); }; }); api.body.append(form); };
  },
  target(t, api) { setUp("actor", { w: actorSpin(OUT) }); grips.arm(["arm"]); onArm = () => { const { w } = W(); if (Math.abs(w - GOAL) > GOAL_OFF) { api.fail(w < GOAL ? `Қазір ${comma(w)} рад/с. Қолын тағы қыс.` : `Қазір ${comma(w)} рад/с. Қолын сәл жай.`); return; } grips.arm([]); api.solved(t.good); }; },
};
function freeMode(api) {
  let mode = "rod"; const ids = { rod: ["cord", "load"], race: ["gate"], actor: ["disk", "arm"] }, box = el("div", "opts wrap"), begin = () => { setUp(mode); grips.arm(ids[mode]); }; api.head(FREE.title, FREE.hint);
  onPull = () => later(api, async (id) => { await api.waiter.pause(PAUSE, id); V.brake = true; }); onRace = () => later(api, async (id) => { await api.waiter.pause(PAUSE, id); begin(); });
  const change = (act) => { sound.click(); api.waiter.next(); act(); begin(); api.refresh(); }; for (const [k, name] of FREE.modes) { const b = api.button("", name, () => change(() => { mode = k; })); box.append(b); api.onRefresh(() => b.setAttribute("aria-pressed", String(mode === k))); } box.append(api.button("", FREE.again, () => change(() => {}))); api.body.append(box); begin();
}
/* ---- белгілер ---- */
const point = (x, y, z = 0) => world.screen(x, y, z), tag = (x, y, z, s, color, side) => { const [a, b] = point(x, y, z); return { x: a, y: b, s, color, ...(side ? { side } : {}) }; }, line = (p, q) => [...p, ...q];
const MARKS = {
  rod(w, u) {
    const arrows = [], lines = [], tags = [], calm = still() || V.held === "load"; if (calm) { lines.push(line(point(0, ROD_Y + 0.33), point(w.r, ROD_Y + 0.33)), line(point(0, ROD_Y + 0.4), point(0, ROD_Y + 0.12)), line(point(w.r, ROD_Y + 0.4), point(w.r, ROD_Y + 0.24))); tags.push(tag(Math.max(0.28, w.r / 2), ROD_Y + 0.4, 0, `r = ${comma(w.r, 2)} м`, NAVY), tag(-w.r, ROD_Y - 0.36, 0, "2 кг", ORANGE), tag(w.r, ROD_Y - 0.36, 0, "2 кг", ORANGE)); } else tags.push(tag(-0.7, 0.42, 0.7, `ω = ${comma(w.w)} рад/с`, NAVY, "end"));
    if (V.held === "cord") { const [x, y] = point(w.cord + 0.1, CORD_Y, 0.15); arrows.push({ x, y, dx: 0.42 * u, dy: 0, color: ORANGE, name: `F = ${FORCE} Н`, at: [x + 0.1 * u, y - 0.22 * u], side: "middle" }); } return { arrows, lines, tags };
  },
  race(w, u) { return { arrows: [], lines: [], tags: Object.entries({ disk: "Диск", hoop: "Құрсау" }).map(([k, s]) => { const [x, y, z] = world.wheel(k); return tag(x, k === "disk" ? y + WHEEL_R + 0.12 : y - WHEEL_R - 0.42, z, s, k === "disk" ? "#0b6b55" : "#b0141f"); }) }; },
  actor(w) { const y = SHOULDER, tags = [], lines = [line(point(0, y, SPOT), point(w.r, y, SPOT)), line(point(0, y + 0.08, SPOT), point(0, y - 0.08, SPOT))]; tags.push(tag(w.r + 0.24, y - 0.05, SPOT, `r = ${comma(w.r, 2)} м`, NAVY, "start")); if (w.w > 0) tags.push(tag(-0.72, 0.36, 0.6, `ω = ${V.hide.includes("w") ? "?" : comma(w.w)} рад/с`, NAVY, "end")); return { arrows: [], lines, tags }; },
};
const cell = (name, value, part, tone, secret) => ({ name, value: secret ? "?" : value, part: secret ? 0 : part, tone });
const READS = {
  rod: (w) => { const I = rodInertia(w.r); return [cell("Инерция моменті I", `${comma(I, 2)}\u00a0кг·м²`, I / 4, "a", V.hide.includes("I")), cell("Бұрыштық жылдамдық ω", `${comma(w.w)}\u00a0рад/с`, w.w / 8, "b"), cell("Тарту жұмысы F · s", `${comma(FORCE * (w.cord - CORD))}\u00a0Дж`, (w.cord - CORD) / PULL, "c")]; },
  race: (w) => [cell("Диск", `${comma(w.run.disk)}\u00a0м`, w.run.disk / TRACK, "a"), cell("Құрсау", `${comma(w.run.hoop)}\u00a0м`, w.run.hoop / TRACK, "b"), cell("Бірінші", w.run.disk >= TRACK ? "Диск" : "–", w.run.disk >= TRACK ? 1 : 0, "c")],
  actor: (w) => { const I = actorInertia(w.r), L = I * w.w; return [cell("Инерция моменті I", `${comma(I)}\u00a0кг·м²`, I / 4, "a"), cell("Бұрыштық жылдамдық ω", `${comma(w.w)}\u00a0рад/с`, w.w / 8, "b"), cell("Көбейтіндісі I · ω", comma(L), L / 8, "c")]; },
};
ui = createLesson({ id: "rotation", steps: STEPS, tasks: TASKS, state: S, sound, types, onSolved() { V.hide = []; sound.cheer(); }, onFree(api) { reset(); freeMode(api); }, onTask(t) { reset(); if (t.type === "match") setUp("actor", { r: 0.5, w: actorSpin(0.5) }); } });
startLab({
  font: ["900 28px Nunito", "700 18px 'Noto Sans'"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); marks = createMarks(byId("over"), NAVY); triple = createTriple(byId("board")); orbit(canvas, world.stage); ui.go(0);
    return { stage: world.stage, tick(dt) { const w = W(); motion(w, dt); world.tick(dt); clock += dt; if (clock > 0.03) { clock = 0; marks(JSON.parse(JSON.stringify(MARKS[w.mode](w, unit()), (k, q) => (typeof q === "number" ? Math.round(q) : q)))); triple(READS[w.mode](w)); } grips.tick(); ui.waiter.tick(); } };
  },
});

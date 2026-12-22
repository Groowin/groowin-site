import { DOCK, LOCK, OIL, PRESS, WATER, boatRange, flowStep, liftOf, lockRule, neededForce, poolAt, pressForce, spaced, tubeLevels, waterOver } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { DEEP, HAND, LIFT, OILY, createScale } from "./gauge.mjs";
import { createMarks } from "../ортақ/marks.mjs";
import { BALL, CAR_CM, CMU, DM, GATE, HOLES, PUMP, TX, VX, createWorld } from "./world.mjs";
import { el, byId, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";

/* force — қолдың күші, Н; base — алдыңғы сораптардан кейінгі биіктік, см; ask — тақтадағы сұрақ: "p" | "F" | "rise" | "h" */
const TOP_CM = 4, SPOUT = [2.3, 5.6], CLEAN = { force: 0, held: false, base: 0, ask: "", fill: 25, goal: 0, dims: false }, V = { ...CLEAN }, S = {}, sound = createSound(), NEED = neededForce(PRESS.car, PRESS.small, PRESS.big);
let world, ui, marks, scale, onPump = null, onWeak = null, onLock = null, onBar = null, clock = 0, drip = 0;
const W = () => world.W, unit = () => world.screen(1, 0)[0] - world.screen(0, 0)[0], within = (v, a, b) => Math.min(b, Math.max(a, v)), one = (v) => String(Math.round(v * 10) / 10).replace(".", ","), away = [-99, -99];
const later = (api, job) => { const id = api.waiter.next(); job(id).catch(ignoreStopped); };
const pistonY = () => PUMP.top - W().stroke * PUMP.way, ballTop = () => BALL.top - W().push * BALL.way;
const tapGrip = (name, tip, mode, at, act, say) => ({ name, tip, at: () => (W().mode === mode ? at() : away), start: () => { ui.say("", ""); return 0; }, move() { /* басылатын тұтқа жылжымайды */ }, nudge() { /* Enter басады */ }, drop: true, up: act, say });
/* Қақпа не кран: ереже рұқсат етсе ғана */
function turnLock(what) {
  const w = W(), no = lockRule(what, w); if (no) { ui.fail(no); return; } w[what] = !w[what]; if (what === "low" || what === "high") sound.gate(); else sound.valve(); onLock?.();
}
const state = (k, a, b) => () => (W()[k] ? a : b);
const grips = createGrips(byId("hands"), {
  bar: { name: "Шардың тұтқасы", tip: "Тұтқаны осыдан ұстап, төмен бас.", drop: true, at: () => (W().mode === "ball" ? world.screen(0, ballTop() + BALL.grip) : away), start() { ui.say("", ""); V.held = true; V.goal = W().push; return V.goal; }, move(from, dx, dy) { if (V.held) V.goal = within(from + dy / unit() / BALL.way, W().push, 1); }, nudge(dir) { V.goal = within(V.goal - dir * 0.34, W().push, 1); }, up() { V.held = false; }, say: () => `${Math.round(W().push * 100)} пайыз` },
  pump: { name: "Престің тұтқасы", tip: "Тұтқаны ұстап, төмен тарт та, босатпай тұр.", drop: true, at: () => (W().mode === "press" ? world.screen(world.sx, pistonY() + PUMP.grip) : away), start() { ui.say("", ""); V.held = true; V.force = 0; return 0; }, move(from, dx, dy) { if (V.held) V.force = within(Math.round(dy * 0.4) * 10, 0, 400); }, nudge(dir) { V.force = within(V.force - dir * 100, 0, 400); }, up() { if (!V.held) return; V.held = false; const f = V.force; V.force = 0; if (f < NEED) onWeak?.(f); }, say: () => `${V.force} ньютон` },
  tap: tapGrip("Екі ыдыстың арасындағы кран", "Кранды осы жерден бас.", "vessel", () => world.screen(-0.78, 0.86, 0.3), () => { const w = W(); w.open = !w.open; sound.valve(); }, state("open", "ашық", "жабық")),
  jug: { name: "Май құйылған құмыра", tip: "Құмыраны ұстап, оң жақ түтіктің аузына апар.", drop: true, at: () => (W().mode === "tube" ? world.screen(...W().jug) : away), start() { ui.say("", ""); V.held = true; return [...W().jug]; }, move(from, dx, dy) { jugTo(from[0] + dx / unit(), from[1] - dy / unit()); }, nudge(dir, axis) { const [x, y] = W().jug; jugTo(x + (axis === "x" ? dir * 0.5 : 0), y + (axis === "y" ? dir : 0)); }, up() { if (!V.held) return; V.held = false; if (!W().pour) W().jug = [3.6, 0.12]; }, say: state("pour", "құйып тұр", "құмыра түтікке жетпеді") },
  low: tapGrip("Төменгі қақпа", "Төменгі қақпаны осыдан басып аш.", "lock", () => world.screen(GATE, 3.75), () => turnLock("low"), state("low", "ашық", "жабық")), high: tapGrip("Жоғарғы қақпа", "Жоғарғы қақпаны осыдан басып аш.", "lock", () => world.screen(-GATE, 3.75), () => turnLock("high"), state("high", "ашық", "жабық")),
  valve: tapGrip("Су толтыратын кран", "Кранды бассаң, камераға су келеді.", "lock", () => world.screen(-GATE, 0.32, 1.1), () => turnLock("valve"), state("valve", "ашық", "жабық")), drain: tapGrip("Су ағызатын кран", "Кранды бассаң, су төменге кетеді.", "lock", () => world.screen(GATE, 0.32, 1.1), () => turnLock("drain"), state("drain", "ашық", "жабық")),
  boat: { name: "Кеме", tip: "Кемені ұстап, солға сүйре.", at: () => (W().mode === "lock" ? world.screen(W().boat, W().boatY + 0.55) : away), start() { ui.say("", ""); V.held = true; return W().boat; }, move(from, dx) { if (V.held) boatTo(from + dx / unit()); }, nudge(dir) { boatTo(W().boat + dir * 0.8); }, up() { V.held = false; }, say: () => (W().boat > DOCK.gate ? "төменгі суда" : W().boat < -DOCK.gate ? "жоғарғы суда" : "камерада") },
}, () => S.busy);
function jugTo(x, y) { const w = W(); if (!V.held || w.pour) return; w.jug = [within(x, -0.5, 4.2), within(y, 0.12, 6)]; if (Math.abs(w.jug[0] - SPOUT[0]) < 1.1 && w.jug[1] > 4.7 && w.oil < V.fill - 0.1) { w.jug = [...SPOUT]; w.pour = true; } }
function boatTo(x) { const w = W(); w.boat = within(x, ...boatRange(w)); w.boatY = poolAt(w); if (w.boat < -5.2) onLock?.(); }
function reset() { onPump = onWeak = onLock = onBar = null; Object.assign(V, CLEAN); grips.arm([]); }
function question(t, api) { api.head(t.ask, t.askHint); api.builtin.number(t, api); if (matchMedia("(hover:hover)").matches) api.body.querySelector("input").focus({ preventScroll: true }); }
/* Алдымен болжайды, сосын қолмен тексереді */
function guess(t, api, run) { const box = el("div", "pick"); t.options.forEach((o, i) => box.append(api.button("", o, () => { sound.click(); api.head(t.then, t.thenHint); run(i === t.right ? t.good : t.miss); }))); api.body.append(box); }
const types = {
  ball(t, api) { world.set("ball"); guess(t, api, (words) => { grips.arm(["bar"]); onBar = () => { grips.arm([]); api.solved(words); }; }); },
  oil(t, api) { world.set("press"); Object.assign(V, { force: 100, ask: "p" }); api.builtin.number(t, api); }, force(t, api) { world.set("press"); Object.assign(V, { force: 100, ask: "F" }); api.builtin.number(t, api); },
  lift(t, api) { world.set("press"); grips.arm(["pump"]); onWeak = (f) => api.fail(f ? `${f} Н аз. Көлік қозғалмады, қаттырақ тарт.` : "Тұтқаны ұстап, төмен тарт."); onPump = () => { grips.arm([]); V.held = false; V.force = NEED; V.dims = true; V.ask = "rise"; api.solved(t.good); }; },
  path(t, api) { world.set("press", { stroke: 1, rise: 1 }); Object.assign(V, { force: NEED, dims: true, ask: "rise" }); api.builtin.number(t, api); },
  vessel(t, api) { world.set("vessel"); guess(t, api, (words) => { grips.arm(["tap"]); later(api, async (id) => { await api.waiter.until(() => W().open, id); grips.arm([]); await api.waiter.until(() => W().levels[0] === W().levels[1], id); await api.waiter.pause(500, id); api.solved(words); }); }); },
  tube(t, api) { world.set("tube"); grips.arm(["jug"]); V.ask = "h"; later(api, async (id) => { await api.waiter.until(() => W().pour, id); grips.arm([]); V.held = false; await api.waiter.until(() => W().oil >= V.fill, id); await api.waiter.pause(900, id); question(t, api); }); },
  lock(t, api) { world.set("lock"); grips.arm(["low", "high", "valve", "boat"]); onLock = () => { if (W().boat > -5.2) return; onLock = null; V.held = false; grips.arm([]); sound.horn(); api.solved(t.good); }; },
};
function freeMode(api) {
  const row = el("div", "opts wrap"), tools = el("div", "opts wrap"); let mode = "press"; api.head(FREE.title, FREE.hint);
  const open = (m) => { mode = m; reset(); api.say("", ""); world.set(m); tools.replaceChildren(); V.fill = 45; if (m === "press") { grips.arm(["pump"]); onWeak = (f) => api.say("bad", `${f} Н аз. 12 000 Н көлікке кемінде 300 Н керек.`); onPump = () => { if (V.base < TOP_CM) return; api.say("good", "Көлік 4 см көтерілді. Тұтқа барлығы 160 см жүрді."); }; tools.append(api.button("", FREE.down, () => { sound.press(); world.set("press"); V.base = 0; api.say("", ""); })); }
    if (m === "vessel") { grips.arm(["tap"]); tools.append(api.button("", FREE.water, () => { const w = W(); sound.splash(); w.levels = [Math.min(10, w.levels[0] + 3), w.levels[1]]; })); } if (m === "tube") { grips.arm(["jug"]); tools.append(api.button("", FREE.dry, () => { sound.splash(); world.set("tube"); })); } if (m === "lock") grips.arm(["low", "high", "valve", "drain", "boat"]); api.refresh(); };
  for (const [m, name] of FREE.modes) { const b = api.button("", name, () => { sound.click(); open(m); }); row.append(b); api.onRefresh(() => b.setAttribute("aria-pressed", String(mode === m))); } api.body.append(row, tools); open("press");
}
/* Әр көріністің физикасы; қозғалыс кадр жиілігіне тәуелді емес */
const live = {
  ball(w, dt) { const before = w.push; w.push = Math.min(Math.max(V.goal, w.push), w.push + dt * 0.5); const on = w.push > before; w.jet += ((on ? 1 : 0) - w.jet) * (1 - Math.exp(-dt * 9)); if (on && drip > 0.12) { drip = 0; sound.splash(); } if (w.push > 0.97 && onBar) { const done = onBar; onBar = null; done(); } },
  press(w, dt) {
    if (V.dims) return; const top = V.base >= TOP_CM; if (V.held && V.force >= NEED && w.stroke < 1 && !top) { w.stroke = Math.min(1, w.stroke + dt / 1.3); w.rise = V.base + liftOf(w.stroke * PRESS.stroke, PRESS.small, PRESS.big); if (drip > 0.25) { drip = 0; sound.press(); } if (w.stroke === 1) { V.base = w.rise; onPump?.(); } }
    /* Кері клапан: тұтқа қайтады, көлік түспейді */
    if (!V.held && w.stroke > 0) { V.base = w.rise; w.stroke = Math.max(0, w.stroke - dt * 1.6); }
  },
  vessel(w, dt) { if (!w.open || w.levels[0] === w.levels[1]) return; w.levels = flowStep(...w.levels, 1, 3, 1 - Math.exp(-dt * 1.3)); if (drip > 0.2) { drip = 0; sound.splash(); } },
  tube(w, dt) { if (!w.pour) return; w.oil = Math.min(V.fill, w.oil + dt * 11); if (drip > 0.16) { drip = 0; sound.splash(); } if (w.oil >= V.fill) { w.pour = false; V.held = false; w.jug = [3.6, 0.12]; } },
  lock(w, dt) { const flow = w.valve ? 1 : w.drain ? -1 : 0; if (!flow) return; const was = w.level; w.level = within(w.level + flow * dt * 0.65, LOCK.low, LOCK.high); w.boatY = poolAt(w); if (w.level !== was && drip > 0.2) { drip = 0; sound.splash(); } },
};
/* Жебелер мен өлшемдер */
const drawn = {
  ball(w) { const u = unit(), arrows = [], [cx, cy] = world.screen(0, BALL.y), [bx, by] = world.screen(0, ballTop() + BALL.grip); if (w.jet > 0.05) { arrows.push({ x: bx, y: by - u * 0.95, dx: 0, dy: u * 0.75, color: HAND, name: "F", at: [bx + 16, by - u * 0.5] }); for (const a of HOLES) arrows.push({ x: cx + Math.cos(a) * u * 0.35, y: cy - Math.sin(a) * u * 0.35, dx: Math.cos(a) * u * 0.65, dy: -Math.sin(a) * u * 0.65, color: DEEP, thin: true }); } return { arrows }; },
  press(w) {
    const u = unit(), arrows = [], tags = [], spans = [], [hx, hy] = world.screen(world.sx, pistonY() + PUMP.grip), n = u * (0.35 + V.force / 380), [bx, by] = world.screen(world.bx, 0.18, 1.7), up = pressForce(V.force, PRESS.small, PRESS.big);
    if (V.force) { arrows.push({ x: hx, y: hy - n - 8, dx: 0, dy: n, color: HAND, name: `F₁ = ${V.force} Н`, at: [hx + 18, hy - n * 0.5] }); const m = u * (0.25 + Math.min(up, PRESS.car) / 20000); arrows.push({ x: bx, y: by, dx: 0, dy: -m, color: LIFT, name: V.ask === "F" ? "F₂ = ? Н" : V.ask === "p" ? "F₂" : `F₂ = ${spaced(Math.min(up, PRESS.car))} Н`, at: [bx + 18, by - m * 0.4] }); if (V.ask !== "p") for (const x of [world.sx, world.bx]) { const [a, b] = world.screen(x, -0.42, x === world.bx ? 1.8 : 0.3); tags.push({ x: a, y: b + 18, s: `p = ${one(V.force / PRESS.small)} Н/см²`, color: OILY }); } }
    const [wx, wy] = world.screen(world.bx, 0.95 + w.rise * CAR_CM + 3.05); tags.push({ x: wx, y: wy, s: `салмағы ${spaced(PRESS.car)} Н`, color: DEEP }); if (V.dims) { const [ax, ay] = world.screen(world.sx - 0.75, PUMP.top + PUMP.grip), [, ac] = world.screen(world.sx - 0.75, PUMP.top + PUMP.grip - PUMP.way); spans.push({ x: ax, y1: ay, y2: ac, s: "40 см", color: HAND, left: true }); } if (w.rise > 0.02) { const [rx, ry] = world.screen(world.bx + 2.1, 1.85 + w.rise * CAR_CM, 1); tags.push({ x: rx, y: ry + 30, s: V.ask === "rise" ? "? см" : `+${one(w.rise)} см`, color: LIFT }); } return { arrows, tags, spans };
  },
  vessel(w) { const tags = []; for (const [i, k] of ["left", "right"].entries()) { const [x, y] = world.screen(VX[k], w.levels[i] * DM, 0.5); tags.push({ x, y: y - 10, s: `${one(w.levels[i])} дм`, color: LIFT }); } const [a, b] = world.screen(VX.left, 0, 0.5), [c, d] = world.screen(VX.right, 0, 0.5); tags.push({ x: a, y: b + 30, s: "тар ыдыс", color: DEEP }, { x: c, y: d + 30, s: "кең ыдыс", color: DEEP }); return { tags }; },
  tube(w) { const q = tubeLevels(w.oil), at = (x, cm) => world.screen(x, 0.27 + cm * CMU, 0.45), lines = [], spans = [], tags = []; if (w.oil > 3) { const [a, b] = at(-TX - 0.8, q.right), [c] = at(TX + 0.8, q.right); lines.push([a, b, c, b]); const [lx, ly] = at(-TX - 0.7, q.left), [rx, ry] = at(TX + 0.7, q.top); spans.push({ x: lx, y1: ly, y2: b, s: V.ask === "h" ? "су ? см" : `су ${Math.round(waterOver(w.oil))} см`, color: LIFT, left: true }, { x: rx, y1: ry, y2: b, s: `май ${Math.round(w.oil)} см`, color: OILY }); } return { lines, spans, tags }; },
  lock(w) { const tags = []; for (const [x, s] of [[-5.6, "жоғарғы су"], [0, "камера"], [5.6, "төменгі су"]]) { const [a, b] = world.screen(x, -0.1, 0.8); tags.push({ x: a, y: b, s, color: LIFT }); } if (w.valve && w.level < LOCK.high) { const [a, b] = world.screen(-GATE + 0.5, 0.32, 1.1), u = unit(); return { tags, arrows: [{ x: a, y: b, dx: Math.max(34, u * 1.2), dy: 0, color: LIFT }] }; } if (w.drain && w.level > LOCK.low) { const [a, b] = world.screen(GATE + 0.5, 0.32, 1.1), u = unit(); return { tags, arrows: [{ x: a, y: b, dx: Math.max(34, u * 1.2), dy: 0, color: LIFT }] }; } return { tags }; },
};
/* Астыңғы тақта: сол жағы, теңдік, оң жағы */
const read = {
  ball: () => null,
  press() { const f = V.force, p = f / PRESS.small, up = Math.min(PRESS.car, pressForce(f, PRESS.small, PRESS.big)), hide = V.ask === "p"; return { left: ["Кіші поршень", [["S₁", "10 см²"], ["F₁", `${f} Н`]]], right: ["Үлкен поршень", [["S₂", "400 см²"], ["F₂", V.ask === "F" || hide ? "? Н" : `${spaced(up)} Н`]]], mid: [hide ? "p = ?" : `p = ${one(p)} Н/см²`, "екеуінде бірдей"], even: !hide && f > 0 }; },
  vessel(w) { const [a, b] = w.levels, same = a === b, sum = (h) => `${spaced(Math.round(h * 10) * 100)} Па`; return { left: ["Тар ыдыс", [["h₁", `${one(a)} дм`], ["түптегі p", sum(a)]]], right: ["Кең ыдыс", [["h₂", `${one(b)} дм`], ["түптегі p", sum(b)]]], mid: [same ? "p₁ = p₂" : a > b ? "p₁ &gt; p₂" : "p₁ &lt; p₂", same ? "су тоқтады" : w.open ? "су ағып жатыр" : "кран жабық"], even: same }; },
  tube(w) { const ask = V.ask === "h", oil = Math.round(w.oil); return { left: ["Су", [["ρ₁", `${WATER} кг/м³`], ["h₁", ask ? "? см" : `${Math.round(waterOver(w.oil))} см`]]], right: ["Май", [["ρ₂", `${OIL} кг/м³`], ["h₂", `${oil} см`]]], mid: ["p₁ = p₂", "үзік сызықта"], even: w.oil > 3 }; },
  lock(w) { const eq = (a, b) => Math.abs(a - b) < 0.03, up = eq(w.level, LOCK.high), down = eq(w.level, LOCK.low), gate = (k, same) => [["деңгей", same ? "тең" : "тең емес"], ["қақпа", w[k] ? "ашық" : "жабық"]]; return { left: ["Жоғарғы су", gate("high", up)], right: ["Төменгі су", gate("low", down)], mid: [up ? "камера толды" : down ? "камера бос" : w.valve ? "толып жатыр" : w.drain ? "азайып жатыр" : "су тұр", "судың деңгейі"], even: up || down }; },
};
ui = createLesson({ id: "pascal", steps: STEPS, tasks: TASKS, state: S, sound, types, onFree(api) { reset(); freeMode(api); }, onTask: reset, onSolved(t) { if (t.type !== "lift") V.ask = ""; } });
startLab({
  font: ["700 30px Play", "700 18px 'Roboto Condensed'"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); marks = createMarks(byId("over")); scale = createScale(byId("board")); orbit(canvas, world.stage); ui.go(0);
    return { stage: world.stage, tick(dt) { const w = W(); drip += dt; live[w.mode](w, dt); world.tick(dt); clock += dt; if (clock > 0.05) { clock = 0; marks(JSON.parse(JSON.stringify(drawn[w.mode](w), (k, q) => (typeof q === "number" ? Math.round(q) : q)))); scale(read[w.mode](w)); } grips.tick(); ui.waiter.tick(); } };
  },
});

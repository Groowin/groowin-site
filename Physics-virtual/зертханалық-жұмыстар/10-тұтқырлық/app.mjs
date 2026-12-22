import { COLD, DEEP, LIQUIDS, SPOON, WARM, buoyancy, comma, drag, honeyEta, milli, sink, stir, weight } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { COCOA, PLUM, RUST, TEAL, createComb } from "./gauge.mjs";
import { BOWL, JAR, LAMP, SEEN, ballAt, createWorld, nameOf } from "./world.mjs";
import { el, byId, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";
import { createMarks } from "../ортақ/marks.mjs";

const SMALL = 0.006, BIG = 0.012, HALT = 0.15, HEAT = 6, PATH = 2, STIFF = 2;
/* arrows — күш жебелері көрінсін; known — F мәнін көрсетуге болады (жауап берілді); halt — шарды жарты жолда тоқтат; watch — секундомер; sizes — ыдыс атының орнына радиус */
const CLEAN = { held: false, arrows: false, known: true, halt: false, watch: null, sizes: false, way: [0, 0] }, V = { ...CLEAN }, S = {}, sound = createSound();
let world, ui, marks, comb, onDrop = null, onDone = null, onStir = null, onHot = null, clock = 0, tickle = 0;
const W = () => world.W, unit = () => world.screen(1, 0)[0] - world.screen(0, 0)[0], within = (v, a, b) => Math.min(b, Math.max(a, v)), away = [-99, -99], lift = () => (W().stand ? 1.42 : 0), rack = (list) => list.map(([k, r]) => [k, r]);
const later = (api, job) => { const id = api.waiter.next(); job(id).catch(ignoreStopped); }, liquid = (j) => (j.kind === "honey" ? { ...LIQUIDS.honey, eta: honeyEta(W().temp) } : LIQUIDS[j.kind]);
const RACE = rack([["water", SMALL], ["glycerin", SMALL], ["honey", SMALL]]), ONE = rack([["honey", SMALL]]), PAIR = rack([["honey", SMALL], ["honey", BIG]]);
const ballGrip = (i) => {
  const jar = () => W().jars[i], put = (x, y) => { const j = jar(), size = j.r * 100 * SEEN; j.hx = x; j.hy = within(y, size, lift() + JAR.mouth + 0.6); };
  return { name: `${i + 1}-шар`, tip: "Шарды ұстап, ыдыстың аузынан жоғары апар да, жібер.", drop: true, at() { const j = W().mode === "jars" && jar(); if (!j || (j.on === "in" && !j.done)) return away; const [x, y, z] = ballAt(j, W()); return world.screen(x, y, z); },
    start() { const j = jar(), [x, y] = ballAt(j, W()); ui.say("", ""); V.held = true; j.on = "hand"; j.done = 0; j.t = 0; put(x, y); return [x, y]; }, move([x, y], dx, dy) { if (V.held) put(x + dx / unit(), y - dy / unit()); }, nudge(dir, axis) { const j = jar(); if (axis === "y") put(j.x, j.hy + dir * 1.3); else put(j.hx + dir * 0.4, j.hy); },
    up() { if (!V.held) return; V.held = false; const j = jar(); if (Math.abs(j.hx - j.x) < 0.8 && j.hy > lift() + JAR.mouth - 0.4) { Object.assign(j, { on: "in", y: 0, v: 0, t: 0, done: 0 }); sound.plop(j.kind === "honey"); onDrop?.(j); return; } j.on = "table"; ui.say("bad", "Шар ыдысқа түспеді. Аузынан жоғары көтеріп барып жібер."); }, say: () => (jar().on === "hand" ? "қолда" : "үстелде") };
};
const spoonGrip = (i, name) => { const p = () => W().spoons[i], put = (x) => { p().hand = within(x, -BOWL.way, BOWL.way); }; return { name, tip: "Қасықты ұстап, оңға-солға тез жүргіз.", drop: true, at() { if (W().mode !== "bowls") return away; const s = p(); return world.screen((i ? 1 : -1) * BOWL.x + s.x - (s.x - s.hand) * 0.32 * 2.4, 3.1, 0.1); }, start() { ui.say("", ""); V.held = true; return p().hand; }, move(from, dx) { if (V.held) put(from + dx / unit()); }, nudge(dir) { put(p().hand + dir * 0.9); }, up() { V.held = false; }, say: () => `${comma(p().force)} ньютон` }; };
const grips = createGrips(byId("hands"), {
  b0: ballGrip(0), b1: ballGrip(1), b2: ballGrip(2), s0: spoonGrip(0, "Судағы қасық"), s1: spoonGrip(1, "Балдағы қасық"),
  lamp: { name: "Шам", tip: "Шамды ұстап, ыдыстың астына сүйре.", drop: true, at: () => (W().stand ? world.screen(W().lamp, 0.25, 0.5) : away), start() { ui.say("", ""); V.held = true; return W().lamp; }, move(from, dx) { if (V.held) W().lamp = within(from + dx / unit(), LAMP.from, 0.6); }, nudge(dir) { W().lamp = within(W().lamp + dir * 0.6, LAMP.from, 0.6); }, up() { if (!V.held) return; V.held = false; if (Math.abs(W().lamp) < 0.6) W().lamp = 0; }, say: () => (W().lamp === 0 ? "ыдыстың астында" : "ыдыстан алыс") },
}, () => S.busy);
function reset() { onDrop = onDone = onStir = onHot = null; Object.assign(V, CLEAN, { way: [0, 0] }); grips.arm([]); }
function question(t, api) { api.head(t.ask, t.askHint); api.builtin.number(t, api); if (matchMedia("(hover:hover)").matches) api.body.querySelector("input").focus({ preventScroll: true }); }
/* Алдын ала түсіп қойған шарлар: уақытын модель есептейді */
const settled = (list) => list.forEach((j) => { let s = { y: 0, v: 0 }; while (s.y < DEEP) { s = sink(s, j.r, liquid(j), 1 / 120); j.t += 1 / 120; } Object.assign(j, { on: "in", y: DEEP, v: 0, done: 1 }); });
const allDown = (job) => () => { if (W().jars.every((j) => j.done)) { grips.arm([]); job(); } };
const types = {
  race(t, api) { world.set("jars", RACE); grips.arm(["b0", "b1", "b2"]); onDone = allDown(() => api.solved(t.good)); },
  spoon(t, api) { world.set("bowls"); grips.arm(["s0", "s1"]); onStir = () => { if (V.way.some((w) => w < PATH) || W().spoons[1].top < STIFF) return; onStir = null; V.held = false; grips.arm([]); W().spoons.forEach((s) => { s.hand = s.x; }); api.solved(t.good); }; },
  forces(t, api) { world.set("jars", ONE); V.arrows = V.halt = true; V.known = false; grips.arm(["b0"]); onDrop = () => { grips.arm([]); later(api, async (id) => { await api.waiter.until(() => W().jars[0].y >= HALT, id); question(t, api); }); }; },
  time(t, api) {
    world.set("jars", ONE, { marks: true }); V.watch = { on: false, t: 0 }; grips.arm(["b0"]); const box = el("div", "pick"), b = api.button("go", t.start, () => {
      const w = V.watch, j = W().jars[0]; if (!w.on) { if (j.on !== "in" || j.done) { api.fail("Алдымен шарды балға таста."); return; } api.say("", ""); Object.assign(w, { on: true, t: 0 }); b.textContent = t.stop; sound.clink(); return; }
      w.on = false; b.textContent = t.start; sound.clink(); if (Math.abs(w.t - 4) > 0.45) { api.fail(`${comma(w.t)} с шықты. ${w.t < 4 ? "Ерте тоқтады немесе кеш басталды" : "Ерте басталды немесе кеш тоқтады"}. Шар түбіне жеткен соң, оны алып қайта таста.`); return; } onDone = null; grips.arm([]); box.remove(); api.say("good", `${comma(w.t)} с. Шамамен 4 с!`); later(api, async (id) => { await api.waiter.pause(1500, id); api.say("", ""); question(t, api); }); }); box.append(b); api.body.append(box);
    onDone = () => { if (V.watch.on || !V.watch.t) { Object.assign(V.watch, { on: false, t: 0 }); b.textContent = t.start; api.fail("Шар түбіне жетіп қойды. Оны алып, қайта таста."); } }; onDrop = () => { V.watch.t = 0; };
  },
  eta(t, api) { world.set("jars", ONE, { marks: true }); settled(W().jars); V.watch = { on: false, t: 4 }; api.builtin.number(t, api); },
  warm(t, api) { world.set("jars", ONE, { stand: true }); const box = el("div", "pick"); t.options.forEach((o, i) => box.append(api.button("", o, () => { sound.click(); api.head(t.then, t.thenHint); grips.arm(["lamp"]); onHot = () => { V.held = false; W().lamp = 0; V.arrows = true; sound.clink(); api.head(t.drop, t.dropHint); grips.arm(["b0"]); onDone = allDown(() => api.solved(i === t.right ? t.good : t.miss)); }; }))); api.body.append(box); },
  size(t, api) { world.set("jars", PAIR); V.sizes = true; grips.arm(["b0", "b1"]); onDone = allDown(() => question(t, api)); },
};
function freeMode(api) {
  const row = el("div", "opts wrap"), tools = el("div", "opts wrap"); let mode = "race"; api.head(FREE.title, FREE.hint); const OPEN = { race: [() => world.set("jars", RACE), ["b0", "b1", "b2"]], spoon: [() => world.set("bowls"), ["s0", "s1"]], warm: [() => world.set("jars", ONE, { stand: true }), ["b0", "lamp"]], size: [() => world.set("jars", PAIR), ["b0", "b1"]] };
  const open = (m) => { mode = m; reset(); api.say("", ""); tools.replaceChildren(); OPEN[m][0](); V.sizes = m === "size"; V.arrows = m === "warm"; grips.arm(OPEN[m][1]); if (m === "warm") tools.append(api.button("", FREE.cool, () => { sound.warm(); Object.assign(W(), { temp: COLD, lamp: LAMP.from }); })); api.refresh(); };
  for (const [m, name] of FREE.modes) { const b = api.button("", name, () => { sound.click(); open(m); }); row.append(b); api.onRefresh(() => b.setAttribute("aria-pressed", String(mode === m))); } api.body.append(row, tools); open("race");
}
const live = {
  jars(w, dt) {
    if (V.watch?.on) V.watch.t += dt; if (w.stand && w.lamp === 0 && w.temp < WARM) { w.temp = Math.min(WARM, w.temp + dt * HEAT); if (tickle > 0.4) { tickle = 0; sound.warm(); } if (w.temp === WARM) { const job = onHot; onHot = null; job?.(); } }
    for (const j of w.jars) { if (j.on !== "in" || j.done || (V.halt && j.y >= HALT)) continue; Object.assign(j, sink(j, j.r, liquid(j), dt)); j.t += dt; if (j.y >= DEEP) { j.done = 1; sound.clink(); onDone?.(j); } }
  },
  bowls(w, dt) { w.spoons.forEach((s, i) => { const r = stir(s.x, s.hand, i ? SPOON.honey : SPOON.water, dt), step = Math.abs(r.x - s.x); V.way[i] += step; s.speed = dt ? step / dt : 0; s.x = r.x; s.force += (r.force - s.force) * (1 - Math.exp(-dt * 9)); s.top = Math.max(s.top, s.force); if (step > 0.004 && tickle > 0.22) { tickle = 0; sound.stir(i); } }); onStir?.(); },
};
const arrowAt = (x, y, z, dx, dy, color, name, at) => { const u = unit(), [a, b] = world.screen(x, y, z); return { x: a, y: b, dx: dx * u, dy: -dy * u, color, name, at: [a + at[0] * u, b - at[1] * u], ...(at[2] ? { side: at[2] } : {}) }; }, tagAt = (x, y, z, s, color, side) => { const [a, b] = world.screen(x, y, z); return { x: a, y: b, s, color, ...(side ? { side } : {}) }; }, LONG = 1.5 / 71;
const forcesOf = (j) => { const q = liquid(j), v = j.on === "in" && !j.done ? j.v : 0; return { mg: milli(weight(j.r)), up: j.on === "in" ? milli(buoyancy(j.r, q.rho)) : 0, slow: milli(drag(j.r, v, q)) }; };
const drawn = {
  jars(w) {
    const arrows = [], spans = [], tags = w.jars.map((j) => tagAt(j.x, -0.15, 2.7, V.sizes ? `r = ${j.r * 1000} мм` : j.kind === "honey" && w.stand ? `Бал, ${Math.round(w.temp)} °C` : nameOf(j), COCOA)), j = w.jars[0];
    if (V.arrows && j.on === "in" && !j.done) { const [x, y] = ballAt(j, w), f = forcesOf(j), s = j.r * 100 * SEEN; arrows.push(arrowAt(x, y - s, 0.3, 0, -f.mg * LONG, RUST, `mg = ${f.mg} мН`, [1, -1.1])); arrows.push(arrowAt(x - 0.24, y + s, 0.3, 0, f.up * LONG, TEAL, `Fа = ${f.up} мН`, [-0.75, 0.35, "end"])); if (f.slow > 1) arrows.push(arrowAt(x + 0.14, y + s, 0.3, 0, f.slow * LONG, PLUM, `F = ${V.known ? f.slow : "?"} мН`, [0.85, 0.9])); }
    if (w.marks) { const y = (m) => world.screen(0, JAR.low + (DEEP - m) * 100 * JAR.cm)[1]; spans.push({ x: world.screen(j.x - 1.05, 0)[0], y1: y(0.06), y2: y(0.26), s: "20 см", color: PLUM, left: true }); } return { arrows, tags, spans };
  },
  bowls(w) { const arrows = [], tags = [tagAt(-BOWL.x, -0.15, 2.7, "Су", COCOA), tagAt(BOWL.x, -0.15, 2.7, "Бал", COCOA)]; w.spoons.forEach((s, i) => { const way = Math.sign(s.x - s.hand), x = (i ? 1 : -1) * BOWL.x; if (s.force > 0.6) arrows.push(arrowAt(x + s.x + way * 0.35, 1.35, 1.2, way * Math.min(1.6, s.force * 0.3), 0, PLUM, "кедергі", [way * 0.1, 0.35, way < 0 ? "end" : "start"])); }); return { arrows, tags }; },
};
const timeOf = (j) => (j.on === "in" ? `${comma(j.t)} с` : "—");
function cellsNow() {
  const w = W(); if (w.mode === "bowls") return w.spoons.map((s, i) => ({ name: i ? "Балда кедергі" : "Суда кедергі", value: `${comma(s.force)} Н`, fill: s.force / 8 })); const j = w.jars[0], f = forcesOf(j);
  if (V.watch) return [{ name: "Секундомер", value: `${comma(V.watch.t)} с`, fill: V.watch.t / 4, hot: V.watch.on }, { name: "Шардың тереңдігі", value: `${Math.round((j.on === "in" ? j.y : 0) * 100)} см`, fill: j.on === "in" ? j.y / DEEP : 0 }];
  if (w.stand) return [{ name: "Температура", value: `${Math.round(w.temp)} °C`, fill: (w.temp - COLD) / (WARM - COLD) }, { name: "Тұтқырлық", value: `${comma(honeyEta(w.temp))} Па·с`, fill: honeyEta(w.temp) / 10.24 }, { name: "Түсу уақыты", value: timeOf(j), fill: j.y / DEEP }];
  if (V.arrows) return [{ name: "Төмен: mg", value: `${f.mg} мН`, fill: f.mg / 80 }, { name: "Жоғары: Fа + F", value: j.on === "in" ? `${f.up} + ${V.known ? f.slow : "?"}` : "—", fill: (f.up + f.slow) / 80 }, { name: "Жылдамдық", value: `${comma(j.on === "in" ? j.v * 100 : 0)} см/с`, fill: j.v / 0.05 }];
  return w.jars.map((q) => ({ name: V.sizes ? `${q.r * 1000} мм шар` : nameOf(q), value: timeOf(q), fill: q.on === "in" ? q.y / DEEP : 0, hot: q.on === "in" && !q.done }));
}
ui = createLesson({ id: "viscosity", steps: STEPS, tasks: TASKS, state: S, sound, types, onSolved() { V.known = true; }, onFree(api) { reset(); freeMode(api); }, onTask(t) { reset(); if (t.type === "match") { world.set("jars", RACE); settled(W().jars); } } });
startLab({
  font: ["800 30px Alegreya", "700 18px 'Noto Sans'"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); marks = createMarks(byId("over"), COCOA); comb = createComb(byId("board")); orbit(canvas, world.stage); ui.go(0);
    return { stage: world.stage, tick(dt) { const w = W(); tickle += dt; live[w.mode](w, dt); world.tick(dt); clock += dt; if (clock > 0.05) { clock = 0; marks(JSON.parse(JSON.stringify(drawn[w.mode](w), (k, q) => (typeof q === "number" ? Math.round(q) : q)))); comb(cellsNow()); } grips.tick(); ui.waiter.tick(); } };
  },
});

import { BAG, HATCH_TIME, HATCH_WAY, JET, MAN, PORTION, PORTIONS, PUSH, SHIP, TANK, WRENCH, burst, comma, docking, momentum, ramp, reachTime, recoil, travel } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { createBars } from "./gauge.mjs";
import { HOLD, createWorld } from "./world.mjs";
import { el, byId, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";
import { createMarks } from "../ортақ/marks.mjs";

const SPAN = 2.4, TOP = 6, FIRM = 2, PAUSE = 1700, SLOW = 0.4, ASK_AT = 1.3, MIN_DOCK = 1, OFFSET = 0.22;
/* Әр дененің екі түсі: қараңғы көріністе және ақ тақтада */
const INK = { bag: ["#ffb07a", "#d9480f"], tank: ["#6ff2c9", "#0a7f5e"], wrench: ["#e3ecfa", "#5b6785"], man: ["#ffc08f", "#d9480f"], a: ["#a9ccff", "#1f5fd6"], b: ["#ffaaa2", "#c92a1f"], gas: ["#d3f5ff", "#2f7690"], ship: ["#ffc08f", "#d9480f"] }, PALE = "#ffffff";
/* pull — таңдалған жылдамдық, таңбасы бағытын білдіреді; fixed — тапсырмада берілген жылдамдық; hide: "p" не "v" — «?» болатын шама */
const CLEAN = { held: "", pull: 0, last: 0, fixed: 0, hide: "", trail: null }, V = { ...CLEAN }, S = {}, sound = createSound();
let world, ui, marks, bars, onPull = null, motion = null, time = 0, clock = 0;
const W = () => world.W, unit = () => world.screen(1, 0)[0] - world.screen(0, 0)[0], within = (v, a, b) => Math.min(b, Math.max(a, v)), away = [-99, -99], half = (v) => Math.round(v * 2) / 2, later = (api, job) => { const id = api.waiter.next(); job(id).catch(ignoreStopped); };
const run = (move) => { W().run = true; time = 0; motion = move; }, stop = () => { W().run = false; motion = null; };

/* Бәрі бір қимылмен: ұстап, созып, жібереді. low, high — рұқсат етілген жылдамдықтар */
function puller(id, name, tip, place, low = -TOP, high = TOP) {
  const pick = (raw) => { const v = within(half(raw), low, high); return V.fixed ? (Math.abs(v) >= FIRM ? Math.sign(v) * V.fixed : 0) : v; }; let raw = 0;
  const set = (v) => { const next = pick(v); if (next !== V.pull) sound.stretch(Math.abs(next)); V.pull = next; };
  return { name, tip, drop: true, at: () => (W().run ? away : place()), start() { ui.say("", ""); V.held = id; raw = 0; V.pull = 0; return 0; }, move(from, dx) { if (V.held === id) set(dx / unit() / SPAN * TOP); }, nudge(dir) { raw = within(raw + dir * (V.fixed ? FIRM : 0.5), low, high); set(raw); }, up() { if (V.held !== id) return; const v = V.pull; V.held = ""; V.pull = 0; if (v) onPull?.(id, v); else ui.say("bad", "Қозғалмады. Ұстап тұрып, алысырақ соз да, жібер."); }, say: () => (V.pull ? `${V.pull > 0 ? "оңға" : "солға"} секундына ${comma(Math.abs(V.pull))} метр` : "тыныш тұр") };
}
const offset = (id) => (V.held === id ? V.pull * OFFSET : 0), spot = (x, y = 0) => world.screen(x, y, 0.4);
const grips = createGrips(byId("hands"), {
  bag: puller("bag", "Жүк қабы", "Қапты ұстап, оңға соз да, жібер.", () => spot(W().bag + offset("bag"))),
  tank: puller("tank", "Баллон", "Баллонды ұстап, соз да, жібер. Қай жаққа созсаң, солай ұшады.", () => spot(W().tank + offset("tank"), 0.1)),
  wrench: puller("wrench", "Кілт", "Кілтті ұстап, соз да, жібер.", () => spot(W().wrench + offset("wrench"), 0.1)),
  a: puller("a", "Көк модуль", "Көк модульді ұстап, оңға соз да, жібер.", () => spot(W().a + offset("a")), 0, TOP),
  ship: puller("ship", "Кеменің соплосы", "Соплоны ұстап, солға соз да, жібер.", () => (W().left ? spot(W().ship - 1.5 + offset("ship") * 0.4) : away), -TOP, 0),
}, () => S.busy);
function reset() { onPull = motion = null; Object.assign(V, CLEAN); grips.arm([]); }
function question(t, api) { grips.arm([]); stop(); api.head(t.ask, t.askHint); api.builtin.number(t, api); if (matchMedia("(hover:hover)").matches) api.body.querySelector("input").focus({ preventScroll: true }); }
function guess(t, api, act) { const box = el("div", `pick n${t.options.length}`); t.options.forEach((o, i) => box.append(api.button("", o, () => { sound.click(); api.head(t.then, t.thenHint); act(i === t.right ? t.good : t.miss); }))); api.body.append(box); }
const finish = (api, text) => { grips.arm([]); stop(); api.solved(text); };
/* Сәтсіз тәжірибе: себебін айтып, көріністі бастапқы қалпына қайтарады */
function retry(api, text, again) { stop(); api.fail(text); W().run = true; later(api, async (id) => { await api.waiter.pause(PAUSE, id); again(); }); }

function toss(item, u, watch) {
  const w = W(), x0 = w[item], v = recoil(MAN, item === "tank" ? TANK : WRENCH, u); w.item = item; V.last = u; sound.push();
  run((t) => { const way = travel(t); w[item] = x0 + u * way; w.turn = u * way; w.man = v * way; w.lean = t < PUSH ? Math.sign(u) : 0; w.v1 = u * ramp(t); w.v2 = v * ramp(t); watch(t, v); });
}
const BIG = { 100: 1, 200: 1.15, 300: 1.3 }, gapOf = (big) => 0.88 + 0.88 * big;
const dockSet = (mb, xb = 1.8) => world.set("dock", { mb, big: BIG[mb], b: xb });
function ram(va, vb, watch) { const w = W(), d = { xa: w.a, va, ma: SHIP, xb: w.b, vb, mb: w.mb, gap: gapOf(w.big) }; sound.push(); run((t) => { const p = docking(d, t); if (p.linked && !w.linked) sound.clunk(); Object.assign(w, { a: p.a, b: p.b, v1: p.va, v2: p.vb, linked: p.linked }); watch(p); }); }
const shipSet = () => { world.set("ship", { m: SHIP, left: PORTIONS }); V.trail = [0]; };
function puff(watch) {
  const w = W(), from = { v: w.v2, m: w.m, left: w.left }, to = burst(from), p0 = momentum(from.m, from.v), p1 = momentum(to.m, to.v), cloud = { x: -2.1, v: to.gas, age: 0 }; Object.assign(w, { left: to.left, gas: [...w.gas, cloud], shake: 1 }); V.last = -JET; sound.gas();
  run((t) => { const q = ramp(t); w.v2 = from.v + (to.v - from.v) * q; w.p2 = p0 + (p1 - p0) * q; if (t < PUSH) return; Object.assign(w, { v2: to.v, p2: p1, m: to.m, shake: 0 }); V.trail = [...V.trail, to.v]; stop(); watch(); });
}
const types = {
  bag(t, api) { const begin = () => { world.set("bag"); }; begin(); V.hide = "p"; grips.arm(["bag"]); onPull = (id, v) => { sound.push(); const x0 = W().bag; run((s) => { W().bag = x0 + v * travel(s); W().v1 = v * ramp(s); if (s < ASK_AT) return; if (v === 2) question(t, api); else retry(api, v < 0 ? "Қап солға кетті. Оңға соз." : `${comma(v)} м/с болды. ${v > 2 ? "Азырақ" : "Көбірек"} соз.`, begin); }); }; },
  way(t, api) { world.set("throw"); guess(t, api, (text) => { grips.arm(["tank"]); onPull = (id, u) => { if (u > 0) { ui.say("bad", "Бұл оңға. Баллонды солға соз."); return; } toss("tank", u, (s) => { if (s > 2) finish(api, text); }); }; }); },
  recoil(t, api) { world.set("throw"); Object.assign(V, { fixed: 5, hide: "v" }); grips.arm(["tank"]); onPull = (id, u) => { if (u > 0) { ui.say("bad", "Бұл оңға. Баллонды солға соз."); return; } toss("tank", u, (s) => { if (s >= ASK_AT) question(t, api); }); }; },
  hatch(t, api) {
    const begin = () => { world.set("hatch"); }; begin(); grips.arm(["tank", "wrench"]);
    onPull = (id, u) => toss(id, u, (s, v) => { const need = reachTime(v, -1); if (need < HATCH_TIME) { if (W().man <= -HATCH_WAY) { W().man = -HATCH_WAY; finish(api, t.good); } return; } if (s < 2.2) return; retry(api, v > 0 ? "Люктен алыстап кеттің. Затты қарсы жаққа лақтыр." : id === "wrench" ? "Дұрыс жаққа кеттің, бірақ тым баяу: кілт жеңіл, импульсі аз." : "Дұрыс жаққа кеттің, бірақ үлгермейсің. Қаттырақ лақтыр.", begin); });
  },
  join(t, api) { dockSet(100); guess(t, api, (text) => { V.fixed = 2; grips.arm(["a"]); onPull = (id, v) => ram(v, 0, (p) => { if (p.since > 1.6) finish(api, text); }); }); },
  heavy(t, api) { dockSet(300); V.fixed = 4; grips.arm(["a"]); onPull = (id, v) => ram(v, 0, (p) => { if (p.linked) V.hide = "v"; if (p.since > 0.9) question(t, api); }); },
  stop(t, api) { const begin = () => dockSet(200, 4.6); begin(); grips.arm(["a"]); onPull = (id, v) => ram(v, -1, (p) => { if (p.since < 1.4) return; if (v === 2) finish(api, t.good); else retry(api, `Бірге ${v > 2 ? "оңға" : "солға"} кетті. Көктің импульсі ${comma(100 * v, 0)}, қызылдікі 200 кг·м/с.`, begin); }); },
  jet(t, api) { shipSet(); guess(t, api, (text) => { grips.arm(["ship"]); onPull = () => puff(() => { if (W().left) return; later(api, async (id) => { await api.waiter.pause(PAUSE, id); finish(api, text); }); }); }); },
};
function freeMode(api) {
  let mode = "throw", mb = 100; const box = el("div", "opts wrap"), begin = () => { V.trail = null; if (mode === "throw") world.set("throw"); else if (mode === "dock") dockSet(mb); else shipSet(); grips.arm([{ throw: "tank", dock: "a", ship: "ship" }[mode]]); }, rest = () => { W().run = true; motion = null; later(api, async (id) => { await api.waiter.pause(PAUSE, id); begin(); }); };
  onPull = (id, v) => { if (mode === "throw") toss("tank", v, (s) => { if (s > 2.6) rest(); }); else if (mode === "dock") ram(Math.max(MIN_DOCK, v), 0, (p) => { if (p.since > 2) rest(); }); else puff(() => { if (!W().left) rest(); }); };
  const change = (act) => { sound.click(); api.waiter.next(); stop(); act(); begin(); api.refresh(); }; api.head(FREE.title, FREE.hint);
  for (const [k, name] of FREE.modes) { const b = api.button("", name, () => change(() => { mode = k; })); box.append(b); api.onRefresh(() => b.setAttribute("aria-pressed", String(mode === k))); }
  const heavy = api.button("", "", () => change(() => { mb = mb % 300 + 100; })); api.onRefresh(() => { heavy.textContent = `${FREE.mass} ${mb}\u00a0кг`; heavy.hidden = mode !== "dock"; }); box.append(heavy, api.button("", FREE.again, () => change(() => {}))); api.body.append(box); begin();
}
/* Көріністегі денелер: атауы, массасы, орны, жылдамдығы, импульсі */
function bodies(w) {
  const one = (id, name, m, x, v, more = {}) => ({ id, name, m, x: x + offset(id), v, p: momentum(m, v), ...more });
  if (w.mode === "bag") return [one("bag", "Қап", BAG, w.bag, w.v1, { r: 0.65, h: 0.5 })];
  if (w.mode === "dock") return [one("a", "Көк", SHIP, w.a, w.v1, { r: 0.9, h: 0.65 }), one("b", "Қызыл", w.mb, w.b, w.v2, { r: 0.9 * w.big, h: 0.65 * w.big })];
  if (w.mode === "ship") return [one("gas", "Газ", PORTION, w.gas.at(-1)?.x ?? -2.1, w.gas.at(-1)?.v ?? 0, { r: 0.4, h: 0.5, p: -(w.p2 || 0), ghost: true }), one("ship", "Кеме", w.m, w.ship, w.v2, { r: 1.35, h: 0.65, p: w.p2 || 0 })];
  const item = w.mode === "hatch" && (w.run ? w.item : V.held) === "wrench" ? "wrench" : "tank", other = item === "tank" ? "wrench" : "tank", man = one("man", "Ғарышкер", MAN, w.man, w.v2, { r: 0.5, h: 1.2 }), list = [one(item, item === "tank" ? "Баллон" : "Кілт", item === "tank" ? TANK : WRENCH, w[item], w.v1, { r: 0.35, h: 0.75 }), man]; return w.mode === "hatch" && !w.run ? [...list, one(other, other === "tank" ? "Баллон" : "Кілт", other === "tank" ? TANK : WRENCH, w[other], 0, { r: 0.35, h: 0.75, idle: true })] : list;
}
const speed = (v) => `v = ${comma(v, Math.abs(v) < 1 ? 2 : 1)} м/с`, LIMIT = { bag: 300, throw: 120, hatch: 120, dock: 600, ship: 350 };
function drawn(w) {
  const u = unit(), arrows = [], tags = [], pushing = w.run && motion && time < PUSH, list = bodies(w), edge = byId("over").clientWidth + 0.3 * u, force = w.mode === "ship" ? PORTION * JET / PUSH : Math.abs(list[0].m * (V.last || 0)) / PUSH, at = (x, y) => world.screen(x, y, 0.4);
  list.forEach((b, i) => {
    const held = V.held === b.id, v = held ? V.pull : b.v, color = INK[b.id][0], [x, y] = at(b.x, 0), side = Math.sign(v), tag = (dy, s) => { const [a, c] = at(b.x, dy); if (a > -0.3 * u && a < edge) tags.push({ x: a, y: c, s, color }); };
    if (!b.ghost) tag(-b.h - 0.42, `${comma(b.m, 0)} кг`); const paired = w.mode === "throw" || w.mode === "hatch" || w.mode === "ship";
    if (pushing && paired) { const s = i ? -Math.sign(list[0].v || V.last) : Math.sign(list[0].v || V.last), n = s * 1.5 * u; arrows.push({ x: x + s * b.r * u, y: y + (b.id === "man" ? 0.3 * u : 0), dx: n, dy: 0, color: PALE, name: `F = ${comma(force, 0)} Н`, at: [x + s * (b.r + 0.8) * u, y - 0.42 * u], side: "middle" }); return; }
    if (held && b.id === "ship") { const [nx, ny] = at(w.ship - 2.2, 0); arrows.push({ x: nx, y: ny, dx: V.pull * 0.25 * u, dy: 0, color: INK.gas[0] }); return; }
    if (!side || b.idle) return; const p = held ? momentum(b.m, v) : b.p, n = p / LIMIT[w.mode] * 3 * u; if (!b.ghost && !w.linked) tag(b.h + 0.28, V.hide === "v" && !(b.id === "tank") && !held ? "v = ?" : speed(v));
    if (w.linked && i === 0) { const [mx, my] = at((b.x + list[1].x) / 2, list[1].h + 0.28); tags.push({ x: mx, y: my, s: V.hide === "v" ? "v = ?" : speed(v), color: PALE }); return; } const total = w.linked ? list[0].p + list[1].p : p, long = w.linked ? total / LIMIT[w.mode] * 3 * u : n, s = Math.sign(total); if (Math.abs(long) < 4 || x < -0.3 * u || x > edge) return; const low = w.mode === "dock" ? (b.h + 0.95) * u : 0, from = low ? x : x + s * (b.r + 0.12) * u; arrows.push({ x: from, y: y + low, dx: long, dy: 0, color: w.linked ? PALE : color, name: "p", at: [from + long + s * 0.22 * u, y + low + 0.12 * u], side: s > 0 ? "start" : "end" });
  });
  return { arrows, tags };
}
ui = createLesson({ id: "momentum", steps: STEPS, tasks: TASKS, state: S, sound, types, onSolved() { V.hide = ""; }, onFree(api) { reset(); freeMode(api); }, onTask(t) { reset(); if (t.type === "match") { world.set("ship"); W().m = SHIP; } } });
startLab({
  font: ["800 30px 'Inter Tight'", "700 18px 'IBM Plex Sans'"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); world.set("bag"); marks = createMarks(byId("over"), PALE); bars = createBars(byId("board")); orbit(canvas, world.stage); ui.go(0);
    return { stage: world.stage, tick(dt) {
      const w = W(); if (motion) { time += dt * (time < PUSH && w.mode !== "bag" && w.mode !== "dock" ? SLOW : 1); motion(time); } if (w.mode === "ship") { w.way += w.v2 * dt; const slow = motion ? SLOW * ramp(time) : 1; for (const g of w.gas) { g.x += (g.v - w.v2) * dt * slow; g.age += dt * slow; } }
      world.tick(dt); clock += dt; if (clock > 0.04) { clock = 0; const now = W(), round = (k, q) => (typeof q === "number" ? Math.round(q * 10) / 10 : q); marks(JSON.parse(JSON.stringify(drawn(now), round))); bars(JSON.parse(JSON.stringify({ rows: bodies(now).filter((b) => !b.idle).map((b) => ({ name: b.name, p: V.held === b.id && b.id !== "ship" ? 0 : b.p, color: INK[b.id][1] })), max: LIMIT[now.mode], hide: V.hide === "p", trail: V.trail && V.trail.length > 1 ? V.trail : null }, round))); } grips.tick(); ui.waiter.tick();
    } };
  },
});

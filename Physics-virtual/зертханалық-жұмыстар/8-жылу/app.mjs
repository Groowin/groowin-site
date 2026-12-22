import { BEADS, BLOCK, FASTER, HEAT_TIME, HOT, MELT, RODS, ROOM, RUB_FORCE, WARM, coldRod, comma, cooled, exchange, heatRod, rodAt, rubbed, tinStep } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { createTubes } from "./gauge.mjs";
import { CANDLE_GOAL, COIN_SPAN, EYE, MUG_LOW, MUG_TOP, ROD_LONG, ROD_X, ROD_YS, ROD_ZS, SPIRAL_HOME, STOVE, TINS_FAR, TINS_NEAR, TIN_Z, UNIT, createWorld } from "./world.mjs";
import { el, byId, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";
import { createMarks } from "../ортақ/marks.mjs";

const INK = "#33190d", FLAME = "#b53200", CHILL = "#0f5c96", LIGHT = "#123", METRE = 0.1, SPIN_TIME = 1.6, SHINE_TIME = 8, FALL_SPEED = 9, PAUSE = 900, SAME = 0.6, SPIN = 5, TIN_HALF = 0.3, STOVE_FACE = 0.76, NAMES = { copper: "Мыс", iron: "Темір", wood: "Ағаш" };
/* lit — шам металл астында; run — қыздыру не жылыту уақыты; spun — спираль айналған уақыт */
const CLEAN = { held: "", lit: false, run: 0, spun: 0, done: false, hide: false }, V = {}, S = {}, sound = createSound();
let world, ui, marks, tubes, onSame = null, onWarm = null, onRods = null, onSpin = null, onShine = null, clock = 0, scrape = 0;
const W = () => world.W, within = (v, a, b) => Math.min(b, Math.max(a, v)), away = [-99, -99], say0 = () => ui.say("", ""), later = (api, job) => { const id = api.waiter.next(); job(id).catch(ignoreStopped); };
/* Экрандағы сүйреуді x не y осіне түсіреді */
const alongX = (dx, dy, z = 0) => { const a = world.screen(0, 0, z), b = world.screen(1, 0, z), x = b[0] - a[0], y = b[1] - a[1]; return (dx * x + dy * y) / (x * x + y * y); }, alongY = (dy) => -dy / (world.screen(0, 0)[1] - world.screen(0, 1)[1]);
const grips = createGrips(byId("hands"), {
  mug: { name: "Кружка", tip: "Кружканы тұтқасынан ұстап, төмен түсір.", drop: true, at: () => world.screen(0, W().mug + 1.43, 0), start() { say0(); V.held = "mug"; return W().mug; }, move(from, dx, dy) { if (V.held === "mug") sink(from + alongY(dy)); }, nudge(dir) { sink(W().mug + dir * 0.35); }, up() { V.held = ""; if (W().mug < 0.45) { W().mug = MUG_LOW; sound.splash(); } }, say: () => (W().mug < 0.45 ? "суда" : "жоғарыда") },
  coin: { name: "Тиын", tip: "Қызыл тұтқадан ұстап, оңға-солға үйке.", drop: true, at: () => world.screen(W().coin, 0.85, 0), start() { say0(); V.held = "coin"; return W().coin; }, move(from, dx, dy) { if (V.held === "coin") rub(from + alongX(dx, dy)); }, nudge(dir) { rub(W().coin + dir * COIN_SPAN * 2); }, up() { V.held = ""; }, say: () => `${Math.round(W().warm)} градус` },
  candle: { name: "Шам", tip: "Шамды ұстап, сұр металдың астына жылжыт.", drop: true, at: () => world.screen(W().candle, 0.3, 0.2), start() { say0(); V.held = "candle"; return W().candle; }, move(from, dx, dy) { if (V.held === "candle") W().candle = within(from + alongX(dx, dy), CANDLE_GOAL, 2.1); }, nudge(dir) { W().candle = within(W().candle + dir * 0.6, CANDLE_GOAL, 2.1); }, up() { V.held = ""; if (W().candle < CANDLE_GOAL + 0.45) W().candle = CANDLE_GOAL; }, say: () => (V.lit ? "металл астында" : "шетте") },
  spiral: { name: "Спираль", tip: "Спиральді ұшындағы шарынан ұстап жылжыт.", drop: true, at: () => world.screen(W().spiral[0], W().spiral[1] + 0.56, 0.15), start() { say0(); V.held = "spiral"; return [...W().spiral]; }, move([x, y], dx, dy) { if (V.held === "spiral") hang(x + alongX(dx, dy), y + alongY(dy)); }, nudge(dir, axis) { const [x, y] = W().spiral; if (axis === "y") hang(x, y + dir * 0.2); else hang(x + dir * 0.45, y); }, up() { V.held = ""; }, say: () => (world.wind() > 0.4 ? "айналып тұр" : "айналмайды") },
  tins: { name: "Банкалар", tip: "Орындықты ұстап, пешке жақындат.", drop: true, at: () => world.screen(W().tins, 0.3, 0), start() { say0(); V.held = "tins"; return W().tins; }, move(from, dx, dy) { if (V.held === "tins") W().tins = within(from + alongX(dx, dy), TINS_NEAR, TINS_FAR); }, nudge(dir) { W().tins = within(W().tins + dir * 0.5, TINS_NEAR, TINS_FAR); }, up() { V.held = ""; }, say: () => `пештен ${comma(gap(), 2)} метр` },
}, () => S.busy);
const gap = () => (W().tins - TIN_HALF - STOVE[0] - STOVE_FACE) * UNIT;
function sink(y) { const w = W(); w.mug = within(y, MUG_LOW, MUG_TOP); if (w.mug > MUG_TOP - 0.1 && w.pair[0] < HOT - 1 && S.free) w.pair = [HOT, ROOM]; }
function rub(x) { const w = W(), to = within(x, -COIN_SPAN, COIN_SPAN), path = Math.abs(to - w.coin) * METRE; w.coin = to; w.work += RUB_FORCE * path; w.warm = Math.min(95, rubbed(w.warm, path)); scrape += path; if (scrape > 0.06) { scrape = 0; sound.rub(); } if (w.warm >= WARM && !V.done) { V.done = true; onWarm?.(); } }
function hang(x, y) { W().spiral = [within(x, STOVE[0], 2.3), within(y, 2.6, 3.1)]; }
const MOVES = {
  mix(w, dt) { if (w.mug > 0.45) return; w.pair = exchange(w.pair, dt); if (w.pair[0] - w.pair[1] < SAME && !V.done) { V.done = true; w.pair = [50, 50]; onSame?.(); } },
  rub(w, dt) { const goal = w.warm; w.warm = cooled(goal, dt); },
  rods(w, dt) {
    V.lit = w.candle < CANDLE_GOAL + 0.3; if (V.lit && w.block < 25) sound.fire(); const quick = V.lit ? FASTER : FASTER * 5; w.block += ((V.lit ? BLOCK : ROOM) - w.block) * Math.min(1, dt * 2.5); if (V.lit) V.run += dt * FASTER; if (V.lit && V.run >= HEAT_TIME && !V.done) { V.done = true; onRods?.(); } if (V.done && V.lit && !S.free) return;
    for (const [k, rod] of Object.entries(RODS)) { w.heat[k] = heatRod(w.heat[k], rod, w.block, dt * quick); w.drop[k] = w.drop[k].map((d, i) => (d > 0 ? d + dt * FALL_SPEED * Math.min(1, 0.3 + d) : rodAt(w.heat[k], BEADS[i]) >= MELT ? (sound.knock(), 0.01) : 0)); }
    /* Шам әкетілсе, өзек суып, шарлар қайта ілінеді */
    if (!V.lit && w.heat.copper[0] < 30 && w.drop.copper[0] > 0) { w.drop = { copper: [0, 0, 0, 0], iron: [0, 0, 0, 0], wood: [0, 0, 0, 0] }; w.heat = { copper: coldRod(), iron: coldRod(), wood: coldRod() }; Object.assign(V, { run: 0, done: false }); }
  },
  air(w, dt) { const wind = world.wind(); w.angle += wind * SPIN * dt; if (wind > 0.4) V.spun += dt; else V.spun = 0; if (V.spun > SPIN_TIME && !V.done) { V.done = true; sound.twirl(); onSpin?.(); } },
  shine(w, dt) { if (V.done && !S.free) return; for (const k of Object.keys(TIN_Z)) w.tin[k] = tinStep(w.tin[k], k, gap(), dt); if (w.tins > TINS_NEAR + 0.25 || V.done) return; V.run += dt; if (V.run > SHINE_TIME) { V.done = true; onShine?.(); } },
};
/* ---- сабақ ---- */
function reset() { onSame = onWarm = onRods = onSpin = onShine = null; Object.assign(V, CLEAN); grips.arm([]); }
const setUp = (mode, more) => { Object.assign(V, CLEAN); world.set(mode, more); };
function guess(t, api, act) { const box = el("div", "pick"); t.options.forEach((o, i) => box.append(api.button("", o, () => { sound.click(); box.remove(); api.head(t.then, t.thenHint); act(i === t.right ? t.good : t.miss); }))); api.body.append(box); }
const finish = (api, text) => later(api, async (id) => { await api.waiter.pause(PAUSE, id); grips.arm([]); api.solved(typeof text === "function" ? text() : text); });
const types = {
  mix(t, api) { setUp("mix"); const form = api.numberForm(t.label, t.unit, (v, done, again) => { const [ok, text] = t.check(v); if (!ok) { api.fail(text); again(); return; } done(); sound.good(); api.say("", ""); api.head(t.then, t.thenHint); grips.arm(["mug"]); onSame = () => finish(api, t.good); }); api.body.append(form); },
  rub(t, api) { setUp("rub"); grips.arm(["coin"]); onWarm = () => finish(api, () => { api.remember("Үйкеу жұмысы", `${Math.round(W().work)}\u00a0Дж`); return t.good; }); },
  rods(t, api) { setUp("rods"); guess(t, api, (text) => { grips.arm(["candle"]); onRods = () => { for (const k of Object.keys(RODS)) api.remember(`${NAMES[k]}: түскен шар`, String(fallen(k))); finish(api, text); }; }); },
  air(t, api) { setUp("air"); grips.arm(["spiral"]); onSpin = () => finish(api, t.good); },
  shine(t, api) { setUp("shine"); guess(t, api, (text) => { grips.arm(["tins"]); onShine = () => { api.remember("Қара банка", `${Math.round(W().tin.black)}\u00a0°C`); api.remember("Ақ банка", `${Math.round(W().tin.white)}\u00a0°C`); finish(api, text); }; }); },
};
function freeMode(api) {
  let mode = "mix"; const ids = { mix: "mug", rub: "coin", rods: "candle", air: "spiral", shine: "tins" }, box = el("div", "opts wrap"), begin = () => { setUp(mode); grips.arm([ids[mode]]); }; api.head(FREE.title, FREE.hint);
  const change = (act) => { sound.click(); api.waiter.next(); act(); begin(); api.refresh(); }; for (const [k, name] of FREE.modes) { const b = api.button("", name, () => change(() => { mode = k; })); box.append(b); api.onRefresh(() => b.setAttribute("aria-pressed", String(mode === k))); } box.append(api.button("", FREE.again, () => change(() => {}))); api.body.append(box); begin();
}
/* ---- белгілер ---- */
const point = (x, y, z = 0) => world.screen(x, y, z), tag = (x, y, z, s, color, side) => { const [a, b] = point(x, y, z); return { x: a, y: b, s, color, ...(side ? { side } : {}) }; }, deg = (t) => `${Math.round(t)} °C`, tone = (t) => (t > 40 ? FLAME : CHILL), arrow = (p, q, color, name, at, side = "middle") => ({ x: p[0], y: p[1], dx: q[0] - p[0], dy: q[1] - p[1], color, name, at, side });
const fallen = (k) => W().drop[k].filter((d) => d > 0).length;
const MARKS = {
  mix(w) { const [a, b] = w.pair, wet = w.mug < 0.45, arrows = []; if (wet && a - b > 3) for (const s of [-1, 1]) { const p = point(s * 0.5, 0.5, 0.7), q = point(s * (0.65 + 0.35 * Math.min(1, (a - b) / 40)), 0.5, 0.7); arrows.push(arrow(p, q, FLAME, s < 0 ? "жылу" : "", [q[0] - 12, q[1] + 5], "end")); } return { arrows, tags: [tag(-0.86, w.mug + 0.86, 0, `1 кг, ${deg(a)}`, tone(a), "end"), tag(1.25, 0.12, 0, `1 кг, ${deg(b)}`, tone(b), "start")] }; },
  rub(w) { const tags = [tag(w.coin, 0.02, 0.9, deg(w.warm), w.warm > 27 ? FLAME : INK), tag(EYE[0] + 0.78, EYE[1] + 0.2, EYE[2], "тиынның бөлшектері", INK, "start")]; return { tags }; },
  rods(w) { const tags = Object.entries(ROD_YS).map(([k, y]) => tag(ROD_X + ROD_LONG + 0.12, y - 0.05, ROD_ZS[k], NAMES[k], LIGHT, "start")); if (w.block > 60) tags.push(tag(ROD_X - 0.3, 2.72, 0.6, deg(w.block), FLAME)); return { tags }; },
  air(w) { const on = world.wind() > 0.4; return { tags: [tag(STOVE[0] + 0.95, 3.5, 0, "жылы ауа ↑", FLAME, "start"), tag(1.1, 0.02, 0.4, "← салқын ауа", CHILL), ...(on ? [tag(w.spiral[0] + 0.75, w.spiral[1] - 0.5, 0.15, "айналып тұр", INK, "start")] : [])] }; },
  shine(w) { const tags = Object.entries(TIN_Z).map(([k, z]) => tag(w.tins, 1.52, z, deg(w.tin[k]), w.tin[k] > 30 ? FLAME : INK)); tags.push(tag(w.tins, -0.12, 1.25, `${comma(gap(), 2)} м`, INK)); return { tags }; },
};
const cell = (name, value, part, toneName) => ({ name, value, part, tone: toneName }), warmth = (name, t, toneName) => cell(name, deg(t), t / 100, toneName);
const READS = {
  mix: (w) => [warmth("кружка", w.pair[0], "a"), warmth("ыдыс", w.pair[1], "b")],
  rub: (w) => [warmth("тиын", w.warm, "a"), cell("жұмыс", `${Math.round(w.work)}\u00a0Дж`, w.work / 120, "c")],
  rods: () => Object.entries(NAMES).map(([k, n], i) => cell(n.toLowerCase(), `${fallen(k)} шар`, fallen(k) / BEADS.length, "abc"[i])),
  air: () => [cell("ауа ағыны", `${Math.round(world.wind() * 100)}\u00a0%`, world.wind(), "a")],
  shine: (w) => [warmth("қара", w.tin.black, "d"), warmth("ақ", w.tin.white, "e")],
};
ui = createLesson({ id: "heat-transfer", steps: STEPS, tasks: TASKS, state: S, sound, types, onSolved() { grips.arm([]); }, onFree(api) { reset(); freeMode(api); }, onTask(t) { reset(); if (t.type === "number") setUp("mix", { mug: MUG_LOW, pair: [50, 50] }); if (t.type === "match") setUp("air", { spiral: [STOVE[0], SPIRAL_HOME[1]] }); if (t.type === "number") V.done = true; } });
startLab({
  font: ["800 28px Piazzolla", "700 18px 'Commissioner'"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); marks = createMarks(byId("over"), INK); tubes = createTubes(byId("board")); orbit(canvas, world.stage); ui.go(0);
    return { stage: world.stage, tick(dt) { const w = W(); MOVES[w.mode](w, dt); world.tick(dt); clock += dt; if (clock > 0.03) { clock = 0; marks(JSON.parse(JSON.stringify({ arrows: [], lines: [], ...MARKS[w.mode](w) }, (k, q) => (typeof q === "number" ? Math.round(q) : q)))); tubes(READS[w.mode](w)); } grips.tick(); ui.waiter.tick(); } };
  },
});

import { LIMIT, PULL_MAX, PUSH_MAX, SPRINGS, bound, elastic, leftover, rest, swing, weight } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { PAN_DROP, CM, WEIGHTS, createWorld } from "./world.mjs";
import { byId } from "../ортақ/flow.mjs";
import { plain } from "../ортақ/free-plot.mjs";
import { createFree } from "../ортақ/free-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const GREEN = "#0f6f4e", RED = "#b3261a", BLUE = "#1f56b0", TOUCH = 0.62;
/* x — ұзару (см), v — жылдамдығы, peak — ең үлкен ұзаруы, seen — графикке түскен өлшеулер */
const V = { kind: "mid", x: 0, v: 0, peak: 0, seen: [], held: "", grab: [], still: 0 }, sound = createSound();
let world, clock = 0; const W = () => world.W, k = () => SPRINGS[V.kind].k, load = () => weight(WEIGHTS.reduce((s, kg, i) => s + (W().on[i] ? kg : 0), 0)), force = () => elastic(k(), V.x, V.peak), unit = () => world.screen(1, 1)[0] - world.screen(0, 1)[0], exact = (v, n = 2) => (plain(v, n).includes(",") ? plain(v, n).replace(/,?0+$/, "") : plain(v, n)), N = (v) => `${plain(v)}\u00a0Н`, cm = (v) => `${exact(v)}\u00a0см`;
const saved = () => { if (V.seen.length > 1) ui.keep({ name: `${SPRINGS[V.kind].name.toLowerCase()} серіппе`, points: [[0, 0], ...V.seen].sort((a, b) => a[0] - b[0]) }); };
function swap(kind) { saved(); Object.assign(V, { kind, x: 0, v: 0, peak: 0, seen: [], still: 0 }); W().on = [false, false, false, false]; world.bobs.forEach((b) => { b.near = false; }); sound.swap(); ui.refresh(); }
function fresh() { saved(); ui.clear(); Object.assign(V, { x: 0, v: 0, peak: 0, seen: [], held: "", still: 0 }); Object.assign(W(), { on: [false, false, false, false], drag: null }); world.bobs.forEach((b) => { b.near = false; }); }
function put(i, on = !W().on[i]) { if (W().on[i] === on) return; W().on = W().on.map((v, n) => (n === i ? on : v)); world.bobs[i].near = false; V.still = 0; if (on) setTimeout(() => sound.clink(), 260); else sound.lift(); ui.refresh(); }
/* Авто: гирлерді бірінен соң бірін салады, сосын қатты серіппемен қайталайды */
async function auto(a) { for (const kind of ["mid", "thick"]) { swap(kind); await a.wait(0.8); for (const i of [0, 1, 2, 3]) { put(i, true); await a.until(() => V.still > 0.9); } await a.wait(1.2); } }
function move(dt) {
  if (V.held !== "pan") { const goal = rest(k(), load(), V.peak), n = swing(V, goal, dt); V.x = Math.min(PULL_MAX, n.x); V.v = n.x > PULL_MAX ? 0 : n.v; V.still = V.x === goal ? V.still + dt : 0; if (V.still > 0.25 && load() > 0 && V.peak <= LIMIT && !V.seen.some((p) => Math.abs(p[0] - V.x) < 0.05)) { V.seen = [...V.seen, [V.x, force()]]; if (V.seen.length > 2) ui.done(); } }
  const was = V.peak; V.peak = Math.max(V.peak, V.x); if (was <= LIMIT && V.peak > LIMIT) sound.bend(); Object.assign(W(), { x: V.x, force: force(), load: load(), kind: V.kind });
}
function story() {
  const f = force(), s = SPRINGS[V.kind], left = leftover(k(), V.peak); if (V.x >= PULL_MAX - 0.01 && !V.held) return ["Табақ үстелге тиді", "Серіппе бұдан әрі созылмайды. Жүкті азайт не жуан серіппе ал.", RED];
  if (V.peak > LIMIT) return ["Серпімділік шегінен асты", `${LIMIT} см-ден артық созылған серіппе бастапқы қалпына келмейді: жүкті алсаң да ${cm(left)} ұзын болып қалады. «Басынан» жаңа серіппе береді.`, RED];
  if (Math.abs(V.x) < 0.05 && !load()) return ["Серіппе бос тұр", "Гирді ұстап, табаққа сал. Табақты қолыңмен төмен тартып көруге де болады.", ""];
  if (V.held === "pan") return V.x < 0 ? ["Серіппе сығылды", `Енді ол төмен қарай ${N(-f)} күшпен итереді.`, BLUE] : ["Қолыңмен созып тұрсың", `Серіппе ${N(f)} күшпен кері тартады. Екі есе көп созсаң, күш те екі есе артады.`, GREEN];
  if (V.still < 0.05) return ["Серіппе тербеліп тұр", "Серпімділік күші ауырлық күшіне теңескенде тоқтайды.", BLUE];
  return ["Күштер теңесті", `Серпімділік күші ${N(f)}, ұзаруы ${cm(V.x)}. ${N(f)} : ${exact(V.x / 100, 4)} м = ${s.k} Н/м – бұл серіппенің қатаңдығы, жүк өзгерсе де өзгермейді.`, GREEN];
}
const ui = createFree({
  id: "spring", sound, speeds: [0.25, 0.5, 1], speed: 1, auto, reset: () => fresh(),
  panel: [
    { kind: "choice", id: "spring", label: "Серіппе", options: Object.fromEntries(Object.entries(SPRINGS).map(([n, s]) => [n, `${s.name}, ${s.k} Н/м`])), get: () => V.kind, set: swap },
    { kind: "push", id: "bobs", label: "Гирді сал не ал", items: Object.fromEntries(WEIGHTS.map((kg, i) => [`w${i}`, [() => `${W()?.on[i] ? "✓ " : ""}${kg < 1 ? "500 г" : `${kg} кг`}`, () => put(i)]])) },
  ],
  side: [{ kind: "plot", id: "chart", x: "ұзаруы x, см", y: "F, Н" }, { kind: "facts", items: { force: ["Серпімділік күші F", "#0f8a5f"], x: ["Ұзаруы x", "#c43a1e"], k: ["Қатаңдығы k = F : x"] } }],
  tips: [() => ({ el: ui.spot(world.bobs[1].at[0], 0.28, 0.3, 0.24), round: true, text: "Гирді ұстап, табаққа апарып сал." }), () => ({ el: ui.spot(0, world.panY() + 0.06, 0.2, 0.36), round: true, text: "Табақты ұстап төмен тартсаң, серіппенің күшін өзің өлшейсің." }), () => ({ el: byId("spring"), text: "Серіппені ауыстырсаң, графиктен қайсысы қатты екенін көресің." }), () => ({ el: byId("auto"), text: "Мұны бассаң, бүкіл тәжірибе өзі жүреді." })],
});
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); V.held = what; if (what === "pan") V.grab = [y, V.x]; else { const i = Number(what[1]); if (W().on[i]) put(i, false); V.grab = [x, y, ...world.bobs[i].at]; W().drag = { i, at: [...world.bobs[i].at] }; } return true; },
  drag(x, y) { if (V.held === "pan") { const was = V.x; V.x = bound(V.grab[1] + (y - V.grab[0]) / unit() / CM, PUSH_MAX, PULL_MAX); V.v = 0; V.still = 0; if (Math.floor(was) !== Math.floor(V.x)) sound.creak(Math.abs(V.x)); return; } const [x0, y0, ax, ay, az] = V.grab; W().drag = { ...W().drag, at: [ax + (x - x0) / unit(), Math.max(0.08, ay - (y - y0) / unit()), az] }; },
  up() { const d = W().drag; if (d) { W().drag = null; world.bobs[d.i].near = false; if (Math.abs(d.at[0]) < TOUCH && d.at[1] > world.panY() - 0.4 && d.at[1] < world.panY() + PAN_DROP + 0.9) put(d.i, true); } V.held = ""; V.v = 0; ui.refresh(); },
};
function readings() {
  const f = force(), { F } = ui, own = Math.abs(V.x) > 0.05 && V.peak <= LIMIT; ui.fact("force", N(f), Math.abs(f) / 50); ui.fact("x", cm(V.x), Math.abs(V.x) / PULL_MAX); ui.fact("k", own ? `${Math.round(f / V.x * 100)}\u00a0Н/м` : "–"); ui.say(...story());
  const line = Array.from({ length: 41 }, (_, i) => i * PULL_MAX / 40).filter((x) => x <= Math.max(V.peak, 0.01)).map((x) => [x, elastic(k(), x)]); if (V.peak > 0) line.push([V.peak, elastic(k(), V.peak)]);
  const back = V.peak > LIMIT ? [{ dash: true, color: RED, points: [[V.peak, elastic(k(), V.peak)], [leftover(k(), V.peak), 0]] }] : []; ui.plots.chart({ runs: [...F.old, ...back, { points: line, color: GREEN }], xr: [0, 20], yr: [0, 50], dots: [...V.seen.map(([x, y]) => ({ x, y, color: GREEN })), { x: V.x, y: f, color: RED, r: 6 }], lines: V.peak > LIMIT * 0.8 ? [{ x: LIMIT, text: "серпімділік шегі", color: RED }] : [] });
  const [a, b] = W().tips, on = Math.abs(f) > 0.4; ui.tag("f", world.screen(a[0] + 0.5, a[1] - 0.12, 0.16), on ? `F = ${N(f)}` : "", GREEN); ui.tag("p", world.screen(b[0] + 0.52, b[1] + 0.06, 0.5), load() ? `P = ${N(load())}` : "", RED);
}
ui.start({ font: ["700 18px Golos Text"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const span = ui.tick(dt); if (!ui.F.paused) for (let left = Math.max(span, 0); left > 1e-6; left -= 1 / 60) move(Math.min(left, 1 / 60)); else move(0); if (!ui.F.live) move(0); world.tick(dt); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

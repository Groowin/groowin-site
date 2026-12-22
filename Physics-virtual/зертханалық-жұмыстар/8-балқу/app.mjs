import { HEATER_MAX, MATTER, advance, comma, flow, fusion, phaseOf, stateAt } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { createParticles } from "./particles.mjs";
import { LIFT, PLACES, createWorld } from "./world.mjs";
import { byId } from "../ортақ/flow.mjs";
import { clockText } from "../ортақ/free-plot.mjs";
import { createFree } from "../ортақ/free-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";

const AUTO_POWER = 400, POINT_LIMIT = 3000, PALETTE = { ice: [["#f4fbff", "#8cbfe0"], ["#9fd6f5", "#1f7fbd"]], naphthalene: [["#ffffff", "#b9b3a2"], ["#f5e3a0", "#b98f22"]], tin: [["#ffffff", "#8d98a3"], ["#ffe0c4", "#c9713a"]], lead: [["#dfe4ea", "#5b6472"], ["#ffd9bd", "#b7603a"]], zinc: [["#f3f8fd", "#7689a0"], ["#ffdcbf", "#c4683a"]] };
const TONES = { solidUp: "#2563c9", solidDown: "#2563c9", melting: "#c55f00", freezing: "#7a3fd0", liquidUp: "#c92626", liquidDown: "#c92626", still: "#4d5962" }, PHASE_NAMES = { melting: "балқу", freezing: "қатаю" };
/* q — заттың алған жылуы (Дж), goal — ыдыс бара жатқан орын */
const V = { matter: "ice", mass: 0.2, power: 0, q: 0, place: "stand", goal: "stand", held: "", grab: [], points: [], phase: "still", alarm: false, melted: false, frozen: false }, sound = createSound();
let world, lens, clock = 0; const within = (v, a, b) => Math.min(b, Math.max(a, v)), W = () => world.W, stuff = () => MATTER[V.matter], unit = () => world.screen(1, 0)[0] - world.screen(0, 0)[0], kilo = (j) => `${comma(j / 1000, 1)}\u00a0кДж`, grams = (m) => `${Math.round(m * 1000)}\u00a0г`;
/* ---- тәжірибе ---- */
function fresh(change = {}) {
  if (V.points.length > 12) ui.keep({ name: `${stuff().name.toLowerCase()}, ${grams(V.mass)}`, points: V.points.map(([a, b]) => [a, b]) });
  if (change.matter && change.matter !== V.matter) ui.F.speed = MATTER[change.matter].speed; ui.clear(); Object.assign(V, { q: 0, power: 0, place: "stand", goal: "stand", held: "", points: [], phase: "still", alarm: false, melted: false, frozen: false }, change); world.set({ matter: V.matter, mass: V.mass, t: stuff().from });
}
function setPower(p) { const next = Math.round(within(p, 0, HEATER_MAX) / 10) * 10; if (Math.floor(next / 50) !== Math.floor(V.power / 50)) sound.knob(); V.power = next; V.alarm = false; ui.refresh(); }
function moveTo(place) { V.goal = place; V.alarm = false; if (V.place !== place) V.place = "air"; ui.refresh(); }
/* Авто: қыздыру → балқу → суыту → қатаю */
async function auto(a) {
  const s = stuff(), now = () => stateAt(V.matter, V.q, V.mass); ui.F.speed = s.speed; setPower(AUTO_POWER); moveTo("heater"); await a.until(() => now().t > s.melt + (s.top - s.melt) * 0.45); setPower(0); moveTo("cooler"); await a.until(() => now().part === 0 && now().t < s.melt - Math.max(12, (s.melt - 20) * 0.3)); ui.pause();
}
function travel(dt) {
  const w = W(); if (V.held === "vessel") return; const [gx, gy] = PLACES[V.goal], [x, y] = w.at, step = dt * 3.4, toward = (a, b, d) => (Math.abs(b - a) <= d ? b : a + Math.sign(b - a) * d); if (Math.abs(x - gx) > 0.004) { w.at = y < LIFT - 0.2 ? [x, toward(y, LIFT, step)] : [toward(x, gx, step), toward(y, LIFT, step)]; return; } if (Math.abs(y - gy) > 0.002) { w.at = [gx, toward(y, gy, step)]; return; } if (V.place !== V.goal) { V.place = V.goal; sound.place(); ui.refresh(); }
}
function simulate(span) {
  const w = W(), s = stuff(), { F } = ui; let { t, part } = stateAt(V.matter, V.q, V.mass); const rate = flow(V.matter, V.place, V.power, t), still = Math.abs(rate) < 0.5; V.phase = F.live ? phaseOf(part, rate) : "still";
  if (span && !still && (V.place !== "air" || V.held)) {
    V.q = advance(V.matter, V.mass, V.q, V.place, V.power, span); F.run += span; ({ t, part } = stateAt(V.matter, V.q, V.mass)); w.lumps = Math.min(w.lumps, 1 - part); const last = V.points.at(-1), tone = TONES[V.phase], name = PHASE_NAMES[V.phase]; if (!last) V.points.push([0, s.from, tone, name]); if (!last || last[2] !== tone || last[3] !== name || F.run - last[0] > F.run / 500) V.points.push([F.run, t, tone, name]); if (V.points.length > POINT_LIMIT) V.points = V.points.filter((p, i, all) => i % 2 === 0 || p[2] !== all[i - 1][2]);
    if (t >= s.top && V.power > 0 && V.place === "heater") { V.power = 0; V.alarm = true; sound.shut(); ui.refresh(); } V.melted ||= part === 1; if (V.melted && part === 0 && !V.frozen) { V.frozen = true; ui.done(); }
  }
  Object.assign(w, { t, part, rate: V.phase === "still" ? 0 : rate, power: V.power }); return { t, part };
}
/* ---- түсіндірме ---- */
function story() {
  const s = stuff(), { F } = ui, name = s.name, melt = `${comma(s.melt, 0)} °C`, spent = kilo(fusion(V.matter, V.mass)); if (V.alarm) return ["Қыздырғыш өзі өшті", `Қауіпсіздік шегі – ${s.top} °C. Енді ыдысты суытқышқа қойсаң, ${s.wet} қатая бастайды.`];
  if (!F.live) return ["Бастауға дайын", "Ыдысты қыздырғышқа қойып, тұтқасын бұра. Өзі жүргенін көргің келсе, «Авто» бас."];
  if (F.paused && V.frozen && !F.auto) return ["Балқу мен қатаю бір температурада өтті", `${name} ${melt}-та балқыды, ${melt}-та қатайды. Балқығанда ${spent} жылу алса, қатайғанда сонша жылу берді.`];
  return { still: ["Температура тұрақты", "Зат алған жылу мен берген жылу тең."], solidUp: ["Қатты зат қызып жатыр", "Бөлшектер өз орнында барған сайын қаттырақ тербеледі."], melting: ["Балқып жатыр", `Температура ${melt} болып тұр: жылу енді қыздыруға емес, бөлшектердің ретін бұзуға кетеді.`], liquidUp: ["Сұйық қызып жатыр", `${grams(V.mass)} затты балқытуға ${spent} кетті, яғни 1 кг-ға ${comma(s.fuse / 1000, 0)} кДж. Бөлшектер енді орнынан көшіп жүр.`], liquidDown: ["Сұйық суып жатыр", "Бөлшектердің қозғалысы баяулап барады."], freezing: ["Қатайып жатыр", `Температура ${melt} болып тұр: бөлшектер қайта ретке тұрып, зат жылу бөліп шығарады.`], solidDown: ["Қатты зат суып жатыр", "Бөлшектер өз орнында, тербелісі азайып барады."] }[V.phase];
}
const ui = createFree({
  id: "melting", sound, speeds: [1, 2, 5, 10, 20, 50], speed: MATTER.ice.speed, auto, reset: () => fresh(),
  panel: [
    { kind: "choice", id: "matter", label: "Зат", quiet: true, options: Object.fromEntries(Object.entries(MATTER).map(([k, s]) => [k, s.name])), get: () => V.matter, set: (k) => fresh({ matter: k }) },
    { kind: "choice", id: "place", label: "Ыдыстың орны", options: { heater: "Қыздырғыш", stand: "Тұғыр", cooler: "Суытқыш" }, get: () => (V.held === "vessel" ? "" : V.goal), set: moveTo },
    { kind: "range", id: "power", label: "Қуаты", min: 0, max: HEATER_MAX, step: 10, get: () => V.power, set: setPower, show: (v) => `${v} Вт` },
    { kind: "range", id: "mass", label: "Масса", quiet: true, min: 50, max: 300, step: 10, get: () => Math.round(V.mass * 1000), set: (v) => fresh({ mass: v / 1000 }), show: (v) => `${v} г` },
  ],
  side: [{ kind: "plot", id: "chart", x: "уақыт", y: "t, °C", clock: true }, { kind: "lens", id: "lens", label: "Заттың бөлшектері" }, { kind: "facts", title: "Заттың алған жылуы", items: { warm: ["қыздыруға", "#d12a2a"], fuse: ["балқуға", "#e06c00"], share: ["Балқыған бөлігі"] } }],
  tips: [() => ({ el: ui.spot(W().at[0], W().at[1] + 0.45, 0, 0.62), round: true, text: "Ыдысты осы жерінен ұстап, қыздырғышқа апар." }), () => ({ el: ui.spot(PLACES.heater[0] + 0.36, 0.235, 0.8, 0.24), round: true, text: "Тұтқаны ұстап, оңға тарт: қыздырғыш күшейеді." }), () => ({ el: byId("auto"), text: "Мұны бассаң, бүкіл тәжірибе өзі жүреді." }), () => ({ el: byId("view"), wide: true, text: "Бос жерді сүйресең, көрініс айналады." })],
});
/* Көріністің өзінен ұстау: ыдыс пен қыздырғыштың тұтқасы */
const nearest = (x) => Object.keys(PLACES).reduce((a, b) => (Math.abs(PLACES[b][0] - x) < Math.abs(PLACES[a][0] - x) ? b : a)), hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); V.alarm = false; V.held = what; V.grab = [x, y, ...W().at, V.power]; if (what === "vessel") V.place = "air"; ui.refresh(); return true; },
  drag(x, y) { const [x0, y0, ax, ay, p] = V.grab; if (V.held === "knob") { setPower(p + (x - x0 - (y - y0)) * 4); return; } const nx = within(ax + (x - x0) / unit(), -2, 2), slot = PLACES[nearest(nx)], free = Math.abs(slot[0] - nx) < 0.12 ? slot[1] : 0.62; W().at = [nx, within(ay - (y - y0) / unit(), free, 1.5)]; },
  up() { if (V.held === "vessel") V.goal = nearest(W().at[0]); V.held = ""; ui.refresh(); },
};
function readings({ t, part }) {
  const s = stuff(), { F } = ui, all = fusion(V.matter, V.mass), fused = part * all, warm = V.q - fused, scale = Math.max(all, warm, 1); ui.fact("warm", kilo(warm), warm / scale); ui.fact("fuse", kilo(fused), fused / scale); ui.fact("share", `${Math.round(part * 100)} %`); ui.clock(clockText(F.run)); ui.say(...story(), TONES[V.alarm ? "liquidUp" : V.phase]);
  const last = V.points.at(-1); ui.plots.chart({ runs: [...F.old, { points: last ? [...V.points, [F.run, t, last[2], last[3]]] : [] }], xr: [0, 60], yr: [V.matter === "ice" ? -40 : 0, s.top * 1.08], lines: [{ y: s.melt, text: `балқу t = ${comma(s.melt, 0)} °C`, color: "#1f7a55" }] });
}
ui.start({
  font: ["700 18px Onest"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); lens = createParticles(ui.lenses.lens); return world; },
  tick(dt) { const { F } = ui, span = ui.tick(dt); if (!F.paused || V.held) travel(dt); const now = simulate(span); world.tick(dt); if (!F.paused) lens({ part: now.part, heat: (now.t + 273) / (stuff().melt + 273), solid: PALETTE[V.matter][0], liquid: PALETTE[V.matter][1], dt }); clock += dt; if (clock > 0.05) { clock = 0; readings(now); } },
});

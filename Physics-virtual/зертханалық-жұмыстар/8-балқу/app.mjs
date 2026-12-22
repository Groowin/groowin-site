import { HEATER_MAX, MATTER, advance, comma, flow, fusion, phaseOf, stateAt } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { clockText, createChart } from "./chart.mjs";
import { createParticles } from "./particles.mjs";
import { LIFT, PLACES, createWorld } from "./world.mjs";
import { byId, el, markDone } from "../ортақ/flow.mjs";
import { orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGuide } from "../ортақ/guide.mjs";

const AUTO_POWER = 400, SPEEDS = [1, 2, 5, 10, 20, 50], GHOST_COUNT = 3, POINT_LIMIT = 3000, PLACE_NAMES = { heater: "Қыздырғыш", stand: "Тұғыр", cooler: "Суытқыш" }, PALETTE = { ice: [["#f4fbff", "#8cbfe0"], ["#9fd6f5", "#1f7fbd"]], naphthalene: [["#ffffff", "#b9b3a2"], ["#f5e3a0", "#b98f22"]], tin: [["#ffffff", "#8d98a3"], ["#ffe0c4", "#c9713a"]], lead: [["#dfe4ea", "#5b6472"], ["#ffd9bd", "#b7603a"]], zinc: [["#f3f8fd", "#7689a0"], ["#ffdcbf", "#c4683a"]] };
/* q — заттың алған жылуы (Дж), run — тәжірибе уақыты (с), live — уақыт жүріп тұр ма, goal — ыдыс бара жатқан орын */
const V = { matter: "ice", mass: 0.2, power: 0, speed: 20, q: 0, run: 0, live: false, paused: false, place: "stand", goal: "stand", held: "", grab: [0, 0], auto: "", points: [], old: [], phase: "still", alarm: false, melted: false, frozen: false, hover: 0 }, sound = createSound();
let world, chart, lens, clock = 0, scale = null; const within = (v, a, b) => Math.min(b, Math.max(a, v)), W = () => world.W, stuff = () => MATTER[V.matter], unit = () => world.screen(1, 0)[0] - world.screen(0, 0)[0], kilo = (j) => `${comma(j / 1000, 1)}\u00a0кДж`, grams = (m) => `${Math.round(m * 1000)}\u00a0г`;
/* ---- тәжірибе ---- */
function fresh(change = {}) {
  if (V.points.length > 12 && V.run > 5) V.old = [...V.old, { name: `${stuff().name.toLowerCase()}, ${grams(V.mass)}`, points: V.points, melt: stuff().melt, top: Math.max(...V.points.map((p) => p.t)) }].slice(-GHOST_COUNT);
  if (change.matter && change.matter !== V.matter) V.speed = MATTER[change.matter].speed; Object.assign(V, { q: 0, run: 0, live: false, paused: false, power: 0, place: "stand", goal: "stand", held: "", auto: "", points: [], phase: "still", alarm: false, melted: false, frozen: false }, change); world.set({ matter: V.matter, mass: V.mass, t: stuff().from }); show();
}
const manual = () => { V.auto = ""; V.live = true; V.paused = false; V.alarm = false; };
function setPower(p, own = true) { const next = Math.round(within(p, 0, HEATER_MAX) / 10) * 10; if (own) manual(); if (Math.floor(next / 50) !== Math.floor(V.power / 50)) sound.knob(); V.power = next; show(); }
function moveTo(place, own = true) { if (own) manual(); V.goal = place; if (V.place !== place) V.place = "air"; show(); }
function startAuto() { fresh({ speed: stuff().speed }); Object.assign(V, { auto: "heat", live: true, power: AUTO_POWER, goal: "heater", place: "air" }); show(); }
/* Авто: қыздыру → балқу → суыту → қатаю */
function conduct(t, part) { const s = stuff(); if (V.auto === "heat" && t > s.melt + (s.top - s.melt) * 0.45) { V.auto = "cool"; setPower(0, false); moveTo("cooler", false); } if (V.auto === "cool" && part === 0 && t < s.melt - Math.max(12, (s.melt - 20) * 0.3)) { V.auto = ""; V.paused = true; show(); } }
function travel(dt) {
  const w = W(); if (V.held === "vessel") return; const [gx, gy] = PLACES[V.goal], [x, y] = w.at, step = dt * 3.4, toward = (a, b, d) => (Math.abs(b - a) <= d ? b : a + Math.sign(b - a) * d); if (Math.abs(x - gx) > 0.004) { w.at = y < LIFT - 0.2 ? [x, toward(y, LIFT, step)] : [toward(x, gx, step), toward(y, LIFT, step)]; return; } if (Math.abs(y - gy) > 0.002) { w.at = [gx, toward(y, gy, step)]; return; } if (V.place !== V.goal) { V.place = V.goal; sound.place(); show(); }
}
function simulate(dt) {
  const w = W(), s = stuff(); let { t, part } = stateAt(V.matter, V.q, V.mass); const rate = flow(V.matter, V.place, V.power, t), still = Math.abs(rate) < 0.5, going = V.live && !V.paused && (V.place !== "air" || V.held); V.phase = V.live ? phaseOf(part, rate) : "still";
  if (going && !still) {
    const span = dt * V.speed; V.q = advance(V.matter, V.mass, V.q, V.place, V.power, span); V.run += span; ({ t, part } = stateAt(V.matter, V.q, V.mass)); w.lumps = Math.min(w.lumps, 1 - part); const last = V.points.at(-1); if (!last) V.points.push({ s: 0, t: s.from, phase: V.phase }); if (!last || last.phase !== V.phase || V.run - last.s > V.run / 500) V.points.push({ s: V.run, t, phase: V.phase }); if (V.points.length > POINT_LIMIT) V.points = V.points.filter((p, i, all) => i % 2 === 0 || p.phase !== all[i - 1].phase);
    if (t >= s.top && V.power > 0 && V.place === "heater") { V.power = 0; V.alarm = true; sound.shut(); show(); } V.melted ||= part === 1; if (V.melted && part === 0 && !V.frozen) { V.frozen = true; markDone("melting"); } if (V.auto) conduct(t, part);
  }
  Object.assign(w, { t, part, rate: V.phase === "still" ? 0 : rate, power: V.power }); return { t, part, rate };
}
/* ---- түсіндірме ---- */
function story() {
  const s = stuff(), name = s.name, melt = `${comma(s.melt, 0)} °C`, spent = kilo(fusion(V.matter, V.mass)); if (V.alarm) return ["Қыздырғыш өзі өшті", `Қауіпсіздік шегі – ${s.top} °C. Енді ыдысты суытқышқа қойсаң, ${s.wet} қатая бастайды.`];
  if (!V.live) return ["Бастауға дайын", "Ыдысты қыздырғышқа қойып, тұтқасын бұра. Өзі жүргенін көргің келсе, «Авто» бас."];
  if (V.paused && V.frozen && !V.auto) return ["Балқу мен қатаю бір температурада өтті", `${name} ${melt}-та балқыды, ${melt}-та қатайды. Балқығанда ${spent} жылу алса, қатайғанда сонша жылу берді.`];
  return { still: ["Температура тұрақты", "Зат алған жылу мен берген жылу тең."], solidUp: ["Қатты зат қызып жатыр", "Бөлшектер өз орнында барған сайын қаттырақ тербеледі."], melting: ["Балқып жатыр", `Температура ${melt} болып тұр: жылу енді қыздыруға емес, бөлшектердің ретін бұзуға кетеді.`], liquidUp: ["Сұйық қызып жатыр", `${grams(V.mass)} затты балқытуға ${spent} кетті, яғни 1 кг-ға ${comma(s.fuse / 1000, 0)} кДж. Бөлшектер енді орнынан көшіп жүр.`], liquidDown: ["Сұйық суып жатыр", "Бөлшектердің қозғалысы баяулап барады."], freezing: ["Қатайып жатыр", `Температура ${melt} болып тұр: бөлшектер қайта ретке тұрып, зат жылу бөліп шығарады.`], solidDown: ["Қатты зат суып жатыр", "Бөлшектер өз орнында, тербелісі азайып барады."] }[V.phase];
}
/* ---- басқару ---- */
const ICONS = { pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>', play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>' };
function choices(box, list, act) { return Object.fromEntries(list.map(([id, label]) => { const b = el("button", "", label); b.type = "button"; b.addEventListener("click", () => { sound.start(); act(id); }); byId(box).append(b); return [id, b]; })); }
const matters = choices("matter", Object.entries(MATTER).map(([k, s]) => [k, s.name]), (k) => fresh({ matter: k })), places = choices("place", Object.entries(PLACE_NAMES), (k) => moveTo(k));
function show() {
  for (const [k, b] of Object.entries(matters)) b.setAttribute("aria-pressed", String(k === V.matter)); for (const [k, b] of Object.entries(places)) b.setAttribute("aria-pressed", String(k === V.goal && V.held !== "vessel")); byId("auto").setAttribute("aria-pressed", String(Boolean(V.auto))); byId("hand").setAttribute("aria-pressed", String(!V.auto)); byId("power").value = V.power; byId("powerOut").textContent = `${V.power} Вт`; byId("mass").value = Math.round(V.mass * 1000); byId("massOut").textContent = grams(V.mass); byId("speed").value = V.speed; const halt = V.paused || !V.live; byId("pause").innerHTML = halt ? ICONS.play : ICONS.pause; byId("pause").setAttribute("aria-label", halt ? "Жүргізу" : "Кідірту"); byId("pause").title = halt ? "Жүргізу" : "Кідірту"; byId("wipe").hidden = !V.old.length;
}
for (const v of SPEEDS) { const o = el("option", "", `×${v}`); o.value = v; byId("speed").append(o); }
const on = (id, type, act) => byId(id).addEventListener(type, (e) => { sound.start(); act(e); });
on("auto", "click", startAuto); on("hand", "click", () => { if (V.auto) { manual(); show(); } }); on("power", "input", (e) => setPower(Number(e.target.value))); on("mass", "input", (e) => fresh({ mass: Number(e.target.value) / 1000 })); on("speed", "change", (e) => { V.speed = Number(e.target.value); }); on("pause", "click", () => { if (!V.live) V.live = true; else V.paused = !V.paused; show(); }); on("again", "click", () => fresh()); on("wipe", "click", () => { V.old = []; show(); });
on("sound", "click", () => { const ok = sound.toggle(); byId("sound").setAttribute("aria-pressed", String(ok)); byId("sound").setAttribute("aria-label", ok ? "Дыбысты өшіру" : "Дыбысты қосу"); }); byId("chart").addEventListener("pointermove", (e) => { V.hover = e.offsetX; }); byId("chart").addEventListener("pointerleave", () => { V.hover = 0; });
/* Көріністің өзінен ұстау: ыдыс пен қыздырғыштың тұтқасы */
const nearest = (x) => Object.keys(PLACES).reduce((a, b) => (Math.abs(PLACES[b][0] - x) < Math.abs(PLACES[a][0] - x) ? b : a)), hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; manual(); V.held = what; V.grab = [x, y, ...W().at, V.power]; if (what === "vessel") V.place = "air"; show(); return true; },
  drag(x, y) { const [x0, y0, ax, ay, p] = V.grab; if (V.held === "knob") { setPower(p + (x - x0 - (y - y0)) * 4); return; } const nx = within(ax + (x - x0) / unit(), -2, 2), slot = PLACES[nearest(nx)], free = Math.abs(slot[0] - nx) < 0.12 ? slot[1] : 0.62; W().at = [nx, within(ay - (y - y0) / unit(), free, 1.5)]; },
  up() { if (V.held === "vessel") V.goal = nearest(W().at[0]); V.held = ""; show(); },
};
function readings({ t, part }) {
  const fused = part * fusion(V.matter, V.mass), warm = V.q - fused; scale = Math.max(fusion(V.matter, V.mass), warm, 1); byId("warm").textContent = kilo(warm); byId("fuse").textContent = kilo(fused); byId("warmBar").style.setProperty("--v", within(warm / scale, 0, 1)); byId("fuseBar").style.setProperty("--v", fused / scale); byId("share").textContent = `${Math.round(part * 100)} %`; byId("clock").textContent = clockText(V.run); const [a, b] = story(), box = byId("live"); if (box.firstChild.textContent !== a) box.firstChild.textContent = a; if (box.lastChild.textContent !== b) box.lastChild.textContent = b; box.dataset.phase = V.alarm ? "alarm" : V.phase;
  const s = stuff(); chart([...V.old, { melt: s.melt, points: V.points.length ? [...V.points, { s: V.run, t, phase: V.points.at(-1).phase }] : [] }], [Math.min(V.matter === "ice" || V.points.some((p) => p.t < 0) || V.old.some((r) => r.melt === 0) ? -40 : 0), Math.max(s.top, ...V.old.map((r) => r.top)) * 1.08], V.hover);
}
/* Кеңес: бірінші ашқанда ғана, «Енді көрсетпе» басса, қайта шықпайды */
const spotAt = (x, y, z, r) => ({ getBoundingClientRect() { const b = byId("view").getBoundingClientRect(), [px, py] = world.screen(x, y, z), k = r * unit(); return new DOMRect(b.left + px - k, b.top + py - k, k * 2, k * 2); } });
const TIPS = [() => ({ el: spotAt(W().at[0], W().at[1] + 0.45, 0, 0.62), round: true, text: "Ыдысты осы жерінен ұстап, қыздырғышқа апар." }), () => ({ el: spotAt(PLACES.heater[0] + 0.36, 0.235, 0.8, 0.24), round: true, text: "Тұтқаны ұстап, оңға тарт: қыздырғыш күшейеді." }), () => ({ el: byId("auto"), text: "Мұны бассаң, бүкіл тәжірибе өзі жүреді." }), () => ({ el: byId("view"), wide: true, text: "Бос жерді сүйресең, көрініс айналады." })];
startLab({
  font: ["700 18px Onest"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); chart = createChart(byId("chart")); lens = createParticles(byId("lens")); orbit(canvas, world.stage, hand); fresh(); createGuide(TIPS);
    return { stage: world.stage, tick(dt) { if (!V.paused || V.held) travel(dt); const now = simulate(dt); world.tick(dt); if (!V.paused) lens({ part: now.part, heat: (now.t + 273) / (stuff().melt + 273), solid: PALETTE[V.matter][0], liquid: PALETTE[V.matter][1], dt }); clock += dt; if (clock > 0.05) { clock = 0; readings(now); } } };
  },
});

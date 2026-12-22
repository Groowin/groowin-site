import { SURFACES, contact, drag, factor, holding, press, sliding, within } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { FINISH, HOOK, SENSOR, START, createWorld } from "./world.mjs";
import { byId } from "../ортақ/flow.mjs";
import { plain } from "../ортақ/free-plot.mjs";
import { createFree } from "../ортақ/free-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const BLUE = "#1559a8", RED = "#b8280f", GREEN = "#17694a", TRACK = FINISH - START, POSE_NAMES = { flat: "Жатқызып", side: "Қырынан", wheels: "Дөңгелек" }, WINDOW = 12, HAND = 1.3;
const V = { surface: "wood", pose: "flat", load: 0, speed: 4, s: { x: 0, pull: 0, moving: false, force: 0 }, pulling: false, held: false, grab: 0, target: 0, points: [], noise: 0, shift: 0 }, sound = createSound();
let world, clock = 0; const slide = () => sliding(V.surface, V.pose, V.load), hold = () => holding(V.surface, V.pose, V.load), N = (v) => `${plain(v)}\u00a0Н`, title = () => `${SURFACES[V.surface].name.toLowerCase()}, ${POSE_NAMES[V.pose].toLowerCase()}, ${V.load + 2}\u00a0кг`;
const keep = () => { if (V.points.length > 20) { const from = V.points[0][0]; ui.keep({ name: title(), points: V.points.map(([t, f]) => [t - from, f]) }); } };
/* Жаңа өлшеу: білеуше басына қайтады, бұрынғы сызық графикте қалады */
function rewind(change = {}) { keep(); Object.assign(V, { s: { x: 0, pull: 0, moving: false, force: 0 }, pulling: false, held: false, target: 0, points: [] }, change); ui.F.run = 0; }
function fresh() { rewind(); ui.clear(); }
const change = (next) => { rewind(next); if (next.load !== undefined) sound.iron(); else sound.swap(); };
/* Авто: ағаш → жүк қосу → қырынан → резеңке → дөңгелек */
async function auto(a) { for (const step of [{ surface: "wood", pose: "flat", load: 0 }, { load: 2 }, { pose: "side" }, { pose: "flat", surface: "rubber" }, { pose: "wheels" }]) { change(step); ui.refresh(); await a.wait(1); V.speed = 8; V.pulling = true; ui.refresh(); await a.until(() => V.s.x > TRACK * 0.72 || V.s.pull > TRACK * 0.95); V.pulling = false; await a.wait(1.4); } }
function move(dt) {
  if (!dt) return; const { F } = ui, was = V.s.moving; let pull = V.s.pull; if (V.held) pull += within(V.target - pull, -HAND * dt, HAND * dt); else if (V.pulling) { pull += V.speed / 10 * dt; if (V.s.x >= TRACK - 0.02) { V.pulling = false; ui.refresh(); } } pull = Math.min(pull, V.s.x + 0.72 + TRACK - V.s.x);
  if (pull < V.s.pull) pull = Math.max(pull, V.s.x); const before = V.s.x, busy = V.held || V.pulling || V.s.moving; V.s = drag(V.s, pull, dt, slide(), hold()); if (V.s.x > TRACK) V.s = { ...V.s, x: TRACK, moving: false }; if (!was && V.s.moving && V.s.force > 1) sound.slip(); const step = V.s.x - before; V.shift += step * 26; V.noise += step; if (V.noise > 0.16) { V.noise = 0; if (V.pose === "wheels") sound.roll(); else sound.scrape(factor(V.surface, V.pose)); }
  if (busy) { F.run += dt; V.points.push([F.run, V.s.force]); if (V.points.length > 1500) V.points = V.points.filter((_, i) => i % 2 === 0 || i > 1200); }
}
function story() {
  const { s } = V, f = slide(), m = V.pose === "wheels" ? "домалау" : "сырғанау", mu = plain(factor(V.surface, V.pose), 2);
  if (!ui.F.live || (!V.points.length && !V.pulling)) return ["Білеуше тыныш тұр", "Датчикті ұстап оңға тарт не «Тарту» бас: датчик қанша күш керек екенін көрсетеді.", ""];
  if (s.x >= TRACK - 0.02) return ["Жолдың соңы", "Бетті, жүкті не қойылуын ауыстырсаң, білеуше басына қайтады. Бұрынғы өлшеу графикте қалады.", ""];
  if (s.moving) return [V.pose === "wheels" ? "Домалап барады" : "Сырғанап барады", V.pose === "wheels" ? `Үйкеліс небәрі ${N(f)}: домалау үйкелісі сырғанаудан әлдеқайда аз.` : `Үйкеліс күші ${mu} · ${N(press(V.load))} = ${N(f)}. Жүк көбейсе өседі, ал жылдамдық пен тіреу ауданына тәуелді емес.`, V.pose === "wheels" ? GREEN : RED];
  if (s.force > 0.05 && (V.held || V.pulling)) return ["Тартып жатыр, бірақ орнынан қозғалған жоқ", `Тыныштық үйкелісі тарту күшіне тең болып, ${N(s.force)}-ға өсті. Шегі – ${N(hold())}.`, BLUE];
  return ["Тоқтап тұр", `Соңғы өлшеу: ${m} үйкелісі ${N(f)}. Енді бір ғана нәрсені ауыстырып, қайта тарт та салыстыр.`, ""];
}
const ui = createFree({
  id: "friction", sound, auto, reset: fresh,
  panel: [
    { kind: "choice", id: "surface", label: "Беті", options: Object.fromEntries(Object.entries(SURFACES).map(([k, s]) => [k, s.name])), get: () => V.surface, set: (surface) => change({ surface }) },
    { kind: "choice", id: "pose", label: "Қойылуы", options: POSE_NAMES, get: () => V.pose, set: (pose) => change({ pose }) },
    { kind: "range", id: "weights", label: "Жүк", min: 0, max: 4, step: 1, get: () => V.load, set: (load) => change({ load }), show: (v) => `${v} кг` },
    { kind: "range", id: "speed", label: "Шығыр", min: 1, max: 15, step: 1, get: () => V.speed, set: (v) => { V.speed = v; }, show: (v) => `${v} см/с` },
    { kind: "push", id: "pull", label: "Шығыр", items: { tow: [() => (V.pulling ? "Тоқтату" : "Тарту"), () => { if (!V.pulling && V.s.x >= TRACK - 0.05) rewind(); V.pulling = !V.pulling; }] } },
  ],
  side: [{ kind: "plot", id: "chart", x: "t, с", y: "Тарту күші, Н" }, { kind: "lens", id: "lens", label: "Беттердің түйісуі, үлкейтілген" }, { kind: "facts", items: { f: ["Үйкеліс күші Fү", "#d8321c"], n: ["Қысым күші N", "#1668c4"], mu: ["μ = Fү : N"] } }],
  tips: [() => ({ el: ui.spot(START + V.s.pull + HOOK + SENSOR, world.hookY(), 0.1, 0.5), round: true, text: "Датчикті ұстап, оңға қарай баяу тарт." }), () => ({ el: byId("pose"), text: "Қойылуын не бетін ауыстырып, қайта тартып салыстыр." }), () => ({ el: byId("auto"), text: "Мұны бассаң, бүкіл тәжірибе өзі жүреді." }), () => ({ el: byId("view"), wide: true, text: "Бос жерді сүйресең, көрініс айналады." })],
});
const unit = () => world.screen(1, 0)[0] - world.screen(0, 0)[0], hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"), down(x, y) { sound.start(); if (!world.hand(x, y)) return false; ui.hands(); if (V.s.x >= TRACK - 0.05) rewind(); V.pulling = false; V.held = true; V.target = V.s.pull; V.grab = x - V.s.pull * unit(); ui.refresh(); return true; },
  drag(x) { V.target = within((x - V.grab) / unit(), 0, TRACK + 0.7); }, up() { V.held = false; ui.refresh(); },
};
/* Үлкейткіш: беттердің бұдырлары бір-біріне ілініп тұрады, май оларды ажыратады */
function zoom(cv) {
  const k = Math.min(2, devicePixelRatio), r = cv.getBoundingClientRect(), g = cv.getContext("2d"), w = r.width, h = r.height; if (!w) return; if (cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); } g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); const oil = V.surface === "oil", low = { wood: "#c79a63", rubber: "#33373b", steel: "#9fa9b1", oil: "#9fa9b1" }[V.surface];
  if (V.pose === "wheels") { const y = h * 0.74, R = h * 1.5, grad = g.createLinearGradient(0, 0, 0, y); grad.addColorStop(0, "#c9d0d6"); grad.addColorStop(1, "#7c868e"); g.fillStyle = low; g.fillRect(0, y, w, h); g.fillStyle = grad; g.beginPath(); g.arc(w / 2, y - R, R, 0, 7); g.fill(); g.strokeStyle = "#4d565e"; g.lineWidth = 3; for (let i = 0; i < 24; i++) { const a = V.s.x / 0.15 + i * 0.262; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * R * 0.9, y - R + Math.sin(a) * R * 0.9); g.lineTo(w / 2 + Math.cos(a) * R * 0.985, y - R + Math.sin(a) * R * 0.985); g.stroke(); } return; }
  const z = Math.max(1.6, h / 62), half = w / z / 2 + 2, c = contact(V.shift, half, oil ? 5 : 0), rough = V.surface === "rubber" ? 1.35 : V.surface === "steel" ? 0.7 : 1, X = (u) => w / 2 + u * z, Y = (v) => h * 0.56 - v * z * rough, body = (list, edge, color) => { g.fillStyle = color; g.beginPath(); g.moveTo(0, edge); c.us.forEach((u, i) => g.lineTo(X(u), Y(list[i]))); g.lineTo(w, edge); g.closePath(); g.fill(); g.strokeStyle = "#0005"; g.lineWidth = 1.5; g.stroke(); };
  if (oil) { g.fillStyle = "#e0b43c"; g.fillRect(0, 0, w, h); } body(c.up, -4, "#8f5f36"); body(c.low, h + 4, low); if (c.touch) { g.fillStyle = "#e0341c"; g.beginPath(); g.arc(X(c.touch[0]), Y(c.touch[1]), 5, 0, 7); g.fill(); }
}
function readings() {
  const { s } = V, f = s.moving ? slide() : Math.min(s.force, hold()), shown = Object.assign(world.W, { friction: s.force > 0.05 ? f : 0 }); ui.fact("f", N(shown.friction), shown.friction / 41); ui.fact("n", N(press(V.load)), press(V.load) / 60); ui.fact("mu", s.moving ? plain(factor(V.surface, V.pose), 2) : "–"); ui.clock(`${plain(ui.F.run)} с`); ui.say(...story());
  ui.plots.chart({ runs: [...ui.F.old, { points: V.points, color: BLUE }], xr: [0, WINDOW], yr: [0, Math.max(8, hold() * 1.25)], lines: [{ y: hold(), text: V.pose === "wheels" ? "" : "орнынан қозғалу шегі", color: RED }] }); zoom(ui.lenses.lens);
  const [a, b] = world.W.tips; ui.tag("f", world.screen(a[0] + 0.6, a[1] + 0.02, 0.3), s.force > 0.3 ? `F = ${N(s.force)}` : "", BLUE); ui.tag("u", world.screen(b[0] - 0.55, b[1] + 0.02, 0.62), f > 0.3 && s.force > 0.3 ? `Fү = ${N(f)}` : "", RED);
}
ui.start({ font: ["700 18px Geologica"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const span = ui.tick(dt); for (let left = span; left > 1e-6; left -= 1 / 120) move(Math.min(left, 1 / 120)); Object.assign(world.W, { x: V.s.x, pull: V.s.pull, force: V.s.force, surface: V.surface, pose: V.pose, load: V.load }); world.tick(dt); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

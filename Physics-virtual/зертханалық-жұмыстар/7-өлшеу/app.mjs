import { THINGS, TOOLS, mean, placedSize, reading, relative, screw, toolError, vernierLine } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { MM, createWorld } from "./world.mjs";
import { byId } from "../ортақ/flow.mjs";
import { plain } from "../ортақ/free-plot.mjs";
import { createFree } from "../ортақ/free-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const GOLD = "#8f5a00", GREEN = "#17694a", RED = "#ab2413", OPEN = 5, FAST = 16, SETTLE_S = 0.45, MANY = 10;
/* gap — тіректердің арасы, size — осы жолғы бұйымның тиетін өлшемі, plan — «Өлше» батырмасының қадамдары */
const V = { tool: "caliper", thing: "ring", gap: 30, size: 21.4, list: [], ready: true, held: false, grab: [], plan: "", hold: 0, noise: 0 }, sound = createSound();
let world, clock = 0; const T = () => TOOLS[V.tool], show = (v) => plain(v, T().digits), mm = (v, n = T().digits) => `${plain(v, n)}\u00a0мм`, touching = () => V.gap <= V.size + 1e-6, wideOpen = () => Math.min(T().max, THINGS[V.thing].d + OPEN);
const keep = () => { if (V.list.length > 1) ui.keep({ name: T().name.toLowerCase(), points: V.list.map((v, i) => [i + 1, v]) }); };
const settle = () => { V.size = placedSize(THINGS[V.thing].d, T().spread, Math.random); V.ready = true; };
function change(next) { if (next.thing) ui.F.old = []; else keep(); Object.assign(V, next, { list: [], plan: "", held: false, hold: 0 }); V.gap = wideOpen(); settle(); sound.swap(); ui.refresh(); }
const measure = () => { V.plan = touching() || V.gap < THINGS[V.thing].d + 2 ? "open" : "close"; };
/* Авто: бір моншақты үш аспаппен төрт реттен өлшейді */
async function auto(a) { change({ tool: "ruler", thing: "bead" }); for (const tool of ["ruler", "caliper", "micro"]) { if (tool !== V.tool) change({ tool }); await a.wait(0.8); for (let i = 1; i <= 4; i++) { measure(); await a.until(() => V.list.length >= i); await a.wait(i === 4 ? 2 : 0.5); } } }
function move(dt) {
  const was = V.gap; if (V.plan === "open") { V.gap = Math.min(wideOpen(), V.gap + FAST * dt); if (V.gap >= wideOpen()) V.plan = "close"; } else if (V.plan === "close") { const left = V.gap - V.size; V.gap = Math.max(V.size, V.gap - Math.max(1.2, Math.min(FAST, left * 5)) * dt); }
  if (V.gap > V.size + 1 && !V.ready) settle(); if (Math.abs(V.gap - was) > 1e-6) { V.noise += Math.abs(V.gap - was); if (V.noise > (V.tool === "micro" ? 0.5 : 1.6)) { V.noise = 0; if (V.tool === "micro") sound.ratchet(); else sound.slide(); } if (touching()) sound.touch(); }
  V.hold = touching() ? V.hold + dt : 0; if (V.ready && V.hold > SETTLE_S && V.list.length < MANY) { V.list = [...V.list, reading(V.gap, T().div)]; V.ready = false; V.plan = ""; if (V.list.length === 3) ui.done(); ui.refresh(); }
}
function story() {
  const e = toolError(T().div), n = V.list.length, bad = relative(e, THINGS[V.thing].d); if (!touching()) return n ? ["Тағы бір рет өлше", "Бұйымды қайта қысқанда ол сәл басқаша тұрады, сондықтан соңғы цифр өзгеруі мүмкін.", ""] : ["Бұйымды қысып өлше", V.tool === "micro" ? "Микрометрдің оң жақтағы барабанын солға қарай тарт." : "Оң жақтағы тіректі бұйымға тигенше солға тарт.", ""];
  if (n >= MANY) return ["Он өлшеу жиналды", `Орташа мәні ${mm(mean(V.list), T().digits + 1)}. Аспапты ауыстырып, шашырауын салыстыр.`, GREEN]; const last = V.list.at(-1) ?? reading(V.gap, T().div);
  if (bad > 5) return [`${show(last)} мм: бұл аспап дөрекі`, `Қателігі ±${mm(e, 1)}, яғни өлшемнің ${plain(bad, 0)}%-ы. Мұндай ұсақ бұйымға дәлірек аспап керек.`, RED];
  if (n > 1) return [`${show(last)} мм`, `${n} өлшеудің орташасы ${mm(mean(V.list), T().digits + 1)}. Бірнеше рет өлшеп, орташасын алсаң, кездейсоқ қателік азаяды.`, GREEN];
  return [`${show(last)} мм`, `Бөлік құны ${mm(T().div)}, сондықтан аспап қателігі ±${mm(e, T().digits + 1)}. Нәтиже: ${show(last)} ± ${mm(e, T().digits + 1)}.`, GOLD];
}
const ui = createFree({
  id: "measure", sound, auto, still: true, reset: () => { Object.assign(V, { tool: "caliper", thing: "ring", list: [], plan: "", held: false, hold: 0, gap: 30 }); ui.clear(); settle(); },
  panel: [{ kind: "choice", id: "tool", label: "Аспап", options: Object.fromEntries(Object.entries(TOOLS).map(([k, t]) => [k, t.name])), get: () => V.tool, set: (tool) => change({ tool }) }, { kind: "choice", id: "thing", label: "Бұйым", options: Object.fromEntries(Object.entries(THINGS).map(([k, t]) => [k, t.name])), get: () => V.thing, set: (thing) => change({ thing }) }, { kind: "push", id: "doit", label: "Қысып өлшеу", items: { measure: [() => (V.list.length ? "Тағы өлшеу" : "Өлшеу"), measure] } }],
  side: [{ kind: "plot", id: "chart", x: "өлшеу нөмірі", y: "Диаметрі, мм" }, { kind: "lens", id: "lens", label: "Шкаласы, лупамен" }, { kind: "facts", items: { div: ["Бөлік құны"], err: ["Қателігі", "#c98a1b"], avg: ["Орташасы"], rel: ["Салыстырмалы қателік", "#b8321f"] } }],
  tips: [() => ({ el: ui.spot(...world.grip(), 0.42), round: true, text: "Осы жерден ұстап, солға тарт: бұйымға тигенде өзі тоқтайды." }), () => ({ el: byId("tool"), text: "Бір бұйымды үш аспаппен өлшеп, графиктегі шашырауын салыстыр." }), () => ({ el: byId("auto"), text: "Мұны бассаң, бүкіл тәжірибе өзі жүреді." })],
});
const unit = () => world.screen(1, 1.5)[0] - world.screen(0, 1.5)[0], hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"), down(x, y) { sound.start(); if (!world.hand(x, y)) return false; ui.hands(); Object.assign(V, { held: true, plan: "", grab: [x, V.gap] }); return true; },
  drag(x) { const was = V.gap; V.gap = Math.min(T().max, Math.max(V.size, V.grab[1] + (x - V.grab[0]) / unit() / MM)); if (Math.floor(was) !== Math.floor(V.gap)) sound.slide(); if (was > V.size && touching()) sound.touch(); }, up() { V.held = false; ui.refresh(); },
};
/* Лупа: аспаптың нақты шкаласы, көрсетуі белгіленген */
function zoom(cv) {
  const q = Math.min(2, devicePixelRatio), r = cv.getBoundingClientRect(), g = cv.getContext("2d"), w = r.width, h = r.height; if (!w) return; if (cv.width !== Math.round(w * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); } g.setTransform(q, 0, 0, q, 0, 0); g.fillStyle = "#dfe3e5"; g.fillRect(0, 0, w, h); const ink = "#15191c", line = (x, y1, y2, c = ink, t = 1.8) => { g.strokeStyle = c; g.lineWidth = t; g.beginPath(); g.moveTo(x, y1); g.lineTo(x, y2); g.stroke(); }, word = (s, x, y, c = ink, z = h * 0.12) => { g.fillStyle = c; g.font = `700 ${z}px "Bitter",serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y); }, red = "#c4281a";
  if (V.tool === "ruler") { const k = w / 7, X = (v) => w / 2 + (v - V.gap) * k; for (let i = Math.max(0, Math.floor(V.gap - 4)); i < V.gap + 4; i++) { line(X(i), h * 0.62, h * (i % 5 ? 0.42 : 0.34)); if (i % 5 === 0) word(String(i), X(i), h * 0.24); } g.fillStyle = "#e09a3a"; g.fillRect(w / 2, h * 0.62, w, h); line(w / 2, h * 0.36, h, red, 2.4); line(0, 0, 0); }
  else if (V.tool === "caliper") { const k = w / 12, on = vernierLine(V.gap), g0 = reading(V.gap, 0.1), X = (v) => w * 0.13 + (v - g0) * k; for (let i = Math.max(0, Math.floor(g0 - 2)); i < g0 + 12; i++) { line(X(i), h * 0.5, h * (i % 5 ? 0.36 : 0.28), ink); if (i % 5 === 0) word(String(i), X(i), h * 0.2); } g.fillStyle = "#c9cfd3"; g.fillRect(0, h * 0.5, w, h); line(0, 0, 0); g.fillStyle = ink; g.fillRect(0, h * 0.5 - 0.7, w, 1.4); for (let i = 0; i <= 10; i++) line(w * 0.13 + i * 0.9 * k, h * 0.5, h * (i % 5 ? 0.62 : 0.68), i === on ? red : ink, i === on ? 3.2 : 1.8); line(X(g0 + on * 0.9), h * 0.34, h * 0.5, red, 3.2); word(String(on), w * 0.13 + on * 0.9 * k, h * 0.78, red, h * 0.15); }
  else { const s = screw(V.gap), k = w / 7, edge = w * 0.62, X = (v) => edge + (v - V.gap) * k, mid = h * 0.5, step = h / 11, drum = V.gap * 100 % 50; line(0, 0, 0); g.fillStyle = ink; g.fillRect(0, mid - 0.8, edge, 1.6); for (let i = Math.max(0, Math.floor((V.gap - 6) * 2)); i / 2 <= V.gap + 0.02; i++) { const up = i % 2 === 0; line(X(i / 2), mid, mid + (up ? -h * 0.14 : h * 0.12), i / 2 === s.half ? red : ink, i / 2 === s.half ? 3 : 1.8); if (up && i % 10 === 0) word(String(i / 2), X(i / 2), h * 0.26); } g.fillStyle = "#c2c9cd"; g.fillRect(edge, 0, w, h); line(edge, 0, h, ink, 1.6); for (let i = Math.floor(drum) - 6; i < drum + 7; i++) { const n = (i + 50) % 50, y = mid - (i - drum) * step, hit = n === s.drum; g.strokeStyle = hit ? red : ink; g.lineWidth = hit ? 3 : 1.6; g.beginPath(); g.moveTo(edge, y); g.lineTo(edge + (n % 5 ? 0.1 : 0.16) * w, y); g.stroke(); if (n % 5 === 0) word(String(n), edge + w * 0.24, y, hit ? red : ink); } }
}
function readings() {
  const t = T(), e = toolError(t.div), d = THINGS[V.thing].d, m = V.list.length ? mean(V.list) : 0; ui.say(...story()); ui.fact("div", mm(t.div)); ui.fact("err", `±${mm(e, t.digits + 1)}`, e / 0.5); ui.fact("avg", m ? mm(m, t.digits + 1) : "–"); ui.fact("rel", `${plain(relative(e, m || d), relative(e, m || d) < 1 ? 2 : 1)}%`, Math.min(1, relative(e, d) / 40));
  ui.plots.chart({ runs: [...ui.F.old, { points: V.list.map((v, i) => [i + 1, v]), color: GOLD }], xr: [0, MANY], yr: [Math.max(0, Math.floor(d) - 1), Math.floor(d) + 2], dots: V.list.map((y, i) => ({ x: i + 1, y, color: GOLD, r: 5 })), lines: m ? [{ y: m, text: "орташасы", color: GREEN }] : [] }); zoom(ui.lenses.lens);
}
ui.start({ font: ["700 18px Bitter"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { move(ui.tick(dt)); Object.assign(world.W, { tool: V.tool, thing: V.thing, gap: V.gap, text: show(reading(V.gap, T().div)) }); world.tick(dt); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

import { LONGEST, angle, between, boatAt, plus, polar, size, sumSize, trim } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { A_TONE, B_TONE, C_TONE, P_TONE, createWorld } from "./world.mjs";
import { byId } from "../ортақ/flow.mjs";
import { plain } from "../ортақ/free-plot.mjs";
import { createFree } from "../ортақ/free-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const START = { a: [400, 0], b: [300, 90] }, SPEED = 170;
/* a, b: [ұзындығы м, бағыты °]; s — қайықтың жүрген жолы */
const V = { a: START.a, b: START.b, view: "tri", s: 0, sail: false, held: "", noise: 0 }, sound = createSound(), M_ = (v) => `${plain(v, 0)}\u00a0м`;
let world, clock = 0; const vec = (k) => polar(...V[k]), other = (k) => (k === "a" ? "b" : "a"), arc = () => between(V.a[1], V.b[1]), dock = () => Object.assign(V, { s: 0, sail: false });
function turnTo(k, len, deg) { dock(); const d = (Math.round(deg) % 360 + 360) % 360; V[k] = [trim(len, d, vec(other(k))), d]; }
const sail = () => { V.view = "tri"; V.s = 0; V.sail = size(vec("a")) + size(vec("b")) > 0; };
/* Авто: 3-4-5 үшбұрышы, проекция, сосын екінші векторды айналдырып, қосындысының өзгеруін көрсетеді */
async function auto(a) {
  sail(); ui.refresh(); await a.until(() => !V.sail); await a.wait(2.4); V.view = "pro"; dock(); ui.refresh(); await a.wait(3); V.view = "tri"; ui.refresh(); await a.glide(90, 0, 3.4, (d) => { turnTo("b", 300, d); ui.refresh(); }); await a.wait(2); await a.glide(0, 180, 5, (d) => { turnTo("b", 300, d); ui.refresh(); }); await a.wait(2.4); await a.glide(180, 60, 3, (d) => { turnTo("b", 300, d); ui.refresh(); }); V.view = "par"; ui.refresh(); await a.wait(2);
}
function story() {
  const [la, lb] = [V.a[0], V.b[0]], c = size(plus(vec("a"), vec("b"))), d = arc();
  if (V.sail) return ["Қайық жүзіп барады", `Жүрген жолы ${M_(V.s)}, ал бастапқы нүктеден түзу қашықтығы ${M_(size(boatAt(vec("a"), vec("b"), V.s)))}. Жолдың бағыты жоқ, ол – скаляр.`, P_TONE];
  if (V.s > 0) return ["Қайық жетті", `Жүрген жолы ${M_(la + lb)}, орын ауыстыруы ${M_(c)}. Жол тек санмен, орын ауыстыру сан және бағытпен беріледі.`, P_TONE];
  if (!la || !lb) return ["Бір вектор ғана қалды", "Нөлдік векторды қосқанда қосынды өзгермейді.", ""];
  if (d < 1) return ["Бағыттары бірдей", `Модульдері қосылады: ${plain(la, 0)} + ${plain(lb, 0)} = ${M_(c)}. Қосынды осыдан үлкен бола алмайды.`, A_TONE];
  if (d > 179) return ["Бағыттары қарама-қарсы", `Модульдері азаяды: ${plain(Math.max(la, lb), 0)} − ${plain(Math.min(la, lb), 0)} = ${M_(c)}.`, C_TONE];
  if (V.view === "pro") { const [x, y] = plus(vec("a"), vec("b")); return ["Қосындының екі проекциясы", `Шығысқа ${M_(x)}, солтүстікке ${M_(y)}. Теріс сан кері бағытты білдіреді.`, P_TONE]; }
  if (V.view === "par") return ["Параллелограмм ережесі", `Екі вектор бір нүктеден басталады, қосындысы – диагональ: ${M_(c)}.`, C_TONE];
  return [d === 90 ? "Тік бұрышты үшбұрыш" : "Үшбұрыш ережесі", d === 90 ? `Пифагор теоремасы: √(${plain(la, 0)}² + ${plain(lb, 0)}²) = ${M_(c)}. Модульдерді жай қоссаң, ${M_(la + lb)} болар еді.` : `b векторы a-ның ұшынан басталады. Қосындысы ${M_(c)}, ал модульдерінің қосындысы ${M_(la + lb)}.`, C_TONE];
}
const slider = (k, i, label) => ({ kind: "range", id: `${k}${i ? "dir" : "len"}`, label, min: 0, max: i ? 359 : LONGEST, step: i ? 1 : 10, get: () => V[k][i], set: (v) => (i ? turnTo(k, V[k][0], v) : turnTo(k, v, V[k][1])), show: (v) => (i ? `${v}°` : `${v} м`) });
const ui = createFree({
  id: "vectors", sound, auto, still: true, reset: () => { Object.assign(V, START, { view: "tri", held: "" }); dock(); },
  panel: [{ kind: "choice", id: "rule", label: "Қосу жолы", options: { tri: "Үшбұрыш", par: "Параллелограмм", pro: "Проекция" }, get: () => V.view, set: (v) => { V.view = v; dock(); } }, slider("a", 0, "a модулі"), slider("a", 1, "a бағыты"), slider("b", 0, "b модулі"), slider("b", 1, "b бағыты"), { kind: "push", id: "boat", label: "Қайық", items: { sail: ["Жүзу", sail] } }],
  side: [{ kind: "plot", id: "chart", x: "a мен b арасындағы бұрыш, °", y: "Қосындының модулі, м" }, { kind: "facts", items: { path: ["Жол a + b (скаляр)", "#d06a00"], disp: ["Орын ауыстыру c (вектор)", C_TONE], dir: ["c бағыты"], proj: ["c проекциялары"] } }],
  tips: [() => ({ el: ui.spot(...world.spotAt(world.tipOf("b")), 0.26), round: true, text: "Көрсеткінің ұшындағы түймені ұстап, кез келген жаққа тарт." }), () => ({ el: byId("sail"), text: "Қайық жібер: жүрген жол мен орын ауыстырудың айырмасы көрінеді." }), () => ({ el: byId("rule"), text: "Қосындыны үш жолмен көруге болады." }), () => ({ el: byId("auto"), text: "Мұны бассаң, бүкіл тәжірибе өзі жүреді." })],
});
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"), down(x, y) { sound.start(); const k = world.hand(x, y); if (!k) return false; ui.hands(); dock(); V.held = k; return true; },
  drag(x, y) { const p = world.metres(x, y), k = V.held; if (!p || !k) return; const v = k === "b" && V.view !== "par" ? [p[0] - vec("a")[0], p[1] - vec("a")[1]] : p, was = V[k]; turnTo(k, size(v), size(v) > 5 ? angle(v) : was[1]); if (was[0] !== V[k][0]) sound.scratch(); ui.refresh(); }, up() { V.held = ""; ui.refresh(); },
};
function readings() {
  const a = vec("a"), b = vec("b"), c = plus(a, b), n = size(c), full = V.a[0] + V.b[0], moving = V.s > 0, at = moving ? boatAt(a, b, V.s) : c; ui.say(...story()); ui.fact("path", M_(moving ? V.s : full), (moving ? V.s : full) / 1000); ui.fact("disp", M_(size(at)), size(at) / 1000); ui.fact("dir", n > 1 ? `${plain(angle(c), 0)}°` : "–"); ui.fact("proj", `${plain(c[0], 0)}; ${M_(c[1])}`);
  ui.plots.chart({ runs: [{ points: Array.from({ length: 61 }, (_, i) => [i * 3, sumSize(V.a[0], V.b[0], i * 3)]), color: C_TONE }], xr: [0, 180], yr: [0, 1000], dots: [{ x: arc(), y: n, color: C_TONE, r: 7 }], lines: [{ y: full, text: "a + b", color: P_TONE }] });
  const tag = (id, p, text, tone, dx = 0, dy = 0) => { const [x, y] = world.screen(...world.spotAt(p)); ui.tag(id, [x + dx, y + dy], text, tone); }, mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], from = V.view !== "par" ? a : [0, 0], side = (v) => { const l = size(v) || 1; return [v[1] / l * 62, v[0] / l * 24]; }, turn = Math.sign(a[0] * b[1] - a[1] * b[0]) || 1, put = (id, v, base, tone, sign) => { const [dx, dy] = side(v); tag(id, mid(base, plus(base, v)), size(v) > 60 ? `${id} = ${M_(size(v))}` : "", tone, dx * sign, dy * sign); };
  put("a", a, [0, 0], A_TONE, turn); put("b", b, from, B_TONE, V.view !== "par" ? turn : -turn); const pro = V.view === "pro"; tag("cx", [c[0] / 2, -26], pro && Math.abs(c[0]) > 60 ? `cx = ${M_(c[0])}` : "", P_TONE, 0, 26); tag("cy", [-26, c[1] / 2], pro && Math.abs(c[1]) > 60 ? `cy = ${M_(c[1])}` : "", P_TONE, -52); if (pro) tag("a", [0, 0], ""); put("c", c, [0, 0], C_TONE, V.view === "tri" ? -turn : n > 0 ? 0.01 : 1);
}
ui.start({ font: ["700 18px Onest"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const span = ui.tick(dt); if (V.sail) { const end = V.a[0] + V.b[0]; V.s = Math.min(end, V.s + SPEED * span); V.noise += span; if (V.noise > 0.45) { V.noise = 0; sound.water(); } if (V.s >= end) { V.sail = false; sound.arrive(); ui.done(); } } Object.assign(world.W, { a: vec("a"), b: vec("b"), view: V.view, s: V.s, sail: V.sail }); world.tick(dt); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

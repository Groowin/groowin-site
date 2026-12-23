import { BEAT, LENGTH, V_MAX, WINDOW, average, blocked, clamp, path, step } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { createWorld, ropeAt } from "./world.mjs";
import { byId } from "../ортақ/flow.mjs";
import { plain } from "../ортақ/free-plot.mjs";
import { createFree } from "../ортақ/free-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
/* v — берілген жылдамдық, now — қазіргі шын жылдамдық, track/pace — графиктер, marks — әр 5 с сайынғы орны */
const RED = "#c7291f", BLUE = "#1b5e9c", V = { v: 3, now: 0, s: 0, t: 0, over: false, held: false, want: 0, grab: [], track: [[0, 0]], pace: [], marks: [], hum: 0, still: 0 }, sound = createSound(), OLD = [];
let world, clock = 0, runs = 0; const ms = (v, n = 1) => `${plain(v, n).replace(/,0$/, "")}\u00a0м/с`;
function rewind() { if (V.track.length > 20) { runs += 1; const name = `${runs}-сапар`; ui.keep({ name, points: V.track }); OLD.push({ name, points: V.pace }); OLD.splice(0, OLD.length - 3); } Object.assign(V, { s: 0, t: 0, now: 0, over: false, held: false, track: [[0, 0]], pace: [], marks: [], still: 0 }); }
const give = (v) => { if (V.over) rewind(); V.v = v; V.still = 0; };
/* Авто: баяу, тез, сосын аялдамасы бар сапар */
async function auto(a) { const go = async (legs) => { rewind(); for (const [v, until] of legs) { V.v = v; ui.refresh(); await a.until(until); } await a.wait(1.2); }; const top = () => V.s >= LENGTH; await go([[2, () => V.s >= 40]]); await go([[5, top]]); await go([[4, () => V.t >= 8], [0, () => V.t >= 14], [-3, () => V.t >= 20], [6, top]]); }
function move(dt) {
  if (!dt || V.over) return; const was = V.s; V.s = V.held ? clamp(was + clamp((V.want - was) * Math.min(1, dt * 5), -V_MAX * 1.5 * dt, V_MAX * 1.5 * dt), 0, LENGTH) : step(was, V.v, dt); const now = (V.s - was) / dt; V.now += (now - V.now) * (V.held ? 0.07 : 1); if (!V.held && blocked(V.s, V.v)) { V.now = 0; if (!V.still) { sound.dock(); ui.done(); ui.refresh(); } V.still = 1; return; } V.still = 0;
  if (!V.held && !V.v && V.t === 0) return; V.t += dt; ui.F.run = V.t; V.track.push([V.t, V.s]); V.pace.push([V.t, V.now]); if (V.t >= V.marks.length * BEAT) { V.marks.push(V.s); if (V.marks.length > 1) sound.beat(); } V.hum += dt; if (V.hum > 0.7 && Math.abs(V.now) > 0.2) { V.hum = 0; sound.hum(Math.abs(V.now)); } if (V.t >= WINDOW) { V.over = true; V.held = false; V.now = 0; ui.done(); ui.refresh(); }
}
function story() {
  if (V.held) return ["Кабинаны қолыңмен жүргізіп тұрсың", "Тезірек сүйресең, s(t) сызығы тігірек шығады. Тоқтатсаң, көлденең болады.", ""]; if (V.over) return ["40 секунд өтті", `Кабина ${plain(path(V.track), 0)} м жол жүрді: орташа жылдамдығы ${ms(average(V.track), 1)}.`, BLUE]; if (V.still) return [V.s > 0 ? "Жоғарғы станцияға жетті" : "Төменгі станцияға келді", `${plain(path(V.track), 0)} м жолды ${plain(V.t)} с-та жүрді. Орташа жылдамдығы: s : t = ${ms(average(V.track), 1)}.`, BLUE];
  if (!V.t) return ["Кабина төменгі станцияда тұр", "Кабинаны арқан бойымен қолыңмен сүйре немесе жылдамдығын беріп жүргіз.", ""]; if (V.v === 0) return ["Кабина аялдап тұр", "Уақыт өтіп жатыр, ал орны өзгермейді: s(t) сызығы көлденең, v = 0.", BLUE];
  return V.v > 0 ? [`Бірқалыпты қозғалыс: ${ms(V.v)}`, `Әр секундта ${plain(V.v).replace(/,0$/, "")} м жүреді. Сары белгілер 5 с сайын қойылады: аралары бірдей.`, RED] : [`Кері қайтып барады: ${ms(V.v)}`, "Станцияға жақындап келеді, сондықтан s(t) сызығы төмен түседі.", RED];
}
const ui = createFree({
  id: "speed", sound, auto, speeds: [1, 2, 4], speed: 2, reset: () => { V.track = [[0, 0]]; rewind(); V.v = 3; OLD.length = 0; ui.F.old = []; runs = 0; },
  panel: [{ kind: "range", id: "velocity", label: "Кабина жылдамдығы v", min: -V_MAX, max: V_MAX, step: 0.5, get: () => V.v, set: give, show: ms }, { kind: "push", id: "motion", label: "Кабина", items: { halt: ["Аялдату", () => give(0)], back: ["Кері жүргізу", () => give(-Math.abs(V.v || 3))], next: ["Жаңа сапар", () => { rewind(); if (V.v <= 0) V.v = 3; }] } }],
  side: [{ kind: "plot", id: "way", x: "t, с", y: "Станциядан қашықтығы s, м" }, { kind: "plot", id: "rate", x: "t, с", y: "Жылдамдығы v, м/с" }, { kind: "facts", items: { v: ["Қазіргі жылдамдығы", RED], s: ["Жүрген жолы", BLUE], mean: ["Орташа жылдамдығы"] } }],
  tips: [() => { const [x, y] = ropeAt(V.s); return { el: ui.spot(x, y - 0.85, 0.4, 0.8), round: true, text: "Кабинаны ұстап, арқан бойымен сүйре." }; }, () => ({ el: byId("velocity"), text: "Немесе жылдамдығын осы жерден бер." }), () => ({ el: byId("pause"), text: "Осы түйме қозғалысты бастайды." }), () => ({ el: byId("auto"), text: "Мұны бассаң, бүкіл тәжірибе өзі жүреді." })],
});
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"), down(x, y) { sound.start(); if (!world.hand(x, y)) return false; ui.hands(); if (V.over) rewind(); Object.assign(V, { held: true, want: V.s, grab: [x, V.s], still: 0 }); return true; },
  drag(x) { const a = world.screen(...ropeAt(0))[0], b = world.screen(...ropeAt(LENGTH))[0]; V.want = clamp(V.grab[1] + (x - V.grab[0]) * LENGTH / (b - a), 0, LENGTH); }, up() { V.held = false; V.v = 0; V.now = 0; ui.refresh(); },
};
function readings() {
  const way = path(V.track), show = V.held || V.t ? V.now : 0; ui.say(...story()); ui.clock(`${plain(V.t)} с`); ui.fact("v", ms(show), Math.abs(show) / V_MAX); ui.fact("s", `${plain(way, 0)}\u00a0м`, way / LENGTH); ui.fact("mean", V.t ? ms(average(V.track)) : "–"); if (!ui.F.old.length) OLD.length = 0;
  ui.plots.way({ runs: [...ui.F.old, { points: V.track, color: BLUE }], xr: [0, WINDOW], yr: [0, LENGTH], dots: V.marks.map((s, i) => ({ x: i * BEAT, y: s, r: 4.5, color: "#e59a00" })) }); ui.plots.rate({ runs: [...OLD.map((r) => ({ points: r.points, ghost: true, name: "" })), { points: V.pace, color: RED }], xr: [0, WINDOW], yr: [-V_MAX, V_MAX], lines: [{ y: 0, text: "", color: "#8b98a4" }] });
  const [x, y] = ropeAt(V.s), at = world.screen(x + show * 0.15, y - 2.02 + show * 0.03, 0.5); ui.tag("v", at, Math.abs(show) > 0.05 ? `v = ${ms(show)}` : "", RED);
}
ui.start({ font: ["700 18px Fira Sans"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const span = ui.tick(dt); for (let left = span; left > 1e-6; left -= 1 / 40) move(Math.min(left, 1 / 40)); Object.assign(world.W, { s: V.s, v: V.t || V.held ? V.now : 0, beats: V.marks }); world.tick(dt); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

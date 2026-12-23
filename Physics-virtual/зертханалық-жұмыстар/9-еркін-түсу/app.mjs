import { BEAT, LOW, PLACES, TOP, beats, clamp, fallTime, fallen, featherFallen, featherSpeed, featherTime, speedAt } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { BALL_X, M1, createWorld } from "./world.mjs";
import { byId } from "../ортақ/flow.mjs";
import { plain } from "../ортақ/free-plot.mjs";
import { createFree } from "../ортақ/free-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
/* h — бастапқы биіктік, t — жіберілгеннен бергі уақыт, falling — түсіп барады, down — шар жерге тиді */
const RED = "#b3261a", BLUE = "#23639b", V = { place: "air", h: 40, t: 0, falling: false, over: false, down: false, held: false, grab: [], seen: 0 }, sound = createSound(), OLD_PACE = [], SPAN = 9, POINTS = 50;
let world, clock = 0; const at = () => PLACES[V.place], tBall = () => fallTime(at().g, V.h), tFeather = () => featherTime(at().g, V.h, at().limit), sec = (v) => `${plain(v, 2)}\u00a0с`, name = () => `${at().name}, ${plain(V.h, 0)} м`;
const line = (f, end) => { const n = Math.min(V.t, end); return V.t ? Array.from({ length: POINTS + 1 }, (_, i) => [n * i / POINTS, f(n * i / POINTS)]) : []; }, height = () => line((t) => V.h - fallen(at().g, V.h, t), tBall()), pace = () => line((t) => at().g * t, tBall());
function ready() { if (V.t > 0.3) { ui.keep({ name: name(), points: height() }); const i = OLD_PACE.findIndex((r) => r.name === name()); if (i >= 0) OLD_PACE.splice(i, 1); OLD_PACE.push({ name: name(), points: pace() }); OLD_PACE.splice(0, OLD_PACE.length - 3); } Object.assign(V, { t: 0, falling: false, over: false, down: false, seen: 0 }); }
function drop() { ready(); V.falling = true; ui.F.live = true; ui.F.paused = false; sound.loose(); }
function travel(place) { ready(); V.place = place; sound.calm(place === "mars" || place === "moon"); sound.swap(); }
/* Авто: ауада, ауасыз, Марста, Айда бірдей биіктіктен */
async function auto(a) { V.h = TOP; for (const place of ["air", "vacuum", "mars", "moon"]) { travel(place); ui.refresh(); await a.wait(1); drop(); ui.refresh(); await a.until(() => V.over); await a.wait(1.4); } }
function move(dt) {
  if (!V.falling || V.over || !dt) return; const end = Math.max(tBall(), tFeather()); V.t = Math.min(V.t + dt, end); const n = Math.floor(Math.min(V.t, tBall()) / BEAT + 1e-6); if (n > V.seen) { V.seen = n; sound.tick(); } if (!V.down && V.t >= tBall() - 1e-9) { V.down = true; sound.thud(at().g * tBall()); } if (V.t >= end - 1e-9) { V.over = true; ui.done(); ui.refresh(); }
}
function story() {
  const { g, limit } = at(), hit = `${plain(g * tBall(), 1)} м/с`; if (V.held) return [`Биіктігі ${plain(V.h, 0)} м`, "Қолыңды жіберсең, шар мен қауырсын бірге түседі.", ""]; if (!V.falling) return [`${at().name}: g = ${plain(g)} м/с²`, limit ? "Болат шар мен қауырсынды көтеріп, жіберіп көр. Мұнда ауа бар." : "Мұнда ауа кедергісі жоқ. Шар мен қауырсынды бірге жібер.", ""];
  if (V.over) return limit ? [`Шар ${sec(tBall())}, қауырсын ${sec(tFeather())}`, "Қауырсынды ауа тежеді. Ауаны алып тастап, қайта жібер.", BLUE] : [`Екеуі бірге түсті: ${sec(tBall())}`, `Еркін түсу массаға байланысты емес. h = g·t² : 2 = ${plain(V.h, 0)} м, жерге ${hit} жылдамдықпен тиді.`, RED];
  if (V.down) return ["Шар жерге жетті, қауырсын әлі ауада", `Қауырсынның жылдамдығы тұрақталды: ${plain(limit)} м/с. Ауырлық күші мен ауа кедергісі теңесті.`, BLUE]; return ["Еркін түсіп барады", `Жылдамдығы әр секунд сайын ${plain(g)} м/с-қа артады. Сары іздер – әр 0,5 с сайынғы орны.`, RED];
}
const ui = createFree({
  id: "fall", sound, auto, speeds: [0.25, 0.5, 1, 2], speed: 1, reset: () => { V.t = 0; Object.assign(V, { place: "air", h: TOP, held: false }); ready(); sound.calm(false); OLD_PACE.length = 0; ui.F.old = []; },
  panel: [{ kind: "choice", id: "planet", label: "Қай жерде", options: Object.fromEntries(Object.entries(PLACES).map(([k, p]) => [k, p.name])), get: () => V.place, set: travel }, { kind: "range", id: "from", label: "Биіктігі h", min: LOW, max: TOP, step: 1, get: () => Math.round(V.h), set: (h) => { ready(); V.h = h; }, show: () => `${plain(V.h, 0)}\u00a0м` }, { kind: "push", id: "bodies", label: "Шар мен қауырсын", items: { drop: ["Жіберу", drop], lift: ["Қайта көтеру", ready] } }],
  side: [{ kind: "plot", id: "way", x: "t, с", y: "Биіктігі h, м" }, { kind: "plot", id: "rate", x: "t, с", y: "Жылдамдығы v, м/с" }, { kind: "facts", items: { g: ["Еркін түсу үдеуі g", BLUE], v: ["Шардың жылдамдығы", RED], fallen: ["Түскен жолы"] } }],
  tips: [() => ({ el: ui.spot(BALL_X + 0.4, V.h * M1 + 0.3, 0, 0.9), round: true, text: "Шарды ұстап, жоғары-төмен жылжыт. Жіберсең, түседі." }), () => ({ el: byId("planet"), text: "Ауасыз жерде, Марста, Айда қалай түсетінін көр." }), () => ({ el: byId("speed"), text: "Уақытты баяулатып, анығырақ көруге болады." }), () => ({ el: byId("auto"), text: "Мұны бассаң, бүкіл тәжірибе өзі жүреді." })],
});
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "ns-resize" : "grab"), down(x, y) { sound.start(); if (!world.hand(x, y)) return false; ui.hands(); ready(); Object.assign(V, { held: true, grab: [y, V.h] }); return true; },
  drag(x, y) { const k = Math.abs(world.screen(0, 1)[1] - world.screen(0, 0)[1]) * M1; V.h = clamp(V.grab[1] - (y - V.grab[0]) / k, LOW, TOP); ui.refresh(); }, up() { V.held = false; V.h = Math.round(V.h); drop(); ui.refresh(); },
};
function readings() {
  const { g, limit } = at(), v = V.falling ? speedAt(g, V.h, V.t) : 0; ui.say(...story()); ui.clock(sec(V.t)); ui.fact("g", `${plain(g)}\u00a0м/с²`, g / 10); ui.fact("v", `${plain(v)}\u00a0м/с`, v / 28); ui.fact("fallen", `${plain(V.falling ? fallen(g, V.h, V.t) : 0)}\u00a0м`); if (!ui.F.old.length) OLD_PACE.length = 0;
  const soft = limit && V.t ? [{ dash: true, color: BLUE, points: line((t) => V.h - featherFallen(g, V.h, t, limit), tFeather()) }] : [], softPace = limit && V.t ? [{ dash: true, color: BLUE, points: line((t) => featherSpeed(g, V.h, t, limit), tFeather()) }] : [];
  ui.plots.way({ runs: [...ui.F.old, ...soft, { points: height(), color: RED }], xr: [0, SPAN], yr: [0, TOP], dots: V.falling ? beats(g, V.h, V.t).map((y, i) => ({ x: i * BEAT, y, r: 4.5, color: "#e0781a" })) : [] }); ui.plots.rate({ runs: [...OLD_PACE.map((r) => ({ points: r.points, ghost: true, name: "" })), ...softPace, { points: pace(), color: RED }], xr: [0, SPAN], yr: [0, 30] });
  const y = V.h - (V.falling ? fallen(g, V.h, V.t) : 0), p = world.screen(BALL_X, y * M1 + 0.17, 0); ui.tag("v", [p[0] - 62, p[1]], v > 0.3 ? `v = ${plain(v)} м/с` : "", RED);
}
ui.start({ font: ["700 18px PT Sans"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { move(ui.tick(dt)); const { g, limit } = at(), t = V.falling ? V.t : 0; Object.assign(world.W, { place: V.place, rail: V.h, y: V.h - fallen(g, V.h, t), fy: V.h - featherFallen(g, V.h, t, limit), t, v: speedAt(g, V.h, t), drift: Boolean(limit) && t > 0.5 && t < tFeather(), marks: V.falling ? beats(g, V.h, t) : [] }); world.tick(dt); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

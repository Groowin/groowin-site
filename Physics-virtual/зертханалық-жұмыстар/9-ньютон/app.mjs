import { F_MAX, GROUND, M_MAX, PLATE, SLED, V_MAX, accel, clamp, drag, step } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { SLED_X, TUG_X, createWorld } from "./world.mjs";
import { byId } from "../ортақ/flow.mjs";
import { plain } from "../ортақ/free-plot.mjs";
import { createFree } from "../ортақ/free-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
/* s — шананың жолы мен жылдамдығы, f — күш, full — тартқыш ең үлкен жылдамдығына жетті */
const RED = "#c8241b", BLUE = "#1660c4", BROWN = "#8a5a12", REACH = 0.021, WINDOW = 20, N = { s: { x: 0, v: 0 }, f: 0, m: 40, ground: "ice", t: 0, line: [], held: false, from: [0, 0], full: false, beat: 0 }, sound = createSound();
let world, clock = 0; const rub = () => GROUND[N.ground].rub, name = () => `${plain(N.top || N.f, 0)} Н, ${N.m} кг`, now = () => accel(N.s.v, N.f, N.m, rub());
function again() { if (N.t > 1 && N.s.x > 0.5) { ui.keep({ name: `${name()}${N.ground === "snow" ? ", қар" : ""}`, points: N.line.filter(([t]) => t <= WINDOW) }); sound.halt(); } Object.assign(N, { s: { x: 0, v: 0 }, t: 0, line: [], full: false, top: N.f }); }
function pull(f) { N.f = f; N.full = false; N.top = Math.max(N.top || 0, f); }
/* Авто: 2-заң (екі масса), 1-заң (күшті алып тастау), сосын қар */
async function auto(a) {
  const show = (change) => { Object.assign(N, change); ui.refresh(); }, tow = async (f, sec) => { await a.glide(0, f, 0.6, (v) => { pull(Math.round(v)); ui.refresh(); }); await a.wait(sec); }, free = async (sec) => { pull(0); ui.refresh(); await a.wait(sec); };
  show({ m: 20 }); await a.wait(1); await tow(40, 4); await free(4); again(); show({ m: 80 }); sound.load(); await a.wait(1); await tow(40, 7); await free(2.5); again(); show({ ground: "snow", m: 20 }); await a.wait(1); await tow(40, 5); await free(1); await a.until(() => N.s.v === 0); await a.wait(1.5);
}
function move(dt) {
  if (!dt) return; N.s = step(N.s, dt, N.f, N.m, rub()); if (N.s.v >= V_MAX && N.f && !N.held && !N.full) { N.full = true; N.f = rub() * N.m; ui.refresh(); } if (N.s.v > 0 || N.f > 0 || N.t > 0) { N.t += dt; if (!N.line.length || N.t - N.line.at(-1)[0] > 0.08) N.line.push([N.t, N.s.v]); if (N.line[0][0] < N.t - WINDOW - 1) N.line.shift(); } N.beat += dt; if (N.beat > 0.14) { N.beat = 0; if (N.s.v > 0.2) sound.slide(N.s.v, N.ground === "snow"); if (N.f > 0) sound.motor(N.f); }
}
function story() {
  const a = now(), v = N.s.v, fr = drag(v, N.f, N.m, rub()); if (N.full) return [`Тартқыштың ең үлкен жылдамдығы: ${V_MAX} м/с`, "Енді қосынды күш нөлге тең, жылдамдық өзгермейді. «Тоқтату» түймесін басып, қайта баста.", ""];
  if (!N.f && !v) return ["Шана тыныштықта тұр", "Күш әрекет етпесе, дене өздігінен қозғалмайды. Тартқышты ұстап, оңға қарай тарт.", ""]; if (!N.f) return rub() ? ["Қардың үйкелісі шананы тежейді", `Тежейтін күш ${plain(fr, 0)} Н, үдеуі ${plain(a, 2)} м/с².`, BROWN] : ["1-заң: күш жоқ, бірақ шана тоқтамайды", `Мұзда үйкеліс жоқтың қасы: жылдамдығы ${plain(v)} м/с болып сақталады.`, ""];
  if (!v && a <= 0) return ["Шана орнынан қозғалмайды", `Үйкеліс күші ${plain(rub() * N.m, 0)} Н-ға дейін жетеді. Одан үлкен күшпен тарт.`, BROWN]; return [rub() ? `2-заң: a = (F – Fүйк) : m = ${plain(a, 2)} м/с²` : `2-заң: a = F : m = ${plain(a, 2)} м/с²`, `3-заң: екі динамометр де ${plain(N.f, 0)} Н көрсетеді. Арқан шана мен тартқышты тең күшпен қарама-қарсы тартады.`, RED];
}
const ui = createFree({
  id: "newton", sound, auto, speeds: [0.5, 1, 2], speed: 1, reset: () => Object.assign(N, { s: { x: 0, v: 0 }, f: 0, top: 0, m: 40, ground: "ice", t: 0, line: [], held: false, full: false }),
  panel: [{ kind: "range", id: "force", label: "Күш F", min: 0, max: F_MAX, step: 5, get: () => Math.round(N.f), set: pull, show: (v) => `${v}\u00a0Н` }, { kind: "range", id: "mass", label: "Масса m", min: SLED, max: M_MAX, step: PLATE, get: () => N.m, set: (m) => { if (m !== N.m) sound.load(); N.m = m; N.full = false; }, show: (v) => `${v}\u00a0кг` }, { kind: "choice", id: "ground", label: "Табаны астында", options: { ice: "Мұз", snow: "Қар" }, get: () => N.ground, set: (v) => { N.ground = v; N.full = false; } }, { kind: "push", id: "sled", label: "Шана", items: { stop: ["Тоқтату", () => { again(); pull(0); N.top = 0; }] } }],
  side: [{ kind: "plot", id: "pace", x: "t, с", y: "Жылдамдығы v, м/с" }, { kind: "plot", id: "law", x: "F, Н", y: "Үдеуі a, м/с²" }, { kind: "facts", items: { f: ["Шанаға түсетін күш F", RED], back: ["Тартқышқа түсетін күш", BLUE], rub: ["Үйкеліс күші", BROWN] } }],
  tips: [() => ({ el: ui.spot(world.W.tug + 0.35, 0.65, 0, 0.95), round: true, text: "Тартқышты ұстап, оңға қарай тарт. Жіберсең, күш жоғалады." }), () => ({ el: byId("mass"), text: "Шанаға жүк қосып, үдеуін салыстыр." }), () => ({ el: byId("ground"), text: "Мұз бен қарда қалай тоқтайтынын көр." }), () => ({ el: byId("stop"), text: "Осы түйме шананы бастапқы орнына қайтарады. Графигі қалады." }), () => ({ el: byId("auto"), text: "Мұны бассаң, бүкіл тәжірибе өзі жүреді." })],
});
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "ew-resize" : "grab"), down(x, y) { sound.start(); if (!world.hand(x, y)) return false; ui.hands(); Object.assign(N, { held: true, from: [x, N.f] }); return true; },
  drag(x) { const k = Math.abs(world.screen(1, 0)[0] - world.screen(0, 0)[0]); pull(Math.round(clamp(N.from[1] + (x - N.from[0]) / k / REACH, 0, F_MAX))); ui.refresh(); }, up() { N.held = false; pull(0); ui.refresh(); },
};
const law = (m) => { const least = Math.min(F_MAX, rub() * m); return [[0, 0], [least, 0], [F_MAX, Math.max(0, F_MAX - rub() * m) / m]]; };
function readings() {
  const a = now(), fr = drag(N.s.v, N.f, N.m, rub()), start = Math.max(0, N.t - WINDOW); ui.say(...story()); ui.clock(`${plain(N.t)}\u00a0с`); ui.fact("f", `${plain(N.f, 0)}\u00a0Н`, N.f / F_MAX); ui.fact("back", `${plain(N.f, 0)}\u00a0Н`, N.f / F_MAX); ui.fact("rub", `${plain(fr, 0)}\u00a0Н`, fr / F_MAX);
  ui.plots.pace({ runs: [...(start ? [] : ui.F.old), { points: N.line.filter(([t]) => t >= start), color: RED }], xr: [start, start + WINDOW], yr: [0, V_MAX] }); ui.plots.law({ runs: [...[20, 40, 80].filter((m) => m !== N.m).map((m) => ({ points: law(m), ghost: true, name: `${m} кг` })), { points: law(N.m), color: BLUE, open: true, name: `${N.m} кг` }], xr: [0, F_MAX], yr: [0, 3], dots: N.f ? [{ x: N.f, y: Math.max(0, a), r: 7, color: RED }] : [] });
  ui.tag("f", world.screen(SLED_X + 1.06 + N.f * 0.013, 1.32, 0.3), N.f > 3 ? "F" : "", RED); ui.tag("back", world.screen(world.W.tug - 0.82 - N.f * 0.013, 1.32, 0.3), N.f > 3 ? "F′" : "", BLUE); ui.tag("v", world.screen(SLED_X - 0.15, 1.98, 0), `${N.m} кг, v = ${plain(N.s.v)} м/с`);
}
ui.start({ font: ["700 18px Nunito"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const q = ui.tick(dt); move(q); const to = TUG_X + N.f * 0.012; Object.assign(world.W, { x: N.s.x, v: q ? N.s.v * ui.F.speed : 0, f: N.f, rub: drag(N.s.v, N.f, N.m, rub()), m: N.m, ground: N.ground, tug: world.W.tug + (to - world.W.tug) * Math.min(1, dt * 10) }); world.tick(dt); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

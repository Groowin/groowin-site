import { NU, R, clamp, drop, omega, period, point, pull, speed, tangent, turnBetween } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { HUB, M1, createWorld } from "./world.mjs";
import { byId } from "../ортақ/flow.mjs";
import { plain } from "../ортақ/free-plot.mjs";
import { createFree } from "../ортақ/free-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
/* nu — қазіргі жиілік, goal — таңдалған жиілік, dir — айналу бағыты, line — y(t) жазбасы */
const RED = "#c81f17", BLUE = "#1660c4", GOLD = "#a86400", V_LONG = 0.52, A_LONG = 0.036, WINDOW = 4, sound = createSound(), C = { r: 0.25, nu: 0, goal: 0.5, dir: 1, angle: 0.8, t: 0, held: "", was: [0, 0], line: [], drip: null, path: [], ticks: 0 };
let world, clock = 0; const cm = (r) => `${plain(r * 100, 0)}\u00a0см`, hz = (v) => `${plain(v, 2)}\u00a0Гц`, mps = (v) => `${plain(v, 2)}\u00a0м/с`;
function splash() { if (C.nu < 0.05) return; const [x, y] = point(C.angle, C.r), [a, b] = tangent(C.angle, C.dir), v = speed(C.nu, C.r); Object.assign(C, { drip: { x, y, vx: a * v, vy: b * v, t: 0 }, path: [] }); sound.splash(); }
/* Авто: жиілігін, сосын радиусын өзгертеді, соңында тамшы үзіледі */
async function auto(a) {
  const nu = (to, sec) => a.glide(C.goal, to, sec, (v) => { C.goal = v; ui.refresh(); }), r = (to, sec) => a.glide(C.r, to, sec, (v) => { C.r = v; ui.refresh(); }); await a.wait(4); await nu(1, 1.5); await a.wait(3); await nu(2, 1.5); await a.wait(3); await nu(1, 1.5); await r(0.1, 2); await a.wait(2.5); await r(0.3, 2.5); await a.wait(2); await a.until(() => Math.abs(turnBetween(C.angle, -0.5)) < 0.2); splash(); await a.wait(3);
}
function move(dt) {
  if (!dt || C.held) return; C.nu += clamp(C.goal - C.nu, -dt * 1.6, dt * 1.6); C.angle += omega(C.nu) * C.dir * dt; C.t += dt; C.line.push([C.t, Math.sin(C.angle) * C.r * 100]); while (C.line.length > 2 && C.line[0][0] < C.t - WINDOW) C.line.shift(); const n = Math.floor(C.angle / (2 * Math.PI)); if (n !== C.ticks) { C.ticks = n; if (C.nu > 0.05) sound.lap(); }
  if (C.drip) { C.drip.t += dt; const p = drop(C.drip, C.drip.t); if (!C.path.length || C.drip.t > C.path.length * 0.022) C.path.push(p); if (HUB[1] + p[1] * M1 < 0.05 || C.drip.t > 2) C.drip.over = true; }
}
function story() {
  if (C.held === "bead") return [`Радиусы ${cm(C.r)}`, "Моншақты осьтен алыстатсаң, бір айналымда ұзағырақ жол жүреді.", RED]; if (C.held) return ["Доңғалақты қолыңмен айналдырып тұрсың", "Неғұрлым тез сермеп жіберсең, жиілігі соғұрлым үлкен болады.", ""]; if (C.nu < 0.02) return ["Доңғалақ тоқтап тұр", "Доңғалақты қолыңмен айналдыр не жиілігін таңда.", ""];
  if (C.drip) return ["Тамшы жанаманың бойымен ұшып шықты", "Жылдамдық әр нүктеде жанамамен бағытталған: ақ сызық. Сосын тамшыны ауырлық күші төмен иеді.", BLUE]; return [`Бір айналымға ${plain(period(C.nu), 2)} с кетеді`, "Жылдамдықтың шамасы өзгермейді, бағыты үздіксіз өзгереді. Сондықтан центрге бағытталған үдеу бар.", GOLD];
}
const ui = createFree({
  id: "circle", sound, auto, speeds: [0.1, 0.25, 0.5, 1], speed: 0.5, reset: () => Object.assign(C, { r: 0.25, nu: 0.5, goal: 0.5, dir: 1, angle: 0.8, t: 0, held: "", line: [], drip: null, path: [], ticks: 0 }),
  panel: [{ kind: "range", id: "often", label: "Жиілігі ν", min: NU.min, max: NU.max, step: 0.05, get: () => C.goal, set: (v) => { C.goal = v; C.drip = null; }, show: hz }, { kind: "range", id: "arm", label: "Радиусы r", min: R.min * 100, max: R.max * 100, step: 1, get: () => Math.round(C.r * 100), set: (v) => { C.r = v / 100; C.drip = null; }, show: () => cm(C.r) }, { kind: "choice", id: "way", label: "Бағыты", options: { 1: "Солға", "-1": "Оңға" }, get: () => C.dir, set: (v) => { C.dir = Number(v); C.drip = null; } }, { kind: "push", id: "water", label: "Моншақтан", items: { splash: ["Тамшы шашу", splash] } }],
  side: [{ kind: "plot", id: "wave", x: "t, с", y: "Моншақтың биіктігі y, см" }, { kind: "plot", id: "growth", x: "ν, Гц", y: "Үдеуі a, м/с²" }, { kind: "facts", items: { period: ["Периоды T"], v: ["Жылдамдығы v = 2πrν", BLUE], a: ["Центрге тартқыш үдеуі a = v² : r", GOLD] } }],
  tips: [() => ({ el: ui.spot(HUB[0], HUB[1], 0, 2.4), round: true, text: "Доңғалақты ұстап, айналдырып жібер." }), () => ({ el: ui.spot(HUB[0] + Math.cos(C.angle) * C.r * M1, HUB[1] + Math.sin(C.angle) * C.r * M1, 0, 0.35), round: true, text: "Қызыл моншақты спицаның бойымен жылжыт." }), () => ({ el: byId("splash"), text: "Осы түйме моншақтан су тамшысын ұшырады." }), () => ({ el: byId("speed"), text: "Уақытты баяулатып көруге болады." }), () => ({ el: byId("auto"), text: "Мұны бассаң, бүкіл тәжірибе өзі жүреді." })],
});
const toHub = (x, y) => { const c = world.screen(...HUB), k = Math.abs(world.screen(HUB[0] + 1, HUB[1])[0] - c[0]) * M1; return [Math.atan2(c[1] - y, x - c[0]), Math.hypot(x - c[0], y - c[1]) / k]; }, hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"), down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); Object.assign(C, { held: what, drip: null, was: [toHub(x, y)[0], performance.now()], spin: 0 }); return true; },
  drag(x, y) { const [a, r] = toHub(x, y), now = performance.now(); if (C.held === "bead") C.r = clamp(Math.round(r * 100) / 100, R.min, R.max); const d = turnBetween(C.was[0], a), gap = Math.max(8, now - C.was[1]) / 1000; C.angle += d; C.spin += (d / gap - C.spin) * Math.min(1, gap / 0.06); C.was = [a, now]; if (C.held === "wheel" && Math.abs(C.spin) > 1) sound.ratchet(); ui.refresh(); },
  up() { if (C.held === "wheel") { const still = performance.now() - C.was[1] > 120, nu = still ? 0 : clamp(Math.abs(C.spin) / (2 * Math.PI), 0, NU.max); C.goal = Math.round(nu * 20) / 20; C.nu = C.goal; if (nu) C.dir = Math.sign(C.spin); } C.held = ""; ui.refresh(); },
};
const curve = (r) => Array.from({ length: 41 }, (_, i) => [NU.max * i / 40, pull(NU.max * i / 40, r)]), GHOSTS = [0.1, 0.2, 0.3].map((r) => ({ points: curve(r), ghost: true, name: `r = ${r * 100} см` }));
function readings() {
  const v = speed(C.nu, C.r), a = pull(C.nu, C.r), spin = !C.held && C.nu > 0.02; ui.say(...story()); ui.clock(`${plain(C.t)}\u00a0с`); ui.fact("period", spin ? `${plain(period(C.nu), 2)}\u00a0с` : "–"); ui.fact("v", mps(spin ? v : 0), v / 3.8); ui.fact("a", `${plain(spin ? a : 0)}\u00a0м/с²`, a / 48);
  ui.plots.wave({ runs: [{ points: C.line, color: RED }], xr: [Math.max(0, C.t - WINDOW), Math.max(WINDOW, C.t)], yr: [-30, 30], lines: [{ y: 0, text: "", color: "#8a97a3" }] }); ui.plots.growth({ runs: [...GHOSTS, { points: curve(C.r), color: GOLD, open: true }], xr: [0, NU.max], yr: [0, 50], dots: [{ x: C.nu, y: a, r: 7, color: GOLD }] });
  const [x, y] = [HUB[0] + Math.cos(C.angle) * C.r * M1, HUB[1] + Math.sin(C.angle) * C.r * M1], [tx, ty] = tangent(C.angle, C.dir), n = v * V_LONG + 0.55, c = Math.cos(C.angle), q = Math.sin(C.angle), at = (along, out) => world.screen(x + tx * along + c * out, y + ty * along + q * out, 0.3), slow = C.nu * ui.F.speed < 0.7 || ui.F.paused; ui.tag("v", at(n, 0.45), spin && slow ? `v = ${plain(v, 2)} м/с` : "", BLUE); ui.tag("a", C.held ? at(0, 0.5) : at(-0.75, -0.55), spin && slow ? `a = ${plain(a)} м/с²` : C.held === "bead" ? `r = ${cm(C.r)}` : "", C.held ? RED : GOLD);
}
ui.start({ font: ["700 18px Commissioner"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { move(ui.tick(dt)); const spin = !C.held && C.nu > 0.02, [tx, ty] = tangent(C.angle, C.dir), v = spin ? speed(C.nu, C.r) * V_LONG : 0, a = spin ? pull(C.nu, C.r) * A_LONG : 0; Object.assign(world.W, { angle: C.angle, r: C.r, v: [tx * v, ty * v], a: [-Math.cos(C.angle) * a, -Math.sin(C.angle) * a], drip: C.drip && !C.drip.over ? drop(C.drip, C.drip.t) : null, path: C.drip ? C.path : [], from: C.drip, shown: hz(C.held ? 0 : C.nu) }); world.tick(dt); clock += dt; if (clock > 0.03) { clock = 0; readings(); } } });

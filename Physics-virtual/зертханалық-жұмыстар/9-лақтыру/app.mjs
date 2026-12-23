import { BEAT, H_MAX, SPEED, aim, at, beats, flight, peak, range, vx, vy } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { M1, START, createWorld, groundX, pivotY } from "./world.mjs";
import { byId } from "../ортақ/flow.mjs";
import { plain } from "../ортақ/free-plot.mjs";
import { createFree } from "../ортақ/free-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
/* shot — ұшып бара жатқан оқ, past — бұрынғы үш жолы */
const RED = "#b3301b", BLUE = "#155f92", GREEN = "#1b7440", S = { v: 18, angle: 45, h: 0, shot: null, t: 0, over: false, held: false, moved: false, past: [], seen: 0 }, sound = createSound(), OLD_PACE = [], STEPS = 60, SPAN = 5;
let world, clock = 0; const sec = (v) => `${plain(v, 2)}\u00a0с`, ms = (v) => `${plain(v)}\u00a0м/с`, meters = (v) => `${plain(v)}\u00a0м`, name = (s) => `${s.angle}°, ${plain(s.v, 0)} м/с`, now = () => S.shot || { v: S.v, angle: S.angle, h: S.h };
const spots = (s, upTo) => Array.from({ length: Math.ceil(upTo / flight(s) * STEPS) + 1 }, (_, i) => at(s, Math.min(upTo, i / STEPS * flight(s)))), lift = (s, [x, y]) => [groundX(x), y * M1 + 0.12 + (pivotY(0) - 0.12) * Math.max(0, 1 - x * M1 / 1.2)], times = (s, f, upTo) => Array.from({ length: 41 }, (_, i) => [upTo * i / 40, f(upTo * i / 40)]);
function clearShot() { const s = S.shot; if (s && S.t > 0.3) { ui.keep({ name: name(s), points: times(s, (t) => at(s, t)[1], S.t) }); S.past = [...S.past.filter((p) => p.name !== name(s)), { name: name(s), points: spots(s, S.t).map((p) => lift(s, p)) }].slice(-3); OLD_PACE.push(times(s, (t) => vy(s, t), S.t)); OLD_PACE.splice(0, OLD_PACE.length - 3); } Object.assign(S, { shot: null, t: 0, over: false, seen: 0 }); }
function fire() { clearShot(); S.shot = { v: S.v, angle: S.angle, h: S.h }; world.W.kick = 1; ui.F.live = true; ui.F.paused = false; sound.shot(S.v); }
const set = (change) => { clearShot(); Object.assign(S, change); };
/* Авто: 30°, 60°, 45°, сосын мұнарадан көлденең */
async function auto(a) { const go = async (angle, h, v) => { clearShot(); await Promise.all([a.glide(S.angle, angle, 0.9, (n) => { S.angle = Math.round(n); ui.refresh(); }), a.glide(S.h, h, 0.9, (n) => { S.h = n; })]); Object.assign(S, { v, h }); ui.refresh(); await a.wait(0.4); fire(); ui.refresh(); await a.until(() => S.over); await a.wait(1.5); }; await go(30, 0, 18); await go(60, 0, 18); await go(45, 0, 18); await go(0, 10, 18); }
function move(dt) { if (!S.shot || S.over || !dt) return; const end = flight(S.shot); S.t = Math.min(end, S.t + dt); const n = Math.floor(S.t / BEAT + 1e-6); if (n > S.seen) { S.seen = n; sound.tick(); } if (S.t >= end - 1e-9) { S.over = true; sound.thud(); ui.done(); ui.refresh(); } }
function story() {
  const s = now(), up = vy(s, S.t) > 0.05; if (S.held) return [`Көздеу бұрышы ${S.angle}°`, "Зеңбіректі қолыңмен бұрып тұрсың. Енді «Ату» түймесін бас.", ""]; if (!S.shot) return ["Зеңбірек дайын", "Ұңғысын ұстап бұр, жылдамдығын таңда да, ат.", ""];
  if (S.over) return [`${meters(range(s))} жерге түсті`, s.angle === 0 ? `Көлденең атылды: түсу уақыты тек биіктікке байланысты, ${sec(flight(s))}.` : s.h ? `Ең биік нүктесі ${meters(peak(s))}. Мұнарадан атқанда ең алыс ұшатын бұрыш 45°-тан кіші.` : s.angle === 45 ? "Жерден атқанда ең алысқа 45° бұрышпен ұшады." : `Ең биік нүктесі ${meters(peak(s))}. ${90 - s.angle}° бұрышпен атсаң да, дәл осы жерге түседі.`, RED];
  return [up ? "Жоғары көтеріліп барады" : "Төмен түсіп барады", `Көлденең жылдамдығы өзгермейді: ${ms(vx(s))}. Тік жылдамдығы ${up ? "кеміп" : "артып"} барады: ауырлық күші тек төмен тартады.`, up ? GREEN : RED];
}
const ui = createFree({
  id: "throw", sound, auto, speeds: [0.25, 0.5, 1], speed: 1, reset: () => { S.shot = null; clearShot(); Object.assign(S, { v: 18, angle: 45, h: 0, held: false, past: [] }); OLD_PACE.length = 0; ui.F.old = []; },
  panel: [{ kind: "range", id: "angle", label: "Бұрышы α", min: 0, max: 90, step: 1, get: () => S.angle, set: (angle) => set({ angle }), show: (v) => `${v}°` }, { kind: "range", id: "power", label: "Жылдамдығы v₀", min: SPEED.min, max: SPEED.max, step: 1, get: () => S.v, set: (v) => set({ v }), show: (v) => `${v}\u00a0м/с` }, { kind: "range", id: "tower", label: "Биіктігі h", min: 0, max: H_MAX, step: 1, get: () => Math.round(S.h), set: (h) => set({ h }), show: () => `${plain(S.h, 0)}\u00a0м` }, { kind: "push", id: "gun", label: "Зеңбірек", items: { fire: ["Ату", fire] } }],
  side: [{ kind: "plot", id: "way", x: "t, с", y: "Биіктігі y, м" }, { kind: "plot", id: "rate", x: "t, с", y: "Көлденең vₓ және тік vᵧ, м/с" }, { kind: "facts", items: { x: ["Ұшу қашықтығы", RED], y: ["Қазіргі биіктігі", GREEN], t: ["Ұшу уақыты"] } }],
  tips: [() => ({ el: ui.spot(START + 0.4, pivotY(S.h) + 0.3, 0, 0.75), round: true, text: "Зеңбірек ұңғысын ұстап, жоғары-төмен бұр." }), () => ({ el: byId("fire"), text: "Осы түйме атады. Бұрынғы жолдары көріністе қалады." }), () => ({ el: byId("speed"), text: "Ұшуын баяулатып көруге болады." }), () => ({ el: byId("auto"), text: "Мұны бассаң, бүкіл тәжірибе өзі жүреді." })],
});
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"), down(x, y) { sound.start(); if (!world.hand(x, y)) return false; ui.hands(); clearShot(); S.held = true; return true; },
  drag(x, y) { const p = world.screen(START, pivotY(S.h)); S.angle = aim(x - p[0], p[1] - y); ui.refresh(); }, up() { S.held = false; ui.refresh(); },
};
function readings() {
  const s = now(), [x, y] = S.shot ? at(s, S.t) : [0, S.h]; ui.say(...story()); ui.clock(sec(S.t)); ui.fact("x", meters(x), x / 60); ui.fact("y", meters(y), y / 35); ui.fact("t", sec(S.t)); if (!ui.F.old.length) { OLD_PACE.length = 0; S.past = []; }
  const run = (f) => (S.shot && S.t ? times(s, f, S.t) : []); ui.plots.way({ runs: [...ui.F.old, { points: run((t) => at(s, t)[1]), color: RED }], xr: [0, SPAN], yr: [0, 35] }); ui.plots.rate({ runs: [...OLD_PACE.map((points) => ({ points, ghost: true, name: "" })), { points: run(() => vx(s)), color: BLUE }, { points: run((t) => vy(s, t)), color: GREEN }], xr: [0, SPAN], yr: [-25, 25], lines: [{ y: 0, text: "", color: "#a08d78" }] });
  const fly = S.shot && !S.over, [px, py] = lift(s, [x, y]), a = vx(s), b = vy(s, S.t); ui.tag("vx", (() => { const p = world.screen(px + a * 0.07, py, 0.2); return [p[0] + 52, p[1]]; })(), fly && a > 0.3 ? `vₓ = ${plain(a)}` : "", BLUE); ui.tag("vy", (() => { const p = world.screen(px, py + b * 0.07, 0.2); return [p[0], p[1] - Math.sign(b) * 16]; })(), fly && Math.abs(b) > 1 ? `vᵧ = ${plain(b)}` : "", GREEN);
}
ui.start({ font: ["700 18px Bitter"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { move(ui.tick(dt)); const s = S.shot, live = s && !S.over; Object.assign(world.W, { h: S.h, angle: S.angle, spot: s ? lift(s, at(s, S.t)) : null, vx: live ? vx(s) : 0, vy: live ? vy(s, S.t) : 0, trail: s ? spots(s, S.t).map((p) => lift(s, p)) : [], marks: s ? beats(s, S.t).map((p) => lift(s, p)) : [], olds: S.past.map((p) => p.points) }); world.tick(dt); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

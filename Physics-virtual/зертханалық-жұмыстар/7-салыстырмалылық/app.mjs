import { EDGE, HALF_TRACK, WAGON, FIELD, WINDOW, add, ballY, blockedAt, clamp, flight, mark, startOf, step, trolleyX } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { DECK, TONES, createWorld } from "./world.mjs";
import { byId } from "../ортақ/flow.mjs";
import { plain } from "../ортақ/free-plot.mjs";
import { createFree } from "../ортақ/free-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
/* p — орындар, V — вагон, v — арбаның вагондағы жылдамдығы, a және b — графиктің екі сызығы, air — доптың ұшқан уақыты */
const V_ = { V: 2, v: 1, view: "station", p: startOf(2, 1), t: 0, over: false, held: "", grab: [], want: 0, cart: [], car: [], rel: [], air: -1, trail: [], bump: 0, now: { V: 0, v: 0 } }, sound = createSound(), HAND_MAX = 6;
let world, clock = 0; const ms = (v) => `${plain(v).replace(/,0$/, "")}\u00a0м/с`, name = () => `V = ${plain(V_.V)}, v′ = ${plain(V_.v)}`;
function rewind() { if (V_.cart.length > 12) { ui.keep({ name: name(), points: V_.cart }); ui.rel = [...(ui.rel || []), V_.rel].slice(-3); } Object.assign(V_, { p: startOf(V_.V, V_.v), t: 0, over: false, held: "", cart: [], car: [], rel: [], air: -1, trail: [] }); }
function set(change) { const idle = !ui.F.live || V_.over || !V_.t; if (V_.over) rewind(); Object.assign(V_, change); if (idle) Object.assign(V_, { p: startOf(V_.V, V_.v) }); }
const toss = () => { if (V_.air < 0) { V_.air = 0; V_.trail = []; sound.toss(); } };
/* Авто: бірдей қозғалысты станциядан, вагоннан, арбадан көрсетеді; соңында жылдамдықтар бірін-бірі жояды */
async function auto(a) { const run = async (V, v, view, ball) => { rewind(); Object.assign(V_, { V, v, view, p: startOf(V, v) }); ui.refresh(); await a.wait(0.3); if (ball) { await a.wait(0.7); toss(); await a.wait(flight + 0.4); } await a.until(() => V_.over); await a.wait(1.1); }; await run(2, 1, "station"); await run(2, 1, "wagon"); await run(2, 0, "station", true); await run(2, 0, "wagon", true); await run(1.5, -1.5, "station"); }
function move(dt) {
  if (!dt || V_.over) return; const was = V_.p, next = step(V_.p, V_.held === "wagon" ? 0 : V_.V, V_.held === "cart" ? 0 : V_.v, dt); V_.p = next; const pull = (from, a, b) => clamp(from + clamp((V_.want - from) * Math.min(1, dt * 10), -HAND_MAX * dt, HAND_MAX * dt), a, b); if (V_.held === "wagon") V_.p = { ...next, X: pull(was.X, -HALF_TRACK, HALF_TRACK) }; if (V_.held === "cart") V_.p = { ...next, s: pull(was.s, EDGE, WAGON - EDGE) };
  V_.now = { V: V_.now.V + ((V_.p.X - was.X) / dt - V_.now.V) * 0.25, v: V_.now.v + ((V_.p.s - was.s) / dt - V_.now.v) * 0.25 }; V_.t += dt; ui.F.run = V_.t; const x = trolleyX(V_.p); V_.cart.push([V_.t, mark(x)]); V_.car.push([V_.t, mark(V_.p.X - WAGON / 2)]); V_.rel.push([V_.t, V_.p.s]); V_.bump += Math.abs(V_.p.X - was.X); if (V_.bump > 2.2) { V_.bump = 0; sound.rail(); }
  if (V_.air >= 0) { V_.air += dt; V_.trail.push({ x: x + 0.48, y: ballY(Math.min(V_.air, flight)) - 1.04, p: V_.p }); if (V_.air >= flight) { V_.air = -1; sound.land(); } }
  if ((!V_.held && blockedAt(V_.p) && V_.air < 0) || V_.t >= WINDOW) { V_.over = true; V_.held = ""; sound.brake(); if (V_.t > 1) ui.done(); ui.refresh(); }
}
function story() {
  const { V, v, view } = V_, sum = add(V, v); if (V_.held) return [V_.held === "wagon" ? "Вагонды қолыңмен жүргізіп тұрсың" : "Арбаны қолыңмен жүргізіп тұрсың", V_.held === "wagon" ? "Екі график те қозғалысыңды бірден сызады: вагонға қатысты графикке вагонның қозғалысы әсер етпейді." : "Арбаның қозғалысы екі графикте де көрінеді.", ""];
  if (V_.trail.length && view === "station" && V) return ["Станциядан: доп доға сызып ұшты", "Доп жоғары атылды, бірақ вагонмен бірге алға да жылжиды. Вагоннан қарап көр: сол доп тура жоғары ұшады.", TONES.sum]; if (V_.trail.length && view !== "station") return ["Вагоннан: доп тура жоғары ұшып, қайта түсті", "Бірдей қозғалыстың траекториясы әр санақ жүйесінде әртүрлі.", TONES.v];
  if (view === "wagon") return ["Вагоннан қарап тұрмыз", `${v ? `Вагон орнында, арба ${ms(v)} жылдамдықпен қозғалады` : "Вагон да, арба да орнында"}${V ? `, ал станция ${ms(-V)} жылдамдықпен өтіп жатқандай` : ""}.`, TONES.v]; if (view === "trolley") return ["Арбадан қарап тұрмыз", `Арба өзіне қатысты қозғалмайды. Вагон ${ms(-v)}, станция ${ms(-sum)} жылдамдықпен кетіп бара жатқандай.`, TONES.v];
  if (Math.abs(sum) < 1e-9 && V) return ["Арба станцияға қатысты орнында тұр", `Вагон ${ms(V)}, арба оған қарсы ${ms(v)}. Қосындысы – нөл, бірақ вагонға қатысты арба қозғалады.`, TONES.sum]; if (!V && !v) return ["Екеуі де тыныш тұр", "Вагонға не арбаға жылдамдық бер.", ""];
  return [`Станцияға қатысты ${ms(sum)}`, `v = V + v′ = ${plain(V)} ${v < 0 ? "−" : "+"} ${plain(Math.abs(v))} = ${ms(sum)}. Ал вагонға қатысты арба ${v ? `${ms(v)} жылдамдықпен қозғалады` : "қозғалмайды"}.`, TONES.sum];
}
const speed = (k, label, max) => ({ kind: "range", id: `v-${k}`, label, min: -max, max, step: 0.5, get: () => V_[k], set: (n) => set({ [k]: n }), show: ms });
const ui = createFree({
  id: "relativity", sound, auto, reset: () => { V_.cart = []; Object.assign(V_, { V: 2, v: 1, view: "station" }); rewind(); ui.rel = []; ui.F.old = []; },
  panel: [{ kind: "choice", id: "view-from", label: "Қайдан қараймыз", options: { station: "Станциядан", wagon: "Вагоннан", trolley: "Арбадан" }, quiet: true, get: () => V_.view, set: (view) => { V_.view = view; } }, speed("V", "Вагон V", 3), speed("v", "Арба v′", 2), { kind: "push", id: "ball", label: "Доп", items: { toss: ["Жоғары ату", () => { if (V_.over) rewind(); toss(); }] } }, { kind: "push", id: "again-run", label: "Тәжірибе", items: { rerun: ["Қайталау", rewind] } }],
  side: [{ kind: "plot", id: "ground", x: "t, с", y: "Станцияға қатысты x, м" }, { kind: "plot", id: "inside", x: "t, с", y: "Вагонға қатысты x′, м" }, { kind: "facts", items: { V: ["Вагон V", TONES.V], v: ["Арба, вагонға қатысты v′", TONES.v], sum: ["Арба, станцияға қатысты v", TONES.sum] } }],
  tips: [() => ({ el: ui.spot(world.cartAt(), DECK + 0.6, 0.4, 1.1), round: true, text: "Арбаны не вагонды ұстап, қолыңмен жүргіз." }), () => ({ el: byId("view-from"), text: "Дәл сол қозғалысты басқа жерден қара." }), () => ({ el: byId("pause"), text: "Осы түйме қозғалысты бастайды." }), () => ({ el: byId("auto"), text: "Мұны бассаң, бүкіл тәжірибе өзі жүреді." })],
});
const unit = () => world.screen(1, 1)[0] - world.screen(0, 1)[0], hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"), down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); if (V_.over) rewind(); const at = what === "wagon" ? V_.p.X : V_.p.s; Object.assign(V_, { held: what, want: at, grab: [x, at] }); return true; },
  drag(x) { V_.want = V_.grab[1] + (x - V_.grab[0]) / unit(); }, up() { V_.held = ""; ui.refresh(); },
};
function readings() {
  const live = V_.held && !V_.over ? V_.now : { V: V_.V, v: V_.v }, sum = add(live.V, live.v); ui.say(...story()); ui.clock(`${plain(V_.t)} с`); ui.fact("V", ms(live.V), Math.min(1, Math.abs(live.V) / 5)); ui.fact("v", ms(live.v), Math.min(1, Math.abs(live.v) / 5)); ui.fact("sum", ms(sum), Math.min(1, Math.abs(sum) / 5)); if (!ui.F.old.length) ui.rel = [];
  const old = ui.F.old; ui.plots.ground({ runs: [...old, { points: V_.car, color: TONES.V, dash: true }, { points: V_.cart, color: TONES.sum }], xr: [0, WINDOW], yr: [0, FIELD] }); ui.plots.inside({ runs: [...ui.rel.map((points) => ({ points, ghost: true, name: "" })), { points: V_.rel, color: TONES.v }], xr: [0, WINDOW], yr: [0, WAGON] });
  const m = world.W.marks, on = V_.view, side = (v) => (v < 0 ? -34 : 34), tag = (id, text, color, dx, dy = 0) => { const [x, y] = world.screen(m[id][0], m[id][1], 0.4); ui.tag(id, [x + dx, y + dy], text, color); }; tag("V", on === "station" && Math.abs(live.V) > 0.05 ? `V = ${ms(live.V)}` : "", TONES.V, side(live.V) * 1.6); tag("v", on !== "trolley" && Math.abs(live.v) > 0.05 ? `v′ = ${ms(live.v)}` : "", TONES.v, side(live.v) * 1.6, 6); tag("sum", on === "station" && Math.abs(sum) > 0.05 ? `v = ${ms(sum)}` : "", TONES.sum, side(sum) * 1.6, -8);
}
ui.start({ font: ["700 18px Rubik"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const span = ui.tick(dt); for (let left = span; left > 1e-6; left -= 1 / 60) move(Math.min(left, 1 / 60)); const live = V_.held && !V_.over ? V_.now : V_; Object.assign(world.W, { p: V_.p, view: V_.view, V: live.V, v: live.v, t: V_.t, ball: V_.air >= 0 ? ballY(V_.air) - 1.04 : null, trail: V_.trail }); world.tick(dt); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

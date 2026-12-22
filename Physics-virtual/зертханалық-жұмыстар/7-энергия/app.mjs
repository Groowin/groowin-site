import { CART, G, HILL_X, START_X, TALL, comma, launched, potential, roll, slope, track } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { INKY, ROSE, SKY, createTubes } from "./gauge.mjs";
import { GUEST, RAIL, SEAT, carTop, createWorld, hillTop } from "./world.mjs";
import { el, byId, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";
import { createMarks } from "../ортақ/marks.mjs";

const HIGH = 5, VALLEY_X = -3.5, NEAR_TOP = 4.5, LOW_START = 0.8, PAUSE = 1500, SHOVE = 0.6;
/* raise, launch — арбамен не істеуге болады; halt — осы жерде кідіртеді; hide — «?» болатын баған; mute — жылдамдық саны көрінбейді */
const CLEAN = { held: false, raise: false, launch: false, pull: 0, halt: null, hide: "", mute: false }, V = { ...CLEAN }, S = {}, sound = createSound();
let world, ui, marks, tubes, onRaised = null, onRun = null, onGuest = null, clock = 0, beat = 0;
const W = () => world.W, unit = () => world.screen(1, 0)[0] - world.screen(0, 0)[0], within = (v, a, b) => Math.min(b, Math.max(a, v)), tenth = (v) => Math.round(v * 10) / 10, away = [-99, -99], massNow = () => (W().guest === "on" ? 2 : 1) * CART, later = (api, job) => { const id = api.waiter.next(); job(id).catch(ignoreStopped); };
function park() { Object.assign(W(), { run: false, car: { x: START_X, v: 0, heat: 0 } }); V.pull = 0; }
function launch() { const w = W(); if (w.h1 < LOW_START) { park(); ui.say("bad", "Арба жерде тұр. Алдымен жоғары көтер."); return; } const c = launched(w.h1); Object.assign(w, { run: true, car: { ...c, x: START_X + Math.max(0.12, V.pull) } }); V.pull = 0; sound.push(); }
const grips = createGrips(byId("hands"), {
  cart: {
    name: "Арба", tip: "Арбаны ұста: жоғары сүйресең — көтеріледі, оңға итерсең — жүреді.", drop: true, at: () => (W().run || W().car.x > START_X + 1 ? away : world.screen(W().car.x, carTop(W()) + SEAT, 0.5)), start() { ui.say("", ""); V.held = true; return W().h1; },
    move(from, dx, dy) { if (!V.held) return; const w = W(), side = V.launch && (!V.raise || Math.abs(dx) > Math.abs(dy)); V.pull = side ? within(dx / unit(), 0, 0.9) : 0; w.car.x = START_X + V.pull; const h = V.raise && !side ? within(tenth(from - dy / unit()), 0, TALL) : V.raise ? from : w.h1; if (h !== w.h1) { w.h1 = h; if (beat > 0.05) { beat = 0; sound.ratchet(); } } },
    nudge(dir, axis) { const w = W(); if (axis === "y" && V.raise) w.h1 = within(Math.round((w.h1 + dir * 0.5) * 2) / 2, 0, TALL); else if (axis === "x" && V.launch) { V.pull = dir > 0 ? 0.9 : 0; w.car.x = START_X + V.pull; } },
    up() { if (!V.held) return; V.held = false; if (V.pull > SHOVE) { launch(); return; } W().car.x = START_X; V.pull = 0; onRaised?.(); }, say: () => `биіктігі ${comma(W().h1)} метр`,
  },
  hill: { name: "Екінші төбе", tip: "Төбені ұстап, жоғары не төмен сүйре.", at: () => (W().run ? away : world.screen(...hillTop(W()), 0.5)), start() { ui.say("", ""); V.held = true; return W().h2; }, move(from, dx, dy) { if (!V.held) return; const h = within(tenth(from - dy / unit()), 1, TALL); if (h !== W().h2) { W().h2 = h; if (beat > 0.05) { beat = 0; sound.ratchet(); } } }, nudge(dir) { W().h2 = within(tenth(W().h2 + dir * 0.2), 1, TALL); }, up() { V.held = false; }, say: () => `биіктігі ${comma(W().h2)} метр` },
  guest: { name: "Екінші адам", tip: "Адамды ұстап, арбаға отырғыз.", drop: true, at: () => (W().guest === "side" && !W().run ? world.screen(W().gx, W().gy, GUEST.z) : away), start() { ui.say("", ""); V.held = true; return [W().gx, W().gy]; }, move([x, y], dx, dy) { if (V.held) Object.assign(W(), { gx: within(x + dx / unit(), -10, 0), gy: within(y - dy / unit(), GUEST.y, 9) }); }, nudge(dir, axis) { const w = W(); if (axis === "y") w.gy = within(w.gy + dir, GUEST.y, 9); else w.gx = within(w.gx + dir, -10, 0); },
    up() { if (!V.held) return; V.held = false; const w = W(), [ax, ay] = world.screen(w.gx, w.gy, GUEST.z), [bx, by] = world.screen(w.car.x, carTop(w) + SEAT, 0); if (Math.hypot(ax - bx, ay - by) < unit() * 1.7) { w.guest = "on"; sound.wow(); onGuest?.(); return; } Object.assign(w, { gx: GUEST.x, gy: GUEST.y }); ui.say("bad", "Арбаға жетпеді. Адамды арбаның үстіне апарып жібер."); }, say: () => (W().guest === "on" ? "арбада" : "жерде") },
}, () => S.busy);
function reset() { onRaised = onRun = onGuest = null; Object.assign(V, CLEAN); grips.arm([]); }
function question(t, api) { api.head(t.ask, t.askHint); api.builtin.number(t, api); if (matchMedia("(hover:hover)").matches) api.body.querySelector("input").focus({ preventScroll: true }); }
function guess(t, api, act) { const box = el("div", "pick"); t.options.forEach((o, i) => box.append(api.button("", o, () => { sound.click(); api.head(t.then, t.thenHint); act(i === t.right ? t.good : t.miss); }))); api.body.append(box); }
const ready = (list = ["cart"]) => { V.launch = list.includes("cart"); grips.arm(list); };
/* Арбаны жіберіп, белгілі жерде кідіртіп, сұрақ қояды */
const stopAt = (x, hide) => (t, api) => { world.set({ h1: HIGH, h2: 3 }); Object.assign(V, { halt: x, hide, mute: true }); ready(); onRun = (c) => { if (c.halted) { grips.arm([]); onRun = null; question(t, api); } }; };
const types = {
  raise(t, api) { world.set({ h1: 0, h2: 3 }); V.raise = true; V.hide = "p"; grips.arm(["cart"]); onRaised = () => { const h = W().h1; if (Math.abs(h - HIGH) > 0.15) { api.fail(`Қазір ${comma(h)} м. Дәл 5 м керек.`); return; } W().h1 = HIGH; onRaised = null; grips.arm([]); question(t, api); }; },
  fast(t, api) { world.set({ h1: HIGH, h2: 3 }); V.mute = true; guess(t, api, (text) => { ready(); onRun = (c) => { if (!c.done) return; onRun = null; grips.arm([]); api.solved(text); }; }); },
  valley: stopAt(VALLEY_X, ""), hilltop: stopAt(HILL_X, "k"),
  over(t, api) {
    world.set({ h1: HIGH, h2: 2 }); ready(["hill", "cart"]); const again = (text) => { onRun = null; api.fail(text); later(api, async (id) => { await api.waiter.pause(PAUSE, id); park(); onRun = check; }); };
    const check = (c) => { const h = W().h2; if (c.turned) again(`Аспай қайтты: ${comma(h)} м төбеге энергиясы жетпеді. Төбені аласарт.`); else if (c.done && h < NEAR_TOP) again(`Асты, бірақ төбе небәрі ${comma(h)} м. 4,5 м-ден биік етіп көр.`); else if (c.done) { onRun = null; grips.arm([]); api.remember("Асып өткен төбе", `${comma(h)}\u00a0м`); api.solved(t.good); } }; onRun = check;
  },
  rub(t, api) { world.set({ h1: HIGH, h2: NEAR_TOP, rough: true }); guess(t, api, (text) => { ready(); onRun = (c) => { if (!c.turned) return; onRun = null; grips.arm([]); sound.brake(); later(api, async (id) => { await api.waiter.pause(PAUSE, id); api.solved(text); }); }; }); },
  mass(t, api) { world.set({ h1: HIGH, h2: 3, guest: "side" }); guess(t, api, (text) => { grips.arm(["guest"]); onGuest = () => { onGuest = null; api.head(t.last, t.lastHint); V.halt = VALLEY_X; ready(); onRun = (c) => { if (!c.halted) return; onRun = null; grips.arm([]); api.solved(text); }; }; }); },
};
function freeMode(api) {
  const box = el("div", "opts wrap"), over = (c) => c.done || (c.turned && c.x < START_X + 0.3), back = (c) => { if (!over(c)) return; onRun = null; W().run = false; later(api, async (id) => { await api.waiter.pause(PAUSE, id); park(); onRun = back; }); }, begin = () => { world.set({ h1: HIGH, h2: 3, guest: "side" }); V.raise = true; ready(["cart", "hill", "guest"]); onRun = back; }; api.head(FREE.title, FREE.hint);
  const toggle = (name, on, act) => { const b = api.button("", name, () => { sound.click(); act(); api.refresh(); }); box.append(b); api.onRefresh(() => b.setAttribute("aria-pressed", String(on()))); }; begin();
  toggle(FREE.sand, () => W().rough, () => { park(); W().rough = !W().rough; }); toggle(FREE.guest, () => W().guest === "on", () => { park(); Object.assign(W(), { guest: W().guest === "on" ? "side" : "on", gx: GUEST.x, gy: GUEST.y }); onGuest = () => api.refresh(); }); onGuest = () => api.refresh(); box.append(api.button("", FREE.back, () => { sound.click(); api.waiter.next(); park(); onRun = back; }), api.button("", FREE.again, () => { sound.click(); api.waiter.next(); begin(); onGuest = () => api.refresh(); api.refresh(); })); api.body.append(box);
}
function ride(dt) {
  const w = W(); if (!w.run) return; const next = roll(w.car, massNow(), w.h1, w.h2, w.rough, dt); if (V.halt !== null && next.x >= V.halt) { const e = potential(massNow(), w.h1) - potential(massNow(), track(V.halt, w.h1, w.h2)); w.car = { ...next, x: V.halt, v: Math.sqrt(2 * e / massNow()), halted: true }; w.run = false; } else w.car = next;
  if (Math.abs(w.car.v) > 0.8 && beat > 0.5 / Math.abs(w.car.v)) { beat = 0; sound.clack(Math.abs(w.car.v)); } if (w.car.done) { w.run = false; sound.brake(); } onRun?.(w.car);
}
const tagAt = (x, y, z, s, color, side) => { const [a, b] = world.screen(x, y, z); return { x: a, y: b, s, color, ...(side ? { side } : {}) }; };
function drawn(w) {
  const u = unit(), h = track(w.car.x, w.h1, w.h2), [cx, cy] = world.screen(w.car.x, h + RAIL + SEAT, 0.5), arrows = [], spans = [], lines = [], tags = [], y = (v) => world.screen(0, v + RAIL, 0.5)[1], at = (x) => world.screen(x, 0, 0.5)[0], moving = w.car.x > START_X + 1;
  if (h > 0.4) { const early = w.car.x < -5; spans.push({ x: at(w.car.x - (early ? 1.2 : 1.35)), y1: y(h), y2: y(0), s: `h = ${comma(h)} м`, color: SKY, left: !early }); }
  if (w.h2 > 0.4 && Math.abs(w.car.x - HILL_X) > 3) spans.push({ x: at(HILL_X), y1: y(w.h2), y2: y(0), s: `${comma(w.h2)} м`, color: INKY, left: false });
  if (w.h1 > 0.4) { lines.push([at(START_X + 1.4), y(w.h1), at(HILL_X + 3.4), y(w.h1)]); if (w.h2 < w.h1 - 0.6 || w.h2 > w.h1 + 0.6) tags.push(tagAt(HILL_X + 3.6, w.h1 + RAIL - 0.15, 0.5, "бастапқы биіктік", INKY, "start")); }
  if (Math.abs(w.car.v) > 0.6 && moving) { const a = Math.atan(slope(w.car.x, w.h1, w.h2)), n = w.car.v * 0.22 * u; arrows.push({ x: cx + Math.sign(n) * u * 0.9, y: cy, dx: Math.cos(a) * n, dy: -Math.sin(a) * n, color: ROSE, name: V.mute ? "v" : `v = ${comma(Math.abs(w.car.v))} м/с`, at: [cx + Math.sign(n) * u * 1.3, cy - u * 0.75], side: n > 0 ? "start" : "end" }); }
  const heavy = massNow() / CART; arrows.push({ x: cx, y: cy + 0.1 * u, dx: 0, dy: (0.7 + heavy * 0.7) * u, thin: true, color: INKY, name: `mg = ${massNow() * G} Н`, at: [cx + 0.3 * u, cy + (0.75 + heavy * 0.7) * u], side: "start" });
  return { arrows, spans, lines, tags };
}
function energies(w) { const m = massNow(), total = potential(m, w.h1), h = track(w.car.x, w.h1, w.h2), p = w.car.x > START_X + 1 ? potential(m, h) : total, q = w.car.heat || 0; return { p, k: Math.max(0, total - p - q), q, total, max: m * G * TALL, hide: V.hide, rough: w.rough }; }
ui = createLesson({ id: "energy", steps: STEPS, tasks: TASKS, state: S, sound, types, onSolved() { V.hide = ""; V.mute = false; }, onFree(api) { reset(); freeMode(api); }, onTask(t) { reset(); if (t.type === "match") world.set({ h1: HIGH, h2: 3 }); } });
startLab({
  font: ["700 30px 'Balsamiq Sans'", "700 18px Mulish"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); world.set(); marks = createMarks(byId("over"), INKY); tubes = createTubes(byId("board")); orbit(canvas, world.stage); ui.go(0);
    return { stage: world.stage, tick(dt) { beat += dt; ride(dt); world.tick(dt); clock += dt; if (clock > 0.05) { clock = 0; const w = W(), whole = (k, q) => (typeof q === "number" ? Math.round(q) : q); marks(JSON.parse(JSON.stringify(drawn(w), whole))); tubes(JSON.parse(JSON.stringify(energies(w), whole))); } grips.tick(); ui.waiter.tick(); } };
  },
});

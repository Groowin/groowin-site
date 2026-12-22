import { clamp, LIFT_LOW, LIFT_TOP, MAN, PLANETS, SAT, V_TOP, launch, outcome, pullAt, scaleForce } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { createOverlay, createDial } from "./gauge.mjs";
import { createWorld } from "./world.mjs";
import { el, byId, fmt, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";

const S = {}, sound = createSound(), TABLE = [{ x: 1.42, y: 1.72 }, { x: 2.12, y: 1.72 }], TIP = 0.22, FULL = 0.62; let world, ui, overlay, dial, shown = 600, hide = false, old = [], onHang = null, onRelease = null, tick = null, speed = 0;
const scale = () => { const [a, b] = [world.screen(0, 0), world.screen(1, 0)]; return Math.hypot(b[0] - a[0], b[1] - a[1]); }, next = () => world.W.spare.findIndex(Boolean);
const setSpeed = (v) => { const n = clamp(Math.round(v), 1, V_TOP); if (n !== speed) { speed = n; world.W.speed = n; sound.tick(n); } }, setFar = (v) => { const n = clamp(Math.round(v), 1, 5); if (n !== world.W.n) { world.W.n = n; sound.tick(6 - n); } };
const GRIPS = {
  load: { name: "Гир", drop: true, at() { const p = world.W.spare[next()]; return p ? world.screen(p.x, p.y - 0.4) : [-99, -99]; }, start: () => { ui.say("", ""); return { ...world.W.spare[next()] }; }, move(from, dx, dy) { const p = world.W.spare[next()]; if (p) Object.assign(p, { x: clamp(from.x + dx / scale(), -1.6, 2.6), y: clamp(from.y - dy / scale(), 0.9, 4) }); }, nudge(dir, axis) { const p = world.W.spare[next()]; if (axis === "y") p.y += dir * 0.4; else p.x += dir * 0.45; }, up: hangUp, say: () => "ілгекке апар" },
  cabin: { name: "Лифт кабинасы", drop: true, at: () => world.screen(0.95, world.W.y + 1.2), start: () => world.W.y, move(from, dx, dy) { if (!world.W.drive) world.W.to = clamp(from - dy / scale(), LIFT_LOW, LIFT_TOP); }, nudge: (dir) => { if (!world.W.drive) world.W.to = clamp(world.W.to + dir * 2.4, LIFT_LOW, LIFT_TOP); }, up: () => onRelease?.(), say: () => `${Math.round(shown)} ньютон` },
  pin: { name: "Тежегіш сақинасы", at: () => world.screen(world.W.pin + 0.46, world.W.y + 2.62), start: () => world.W.pin, move(from, dx) { if (!world.W.cut) world.W.pin = clamp(from + dx / scale(), 0, 0.8); }, nudge() { world.W.pin = 0.7; }, up: () => onRelease?.(), say: () => "оңға суыр" },
  sat: { name: "Серік", drop: true, at: () => world.screen(world.EARTH_R * world.W.n + (world.W.n > 1 ? 0 : 0.2), 0), start: () => { ui.say("", ""); return world.W.n; }, move: (from, dx) => setFar(from + dx / scale() / world.EARTH_R), nudge: (dir) => setFar(world.W.n + dir), up: () => onRelease?.(), say: () => `${world.W.n} радиус` },
  ball: { name: "Жылдамдық көрсеткісінің ұшы", drop: true, at: () => world.screen(speed * TIP, 1.08 * world.EARTH_R), start: () => { ui.say("", ""); return speed; }, move: (from, dx) => setSpeed(from + dx / scale() / TIP), nudge: (dir) => setSpeed(speed + dir), up: () => onRelease?.(), say: () => `${speed} километр секундына` },
};
const grips = createGrips(byId("hands"), GRIPS, () => S.busy);
function hangUp() { const i = next(), W = world.W, p = W.spare[i]; if (!p) return; if (Math.abs(p.x) > FULL || p.y < world.hookY() - 1.5 || p.y > world.hookY() + 0.9) { Object.assign(p, TABLE[i]); ui.fail("Ілгекке жақындат та, жібер."); return; } W.spare[i] = null; W.mass += W.unit; sound.clank(); onHang?.(); }
function reset() { onHang = onRelease = tick = null; hide = false; old = []; }
function question(t, api, kind = t.check ? "number" : "choice") { grips.arm([]); api.head(t.ask, ""); api.builtin[kind](t, api); if (kind === "number" && matchMedia("(hover:hover)").matches) api.body.querySelector("input").focus({ preventScroll: true }); }
const run = (api, job) => { const id = api.waiter.next(); job(id).catch(ignoreStopped); };
/* Зеңбірек: жібергенде доп ұшады, бұрынғы іздері салыстыруға қалады */
function gun(api, done) {
  const aim = () => { world.set({ mode: "gun", speed }); grips.arm(["ball"]); }; speed = 3; aim();
  onRelease = () => run(api, async (id) => { grips.arm([]); Object.assign(world.W, { ball: launch(speed), trail: [] }); sound.fire(); await api.waiter.until(() => world.W.done, id); const how = world.W.done; if (how === "hit") sound.thud(); if (await done(how, id)) return; old = [...old.filter((q) => q.speed !== speed), { speed, path: world.W.trail, hit: how === "hit" }].slice(-6); aim(); });
}
/* Жауаптан кейін лифт сол үдеумен қайта-қайта көтеріледі: таразы 720 Н-ды шын қозғалыста көрсетеді */
function replay() { const start = () => Object.assign(world.W, { y: LIFT_LOW, v: 0, drive: { a: 2 }, slow: 0.5 }); start(); tick = () => { if (world.W.y > 4.4) start(); }; }
const places = (api, list, after) => { const box = el("div", "opts"), seen = new Set(); for (const p of list) { const b = api.button("", PLANETS[p].name, () => { if (S.busy) return; sound.warp(); world.set({ planet: p, mass: 2, unit: 2, keepLoad: true }); run(api, async (id) => { api.lock(true); await api.waiter.pause(1300, id); api.lock(false); seen.add(p); b.textContent = `${PLANETS[p].name}: ${fmt(2 * PLANETS[p].g, 1).replace(",0", "")} Н`; after?.(seen); }); api.refresh(); }); box.append(b); api.onRefresh(() => { b.disabled = S.busy; b.setAttribute("aria-pressed", String(world.W.planet === p)); }); } return box; };
const types = {
  hang(t, api) { const n = t.loads, unit = t.unit2 || 1; world.set({ planet: t.planet || "earth", unit, spare: TABLE.slice(0, n).map((p) => ({ ...p })) }); grips.arm(["load"]); onHang = () => { const left = world.W.spare.filter(Boolean).length; if (left) { api.say("good", "1 кг — 10 Н. Екіншісін де іл."); return; } grips.arm([]); api.say("", ""); run(api, async (id) => { await api.waiter.pause(1100, id); question(t, api); }); }; },
  travel(t, api) { world.set({ mass: 2, unit: 2 }); api.body.append(places(api, ["earth", "moon", "mars"], (seen) => { if (seen.size === 3) question(t, api); })); },
  jerk(t, api) {
    let part = 0, top = 0; world.set({ mode: "lift", y: 1.2, to: 1.2 }); grips.arm(["cabin"]);
    tick = () => { if (part === 0 && shown > 800) { part = 1; sound.good(); api.head(t.then, t.thenHint); api.say("good", "Аяғың ауырлағандай сезім. Осы!"); } else if (part === 1 && world.W.to < (top = Math.max(top, world.W.to)) - 0.4 && shown < 400) { tick = null; sound.good(); grips.arm([]); api.say("good", "Іші «ұшқандай» болады. Енді қарап тұр."); run(api, async (id) => { await api.waiter.pause(1500, id); world.set({ mode: "lift", y: 0.8, v: 1.3, drive: { a: 0 } }); await api.waiter.until(() => world.W.y > 4.4, id); world.W.v = 0; api.say("", ""); question(t, api); }); } };
  },
  drop(t, api) { world.set({ mode: "lift", y: LIFT_TOP, to: LIFT_TOP }); grips.arm(["pin"]); onRelease = () => { if (!world.W.cut && world.W.pin < 0.5) world.W.pin = 0; }; tick = () => { const W = world.W; if (W.pin < 0.5) return; tick = null; Object.assign(W, { cut: true, v: 0, slow: 0.45 }); sound.snap(); grips.arm([]); run(api, async (id) => { await api.waiter.until(() => W.y <= LIFT_LOW, id); sound.thud(); await api.waiter.pause(700, id); question(t, api); }); }; },
  raise(t, api) { hide = true; world.set({ mode: "lift" }); grips.arm(["cabin"]); tick = () => { const W = world.W; if (W.to < LIFT_LOW + 0.5) return; tick = null; grips.arm([]); Object.assign(W, { y: LIFT_LOW, v: 0, drive: { a: 2 } }); run(api, async (id) => { await api.waiter.until(() => W.y > 4.4, id); Object.assign(W, { v: 0, drive: { a: 0 } }); question(t, api); }); }; },
  far(t, api) { const seen = new Set(); world.set({ mode: "sat" }); grips.arm(["sat"]); hide = Boolean(t.hide); onRelease = () => { const n = world.W.n; if (!t.stops.includes(n)) { api.fail(`${t.stops.find((s) => !seen.has(s))}R сызығына апар.`); return; } seen.add(n); const left = t.stops.find((s) => !seen.has(s)); if (left) { api.say("good", `${n}R-де ${pullAt(n)} Н. Енді ${left}R-ге апар.`); return; } question(t, api); }; },
  cannon(t, api) { gun(api, async (how, id) => { if (how === "orbit") { api.solved(`${speed} км/с! ${t.good}`); return true; } await api.waiter.pause(500, id); api.fail(how === "hit" ? `${speed} км/с аз: жерге құлады. Қаттырақ лақтыр.` : outcome(speed) === "away" ? `${speed} км/с: Жерден мүлде кетіп қалды. Баяулат.` : `${speed} км/с: сопақ жолмен алысқа кетті, кейін қайтып келеді. Жерге жақын айналуы үшін баяулат.`); return false; }); },
  circle(t, api) { world.set({ mode: "gun", ball: launch(7.9), done: "orbit" }); api.builtin.choice(t, api); },
};
function freeMode(api) {
  api.head(FREE.title, FREE.hint); let tool = ""; const row = el("div", "opts"), more = el("div"), go = (name) => {
    reset(); api.waiter.next(); S.busy = false; api.say("", ""); tool = name; more.replaceChildren(); if (name === "hang") { world.set({ mass: 2, unit: 2 }); grips.arm([]); more.append(places(api, Object.keys(PLANETS))); } else if (name === "lift") { world.set({ mode: "lift", y: 1.2, to: 1.2 }); grips.arm(["cabin"]); } else gun(api, async (how, id) => { await api.waiter.pause(how === "orbit" ? 2500 : 600, id); return false; }); api.refresh();
  };
  for (const [id, name] of [["hang", "Динамометр"], ["lift", "Лифт"], ["gun", "Зеңбірек"]]) { const b = api.button("", name, () => { sound.click(); go(id); }); row.append(b); api.onRefresh(() => b.setAttribute("aria-pressed", String(tool === id))); } api.body.append(row, more); go("gun");
}
ui = createLesson({ id: "gravity", steps: STEPS, tasks: TASKS, state: S, sound, types, onFree(api) { reset(); freeMode(api); }, onTask() { reset(); world.set(); grips.arm([]); }, onSolved(t) { hide = false; if (t.type === "raise") replay(); } });
function picture() {
  const W = world.W; if (W.mode === "hang") { const f = Math.round(W.load * 10) / 10; return { hang: W.mass ? { y: world.hookY() - 0.45, f } : null }; }
  if (W.mode === "lift") return { lift: { y: W.y, p: Math.round(shown / 10) * 10, a: W.drive?.a || 0, hide } }; if (W.mode === "sat") return { space: true, sat: { n: W.n, f: hide && W.n > 1 ? 0 : pullAt(W.n), R: world.EARTH_R } };
  return { space: true, gun: { R: world.EARTH_R, speed: W.ball ? 0 : speed, tip: speed * TIP, old, now: W.trail.slice(), ball: W.ball && W.trail.length ? W.trail.at(-1) : null } };
}
function meter() {
  const W = world.W, newton = (v) => `${fmt(v, 1).replace(/,0$/, "")} Н`; if (W.mode === "hang") return { title: "Динамометр", text: newton(W.load), value: W.load, max: 50, step: 10, color: "#d4442b" };
  if (W.mode === "lift") { const p = shown; return { title: "Таразы", text: hide ? "? Н" : `${Math.round(p / 10) * 10} Н`, value: hide ? -1 : p, max: 1200, step: 200, color: "#1f7a8c" }; } if (W.mode === "sat") { const f = pullAt(W.n), q = hide && W.n > 1; return { title: "Тартылыс күші", text: q ? "? Н" : newton(f), value: q ? -1 : f, max: SAT, step: 100, color: "#d4442b" }; }
  const v = W.ball ? (W.done === "orbit" && !speed ? 7.9 : Math.hypot(W.ball.vx, W.ball.vy)) : speed; return { title: "Жылдамдық", text: `${fmt(v, 1).replace(/,0$/, "")} км/с`, value: v, max: 12, step: 2, color: "#d99a1c" };
}
startLab({
  font: ["700 30px Oswald"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); overlay = createOverlay(byId("over")); dial = createDial(byId("dial")); orbit(canvas, world.stage); ui.go(0); const stage = document.querySelector(".stage"); let beat = 0;
    return { stage: world.stage, tick(dt) { world.tick(dt); const W = world.W; if (W.mode === "lift" && dt > 0) { shown += (scaleForce(MAN, W.a) - shown) * Math.min(1, dt * 12); beat += Math.abs(W.v) * dt; if (beat > 0.35) { beat = 0; if (!W.cut && !ui.frozen) sound.hum(Math.abs(W.v)); } } tick?.(); const sky = W.mode === "hang" ? W.planet : W.mode === "lift" ? "earth" : "space"; if (stage.dataset.sky !== sky) stage.dataset.sky = sky; grips.tick(); overlay(picture(), world.screen); dial(meter()); ui.waiter.tick(); } };
  },
});

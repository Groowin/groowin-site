import { V_MAX, BOX, GROUND, SHOVE, SLED, F_STEP, F_MAX, handAt, rope } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { createOverlay, createTablo } from "./gauge.mjs";
import { createWorld } from "./world.mjs";
import { el, byId, fmt, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";

const S = {}, sound = createSound(), RUN = 3, STEADY = 0.35, YANK_FROM = -3, SQUEEZE = 0.35, KID = -0.9, PUSH = 120, STOP_GAP = 1.6; let world, ui, overlay, tablo, both = false, hidden = false, flags = [], history = [], metre = 0, onRelease = null, onForce = null, onDrop = null, tick = null;
const scale = () => world.screen(1, 0)[0] - world.screen(0, 0)[0];
function pull(f) { const W = world.W; if (f === W.f) return; W.f = f; W.hand = handAt(f); sound.stretch(Math.abs(f)); onForce?.(f); }
function slack() { Object.assign(world.W, { f: 0, hand: handAt(0), held: false }); }
const GRIPS = {
  /* Арқан: қол қанша созса, күш сонша; қол алынса, күш жоқ */
  rope: { name: "Арқан сақинасы", drop: true, at: () => world.screen(world.sx(world.W.x) + world.W.hand, world.ROPE_Y), start() { world.W.held = true; ui.say("", ""); return world.W.hand; }, /* held: өлшеу біткен соң әлі басулы тұрған қол күшті қайтармасын */ move: (from, dx) => { if (world.W.held) pull(rope(from + dx / scale(), both)); }, nudge(dir) { world.W.held = true; pull(Math.max(both ? -F_MAX : 0, Math.min(F_MAX, world.W.f + dir * F_STEP))); }, up() { if (!world.W.auto) slack(); onRelease?.(); }, say: () => `${world.W.f} ньютон` },
  crate: { name: "Қорап", drop: true, at: () => world.screen(world.W.crate?.x || 0, (world.W.crate?.y || 0) + 0.3), start: () => ({ ...world.W.crate }), move(from, dx, dy) { Object.assign(world.W.crate, { x: Math.max(-3.2, Math.min(3.6, from.x + dx / scale())), y: Math.max(0, Math.min(2.2, from.y - dy / scale())) }); }, nudge(dir, axis) { const c = world.W.crate; if (axis === "y") c.y = Math.max(0, c.y + dir * 0.3); else c.x += dir * 0.4; }, up: () => onDrop?.(), say: () => "шанаға қой" },
  sled: { name: "Шана", at: () => world.screen(world.sx(world.W.x) + 0.95, 0.42), start: () => world.W.to, move(from, dx) { world.W.to = Math.max(YANK_FROM, Math.min(3.6, from + dx / scale())); }, nudge: () => { world.W.to = 2.5; }, up: () => onRelease?.(), say: () => "оңға жұлқы" },
  kid: { name: "Қызыл конькиші", drop: true, at: () => world.screen(world.W.pair?.a || 0, 0.95), start: () => { ui.say("", ""); return world.W.pair.a; }, move: (from, dx) => squeeze(from + dx / scale()), nudge: (dir) => squeeze(world.W.pair.a + dir * 0.12), up: () => onRelease?.(), say: () => `${push()} ньютон` },
};
function squeeze(x) { const p = world.W.pair, was = push(); p.a = Math.max(KID, Math.min(KID + SQUEEZE, x)); if (push() !== was) sound.stretch(push() / 2); }
const push = () => { const p = world.W.pair; return p && !p.go ? Math.round((p.a - KID) / SQUEEZE * PUSH / 20) * 20 : 0; }, grips = createGrips(byId("hands"), GRIPS, () => S.busy);
function clear() { onRelease = onForce = onDrop = tick = null; both = hidden = false; flags = []; }
function question(t, api, type) { grips.arm([]); api.head(t.ask, ""); api.builtin[type](t, api); if (type === "number" && matchMedia("(hover:hover)").matches) api.body.querySelector("input").focus({ preventScroll: true }); }
/* Өлшеу: күш орнығады → 3 с бұлжымай әсер етеді → сұрақ */
function measure(t, api, base) {
  let steady = 0, run = false; const again = (text) => { run = false; steady = 0; slack(); world.set({ ...base, frozen: true }); api.fail(text); }; world.set({ ...base, frozen: true }); grips.arm(["rope"]);
  onForce = () => { steady = 0; if (run && world.W.f !== t.force) Object.assign(world.W, { f: t.force, hand: handAt(t.force) }); }; onRelease = () => { if (run) again("Ерте жібердің. 3 с бойы ұстап тұр."); else if (steady || world.W.held) steady = 0; };
  tick = (dt) => { const W = world.W; if (!run) { if (W.held && W.f === t.force) { steady += dt; if (steady > STEADY) { run = true; W.frozen = false; sound.good(); } } return; } if (W.time < RUN - 1e-6) return; tick = onForce = onRelease = null; slack(); W.v = t.force / W.m * RUN; sound.beat(); question(t, api, "number"); };
}
const types = {
  feel(t, api) { let free = 0; grips.arm(["rope"]); tick = (dt) => { const W = world.W; free = !W.f && W.v >= 1.9 ? free + dt : 0; if (free > 2) { tick = null; question(t, api, "choice"); } }; onRelease = () => { if (world.W.v < 1.9) api.fail("Көбірек жылдамдат: ұзағырақ тарт."); }; },
  surf(t, api) {
    const done = new Set(), box = el("div", "opts"), names = { sand: "Құм", snow: "Қар", ice: "Мұз" }; world.set({ still: 5.4 });
    for (const [g, name] of Object.entries(names)) { const b = api.button("", name, async () => { if (S.busy) return; const id = api.waiter.next(); world.set({ still: 5.4, ground: g, v: SHOVE }); history = []; sound.shove(); api.lock(true); try { await api.waiter.until(() => !world.W.v || world.W.x > 12.5, id); const W = world.W, away = W.x > 12; flags = [...flags.filter((q) => q.g !== g), { g, x: away ? 10.9 : W.x, text: away ? "Мұз: кетіп қалды" : `${name}: ${fmt(W.x, 0)} м`, away }]; done.add(g); api.lock(false); if (done.size === 3) question(t, api, "choice"); } catch (e) { ignoreStopped(e); } }); box.append(b); api.onRefresh(() => { b.disabled = S.busy; b.setAttribute("aria-pressed", String(done.has(g))); }); } api.body.append(box);
  },
  yank(t, api) { const put = () => { world.set({ mode: "yank", still: 0, x: YANK_FROM, to: YANK_FROM, box: { x: YANK_FROM, v: 0, y: 0, fall: 0, off: false } }); grips.arm(["sled"]); }; let fell = 0; put(); tick = (dt) => { if (!world.W.box.off) return; if (!fell) { fell = 0.001; sound.knock(); grips.arm([]); } fell += dt; if (fell > 0.9) { tick = null; question(t, api, "choice"); } }; onRelease = async () => { if (world.W.box.off || world.W.to - YANK_FROM < 0.6) return; const id = api.waiter.next(); api.lock(true); try { await api.waiter.pause(700, id); api.lock(false); if (world.W.box.off) return; put(); api.fail("Қорап бірге кетті. Енді қатты жұлқы."); } catch (e) { ignoreStopped(e); } }; },
  hold(t, api) { let calm = 0; world.set({ ground: t.ground }); grips.arm(["rope"]); tick = (dt) => { const W = world.W; calm = W.f === F_STEP && W.v > 0.3 ? calm + dt : 0; if (calm > 2) { tick = null; W.auto = true; grips.arm([]); W.held = false; api.solved(t.good); } }; },
  measure(t, api) { hidden = Boolean(t.cover); measure(t, api, { cover: Boolean(t.cover), m: t.mass || SLED }); },
  load(t, api) { const start = { x: -2.3, y: 0 }; world.set({ crate: { ...start }, frozen: true }); grips.arm(["crate"]); onDrop = () => { const c = world.W.crate; if (Math.abs(c.x) > 1.15 || c.y < 0.2) { Object.assign(c, start); api.fail("Шананың үстіне қой."); return; } onDrop = null; sound.knock(); api.say("", ""); api.head(t.then, t.thenHint); measure(t, api, { loads: 1, m: SLED + BOX }); }; },
  push(t, api) {
    const [va, vb] = t.speeds, fresh = () => ({ pair: { a: KID, b: 0.55, va, vb, t: 0, end: 1, go: false, names: t.masses.map((m) => (m ? `${m} кг` : "? кг")) } }); world.set(fresh()); grips.arm(["kid"]);
    onRelease = async () => { const p = world.W.pair; if (push() < PUSH) { p.a = KID; api.fail("Тығызырақ жақындат."); return; } p.go = true; sound.shove(); const id = api.waiter.next(); grips.arm([]); try { await api.waiter.until(() => p.t >= p.end, id); await api.waiter.pause(500, id); question(t, api, t.number ? "number" : "choice"); } catch (e) { ignoreStopped(e); } };
  },
  stop(t, api) { let before = 0; const put = () => { before = 0; slack(); world.set({ zone: t.zone }); history = []; grips.arm(["rope"]); }; both = true; put(); tick = () => { const W = world.W, crossed = before && before * W.v <= 0; before = W.v; if (crossed && Math.abs(W.x - t.zone) < STOP_GAP) { tick = null; slack(); W.v = 0; W.frozen = true; grips.arm([]); sound.cheer(); api.solved(t.good); } else if (W.x > t.zone + 5 || W.x < -3) { const over = W.x > 0; grips.arm([]); put(); api.fail(over ? "Асып кетті. Ертерек солға тарт." : "Кері кетті. Оңға тартып қайта баста."); } }; },
};
function freeMode(api) {
  api.head(FREE.title, FREE.hint); both = true; let ground = "ice", loads = 0; const fresh = () => { slack(); history = []; world.set({ ground, loads, m: SLED + loads * BOX }); grips.arm(["rope"]); api.refresh(); };
  const row = (title, list, get, put) => { const r = el("div", "row"), o = el("div", "opts"); for (const [v, name] of list) { const b = api.button("", name, () => { put(v); sound.click(); fresh(); }); o.append(b); api.onRefresh(() => b.setAttribute("aria-pressed", String(get() === v))); } r.append(el("span", "", title), o); api.body.append(r); }; row("Жол", [["ice", "Мұз"], ["snow", "Қар"]], () => ground, (v) => { ground = v; }); row("Қорап", [[0, "0"], [1, "1"], [2, "2"]], () => loads, (v) => { loads = v; }); fresh();
}
ui = createLesson({ id: "newton", steps: STEPS, tasks: TASKS, state: S, sound, types, onFree(api) { clear(); freeMode(api); }, onTask() { clear(); slack(); history = []; world.set(); grips.arm([]); }, onSolved() { hidden = false; } });
/* Табло мен бағыттауыштарға не көрсетілетіні */
function picture() {
  const W = world.W; if (W.pair) { const f = push(); return { pair: { ...W.pair, f } }; } const still = W.still !== null, rub = W.v && GROUND[W.ground] && !still ? GROUND[W.ground] * W.m : 0, far = W.zone - W.x; return { sled: world.sx(W.x), v: W.mode === "yank" ? 0 : Math.round(W.v * 10) / 10, f: W.f, rub: Math.sign(W.v) * rub, tall: W.loads > 0 || W.cover, flags: flags.map((q) => ({ ...q, x: world.sx(q.x) })), far: W.zone && far > 1.3 ? far : 0 };
}
function board() {
  const W = world.W; if (W.pair) { const { go } = W.pair, f = `${go ? PUSH : push()} Н`; tablo.numbers([[go ? "Итергенде қызылға" : "Қызылға күш", f, "force"], [go ? "Итергенде көкке" : "Көкке күш", f, "force"]]); tablo.graph(history, false); return; }
  if (W.mode === "yank") { tablo.numbers([["Шана v", `${fmt(W.v, 1)} м/с`, "speed"], ["Қорап v", `${fmt(W.box.v, 1)} м/с`, "mass"]]); tablo.graph(history, false); return; }
  const plain = W.still !== null; tablo.numbers([["Жылдамдық v", `${fmt(W.v, 1)} м/с`, "speed"], !plain && ["Күш F", `${fmt(W.f, 0)} Н`, "force"], !plain && ["Масса m", hidden ? "? кг" : `${W.m} кг`, "mass"]]); const end = history.at(-1); if (end && W.time < end[0]) history = []; if (W.mode === "sled" && (W.v || W.f) && (!history.length || W.time - history.at(-1)[0] > 0.05)) history = [...history.slice(-160), [W.time, W.v, Boolean(W.f)]]; tablo.graph(history, W.mode === "sled");
}
startLab({
  font: ["800 30px 'Exo 2'"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); overlay = createOverlay(byId("over")); tablo = createTablo(byId("tablo")); orbit(canvas, world.stage); ui.go(0);
    return { stage: world.stage, tick(dt) { world.tick(dt); tick?.(dt); const W = world.W; if (W.held && W.f && Math.abs(W.v) >= V_MAX) { slack(); ui.say("bad", "Тым жылдам: арқан қолдан шығып кетті. Күш жоқ."); } const n = Math.floor(W.x * 2); if (n !== metre) { metre = n; if (W.mode === "sled" && Math.abs(W.v) > 0.1 && (W.held || W.time < 8)) sound.slide(Math.abs(W.v)); } grips.tick(); overlay(picture(), world.screen); board(); ui.waiter.tick(); } };
  },
});

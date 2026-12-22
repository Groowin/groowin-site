import { BED, FALL_SPEED, HAND_SPEED, LIFT, LOAD, PULL, REST, RUB, SACK, STEEP, WAY, WINCH, barrier, chase, comma, hoistSpeed, liftWork, overBed, power, weight, work } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { BLUE, GREEN, NIGHT, RED, createSheet } from "./gauge.mjs";
import { CART, FRONT, LEVER, SHOULDER, SIZE, SPARE, createWorld, deckTop, leverTip, ropeEnd } from "./world.mjs";
import { el, byId, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";
import { createMarks } from "../ортақ/marks.mjs";

const SLOW = 4, QUICK = 3, STRIDE = 1.3, TURN = 15, BETWEEN = 1700, HOLD = 0.32;
/* secret — жауап берілгенше жұмыс пен қуат «?» болып тұрады; rub — үйкелісті көрсет; duel — екі көтерудің қуаты */
const CLEAN = { held: false, secret: false, rub: false, duel: null }, V = { ...CLEAN }, S = {}, sound = createSound();
let world, ui, marks, sheet, onLanded = null, onArrive = null, onSteep = null, onLoaded = null, onTop = null, onLost = null, clock = 0, beat = 0;
const W = () => world.W, unit = () => world.screen(1, 0)[0] - world.screen(0, 0)[0], within = (v, a, b) => Math.min(b, Math.max(a, v)), away = [-99, -99], later = (api, job) => { const id = api.waiter.next(); job(id).catch(ignoreStopped); };
const sackGrip = () => { const s = () => W().sack; return { name: "Қап", tip: "Қапты ұстап, қораптың үстіне апар да, жібер.", drop: true, at: () => (W().mode === "lift" && s().on !== "land" ? world.screen(s().x, s().y + SIZE.h / 2, 0.4) : away), start() { ui.say("", ""); V.held = true; Object.assign(s(), { on: "hand", hx: s().x, hy: s().y }); return [s().x, s().y]; }, move([x, y], dx, dy) { if (V.held) Object.assign(s(), { hx: x + dx / unit(), hy: y - dy / unit() }); }, nudge(dir, axis) { if (axis === "y") s().hy = within(s().hy + dir * 0.6, 0, 2); else s().hx = within(s().hx + dir * 0.7, -2, 0.8); }, up() { if (!V.held) return; V.held = false; const over = s().hx > 0.05 && s().hy > BED - 0.35; if (over) s().hy = Math.max(s().hy, BED + 0.05); s().on = over ? "land" : "fall"; }, say: () => `биіктігі ${comma(s().y)} метр` }; };
const slideGrip = (key, name, tip, at) => { const p = () => W()[key]; return { name, tip, drop: true, at: () => (W().mode === key ? at(p()) : away), start() { ui.say("", ""); V.held = true; return p().x; }, move(from, dx) { if (V.held) p().hand = within(from + dx / unit(), p().x, WAY / 2); }, nudge(dir) { p().hand = within(p().hand + dir, p().x, WAY / 2); }, up() { V.held = false; if (p().hand < WAY / 2 - 0.15) p().hand = p().x; else p().hand = WAY / 2; }, say: () => `${comma(p().x + WAY / 2)} метр жол` }; };
const grips = createGrips(byId("hands"), {
  sack: sackGrip(), man: slideGrip("walk", "Адам", "Адамды ұстап, қызыл туға дейін сүйре.", (p) => world.screen(p.x, 1.15, 0.3)), ring: slideGrip("cart", "Сақина", "Сақинаны ұстап, оңға сүйре.", (p) => world.screen(...ropeEnd(p))),
  rope: { name: "Арқанның бұрышы", tip: "Арқанды ұстап, жоғары не төмен бұр.", at: () => (W().mode === "cart" ? world.screen(...ropeEnd(W().cart, HOLD)) : away), start() { ui.say("", ""); V.held = true; const c = W().cart, [x, y] = ropeEnd(c, HOLD); return [x - c.x - CART.hitch, y - CART.y]; }, move([x, y], dx, dy) { if (V.held) W().cart.angle = within(Math.round(Math.atan2(y - dy / unit(), Math.max(0.05, x + dx / unit())) * 36 / Math.PI) * 5, 0, STEEP); }, nudge(dir) { const c = W().cart; c.angle = within(c.angle + dir * TURN, 0, STEEP); }, up() { V.held = false; onSteep?.(); }, say: () => `${W().cart.angle} градус` },
  spare: { name: "Екінші қап", tip: "Қапты ұстап, бірінші қаптың үстіне апарып жібер.", drop: true, at() { const h = W().hoist; return W().mode === "hoist" && h.spare === "side" && !h.on ? world.screen(h.sx, h.sy, FRONT) : away; }, start() { ui.say("", ""); V.held = true; return [W().hoist.sx, W().hoist.sy]; }, move([x, y], dx, dy) { if (V.held) Object.assign(W().hoist, { sx: within(x + dx / unit(), -2.6, 1.2), sy: within(y - dy / unit(), SPARE.y, 3) }); }, nudge(dir, axis) { const h = W().hoist; if (axis === "y") h.sy = within(h.sy + dir * 0.4, SPARE.y, 3); else h.sx = within(h.sx + dir * 1.1, -2.6, 1.2); },
    up() { if (!V.held) return; V.held = false; const h = W().hoist; if (Math.abs(h.sx) < 0.85) { h.spare = "on"; sound.thud(); onLoaded?.(); return; } Object.assign(h, { sx: SPARE.x, sy: SPARE.y }); ui.say("bad", "Қап тұғырға жетпеді. Бірінші қаптың үстіне апарып жібер."); }, say: () => (W().hoist.spare === "on" ? "тұғырда" : "жерде") },
  lever: { name: "Шығырдың тұтқасы", tip: "Қызыл тұтқаны ұстап, оңға тарт.", at() { const h = W().hoist; return W().mode === "hoist" && !h.on && h.y === 0 ? world.screen(...leverTip(h), 0.3) : away; }, start() { ui.say("", ""); V.held = true; return W().hoist.lever; }, move(from, dx) { if (V.held) W().hoist.lever = within(from + dx / unit(), 0, 1); }, nudge(dir) { W().hoist.lever = dir > 0 ? 1 : 0; }, up() { if (!V.held) return; V.held = false; const h = W().hoist; if (h.lever > 0.6) { Object.assign(h, { lever: 1, on: true, t: 0 }); sound.lever(); } else h.lever = 0; }, say: () => (W().hoist.on ? "қосулы" : "өшірулі") },
}, () => S.busy);
function reset() { onLanded = onArrive = onSteep = onLoaded = onTop = onLost = null; Object.assign(V, CLEAN); grips.arm([]); }
function question(t, api) { api.head(t.ask, t.askHint); if (t.options) { api.builtin.choice(t, api); return; } api.builtin.number(t, api); if (matchMedia("(hover:hover)").matches) api.body.querySelector("input").focus({ preventScroll: true }); }
const once = (job) => () => { grips.arm([]); V.held = false; job(); };
/* Алдымен болжау, содан кейін қолмен тексеру */
function guess(t, api, act) { const box = el("div", "pick"); t.options.forEach((o, i) => box.append(api.button("", o, () => { sound.click(); api.head(t.then, t.thenHint); act(i === t.right ? t.good : t.miss); }))); api.body.append(box); }
const types = {
  lift(t, api) { world.set("lift"); V.secret = true; grips.arm(["sack"]); onLost = () => api.fail("Қап жерге түсті. Қораптың үстіне жеткізіп барып жібер."); onLanded = once(() => question(t, api)); },
  carry(t, api) { world.set("walk"); V.secret = true; guess(t, api, (text) => { V.secret = false; grips.arm(["man"]); onArrive = once(() => api.solved(text)); }); },
  angle(t, api) { world.set("cart"); V.secret = true; grips.arm(["rope"]); onSteep = () => { if (W().cart.angle < STEEP) { api.fail(`Қазір ${W().cart.angle}°. 60° болғанша көтер.`); return; } onSteep = null; sound.click(); api.say("", ""); api.head(t.then, t.thenHint); grips.arm(["ring"]); onArrive = once(() => question(t, api)); }; },
  fric(t, api) { world.set("cart"); V.rub = V.secret = true; grips.arm(["ring"]); onArrive = once(() => question(t, api)); },
  mine(t, api) {
    world.set("lift"); V.duel = [0, 0]; grips.arm(["sack"]); onLost = () => api.fail("Қап жерге түсті, уақыт басынан саналады."); const again = () => { world.set("lift"); grips.arm(["sack"]); };
    onLanded = () => { const s = W().sack.t, first = !V.duel[0]; grips.arm([]); if (first && s < SLOW) { api.fail(`${comma(s)} с. Бұл тез. Баяуырақ көтер: 4 с-тан көп.`); later(api, async (id) => { await api.waiter.pause(BETWEEN, id); again(); }); return; } if (!first && s > QUICK) { api.fail(`${comma(s)} с. Тағы тезірек: 3 с-тан аз.`); later(api, async (id) => { await api.waiter.pause(BETWEEN, id); again(); }); return; }
      V.duel[first ? 0 : 1] = s; if (first) { api.say("good", `${comma(s)} с, қуатың ${Math.round(power(300, s))} Вт.`); later(api, async (id) => { await api.waiter.pause(BETWEEN, id); api.say("", ""); api.head(t.then, t.thenHint); again(); }); return; } const [a, b] = V.duel.map((q) => Math.round(power(300, q))); api.remember("Сенің қуатың: баяу", `${a}\u00a0Вт`); api.remember("Сенің қуатың: тез", `${b}\u00a0Вт`); api.solved(t.good); };
  },
  winch(t, api) { world.set("hoist"); V.secret = true; grips.arm(["lever"]); onTop = once(() => question(t, api)); },
  heavy(t, api) { world.set("hoist", { hoist: { spare: "side" } }); guess(t, api, (text) => { grips.arm(["spare"]); onLoaded = () => { api.head(t.last, t.lastHint); grips.arm(["lever"]); onTop = once(() => api.solved(text)); }; }); },
};
function freeMode(api) {
  const row = el("div", "opts wrap"), tools = el("div", "opts wrap"); let mode = "lift"; api.head(FREE.title, FREE.hint); const USE = { lift: ["sack"], walk: ["man"], cart: ["rope", "ring"], hoist: ["spare", "lever"] };
  const open = (m) => { mode = m; reset(); api.say("", ""); world.set(m, m === "hoist" ? { hoist: { spare: "side" } } : {}); grips.arm(USE[m]); api.refresh(); };
  for (const [m, name] of FREE.modes) { const b = api.button("", name, () => { sound.click(); open(m); }); row.append(b); api.onRefresh(() => b.setAttribute("aria-pressed", String(mode === m))); } tools.append(api.button("", FREE.again, () => { sound.click(); open(mode); })); api.body.append(row, tools); open("lift");
}
function slide(p, dt, noise) { const before = p.x; p.x = chase({ x: p.x, y: 0 }, { x: p.hand, y: 0 }, STRIDE, dt).x; p.going = p.x !== before; if (p.going && beat > 0.32) { beat = 0; noise(); } if (p.going && p.x >= WAY / 2) { p.x = WAY / 2; const job = onArrive; onArrive = null; job?.(); } }
const live = {
  lift(w, dt) {
    const s = w.sack; if (s.on === "floor" || s.on === "bed") return; if (s.y > 0) s.t += dt; else s.t = 0;
    if (s.on === "hand") { Object.assign(s, chase(s, barrier(s, { x: s.hx, y: s.hy }), HAND_SPEED, dt)); return; }
    if (s.on === "land" && s.x < REST - 0.01) { const up = { x: s.x, y: s.hy }; Object.assign(s, chase(s, s.y < BED ? up : { x: Math.max(REST, s.hx), y: Math.max(BED, s.y) }, HAND_SPEED, dt)); return; }
    const base = overBed(s) ? BED : 0; s.y = Math.max(base, s.y - FALL_SPEED * dt); if (s.y > base) return; sound.thud(); if (base) { s.on = "bed"; onLanded?.(); } else { const lost = s.t > 0.35; Object.assign(s, { on: "floor", t: 0 }); if (lost) onLost?.(); }
  },
  walk(w, dt) { slide(w.walk, dt, sound.snowStep); }, cart(w, dt) { slide(w.cart, dt, sound.roll); },
  hoist(w, dt) { const h = w.hoist; if (!h.on) return; const v = hoistSpeed(massOf(h)); h.t = Math.min(LIFT / v, h.t + dt); h.y = Math.min(LIFT, v * h.t); if (beat > 0.2) { beat = 0; sound.motor(); } if (h.y >= LIFT) { h.on = false; h.lever = 0; sound.lever(); onTop?.(); } },
};
const massOf = (h) => (h.spare === "on" ? 2 : 1) * LOAD;
const arrowAt = (x, y, z, dx, dy, color, name, at) => { const u = unit(), [a, b] = world.screen(x, y, z); return { x: a, y: b, dx: dx * u, dy: -dy * u, color, name, at: [a + at[0] * u, b - at[1] * u], ...(at[2] ? { side: at[2] } : {}) }; }, tagAt = (x, y, z, s, color, side) => { const [a, b] = world.screen(x, y, z); return { x: a, y: b, s, color, ...(side ? { side } : {}) }; };
const drawn = {
  lift(w) { const s = w.sack, up = s.on === "hand" || s.on === "land", y = s.y + SIZE.h / 2, arrows = [arrowAt(s.x, y - 0.2, 0.4, 0, -0.85, RED, "mg = 200 Н", [0.16, -0.75])], spans = []; if (up) arrows.push(arrowAt(s.x, y + 0.2, 0.4, 0, 0.85, GREEN, "F = 200 Н", [0.16, 0.7])); if (s.y > 0.1) { const x = world.screen(s.x - 0.68, 0, 0.4)[0]; spans.push({ x, y1: world.screen(0, s.y, 0.4)[1], y2: world.screen(0, 0, 0.4)[1], s: `${comma(s.y)} м`, color: NIGHT, left: true }); } return { arrows, spans }; },
  walk(w) { const x = w.walk.x, y = SHOULDER + 0.85, went = x + WAY / 2, arrows = [arrowAt(x, y + 0.18, 0.3, 0, 0.62, GREEN, "F = 200 Н", [0.16, 0.5]), arrowAt(x + 0.52, y - 0.1, 0.3, 0, -0.62, RED, "mg", [0.14, -0.45])]; if (went > 0.15) arrows.push(arrowAt(-WAY / 2, 0.12, 1, went, 0, BLUE, `s = ${comma(went)} м`, [Math.max(0.1, went / 2 - 0.45), -0.42])); return { arrows, tags: went > 0.15 ? [tagAt(x - 0.16, y + 0.42, 0.3, "90°", NIGHT, "end")] : [] }; },
  cart(w) { const c = w.cart, a = c.angle * Math.PI / 180, [x, y] = ropeEnd(c), went = c.x + WAY / 2, arrows = [arrowAt(x, y, 0.1, Math.cos(a) * 0.9, Math.sin(a) * 0.9, GREEN, "F = 100 Н", c.angle > 30 ? [-0.1, 0.62, "end"] : [-0.2, 0.3])], tags = c.angle ? [tagAt(c.x + CART.hitch + 0.42, CART.y + 0.14, 0, `${c.angle}°`, NIGHT, "start")] : []; if (V.rub) arrows.push(arrowAt(c.x - 0.45, 0.3, 0.6, -0.9, 0, RED, "үйкеліс 100 Н", [-0.1, 0.2, "end"])); if (went > 0.15) arrows.push(arrowAt(-WAY / 2, 0.02, 1, went, 0, BLUE, `s = ${comma(went)} м`, [Math.max(0.1, went / 2 - 0.45), -0.42])); if (c.angle) arrows.push(arrowAt(c.x + CART.hitch, CART.y, 0, 1.15, 0, NIGHT, "", [0, 0])); return { arrows: arrows.map((q) => (q.color === NIGHT ? { ...q, thin: true } : q)), tags }; },
  hoist(w) { const h = w.hoist, y = deckTop(h), f = weight(massOf(h)), arrows = [arrowAt(0.78, y + 0.8, 0.4, 0, -0.75, RED, `mg = ${f} Н`, [0.14, -0.3])]; if (h.y > 0 || h.on) arrows.push(arrowAt(0, y + 1.05, 0.1, 0, 0.75, GREEN, `F = ${f} Н`, [0.18, 0.4])); const spans = h.y > 0.1 ? [{ x: world.screen(-1.6, 0, 0.3)[0], y1: world.screen(0, y, 0.3)[1], y2: world.screen(0, 0.16, 0.3)[1], s: `${comma(h.y)} м`, color: NIGHT, left: true }] : []; return { arrows, spans, tags: [tagAt(LEVER.x, 0, 1.3, `${WINCH} Вт`, NIGHT)].filter(() => !V.secret) }; },
};
const hide = (s) => (V.secret ? "?" : s), joules = (a) => hide(`${comma(a, 0)} Дж`);
const readings = {
  lift(w) { const s = w.sack, a = liftWork(SACK, s.y), rows = [["Жұмыс A", joules(a)], ["Уақыт t", `${comma(s.t)} с`]]; if (V.duel) return { bars: V.duel.map((t, i) => ({ name: i ? "тез" : "баяу", n: power(300, t) })), rows }; return { area: { f: weight(SACK), s: s.y, smax: 2, fmax: 240 }, rows: rows.slice(0, 1) }; },
  walk(w) { const s = w.walk.x + WAY / 2; return { area: { f: 0, full: weight(SACK), s, smax: WAY, fmax: 240 }, rows: [["Жол бойымен күш", hide("0 Н")], ["Жұмыс A", joules(work(weight(SACK), s, 90))]] }; },
  cart(w) { const c = w.cart, s = c.x + WAY / 2; if (V.rub) return { area: { f: -RUB, s, smax: WAY, fmax: 120, neg: true }, rows: [["Қолдың жұмысы", `${comma(work(PULL, s), 0)} Дж`], ["Үйкеліс жұмысы", joules(work(RUB, s, 180))]] }; const f = work(PULL, 1, c.angle); return { area: { f, full: PULL, s, smax: WAY, fmax: 120 }, rows: [["Алға тартатын бөлігі", `${comma(f, 0)} Н`], ["Жұмыс A", joules(work(PULL, s, c.angle))]] }; },
  hoist(w) { const h = w.hoist, f = weight(massOf(h)); return { area: { f, s: h.y, smax: LIFT, fmax: 2200 }, rows: [["Жұмыс A", `${comma(liftWork(massOf(h), h.y), 0)} Дж`], ["Уақыт t", `${comma(h.t)} с`], ["Қуат N", hide(`${WINCH} Вт`)]] }; },
};
ui = createLesson({ id: "work", steps: STEPS, tasks: TASKS, state: S, sound, types, onSolved() { V.secret = false; }, onFree(api) { reset(); freeMode(api); }, onTask(t) { reset(); if (t.type === "match") world.set("lift", { sack: { x: 0.3, y: BED, on: "bed" } }); } });
startLab({
  font: ["700 30px Podkova", "700 18px Inter"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); marks = createMarks(byId("over"), NIGHT); sheet = createSheet(byId("board")); orbit(canvas, world.stage); ui.go(0);
    return { stage: world.stage, tick(dt) { const w = W(); beat += dt; live[w.mode](w, dt); world.tick(dt); clock += dt; if (clock > 0.05) { clock = 0; marks(JSON.parse(JSON.stringify(drawn[w.mode](w), (k, q) => (typeof q === "number" ? Math.round(q) : q)))); sheet(readings[w.mode](w)); } grips.tick(); ui.waiter.tick(); } };
  },
});

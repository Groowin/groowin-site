import { BOAT, HEIGHT, LENGTHS, WEIGHT, canPull, comma, efficiency, foot, nearestLength, pose, pull, risen, rub, spent } from "./model.mjs";
import { STEPS, TASKS, FREE, NOTES } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { createWorkBar } from "./gauge.mjs";
import { CART_HOME, CART_Z, DRUM, createWorld } from "./world.mjs";
import { el, byId, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";
import { createMarks } from "../ортақ/marks.mjs";

const TURN = 2 * Math.PI, PER_TURN = 1, JAM = 0.22, WRONG = 0.7, NEAR = 1.15, PAUSE = 1800, BAR_MAX = 1440, BLUE = "#154b9c", CORAL = "#c22f0c", BROWN = "#6b3a12", INKY = "#1d3b45";
/* angle — саусақтың соңғы бұрышы; stuck/back — тұтқаның тіреліп тұрғаны, кері бұралғаны */
const CLEAN = { held: "", angle: 0, stuck: 0, back: 0, told: false, hide: [], turned: false }, V = {}, S = {}, sound = createSound();
let world, ui, marks, bar, onTop = null, onStuck = null, onLength = null, onCart = null, clock = 0, clicks = 0;
const W = () => world.W, unit = () => world.screen(1, 0)[0] - world.screen(0, 0)[0], within = (v, a, b) => Math.min(b, Math.max(a, v)), away = [-99, -99], later = (api, job) => { const id = api.waiter.next(); job(id).catch(ignoreStopped); }, say0 = () => ui.say("", ""), force = () => pull(W().L, W().way);
/* Тұтқа: саусақ шығырды қай радиуспен айналса да болады, тек сағат тілімен жүреді */
function wind(d) {
  const w = W(); if (w.s >= w.L) return; if (d < 0) { V.back -= d; if (V.back > WRONG && !V.told) { V.told = true; ui.say("bad", NOTES.back); } return; } V.back = 0;
  if (!canPull(w.L, w.way)) { const step = Math.min(d, JAM - V.stuck); V.stuck += step; w.turn += step; if (V.stuck >= JAM && !V.told) { V.told = true; sound.creak(); onStuck?.(); } return; }
  V.turned = true; w.turn += d; w.s = Math.min(w.L, w.s + d / TURN * PER_TURN); clicks += d; if (clicks > 0.5) { clicks = 0; sound.ratchet(); } if (w.s >= w.L - 1e-6) { w.s = w.L; V.held = ""; sound.bell(); onTop?.(); }
}
const grips = createGrips(byId("hands"), {
  crank: { name: "Тұтқа", tip: "Сары тұтқаны ұстап, қызыл жебе бағытымен дөңгелете айналдыр.", drop: true, at: () => (W().s >= W().L ? away : world.screen(...world.handle(), 0.6)), start() { say0(); V.held = "crank"; V.told = false; V.back = 0; const [x, y] = world.screen(...world.handle(), 0.6), [cx, cy] = world.screen(...DRUM, 0.6); V.angle = Math.atan2(y - cy, x - cx); return [x - cx, y - cy]; }, move([x, y], dx, dy) { if (V.held !== "crank") return; const a = Math.atan2(y + dy, x + dx), d = Math.atan2(Math.sin(a - V.angle), Math.cos(a - V.angle)); V.angle = a; wind(d); }, nudge(dir) { wind(dir * Math.PI / 4); }, up() { if (V.held === "crank") V.held = ""; W().turn -= V.stuck; V.stuck = 0; }, say: () => `қайық ${comma(W().s)} метр өтті` },
  ramp: { name: "Көлбеудің ұшы", tip: "Көлбеудің төменгі ұшын ұстап, солға тартсаң — ұзарады.", drop: true, at: () => (W().s > 0 ? away : world.screen(-foot(W().length ?? W().L), 0.05, 0.6)), start() { say0(); V.held = "ramp"; const w = W(); w.length = w.L; return -foot(w.L); }, move(from, dx) { if (V.held === "ramp") W().length = within(Math.hypot(Math.max(0.1, -(from + dx / unit())), HEIGHT), LENGTHS[0], LENGTHS.at(-1)); }, nudge(dir) { const w = W(); w.length = LENGTHS[within(LENGTHS.indexOf(nearestLength(w.length)) - dir, 0, LENGTHS.length - 1)]; }, up() { if (V.held !== "ramp") return; V.held = ""; const w = W(); w.L = nearestLength(w.length); w.length = null; sound.wood(); onLength?.(w.L); }, say: () => `ұзындығы ${comma(nearestLength(W().length ?? W().L))} метр` },
  cart: { name: "Арба", tip: "Сары арбаны ұстап, қайықтың астына апар да, жібер.", drop: true, at: () => (W().cart ? world.screen(W().cart[0], W().cart[1] + 0.2, CART_Z) : away), start() { say0(); V.held = "cart"; return [...W().cart]; }, move([x, y], dx, dy) { if (V.held === "cart") W().cart = [within(x + dx / unit(), -4.4, 1.5), within(y - dy / unit(), 0, 2)]; }, nudge() { const p = pose(0, W().L); W().cart = [p.x, p.y]; }, up() { if (V.held !== "cart") return; V.held = ""; const w = W(), [bx, by] = world.screen(...world.onBoat(0, 0.1), 0), [cx, cy] = world.screen(w.cart[0], w.cart[1] + 0.2, CART_Z); if (Math.hypot(bx - cx, by - cy) < NEAR * unit()) { w.cart = null; w.way = "wheels"; w.s = 0; sound.wood(); onCart?.(); } else w.cart = [...CART_HOME]; }, say: () => (W().cart && W().cart[1] > 0 ? "қайықтың астында" : "жерде") },
}, () => S.busy);
function reset() { onTop = onStuck = onLength = onCart = null; Object.assign(V, CLEAN, { hide: [] }); grips.arm([]); }
const setUp = (more) => { V.stuck = 0; world.set(more); }, arm = (list) => { grips.arm(list); W().arc = list.includes("crank") && !V.turned; };
function guess(t, api, act) { const box = el("div", "pick"); t.options.forEach((o, i) => box.append(api.button("", o, () => { sound.click(); api.head(t.then, t.thenHint); act(i === t.right ? t.good : t.miss); }))); api.body.append(box); }
const haulUp = (t, api, text) => { api.head(t.next, t.nextHint); arm(["crank"]); onTop = () => { grips.arm([]); api.solved(text); }; };
const types = {
  haul(t, api) { setUp({}); arm(["crank", "ramp"]); onStuck = () => api.fail(NOTES.stuck); onTop = () => { grips.arm([]); api.remember(`Сүйретіп, ${comma(W().L)} м көлбеумен`, `${force()}\u00a0Н`); api.solved(t.good); }; },
  count(t, api) { setUp({ L: 3, s: 3 }); V.hide = t.hide; api.builtin.number(t, api); },
  wheels(t, api) { setUp({ L: 3, cart: [...CART_HOME] }); guess(t, api, (text) => { arm(["cart"]); onCart = () => haulUp(t, api, text); }); },
  longer(t, api) { setUp({ L: 3, way: "wheels" }); guess(t, api, (text) => { arm(["ramp"]); onLength = (L) => { if (L < 4) { api.fail(t.short); return; } haulUp(t, api, text); }; }); },
};
function freeMode(api) {
  let way = "skid", L = 3; const box = el("div", "opts wrap"), begin = () => { setUp({ L, way, cart: way === "skid" ? [...CART_HOME] : null }); arm(["crank", "ramp", "cart"]); }; api.head(FREE.title, FREE.hint);
  onStuck = () => api.say("bad", NOTES.stuck); onLength = (v) => { L = v; }; onCart = () => { way = "wheels"; api.refresh(); }; onTop = () => later(api, async (id) => { await api.waiter.pause(PAUSE, id); begin(); });
  const change = (act) => { sound.click(); api.waiter.next(); api.say("", ""); L = W().L; act(); begin(); api.refresh(); }; for (const k of ["skid", "wheels"]) { const b = api.button("", FREE[k], () => change(() => { way = k; })); box.append(b); api.onRefresh(() => b.setAttribute("aria-pressed", String(way === k))); } box.append(api.button("", FREE.again, () => change(() => {}))); api.body.append(box); begin();
}
const point = (x, y, z = 0.4) => world.screen(x, y, z);
function forces(w, u) {
  const L = w.length ?? w.L, a = pose(w.s, L).a, far = (n) => (0.3 + n / WEIGHT * 0.6) * u, dir = [Math.cos(a), -Math.sin(a)], arrows = [], tags = [], [mx, my] = point(...world.onBoat(0, 0.3)), [bx, by] = point(...world.onBoat(BOAT / 2 + 0.05, 0.42)), [sx, sy] = point(...world.onBoat(-BOAT / 2, 0.06)), top = w.s >= w.L, live = V.held === "crank" || (w.s > 0 && !top);
  arrows.push({ x: mx, y: my, dx: 0, dy: far(WEIGHT), color: BLUE, name: `P = ${WEIGHT} Н`, at: [mx + 0.15 * u, my + far(WEIGHT) * 0.68], side: "start" });
  if (live && w.length === null) { const f = Math.min(force(), 450), r = rub(w.L, w.way), n = far(f), m = far(r) * 0.9; arrows.push({ x: bx, y: by, dx: dir[0] * n, dy: dir[1] * n, color: CORAL, name: `F = ${f} Н`, at: [bx + dir[0] * n * 0.5, by + dir[1] * n - 0.25 * u], side: "middle" }); arrows.push({ x: sx, y: sy, dx: -dir[0] * m, dy: -dir[1] * m, color: BROWN, name: w.s > 0 ? `Fүйк = ${r} Н` : "Fүйк", at: [sx - dir[0] * m * 0.6, sy - dir[1] * m + 0.36 * u], side: "middle" }); }
  const [lx, ly] = point(-foot(L) / 2, -0.58, 0.6); tags.push({ x: lx, y: ly, s: `l = ${comma(L)} м`, color: INKY }); const [hx, h1] = point(2.1, HEIGHT - 0.1, 1.3), [, h2] = point(2.1, 0, 1.3); return { arrows, tags, spans: [{ x: hx, y1: h1, y2: h2, s: `h = ${HEIGHT} м`, color: INKY }] };
}
function reading(w) { const L = nearestLength(w.length ?? w.L), f = pull(L, w.way), s = Math.round(w.s * 10) / 10, all = Math.round(f * s), good = Math.round(WEIGHT * risen(s, L)); return { force: f, way: comma(s), useful: good, lost: all - good, max: Math.max(BAR_MAX, spent(L, w.way)), eta: s > 0 ? `${comma(efficiency(L, w.way), 0)}%` : "–", hide: V.hide }; }
ui = createLesson({ id: "incline", steps: STEPS, tasks: TASKS, state: S, sound, types, onSolved() { V.hide = []; W().arc = false; }, onFree(api) { reset(); freeMode(api); }, onTask(t) { reset(); if (t.type === "match") setUp({ L: 4, way: "wheels", s: 1.4 }); } });
startLab({
  font: ["700 30px Bitter", "700 18px Rubik"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); marks = createMarks(byId("over"), INKY); bar = createWorkBar(byId("board")); orbit(canvas, world.stage); ui.go(0);
    return { stage: world.stage, tick(dt) { const w = W(); if (V.turned) w.arc = false; world.tick(dt); clock += dt; if (clock > 0.03) { clock = 0; marks(JSON.parse(JSON.stringify(forces(w, unit()), (k, q) => (typeof q === "number" ? Math.round(q) : q)))); bar(reading(w)); } grips.tick(); ui.waiter.tick(); } };
  },
});

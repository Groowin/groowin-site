import { BASE, CENTER, HEAVY, HOLES, LEAN, LENGTH, LIGHT, LOW, ROUND, FALLEN, SURFACES, TALL, ballStep, barTip, centerFrom, comma, degrees, hangAngle, nearest, rolyCenter, rolyStep, swing, turned, EDGE } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { createStrip } from "./gauge.mjs";
import { BALLS, BOARD, HINGE, NAIL, REST, SUPPORT_Y, TIPS, ballHeight, createWorld } from "./world.mjs";
import { el, byId, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";
import { createMarks } from "../ортақ/marks.mjs";

const PINK = "#c2134e", BLUE = "#1c5fb8", NAVY = "#22304f", CATCH = 0.75, HANDLE = [-1, 0.25], STEEP = 0.79, HALF = Math.PI / 2, PAUSE = 1800, SMALL_PUSH = 0.12, LEVELS = [0.35, 0.65, 0.95, 1.25, 1.55], C = centerFrom(HEAVY, LIGHT, LENGTH);
/* w — бұрыштық жылдамдықтар; tried — жылжытылған шарлар; raise — қуыршақты қайта тұрғызу */
const CLEAN = { held: "", w: 0, settled: false, shown: -1, tried: [], raise: false, peak: 0, fallW: [0, 0], tipped: [], hide: false, busy: false }, V = {}, S = {}, sound = createSound();
let world, ui, marks, strip, onHang = null, onBar = null, onBall = null, onDoll = null, onTruck = null, clock = 0;
const W = () => world.W, unit = () => world.screen(1, 0)[0] - world.screen(0, 0)[0], within = (v, a, b) => Math.min(b, Math.max(a, v)), away = [-99, -99], later = (api, job) => { const id = api.waiter.next(); job(id).catch(ignoreStopped); }, say0 = () => ui.say("", "");
const holeAt = (i) => world.onPlate(HOLES[i]), pin = (i) => { const [x, y] = turned(HOLES[i], W().a); W().at = [NAIL[0] - x, NAIL[1] - y]; }, closest = () => HOLES.map((_, i) => { const [x, y] = holeAt(i); return [Math.hypot(x - NAIL[0], y - NAIL[1]), i]; }).sort((a, b) => a[0] - b[0])[0];
const level = (v) => LEVELS.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a)), half = (v) => Math.round(v * 2) / 2;
const ballGrip = (i) => ({ name: `${["Ойыстағы", "Дөңестегі", "Жазықтағы"][i]} шар`, tip: "Шарды шетке қарай сүйреп, жібер.", drop: true, at: () => { const { x } = W().balls[i]; return world.screen(BALLS[i] + x, ballHeight(SURFACES[i], x), 0.3); }, start() { say0(); V.held = `ball${i}`; W().balls[i].v = 0; return W().balls[i].x; }, move(from, dx) { if (V.held === `ball${i}`) W().balls[i] = { x: within(from + dx / unit(), -EDGE + 0.1, EDGE - 0.1), v: 0 }; }, nudge(dir) { const b = W().balls[i]; W().balls[i] = { x: within(b.x + dir * 0.25, -EDGE + 0.1, EDGE - 0.1), v: 0 }; }, up() { if (V.held !== `ball${i}`) return; V.held = ""; sound.roll(); onBall?.(i, Math.abs(W().balls[i].x) > SMALL_PUSH); }, say: () => `ортасынан ${comma(W().balls[i].x * 10, 0)} сантиметр` });
const grips = createGrips(byId("hands"), {
  plate: { name: "Тақтайша", tip: "Тақтайшаны ұстап, тесігін шегеге апар да, жібер.", drop: true, at: () => { const [x, y] = world.onPlate(HANDLE); return world.screen(x, y, 0.3); }, start() { say0(); const w = W(); V.held = "plate"; V.settled = false; w.hung = -1; V.w = 0; return [...w.at]; }, move([x, y], dx, dy) { if (V.held !== "plate") return; const w = W(); w.at = [within(x + dx / unit(), -4, 4), within(y - dy / unit(), 1.2, 6)]; const [d, i] = closest(); if (d < 0.3) pin(i); }, nudge(dir) { V.pick = ((V.pick ?? -1) + dir + 3) % 3; pin(V.pick); }, up() { if (V.held !== "plate") return; V.held = ""; const [d, i] = closest(); if (d < CATCH) { W().hung = i; pin(i); sound.knock(); } }, say: () => (closest()[0] < CATCH ? `${closest()[1] + 1}-тесік шегеде` : "ілінбеген") },
  support: { name: "Тірек", tip: "Сары тіректі ұстап, оңға-солға жылжыт.", drop: true, at: () => world.screen(-LENGTH / 2 + W().support, SUPPORT_Y / 2, 0.4), start() { say0(); V.held = "support"; return W().support; }, move(from, dx) { if (V.held === "support") W().support = within(from + dx / unit(), 0.75, 3.4); }, nudge(dir) { W().support = within(half(W().support) + dir * 0.5, 1, 3); }, up() { if (V.held !== "support") return; V.held = ""; W().support = within(half(W().support), 1, 3); sound.knock(); onBar?.(); }, say: () => `ауыр шардан ${comma(W().support * 10, 0)} сантиметр` },
  ball0: ballGrip(0), ball1: ballGrip(1), ball2: ballGrip(2),
  weight: { name: "Жүк", tip: "Қара жүкті жоғары-төмен жылжыт.", drop: true, at: () => { const { a } = W().roly; if (Math.abs(a) > 0.12 || V.held === "doll") return away; const [x, y] = world.onRoly(W().weight); return world.screen(x, y, 0.9); }, start() { say0(); V.held = "weight"; W().roly = { a: 0, w: 0 }; return W().weight; }, move(from, dx, dy) { if (V.held === "weight") W().weight = within(from - dy / unit(), LEVELS[0], LEVELS.at(-1)); }, nudge(dir) { const i = LEVELS.indexOf(level(W().weight)); W().weight = LEVELS[within(i + dir, 0, 4)]; }, up() { if (V.held !== "weight") return; V.held = ""; W().weight = level(W().weight); sound.knock(); }, say: () => `түбінен ${comma(W().weight * 10, 1)} сантиметр` },
  doll: { name: "Қуыршақ", tip: "Қуыршақтың басынан ұстап еңкейт те, жібер.", drop: true, at: () => { if (Math.abs(W().roly.a) >= FALLEN) return away; const [x, y] = world.onRoly(2.95); return world.screen(x, y, 0.5); }, start() { say0(); V.held = "doll"; const a = within(W().roly.a, -LEAN, LEAN); W().roly = { a, w: 0 }; return a; }, move(from, dx) { if (V.held === "doll") W().roly = { a: within(from - dx / unit() / 2.6, -LEAN, LEAN), w: 0 }; }, nudge(dir) { W().roly = { a: within(W().roly.a - dir * 0.3, -LEAN, LEAN), w: 0 }; }, up() { if (V.held !== "doll") return; V.held = ""; V.peak = Math.abs(W().roly.a); if (V.peak < 0.35) { V.peak = 0; onDoll?.("small"); } }, say: () => `${comma(degrees(W().roly.a), 0)} градус еңкейді` },
  board: { name: "Тақтай", tip: "Тақтайдың ұшынан ұстап, жоғары тарт.", drop: true, at: () => { const [x, y] = turned([BOARD - 0.25, -0.1], W().tilt); return world.screen(HINGE[0] + x, HINGE[1] + y, 0.6); }, start() { say0(); V.held = "board"; return W().tilt; }, move(from, dx, dy) { if (V.held === "board") W().tilt = within(from - dy / unit() / (BOARD * 0.9), 0, STEEP); }, nudge(dir) { W().tilt = within(W().tilt + dir * 0.07, 0, STEEP); }, up() { if (V.held === "board") V.held = ""; }, say: () => `${comma(degrees(W().tilt), 0)} градус` },
}, () => S.busy);
/* ---- қозғалыс ---- */
const MOVES = {
  hang(w, dt) {
    if (V.held === "plate") return; if (w.hung < 0) { const k = Math.min(1, dt * 6), goal = nearest(w.a, 0.06); w.a += (goal - w.a) * k; w.at = [w.at[0] + (REST[0] - w.at[0]) * k, w.at[1] + (REST[1] - w.at[1]) * k]; return; }
    const goal = nearest(w.a, hangAngle(HOLES[w.hung])), s = swing({ a: w.a, w: V.w }, goal, dt); w.a = s.a; V.w = s.w; pin(w.hung); if (!V.settled && Math.abs(s.a - goal) < 0.012 && Math.abs(s.w) < 0.03) { V.settled = true; V.w = 0; w.a = goal; pin(w.hung); sound.bell(); onHang?.(w.hung); }
  },
  bar(w, dt) { w.tip += (barTip(half(w.support), SUPPORT_Y) - w.tip) * Math.min(1, dt * 4); },
  balls(w, dt) { w.balls = w.balls.map((b, i) => (V.held === `ball${i}` ? b : ballStep(b, SURFACES[i], dt))); },
  roly(w, dt) {
    if (V.held) return; if (V.raise) { w.roly = { a: w.roly.a * Math.max(0, 1 - dt * 4), w: 0 }; if (Math.abs(w.roly.a) < 0.01) { w.roly = { a: 0, w: 0 }; V.raise = false; } return; } if (Math.abs(w.roly.a) >= FALLEN) return; w.roly = rolyStep(w.roly, w.weight, dt);
    if (Math.abs(w.roly.a) >= FALLEN) { sound.thud(); V.peak = 0; onDoll?.("fell"); } else if (V.peak && Math.abs(w.roly.a) < 0.06 && Math.abs(w.roly.w) < 0.25) { V.peak = 0; onDoll?.("stood"); }
  },
  tilt(w, dt) {
    if (w.tilt < 0.05 && V.tipped.length && w.fall.every((f) => f === 0 || f === HALF)) { w.fall = [0, 0]; V.fallW = [0, 0]; V.tipped = []; }
    w.fall = w.fall.map((f, i) => { if (f === 0 && w.tilt <= TIPS[i]) return 0; if (f === HALF) return f; if (f === 0) { V.tipped = [...V.tipped, i]; } V.fallW[i] += (2 + 5 * Math.sin(f)) * dt; const n = f + V.fallW[i] * dt; if (n < HALF) return n; sound.thud(); V.fallW[i] = 0; setTimeout(() => onTruck?.(i), 0); return HALF; });
  },
};
/* ---- сабақ ---- */
function reset() { onHang = onBar = onBall = onDoll = onTruck = null; Object.assign(V, CLEAN, { tried: [], tipped: [], fallW: [0, 0], pick: undefined }); grips.arm([]); }
const setUp = (mode, more) => { world.set(mode, more); V.w = 0; V.settled = false; V.raise = false; V.peak = 0; V.tried = []; V.tipped = []; V.fallW = [0, 0]; if (mode === "bar") W().tip = barTip(W().support, SUPPORT_Y); }, BALL_IDS = ["ball0", "ball1", "ball2"];
/* Бірінші тапсырмада қай тесік қолданылды — екінші тапсырмаға соның сызығы керек */
let firstHole = 1;
const hung = (i, more = {}) => { setUp("hang", { hung: i, a: hangAngle(HOLES[i]), lines: [i], ...more }); pin(i); V.settled = true; };
function guess(t, api, act) { const box = el("div", "pick"); t.options.forEach((o, i) => box.append(api.button("", o, () => { sound.click(); api.head(t.then, t.thenHint); act(i === t.right ? t.good : t.miss); }))); api.body.append(box); }
const raise = (api) => later(api, async (id) => { await api.waiter.pause(PAUSE, id); V.raise = true; });
const types = {
  first(t, api) { firstHole = 1; setUp("hang"); grips.arm(["plate"]); onHang = (i) => { firstHole = i; W().lines = [i]; grips.arm([]); api.solved(t.good); }; },
  second(t, api) { hung(firstHole); grips.arm(["plate"]); onHang = (i) => { if (i === firstHole) { api.fail(t.same); return; } W().lines = [firstHole, i]; grips.arm([]); later(api, async (id) => { await api.waiter.pause(700, id); W().center = true; sound.bell(); api.solved(t.good); }); }; },
  where(t, api) { setUp("bar"); V.hide = true; api.builtin.number(t, api); },
  stand(t, api) { setUp("bar"); grips.arm(["support"]); onBar = () => { const { support } = W(); if (support !== C) { api.fail(support > C ? "3 кг шар басып кетті. Тіректі оған жақындат." : "1 кг шар басып кетті. Тіректі соған қарай жылжыт."); return; } grips.arm([]); later(api, async (id) => { await api.waiter.pause(900, id); W().center = true; api.solved(t.good); }); }; },
  balls(t, api) { setUp("balls"); grips.arm(BALL_IDS); onBall = (i, moved) => { if (!moved) { api.fail(t.small); return; } V.tried = [...new Set([...V.tried, i])]; if (V.tried.length < 3) return; grips.arm([]); onBall = null; later(api, async (id) => { await api.waiter.pause(PAUSE, id); api.head(t.ask, t.askHint); api.builtin.match(t, api); }); }; },
  doll(t, api) { setUp("roly"); guess(t, api, (text) => { grips.arm(["weight", "doll"]); onDoll = (what) => { if (what === "small") api.fail(t.small); else if (what === "fell") { api.fail("Құлады: массалар центрі ақ сақинадан жоғары. Жүкті төмендет."); raise(api); } else { grips.arm([]); api.remember("Қуыршақтың массалар центрі", `${comma(rolyCenter(W().weight) * 10)}\u00a0см`); api.solved(text); } }; }); },
  trucks(t, api) { setUp("tilt"); guess(t, api, (text) => { grips.arm(["board"]); onTruck = (i) => { api.remember(i ? "Жүгі биік көлік аударылды" : "Жүгі төмен көлік аударылды", `${comma(degrees(TIPS[i]), 0)}°`); if (W().fall.every((f) => f === HALF)) { grips.arm([]); api.solved(text); } }; }); },
};
function freeMode(api) {
  let mode = "hang"; const ids = { hang: ["plate"], bar: ["support"], balls: BALL_IDS, roly: ["weight", "doll"], tilt: ["board"] }, begin = () => { setUp(mode); grips.arm(ids[mode]); }, box = el("div", "opts wrap"); api.head(FREE.title, FREE.hint);
  onHang = (i) => { W().lines = [...new Set([...W().lines, i])]; W().center = W().lines.length > 1; }; onBar = () => {}; onBall = (i) => { V.tried = [...new Set([...V.tried, i])]; }; onDoll = (what) => { if (what === "fell") raise(api); }; onTruck = () => { if (W().fall.every((f) => f === HALF)) later(api, async (id) => { await api.waiter.pause(PAUSE, id); begin(); }); };
  const change = (act) => { sound.click(); api.waiter.next(); act(); begin(); api.refresh(); }; for (const [k, name] of FREE.modes) { const b = api.button("", name, () => change(() => { mode = k; })); box.append(b); api.onRefresh(() => b.setAttribute("aria-pressed", String(mode === k))); } box.append(api.button("", FREE.again, () => change(() => {}))); api.body.append(box); begin();
}
/* ---- көріністің үстіндегі белгілер ---- */
const point = (x, y, z = 0.3) => world.screen(x, y, z), gravity = (x, y, u, len, name = "mg", left = false) => { const [a, b] = point(x, y); return { x: a, y: b, dx: 0, dy: len * u, color: BLUE, name, at: [a + (left ? -0.17 : 0.17) * u, b + len * u * 0.85], side: left ? "end" : "start" }; }, tag = (x, y, s, color, side) => { const [a, b] = point(x, y); return { x: a, y: b, s, color, ...(side ? { side } : {}) }; };
const MARKS = {
  hang(w, u) { const out = { arrows: [], tags: [] }; if (w.center) { const [x, y] = world.onPlate(CENTER); out.arrows.push(gravity(x, y, u, 1.1)); out.tags.push(tag(x + 0.3, y + 0.12, "Массалар центрі", PINK, "start")); } else if (w.hung < 0 && V.held !== "plate") out.tags.push(tag(NAIL[0] + 0.5, NAIL[1] - 0.05, "Шеге", NAVY, "start")); return out; },
  bar(w, u) {
    const left = -LENGTH / 2, s = left + w.support, ball = (l) => { const [x, y] = turned([l - w.support, 0], w.tip); return [s + x, SUPPORT_Y + y]; }, [x1, y1] = ball(0), [x2, y2] = ball(LENGTH), tags = [tag(x1, y1 + 0.75, "3 кг", BLUE), tag(x2, y2 + 0.57, "1 кг", PINK)], row = 3.7, lines = [], put = (a, b, t, c) => { const [p, q] = point(a, row, 0), [r] = point(b, row, 0); lines.push([p, q, r, q]); tags.push(tag((a + b) / 2, row + 0.14, t, c)); };
    if (V.hide) put(left, left + LENGTH, "40 см", NAVY); else { put(left, s - 0.05, `l₁ = ${comma(w.support * 10, 0)} см`, BLUE); put(s + 0.05, left + LENGTH, `l₂ = ${comma((LENGTH - w.support) * 10, 0)} см`, PINK); } for (const x of [left, left + LENGTH]) { const [p, q] = point(x, row + 0.12, 0), [, r] = point(x, row - 0.12, 0); lines.push([p, q, p, r]); }
    return { arrows: w.center ? [gravity(left + C, SUPPORT_Y, u, 1.1)] : [], tags, lines };
  },
  balls: (w, u) => ({ arrows: w.balls.map((b, i) => gravity(BALLS[i] + b.x, ballHeight(SURFACES[i], b.x), u, 0.75)), tags: ["Ойыс", "Дөңес", "Жазық"].map((s, i) => tag(BALLS[i], 0.3, s, NAVY)) }),
  roly(w, u) { const c = rolyCenter(w.weight), [x, y] = world.onRoly(c), [a, b] = world.onRoly(w.weight), side = w.roly.a < -0.3 ? -1 : 1; return { arrows: [gravity(x, y, u, Math.min(0.95, y + 0.25))], tags: Math.abs(w.roly.a) >= FALLEN ? [] : [tag(x + side * 1.2, y + 0.1, "Массалар центрі", PINK, side > 0 ? "start" : "end"), tag(a - side * 1.2, b - 0.06, "Жүк", NAVY, side > 0 ? "end" : "start")] }; },
  tilt(w, u) { const lines = [], arrows = [], tags = [tag(HINGE[0] + 0.9, 0.1, `α = ${comma(degrees(w.tilt), 0)}°`, NAVY, "start")]; [LOW, TALL].forEach((h, i) => { const [x, y] = world.onTruck(i, BASE / 2, h), ground = HINGE[1] + (x - HINGE[0]) * Math.tan(w.tilt); if (w.fall[i] === 0) { const [a, b] = point(x, y, 0.8), [, d] = point(x, ground, 0.8); lines.push([a, b, a, d]); } arrows.push({ ...gravity(x, y, u, 0.62), thin: true, at: [point(x, y)[0] + 0.14 * u, point(x, y - 0.4)[1]] }); }); return { arrows, tags, lines }; },
};
const READS = {
  hang: (w) => [["Тік сызықтар", String(w.lines.length), w.lines.length > 0], ["Массалар центрі", w.center ? "табылды" : "?", w.center]],
  bar(w) { const l = half(w.support) * 10; if (V.hide) return [["3 кг · l₁", "?"], ["1 кг · l₂", "?"]]; return [["3 кг · l₁", `3 · ${comma(l, 0)} = ${comma(3 * l, 0)}`, l === C * 10], ["1 кг · l₂", `1 · ${comma(40 - l, 0)} = ${comma(40 - l, 0)}`, l === C * 10]]; },
  balls: (w) => ["Ойыс", "Дөңес", "Жазық"].map((k, i) => { const on = V.tried.includes(i) && V.held !== `ball${i}`; return [k, on ? ["қайтып келді", "кетіп қалды", "сонда қалды"][i] : "жылжыт", on]; }),
  roly(w) { const c = rolyCenter(w.weight); return [["Массалар центрі", `${comma(c * 10)}\u00a0см`, c < ROUND], ["Ақ сақина", "10\u00a0см"], ["Центр сақинадан", c < ROUND ? "төмен" : "жоғары", c < ROUND]]; },
  tilt: (w) => [["Тақтай көлбеуі", `${comma(degrees(w.tilt), 0)}°`], ...["Жүгі төмен", "Жүгі биік"].map((k, i) => [k, V.tipped.includes(i) ? `${comma(degrees(TIPS[i]), 0)}°-та құлады` : "тұр", V.tipped.includes(i)])],
};
ui = createLesson({ id: "center", steps: STEPS, tasks: TASKS, state: S, sound, types, onSolved() { V.hide = false; }, onFree(api) { reset(); freeMode(api); }, onTask(t) { reset(); if (t.type === "match") setUp("tilt", { tilt: 0.3 }); } });
startLab({
  font: ["700 30px 'Playpen Sans'", "700 18px 'PT Sans'"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); setUp("hang"); marks = createMarks(byId("over"), NAVY); strip = createStrip(byId("board")); orbit(canvas, world.stage); ui.go(0);
    return { stage: world.stage, tick(dt) { const w = W(); MOVES[w.mode](w, dt); world.tick(dt); clock += dt; if (clock > 0.03) { clock = 0; marks(JSON.parse(JSON.stringify(MARKS[w.mode](w, unit()), (k, q) => (typeof q === "number" ? Math.round(q) : q)))); strip(READS[w.mode](w)); } grips.tick(); ui.waiter.tick(); } };
  },
});

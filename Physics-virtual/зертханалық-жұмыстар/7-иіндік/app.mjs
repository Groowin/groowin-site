import { ADULT, CASTLE, CHEST, CHILD, HAND_MAX, LIFT, MOON, PULL_MAX, REACH, STEP, THRONE, canLift, comma, heavier, moment, needed, ropeForce, ropeWay, snap, strands, weight, work } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { createPlaque } from "./gauge.mjs";
import { HAND_LOW, HAND_TOP, PIVOT, SMALL, WHEEL, createWorld } from "./world.mjs";
import { el, byId, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";
import { createMarks } from "../ортақ/marks.mjs";

const BLUE = "#1c4fae", CORAL = "#b8380f", INKY = "#2b1216", PRESSING = 0.35, PRESSED = 0.8, SETTLE = 1300, PAUSE = 1600, JAMMED = 0.08;
/* press — қолдың тақтайды басу тереңдігі 0…1; hide — «?» болатын шамалар */
const CLEAN = { held: "", press: 0, hide: [], blocked: false }, V = { ...CLEAN }, S = {}, sound = createSound();
let world, ui, marks, plaque, onPlace = null, onPress = null, onRope = null, clock = 0, beat = 0;
const W = () => world.W, unit = () => world.screen(1, 0)[0] - world.screen(0, 0)[0], within = (v, a, b) => Math.min(b, Math.max(a, v)), away = [-99, -99], later = (api, job) => { const id = api.waiter.next(); job(id).catch(ignoreStopped); };
const LOADS = { adult: ["Әртіс", ADULT, 2.1], chest: ["Сандық", CHEST, 1.2], throne: ["Тақ", THRONE, 2.15] }, forceLeft = () => weight(LOADS[W().left][1]), forceRight = () => (W().right === "child" ? (V.held === "child" ? 0 : weight(CHILD)) : V.press > PRESSING ? Math.min(HAND_MAX, needed(forceLeft(), W().l1, W().l2)) : 0);
const loadWeight = () => (W().load === "castle" ? CASTLE : MOON), pull = () => ropeForce(loadWeight(), W().kind);
/* Тақтай моменті көп жаққа қисаяды */
function settle() { const w = W(); if (w.right === "hand") return; w.aim = heavier(V.held === "adult" ? 0 : moment(forceLeft(), w.l1), moment(forceRight(), w.l2)); }
function walker(id, name, tip, side) {
  const arm = side < 0 ? "l1" : "l2", spot = () => { const [x, y] = world.onPlank(side * W()[arm]); return [x, y]; };
  return {
    name, tip, drop: true, at() { const [x, y] = V.held === id ? W().float : spot(); return world.screen(x, y + (side < 0 ? 1.1 : 0.75), 0.2); }, start() { ui.say("", ""); V.held = id; const [x, y] = spot(); Object.assign(W(), { float: [x, y + 0.25], floating: id }); settle(); return [x, y + 0.25]; },
    move([x, y], dx, dy) { if (V.held === id) W().float = [side * within(side * (x + dx / unit()), STEP, REACH), within(y - dy / unit(), PIVOT + 0.1, 3)]; }, nudge(dir) { const w = W(); w.float = [side * within(side * w.float[0] + side * dir * STEP, STEP, REACH), PIVOT + 0.5]; },
    up() { if (V.held !== id) return; V.held = ""; const w = W(); w[arm] = snap(side * w.float[0]); w.float = null; sound.place(); settle(); if (w.aim) sound.creak(); onPlace?.(); }, say: () => `тіректен ${comma(V.held === id ? Math.abs(W().float[0]) : W()[arm])} метр`,
  };
}
const grips = createGrips(byId("hands"), {
  adult: walker("adult", "Әртіс", "Әртісті ұстап, тақтай бойымен жылжыт.", -1), child: walker("child", "Бала", "Баланы ұстап, тақтайдың басқа жеріне апар да, жібер.", 1),
  hand: { name: "Қол", tip: "Тақтайды ұста: оңға-солға жылжытсаң — орны өзгереді, төмен сүйресең — басасың.", drop: true, at: () => { const [x, y] = world.onPlank(W().l2); return world.screen(x, y, 0.4); }, start() { ui.say("", ""); V.held = "hand"; V.press = 0; return W().l2; }, move(from, dx, dy) { if (V.held === "hand") press(snap(from + dx / unit(), 0.5), within(dy / unit() / 0.9, 0, 1)); }, nudge(dir, axis) { if (axis === "y") press(W().l2, within(V.press - dir * 0.5, 0, 1)); else press(snap(W().l2 + dir * STEP, 0.5), V.press); }, up() { if (V.held !== "hand") return; V.held = ""; const deep = V.press; if (deep < PRESSED || !canLift(forceLeft(), W().l1, W().l2)) { V.press = 0; W().aim = -1; } if (deep > PRESSING) onPress?.(deep); }, say: () => `тіректен ${comma(W().l2)} метр, ${V.press > PRESSING ? `${comma(forceRight(), 0)} ньютонмен басып тұр` : "басылмаған"}` },
  rope: { name: "Арқан", tip: "Арқанның ұшын ұстап, төмен тарт.", drop: true, at: () => (W().h >= LIFT ? away : world.screen(WHEEL, W().hand)), start() { ui.say("", ""); V.held = "rope"; V.blocked = false; return W().hand; }, move(from, dx, dy) { if (V.held === "rope") haul(from - dy / unit()); }, nudge(dir) { haul(W().hand + dir * 0.5); }, up() { if (V.held !== "rope") return; V.held = ""; onRope?.(); }, say: () => `жүк ${comma(W().h)} метр көтерілді` },
}, () => S.busy);
function press(l2, deep) { const w = W(), was = V.press; w.l2 = l2; V.press = deep; const ok = canLift(forceLeft(), w.l1, l2); w.aim = ok ? -1 + 2 * deep : -1; if (was <= PRESSING && deep > PRESSING) (ok ? sound.creak : sound.stuck)(); }
/* Арқан тек төмен тартқанда жүреді, жіберсең тежегіш ұстап қалады */
function haul(y) {
  const w = W(), low = pull() > PULL_MAX ? HAND_TOP - JAMMED : HAND_LOW, next = within(y, low, HAND_TOP), way = w.hand - next; if (pull() > PULL_MAX && y < HAND_TOP - 0.3 && !V.blocked) { V.blocked = true; sound.stuck(); } w.hand = next; if (way <= 0 || pull() > PULL_MAX) return; w.h = Math.min(LIFT, w.h + way / strands(w.kind)); if (beat > 0.07) { beat = 0; sound.ratchet(); } if (w.h >= LIFT - 1e-6) { w.h = LIFT; V.held = ""; sound.tada(); onRope?.(); }
}
function reset() { onPlace = onPress = onRope = null; Object.assign(V, CLEAN, { hide: [] }); grips.arm([]); }
function question(t, api) { grips.arm([]); api.head(t.ask, t.askHint); api.builtin.number(t, api); if (matchMedia("(hover:hover)").matches) api.body.querySelector("input").focus({ preventScroll: true }); }
function guess(t, api, act) { const box = el("div", "pick"); t.options.forEach((o, i) => box.append(api.button("", o, () => { sound.click(); api.head(t.then, t.thenHint); act(i === t.right ? t.good : t.miss); }))); api.body.append(box); }
const lever = (more) => { world.set("lever", more); if (W().right === "hand") W().aim = -1; else settle(); }, rig = (more) => world.set("pulley", more);
/* Бала қойылған сайын салыстырады; теңескенде тақтай тынышталғанша күтеді */
const weigh = (api, act) => () => { const w = W(), l = moment(forceLeft(), w.l1), r = moment(forceRight(), w.l2); if (w.aim) { api.fail(w.aim < 0 ? "Сол жақ басып кетті. Баланы тіректен алыстат." : "Оң жақ басып кетті. Баланы тірекке жақындат."); return; } if (l !== r) return; grips.arm([]); later(api, async (id) => { await api.waiter.pause(SETTLE, id); act(); }); };
const raised = (act) => () => { if (W().h >= LIFT) { grips.arm([]); act(); } };
const types = {
  balance(t, api) { lever({}); grips.arm(["child"]); onPlace = weigh(api, () => api.solved(t.good)); },
  edge(t, api) { lever({ l1: 1.5, l2: 1 }); V.hide = ["m1", "m2"]; grips.arm(["child"]); onPlace = () => { if (W().l2 < REACH) { api.fail(t.miss); return; } weigh(api, () => question(t, api))(); }; },
  scales(t, api) { lever({ left: "chest", l2: 1 }); V.hide = ["f1", "m1"]; grips.arm(["child"]); onPlace = weigh(api, () => question(t, api)); },
  throne(t, api) { lever({ left: "throne", right: "hand", l2: 1 }); guess(t, api, (text) => { grips.arm(["hand"]); onPress = (deep) => { const w = W(); if (!canLift(forceLeft(), w.l1, w.l2)) { api.fail(`Мұнда ${comma(needed(forceLeft(), w.l1, w.l2), 0)} Н керек, ал қолыңда 400 Н ғана. Тіректен алысырақ бас.`); return; } if (deep < PRESSED) { api.fail("Күшің жетеді. Төменірек, соңына дейін бас."); return; } grips.arm([]); api.remember(`Тақты ${comma(w.l2)} м-ден көтердің`, `${comma(needed(forceLeft(), w.l1, w.l2), 0)}\u00a0Н`); later(api, async (id) => { await api.waiter.pause(700, id); api.solved(text); }); }; }); },
  still(t, api) { rig({}); guess(t, api, (text) => { grips.arm(["rope"]); onRope = raised(() => api.solved(text)); }); },
  moving(t, api) { rig({ kind: "moving" }); V.hide = ["F"]; grips.arm(["rope"]); onRope = raised(() => { V.hide = ["F", "s"]; question(t, api); }); },
  way(t, api) { rig({ kind: "moving", h: LIFT, hand: HAND_LOW }); V.hide = ["s"]; api.builtin.number(t, api); },
  castle(t, api) { rig({ load: "castle" }); chooser(api, () => { if (!api.frozen) onRope = haulCastle; }); grips.arm(["rope"]); const haulCastle = () => { if (W().h >= LIFT) { grips.arm([]); api.solved(t.good); } else if (V.blocked) api.fail("Орнынан қозғалмады: 500 Н керек, қолың 300 Н-мен тартады. Басқа блокты таңда."); }; onRope = haulCastle; },
};
function chooser(api, after) { const box = el("div", "opts wrap"); for (const [k, name] of Object.entries(FREE.kinds)) { const b = api.button("", name, () => { if (V.held) return; sound.click(); ui.say("", ""); rig({ load: W().load, kind: k }); grips.arm(["rope"]); after(); api.refresh(); }); box.append(b); api.onRefresh(() => { b.setAttribute("aria-pressed", String(W().kind === k)); b.disabled = api.frozen; }); } api.body.append(box); return box; }
function freeMode(api) {
  let mode = "lever", kind = "fixed"; const box = el("div", "opts wrap"), begin = () => { V.press = 0; if (mode === "lever") lever({}); else if (mode === "throne") lever({ left: "throne", right: "hand", l2: 2 }); else rig({ kind }); grips.arm({ lever: ["adult", "child"], throne: ["hand"], pulley: ["rope"] }[mode]); }, rest = () => later(api, async (id) => { await api.waiter.pause(PAUSE, id); begin(); }); api.head(FREE.title, FREE.hint);
  onRope = () => { if (W().h >= LIFT) rest(); }; onPress = (deep) => { if (deep >= PRESSED && canLift(forceLeft(), W().l1, W().l2)) rest(); };
  const change = (act) => { sound.click(); api.waiter.next(); act(); begin(); api.refresh(); }; for (const [k, name] of FREE.modes) { const b = api.button("", name, () => change(() => { mode = k; })); box.append(b); api.onRefresh(() => b.setAttribute("aria-pressed", String(mode === k))); }
  const other = api.button("", "", () => change(() => { kind = kind === "fixed" ? "moving" : "fixed"; })); api.onRefresh(() => { other.textContent = `${FREE.kinds[kind]} блок`; other.hidden = mode !== "pulley"; }); box.append(other, api.button("", FREE.again, () => change(() => {}))); api.body.append(box); begin();
}
const point = (x, y, z = 0.3) => world.screen(x, y, z), tagged = (x, y, s, color, side) => { const [a, b] = point(x, y); return { x: a, y: b, s, color, ...(side ? { side } : {}) }; };
function leverMarks(w, u) {
  const arrows = [], tags = [], lines = [], [name, m, tall] = LOADS[w.left], secret = V.hide.includes("f1"), row = 0.3, side = (s, l, f, key, color, label) => {
    const [x, y] = world.onPlank(s * l), [px, py] = point(x, y), hidden = V.hide.includes(key); if (f) { const n = (0.35 + f / 900 * 0.55) * u; arrows.push({ x: px, y: py, dx: 0, dy: n, color, name: `${label} = ${hidden ? "?" : comma(f, 0)} Н`.replace("? Н", "?"), at: [px + s * 0.17 * u, py + n * 0.5], side: s > 0 ? "start" : "end" }); }
    const [a, b] = point(0, row), [c] = point(x, row); lines.push([a, b, c, b]); tags.push(tagged(x / 2 + s * 0.12, row - 0.34, `l${s < 0 ? "₁" : "₂"} = ${comma(l)} м`, color));
  };
  if (V.held !== "adult") { side(-1, w.l1, forceLeft(), "f1", BLUE, "F₁"); const [x, y] = world.onPlank(-w.l1); tags.push(tagged(x, y + tall, `${name}: ${secret ? "?" : m} кг`, BLUE)); }
  if (w.right === "child") { if (V.held !== "child") { side(1, w.l2, weight(CHILD), "f2", CORAL, "F₂"); const [x, y] = world.onPlank(w.l2); tags.push(tagged(x, y + 1.5, `Бала: ${CHILD} кг`, CORAL)); } else { const l = snap(Math.abs(w.float[0])), [a, b] = point(0, row), [c] = point(l, row); lines.push([a, b, c, b]); tags.push(tagged(l / 2 + 0.12, row - 0.34, `l₂ = ${comma(l)} м`, CORAL)); } }
  else { const f = forceRight(), [x, y] = world.onPlank(w.l2), [px, py] = point(x, y); side(1, w.l2, 0, "f2", CORAL, "F"); if (f) { const n = (0.5 + f / 900) * u; arrows.push({ x: px, y: py - n - 0.1 * u, dx: 0, dy: n, color: CORAL, name: `F = ${comma(f, 0)} Н`, at: [px, py - n - 0.25 * u], side: "middle" }); } }
  return { arrows, tags, lines };
}
function pulleyMarks(w, u) {
  const r = world.rigging(), f = pull(), p = loadWeight(), q = V.hide.includes("F") ? "?" : `${comma(f, 0)} Н`, arrows = [], spans = [], [lx, ly] = point(r.x, r.y - 0.72), [hx, hy] = point(WHEEL, w.hand); arrows.push({ x: lx, y: ly, dx: 0, dy: 0.75 * u, color: BLUE, name: `P = ${p} Н`, at: [lx + 0.2 * u, ly + 0.6 * u], side: "start" });
  if (w.h < LIFT || V.held) arrows.push({ x: hx, y: hy, dx: 0, dy: (0.5 + Math.min(f, PULL_MAX) / 500) * u, color: CORAL, name: `F = ${q}`, at: [hx + 0.25 * u, hy + 0.1 * u], side: "start" }); const ups = r.two ? [-WHEEL - SMALL * 2, -WHEEL] : [-WHEEL], base = r.two ? r.low + 0.1 : r.top + 0.15; ups.forEach((x, i) => { const [a, b] = point(x, base); arrows.push({ x: a, y: b, dx: 0, dy: -0.75 * u, thin: true, color: CORAL, ...(i ? {} : { name: "F", at: [a - 0.18 * u, b - 0.4 * u], side: "end" }) }); });
  if (w.h > 0.05) { const [x, y1] = point(-2.4, r.y - 0.65), [, y2] = point(-2.4, 0.3); spans.push({ x, y1, y2, s: `h = ${comma(w.h, 1)} м`, color: BLUE, left: true }); } return { arrows, spans };
}
function reading(w) {
  if (w.mode === "lever") { const f = forceRight(), l = V.held === "adult" ? 0 : forceLeft(); return { left: { name: LOADS[w.left][0], f: l, l: w.l1, m: moment(l, w.l1) }, right: { name: w.right === "child" ? "Бала" : "Қол", f, l: w.l2, m: moment(f, w.l2) }, hide: V.hide }; }
  const f = pull(), p = loadWeight(), h = Math.round(w.h * 10) / 10, s = ropeWay(h, w.kind), q = (k, t) => (V.hide.includes(k) ? "?" : t); return { cells: [["Тартатын күш", q("F", `${comma(f, 0)}\u00a0Н`)], ["Тартылған арқан", q("s", `${comma(s, 1)}\u00a0м`)], ["Жүктің салмағы", `${p}\u00a0Н`], ["Жүк көтерілді", `${comma(h, 1)}\u00a0м`]], sum: V.hide.length ? "Қолдың жұмысы: ?" : `Қолдың жұмысы: <b>${comma(work(f, s), 0)}\u00a0Дж</b> · Жүктің энергиясы: <b>${comma(work(p, h), 0)}\u00a0Дж</b>` };
}
ui = createLesson({ id: "lever", steps: STEPS, tasks: TASKS, state: S, sound, types, onSolved() { V.hide = []; }, onFree(api) { reset(); freeMode(api); }, onTask(t) { reset(); if (t.type === "match") lever({ l2: 2 }); } });
startLab({
  font: ["700 30px Lora", "700 18px 'Source Sans 3'"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); lever({}); marks = createMarks(byId("over"), INKY); plaque = createPlaque(byId("board")); orbit(canvas, world.stage); ui.go(0);
    return { stage: world.stage, tick(dt) { const w = W(); beat += dt; if (w.mode === "pulley" && V.held !== "rope" && w.h < LIFT) w.hand += (HAND_TOP - w.hand) * Math.min(1, dt * 7); world.tick(dt); clock += dt; if (clock > 0.04) { clock = 0; const whole = (k, q) => (typeof q === "number" ? Math.round(q) : q); marks(JSON.parse(JSON.stringify((w.mode === "lever" ? leverMarks : pulleyMarks)(w, unit()), whole))); plaque(reading(w)); } grips.tick(); ui.waiter.tick(); } };
  },
});

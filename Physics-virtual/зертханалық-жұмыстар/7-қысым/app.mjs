import { BEASTS, BLOCK, NEST, PEG, POSES, footArea, grouped, nestHolds, pegPressure, perCell, pressure, sinkDepth } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { PLUM, RUST, createLabels, createPrintBoard } from "./gauge.mjs";
import { SPOTS, createWorld } from "./world.mjs";
import { el, byId, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";

/* move — сүйрелетін тастың нөмірі; per: "ask" | "show" — бір торға түсетін күш; pa — паскаль көрсетілсін бе; depths — іздердің тереңдігі жазылсын ба */
const BLOCKS = ["block", "tall"], HOVER = 1.2, CM = 10, WALK = { camelFrom: -2.6, horseFrom: -4.7, way: 6.4, unit: 70, camel: -3.2, horse: -1.1 }, CLEAN = { move: -1, per: "", pa: false, depths: true, held: false, pushed: false, seen: null }, V = { ...CLEAN }, S = {}, sound = createSound();
let world, ui, labels, board, onLand = null, onPeg = null, noise = 0, footfall = 0;
const W = () => world.W, unit = () => { const a = world.screen(0, 0), b = world.screen(1, 0); return b[0] - a[0]; }, clampTo = (v, a, b) => Math.min(b, Math.max(a, v)), cm = (v) => `${v.toFixed(1).replace(".", ",")} см`;
const later = (api, job) => { const id = api.waiter.next(); job(id).catch(ignoreStopped); };
/* Тас: load — неше тастың салмағы түсіп тұр; sit — құмда тұр ма; on — қай тастың үстінде */
const stone = (x, pose, more = {}) => ({ x, y: HOVER, pose, sink: 0, load: 1, sit: false, on: null, ...more }), depthOf = (s) => sinkDepth(pressure(BLOCK * s.load, footArea(POSES[s.pose]))) / CM, printOf = (s) => ({ x: s.x, z: -POSES[s.pose][2] / 2, w: POSES[s.pose][0], d: POSES[s.pose][2], sink: depthOf(s), stone: true }), settled = (x, pose, load = 1) => { const s = stone(x, pose, { load, sit: true, fall: false }); s.sink = depthOf(s); s.y = -s.sink; return s; };
const seat = () => W().stones.find((s) => s.sit && s === W().stones[V.move]) || W().stones.findLast((s) => s.sit);
const leash = (kind, name) => ({
  name, tip: "Осыдан ұстап, оңға қарай тарт.", at: () => { const b = W()[kind]; return b ? world.screen(b.x, 1.9, b.z) : [-99, -99]; }, start: () => { ui.say("", ""); return W()[kind]?.x ?? 0; },
  move(from, dx) { const b = W()[kind]; if (!b) return; V.seen = kind; lead(kind, from + dx / unit()); }, nudge(dir) { const b = W()[kind]; if (b) { V.seen = kind; lead(kind, b.goal + dir * 0.6); } }, up() { const b = W()[kind]; if (b) b.moving = false; }, say: () => `${Math.round(((W()[kind]?.x ?? WALK[`${kind}From`]) - WALK[`${kind}From`]) * WALK.unit / 100)} метр`,
});
/* Мал тек алға жүреді, әр адымда ізі қалады */
function lead(kind, x) {
  const w = W(), b = w[kind], goal = clampTo(x, b.x, WALK[`${kind}From`] + WALK.way); if (goal <= b.x) return; b.moving = true; b.goal = goal;
}
function walkOn(dt) {
  const w = W(); for (const kind of ["camel", "horse"]) { const b = w[kind]; if (!b || !(b.goal > b.x)) { if (b) b.moving = false; continue; } b.x = Math.min(b.goal, b.x + dt * 3.4); b.moving = true; if (b.x - b.mark < 0.42) continue; b.mark = b.x; b.left = !b.left; w.prints = [...w.prints, { x: b.x - 0.75, z: b.z + (b.left ? 0.27 : -0.27), r: kind === "camel" ? 0.28 : 0.15, sink: b.sink }]; if (b.x - footfall > 0) sound.step(); }
}
const grips = createGrips(byId("hands"), {
  stone: {
    name: "Тас", drop: true, tip: "Тасты осыдан ұстап, құмға апар да, жібер.", at: () => { const s = W().stones[V.move]; return s && BLOCKS.includes(W().mode) ? world.screen(s.x, s.y + POSES[s.pose][1] / 2) : [-99, -99]; },
    start() { ui.say("", ""); const s = W().stones[V.move]; V.held = true; Object.assign(s, { sit: false, fall: false }); return { x: s.x, y: s.y }; },
    move(from, dx, dy) { const s = W().stones[V.move]; if (!V.held || !s) return; s.x = clampTo(from.x + dx / unit(), -4.6, 4.6); s.y = clampTo(from.y - dy / unit(), 0.05, 2.4); }, nudge(dir, axis) { const s = W().stones[V.move]; if (!s) return; if (axis === "y") s.y = clampTo(s.y + dir * 0.5, 0.05, 2.4); else s.x = clampTo(s.x + dir, -4.6, 4.6); },
    up() { if (!V.held) return; V.held = false; const s = W().stones[V.move]; if (!s) return; Object.assign(s, V.place(s)); s.fall = true; }, say: () => { const s = W().stones[V.move]; return s ? `${s.x.toFixed(1)} дециметр` : ""; },
  },
  camel: leash("camel", "Түйе"), horse: leash("horse", "Жылқы"),
  peg: { name: "Қазық", drop: true, tip: "Қазықтың үстінен ұстап, төмен сүйре.", at: () => (W().mode === "peg" ? world.screen(0, 2.85 - W().peg) : [-99, -99]), start() { ui.say("", ""); V.held = true; V.pushed = true; return W().peg; }, move(from, dx, dy) { if (!V.held) return; W().peg = clampTo(from + dy / unit(), 0, W().flip ? 0.03 : 1.1); if (W().flip && dy > 14) sound.creak(); }, nudge(dir) { W().peg = clampTo(W().peg - dir * 0.3, 0, W().flip ? 0.03 : 1.1); }, up() { if (!V.held) return; V.held = false; onPeg?.(); }, say: () => cm(W().peg * 20) },
  edge: { name: "Тақтайдың ұзындығы", tip: "Тақтайдың шетін ұстап, оңға сүйре.", at: () => (W().mode === "nest" ? world.screen(W().board / 4, 0.07 - W().sink) : [-99, -99]), start() { ui.say("", ""); V.held = true; return W().board; }, move(from, dx) { if (V.held) W().board = Math.round(clampTo(from + dx / unit() * 4, 4, 14)); }, nudge(dir) { W().board = clampTo(W().board + dir, 4, 14); }, up() { V.held = false; }, say: () => `${W().board} дециметр` },
}, () => S.busy);
function reset() { onLand = onPeg = null; Object.assign(V, CLEAN, { place: () => ({}) }); grips.arm([]); }
/* Босаған жердің ең жақынына түседі */
const nearestFree = (s) => { const taken = W().prints.filter((p) => p.stone).map((p) => p.x), open = SPOTS.filter((x) => !taken.some((t) => Math.abs(t - x) < 1)), list = open.length ? open : SPOTS; return { x: list.reduce((a, b) => (Math.abs(b - s.x) < Math.abs(a - s.x) ? b : a)) }; };
const quiz = (t, api, title, hint) => { api.head(title, hint); api.builtin.choice(t, api); };
function question(t, api) { api.head(t.ask, t.askHint); api.builtin.number(t, api); if (matchMedia("(hover:hover)").matches) api.body.querySelector("input").focus({ preventScroll: true }); }
const allPrints = () => [settled(SPOTS[0], 0), settled(SPOTS[1], 1)].map(printOf);
const types = {
  prints(t, api) {
    world.set("block", { stones: [stone(0, 0)] }); V.move = 0; V.place = nearestFree; grips.arm(["stone"]);
    const turn = api.button("go", t.button, () => { const w = W(), s = w.stones[0]; turn.disabled = true; w.prints = [...w.prints, printOf(s)]; w.stones = [stone(s.x, s.pose + 1, { y: s.y, rise: true })]; api.say("", ""); sound.turn(); later(api, async (id) => { await api.waiter.until(() => !w.stones[0].rise, id); grips.arm(["stone"]); }); }); turn.disabled = true; api.body.append(turn);
    onLand = (s) => { grips.arm([]); if (s.pose < 2) { turn.disabled = false; api.head(t.title, s.pose ? "Соңғы рет аудар да, бос жерге қой." : "Енді тасты аудар да, қасына қой."); api.body.append(turn); return; } later(api, async (id) => { await api.waiter.pause(900, id); quiz(t, api, t.ask, t.askHint); }); };
  },
  share(t, api) { world.set("block", { prints: allPrints(), stones: [settled(SPOTS[2], 2)] }); V.per = "ask"; api.builtin.number(t, api); },
  pascal(t, api) { world.set("block", { prints: allPrints(), stones: [settled(SPOTS[2], 2)] }); V.per = "show"; api.builtin.number(t, api); },
  pair(t, api) {
    const start = () => { world.set("block", { stones: [settled(-4, 1), settled(0.6, 0), stone(4.6, 0)] }); Object.assign(V, { move: 2, per: "show", pa: true }); grips.arm(["stone"]); }; start(); V.place = (s) => (Math.abs(s.x - 0.6) < 2.1 ? { x: 0.6, on: 1 } : { x: s.x < -1.4 ? 0.6 : 3.7, on: s.x < -1.4 ? 1 : null });
    onLand = (s) => { grips.arm([]); if (s.on !== null) { later(api, async (id) => { await api.waiter.pause(900, id); api.solved(t.good); }); return; } later(api, async (id) => { V.side = true; api.fail(t.bad); await api.waiter.pause(3200, id); V.side = false; start(); }); };
  },
  walk(t, api) {
    const animal = (kind) => ({ x: WALK[`${kind}From`], z: WALK[kind], sink: sinkDepth(pressure(BEASTS[kind].force, BEASTS[kind].cells)) / WALK.unit, mark: WALK[`${kind}From`], goal: WALK[`${kind}From`], moving: false }); world.set("walk", { camel: animal("camel"), horse: animal("horse") }); V.depths = false; const box = el("div", "pick");
    t.options.forEach((o, i) => box.append(api.button("", o, () => { sound.click(); api.head(t.then, t.thenHint); grips.arm(["camel", "horse"]); V.depths = true; later(api, async (id) => { await api.waiter.until(() => ["camel", "horse"].every((k) => W()[k].x >= WALK[`${k}From`] + WALK.way - 0.05), id); grips.arm([]); api.say(i === t.right ? "good" : "bad", i === t.right ? "Болжамың дәл: жылқы 14 см, түйе 8 см батты." : "Жылқы тереңірек батты: 14 см. Түйе — 8 см."); await api.waiter.pause(2600, id); api.say("", ""); V.seen = "camel"; V.per = "ask"; question(t, api); }); }))); api.body.append(box);
  },
  peg(t, api) {
    world.set("peg", { flip: 1, turn: 1 }); grips.arm(["peg"]); const turn = api.button("go quiet", t.button, () => { sound.turn(); W().flip = W().flip ? 0 : 1; W().peg = 0; V.pushed = false; api.say("", ""); }); api.body.append(turn); api.onRefresh(() => { turn.disabled = api.frozen; });
    onPeg = () => { const w = W(); if (w.flip) { w.peg = 0; api.fail("Кірмеді: қысым 100 000 Па ғана, ал тақырға 2 000 000 Па керек. Қазықты аудар."); return; } if (w.peg < 0.8) { sound.dig(); api.say("bad", "Кіріп жатыр. Соңына дейін бас."); return; } grips.arm([]); w.peg = 1.1; sound.dig(); api.solved(t.good); };
  },
  nest(t, api) {
    world.set("nest"); grips.arm(["edge"]); const go = api.button("go", t.button, () => {
      const w = W(), p = pressure(NEST.load, w.board * NEST.deep), safe = nestHolds(w.board); go.disabled = true; grips.arm([]); api.say("", ""); sound.creak(); w.want = { load: 0, sink: safe ? sinkDepth(p) / 20 : 0.62 };
      later(api, async (id) => { await api.waiter.until(() => w.load < 0.01 && Math.abs(w.sink - w.want.sink) < 0.01, id); sound.thud(p); await api.waiter.pause(700, id); if (safe) { api.solved(`p = ${grouped(p)} Па. Ұя аман!`); return; } api.fail(`p = ${grouped(p)} Па, ұя 2000 Па-ға шыдайды. Құм шөге бастады: тақтайды ұзарт.`); await api.waiter.pause(1800, id); w.want = { load: 2.6, sink: 0 }; await api.waiter.until(() => w.load > 2.5 && w.sink < 0.01, id); w.want = null; go.disabled = false; grips.arm(["edge"]); });
    }); api.body.append(go);
  },
};
function freeMode(api) {
  api.head(FREE.title, FREE.hint); let pose = 0, n = 1; const fresh = (prints) => { world.set("tall", { prints, stones: [stone(0, pose, { load: n }), ...(n > 1 ? [stone(0, pose, { on: 0 })] : [])] }); Object.assign(V, { move: 0, per: "show", pa: true }); V.place = nearestFree; grips.arm(["stone"]); api.refresh(); };
  /* Тұрған тастың ізі қалады, келесі тас бос жерге қойылады */
  const next = () => { const s = W().stones[0], old = s.sit ? [...W().prints, printOf(s)] : W().prints; api.say("", ""); fresh(old.length > 2 ? [] : old); }; onLand = (s) => { api.say("good", `Іздің тереңдігі ${cm(s.sink * CM)}, қысым ${grouped(pressure(BLOCK * n, footArea(POSES[pose])))} Па.`); };
  const row = el("div", "opts wrap"); for (const k of [1, 2]) { const b = api.button("", `${k} тас`, () => { sound.click(); n = k; next(); }); row.append(b); api.onRefresh(() => b.setAttribute("aria-pressed", String(n === k))); } row.append(api.button("", FREE.turn, () => { sound.turn(); pose = (pose + 1) % 3; next(); }), api.button("", FREE.clean, () => { sound.click(); api.say("", ""); fresh([]); })); api.body.append(row); fresh([]);
}
/* Тастың қозғалысы: жіберсе түседі, аударғанда көтеріледі */
function stonesMove(dt) {
  const w = W(); w.stones.forEach((s, i) => {
    const base = s.on !== null ? w.stones[s.on] : null; if (base && (S.free || s.sit)) { s.x = base.x; s.y = base.y + POSES[base.pose][1]; s.sink = 0; return; }
    if (s.rise) { s.y += (HOVER - s.y) * Math.min(1, dt * 5); if (HOVER - s.y < 0.05) { s.y = HOVER; s.rise = false; } } else if (s.fall) { s.v = (s.v || 0) + dt * 22; const floor = base ? base.y + POSES[base.pose][1] : 0; if (s.y > floor) s.y = Math.max(floor, s.y - s.v * dt); if (s.y <= floor) { if (base) { base.load = 2; s.sit = true; s.fall = false; s.v = 0; sound.thud(6000); onLand?.(s); } else { s.fall = false; s.v = 0; s.sit = true; sound.thud(pressure(BLOCK * s.load, footArea(POSES[s.pose]))); if (i === V.move) onLand?.({ ...s, sink: depthOf(s) }); } } }
    if (s.sit && !base) s.y += (-depthOf(s) - s.y) * Math.min(1, dt * 7); s.sink = Math.max(0, -s.y);
  });
}
const chestMove = (dt) => { const w = W(); if (w.mode !== "nest" || !w.want) return; const q = Math.min(1, dt * 4.5); if (w.load > w.want.load || w.want.load) w.load += clampTo(w.want.load - w.load, -dt * 3.2, dt * 3.2); if (w.load < 0.02 || w.want.load) w.sink += (w.want.sink - w.sink) * q; if (w.want.load === 0 && w.load < 0.004) w.load = 0; };
/* Көріністегі күш жебелері мен сандар */
function blockLabels() {
  const w = W(), u = unit(), arrows = [], tags = [], top = (s) => s.y + POSES[s.pose][1], under = (x, d, s) => { const [a, b] = world.screen(x, -d); return { x: a, y: b + (BLOCKS.includes(w.mode) ? 21 : 0), s, color: PLUM }; }; if (V.depths) for (const p of w.prints.filter((q) => q.stone)) tags.push(under(p.x, p.sink, `ізі ${cm(p.sink * CM)}`));
  w.stones.forEach((s, i) => { const above = w.stones.find((q) => q.on === i && (q.sit || S.free)); if (s.on !== null && (s.sit || S.free)) return; const height = top(above || s), [x, y] = world.screen(s.x, height); if (!s.sit) { tags.push({ x, y: y - 10, s: `салмағы ${BLOCK * s.load} Н`, color: PLUM }); return; } const n = Math.max(24, u * (above ? 1.5 : 0.75)); arrows.push({ x, y: y - n - 2, n, color: PLUM, name: `${w.stones.length < 3 ? "қысым күші " : ""}${V.side && u < 34 ? "" : "F = "}${BLOCK * (above ? 2 : s.load > 1 ? s.load : 1)} Н` }); tags.push(under(s.x, s.sink, `ізі ${cm(depthOf(s) * CM)}`));
    if (!V.per) return; const wide = POSES[s.pose][0], each = perCell(BLOCK * s.load, footArea(POSES[s.pose])), len = Math.max(12, u * each / 90 * 0.8); for (let k = 0; k < wide; k++) { const [cx, cy] = world.screen(s.x - wide / 2 + 0.5 + k, -s.sink); arrows.push({ x: cx, y: cy + 28, n: len, thin: true, color: RUST }); } const [tx, ty] = world.screen(s.x, -s.sink); tags.push({ x: tx, y: ty + 28 + len + 20, s: V.per === "ask" ? "1 торға ? Н" : `1 торға ${each} Н`, color: RUST }); });
  return { arrows, tags };
}
function labelsNow() {
  const w = W(); if (BLOCKS.includes(w.mode)) return blockLabels(); const arrows = [], tags = [], u = unit();
  if (w.mode === "walk") for (const kind of ["camel", "horse"]) { const b = w[kind], [x, y] = world.screen(b.x + (kind === "camel" ? 0 : -0.1), kind === "camel" ? 3.5 : 2.55, b.z); arrows.push({ x, y: y - 34, n: 34, color: PLUM, name: `F = ${grouped(BEASTS[kind].force)} Н` }); if (V.depths && b.x > WALK[`${kind}From`] + 2.6) { const [a, c] = world.screen(WALK[`${kind}From`] - 0.4, 0.4, b.z); tags.push({ x: a + 20, y: c, s: `ізі ${kind === "camel" ? 8 : 14} см`, color: RUST }); } }
  if (w.mode === "peg") { const flat = Boolean(w.flip), [x, y] = world.screen(0, 3.05 - w.peg); if (V.pushed) { arrows.push({ x, y: y - 26 - u * 0.5, n: u * 0.6, color: PLUM, name: `қысым күші F = ${PEG.push} Н` }); const [a, c] = world.screen(0, flat ? -0.35 : -w.peg - 0.35); tags.push({ x: a, y: c, s: `p = ${grouped(pegPressure(PEG.push, flat ? PEG.flat : PEG.sharp))} Па`, color: RUST }); } }
  if (w.mode === "nest") { const [x, y] = world.screen(0, 1.44 + w.load - w.sink); if (w.load > 0.02) tags.push({ x, y: y - 10, s: `салмағы ${NEST.load} Н`, color: PLUM }); else arrows.push({ x, y: y - u * 0.75, n: u * 0.7, color: PLUM, name: `қысым күші F = ${NEST.load} Н` }); const [a, c] = world.screen(-w.board / 4, 0.07 - w.sink); tags.push({ x: a - 38, y: c + 5, s: `${w.board} дм`, color: PLUM }); const [n, m] = world.screen(0, -2.25); tags.push({ x: n, y: m, s: "тасбақа ұясы", color: "#3f5a16" }); } return { arrows, tags };
}
function boardNow() {
  const w = W(), hide = V.per === "ask"; if (w.mode === "peg") return V.pushed ? { force: PEG.push, small: w.flip ? "20 см²" : "0,1 см²", empty: w.flip ? "жалпақ ұшы" : "үшкір ұшы", spot: w.flip ? 1 : 0.07, pa: pegPressure(PEG.push, w.flip ? PEG.flat : PEG.sharp), title: "Қазықтың ұшы" } : { empty: w.flip ? "жалпақ ұшы" : "үшкір ұшы", spot: w.flip ? 1 : 0.07, title: "Қазықтың ұшы" };
  if (w.mode === "nest") return { cols: w.board, rows: NEST.deep, area: w.board * NEST.deep, force: NEST.load, pa: true, title: "Тақтай, үстінен" }; if (w.mode === "walk") { if (!V.seen) return {}; const b = BEASTS[V.seen], quizzed = V.per !== "show" && V.seen === "camel"; return { cols: 5, rows: b.cells / 5, area: b.cells, force: b.force, ask: quizzed, pa: !quizzed && V.per === "show", title: `${b.name}: 4 табаны` }; }
  if (V.side) return { cols: 6, rows: 2, area: 12, force: 360, pa: true }; const s = seat(); if (!s) return {}; const base = s.on !== null ? w.stones[s.on] : s, [cols, , rows] = POSES[base.pose]; return { cols, rows, area: cols * rows, force: BLOCK * base.load, ask: hide, pa: V.pa };
}
ui = createLesson({ id: "pressure", steps: STEPS, tasks: TASKS, state: S, sound, types, onFree(api) { reset(); freeMode(api); }, onTask(t) { reset(); if (t.type === "match") world.set("nest", { board: 10, load: 0, sink: 0.1 }); }, onSolved(t) { if (V.per === "ask") V.per = "show"; if (t.type !== "share") V.pa = true; } });
startLab({
  font: ["700 30px Philosopher", "700 18px Ubuntu"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); labels = createLabels(byId("over")); board = createPrintBoard(byId("board")); orbit(canvas, world.stage); ui.go(0);
    return { stage: world.stage, tick(dt) {
      const w = W(); if (BLOCKS.includes(w.mode)) stonesMove(dt); if (w.mode === "walk") walkOn(dt); chestMove(dt); world.tick(dt); noise += dt; if (noise > 0.05) { noise = 0; labels(JSON.parse(JSON.stringify(labelsNow(), (k, q) => (typeof q === "number" ? Math.round(q) : q)))); board(boardNow()); } grips.tick(); ui.waiter.tick();
    } };
  },
});

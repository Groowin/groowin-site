import { LIMIT, PULL_MAX, PUSH_MAX, SPRINGS, bound, close, leftover, loading, stretch, weight } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { createMarks, createChart } from "./gauge.mjs";
import { BOARD_Z, ZERO, createWorld } from "./world.mjs";
import { el, byId, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";

const S = {}, sound = createSound(), SPOTS = [1.75, 2.3, 2.85].map((x) => ({ x, y: 1.27 })), LINE_X = 20, DOUGH_MAX = 22, COLORS = { thin: "#c77410", mid: "#5d6b77", thick: "#2c6fb3" };
const CHART = { mx: 25, mf: 60, sx: 5, sf: 10 }, CLEAN = { chart: CHART, lines: [], pts: [], trail: [], back: null, guess: 0, marks: [], mark: null, snap: 0, secret: false, follow: false }, V = { ...CLEAN };
let world, ui, overlay, chart, onHang = null, onLetGo = null, onLine = null, onMark = null, tick = null;
const ruler = (kind, to) => ({ k: SPRINGS[kind].k, color: COLORS[kind], to }), unit = () => { const a = world.screen(0, 0), b = world.screen(0, 1); return Math.abs(b[1] - a[1]); }, first = () => world.W.springs[0], thing = () => world.W.fruitAt || world.W.spare.find(Boolean);
/* Серіппенің ілмегі: қолмен созғанда ұзару бүтін сантиметрмен жүреді */
const hookGrip = (i) => ({
  name: i ? "Оң жақ серіппенің ілмегі" : "Серіппенің ілмегі", drop: true, at() { const s = world.W.springs[i]; return s ? world.screen(world.xs()[i], world.endY(s.x) - 0.28) : [-99, -99]; },
  start() { const s = world.W.springs[i]; ui.say("", ""); s.to = Math.round(s.x); return s.to; }, move(from, dx, dy) { const s = world.W.springs[i]; if (s?.to === null || !s) return; const near = Math.round(bound(from + dy / unit() / world.CM, PUSH_MAX, PULL_MAX)), to = V.snap && Math.abs(near - V.snap) <= 1 ? V.snap : near; if (to !== s.to) { s.to = to; sound.creak(Math.max(0, to), s.k); } },
  nudge(dir) { const s = world.W.springs[i]; if (s.to !== null) s.to = bound(s.to - dir * 5, PUSH_MAX, PULL_MAX); }, up() { const s = world.W.springs[i]; if (!s || s.to === null) return; const at = s.to; Object.assign(s, { x: at, to: null, peak: at > LIMIT ? Math.max(at, s.peak) : s.peak }); if (Math.abs(at) > 2) sound.boing(Math.abs(at)); onLetGo?.(i, at); }, say: () => `${world.W.springs[i]?.to ?? 0} сантиметр`,
});
const grips = createGrips(byId("hands"), {
  end0: hookGrip(0), end1: hookGrip(1),
  dough: { name: "Қамыр", drop: true, at: () => world.screen(world.xs()[1], ZERO - world.W.dough * world.CM - 0.06), start() { ui.say("", ""); world.W.doughTo = world.W.dough; return world.W.dough; }, move(from, dx, dy) { if (world.W.doughTo !== null) world.W.doughTo = bound(from + dy / unit() / world.CM, 0, DOUGH_MAX); }, nudge(dir) { world.W.doughTo = bound(world.W.doughTo - dir * 5, 0, DOUGH_MAX); }, up() { const at = world.W.doughTo; if (at === null) return; world.W.dough = Math.max(world.W.dough, at); world.W.doughTo = null; onLetGo?.(1, world.W.dough); }, say: () => "төмен тарт" },
  load: { name: "Жүк", drop: true, at() { const p = thing(); return p ? world.screen(p.x, p.y - (world.W.fruitAt ? 0.75 : 0.5)) : [-99, -99]; }, start() { ui.say("", ""); return { ...thing() }; }, move(from, dx, dy) { const p = thing(); if (p) Object.assign(p, { x: bound(from.x + dx / unit(), -1.2, 3), y: bound(from.y - dy / unit(), 1.1, 4.3) }); }, nudge(dir, axis) { const p = thing(); if (!p) return; if (axis === "y") p.y += dir * 0.5; else p.x += dir * 0.55; }, up: hangUp, say: () => "ілмекке апар" },
  mark: { name: "Шкала белгісі", drop: true, at: () => world.screen(1.24, world.endY(V.mark?.cm || 0), BOARD_Z), start() { ui.say("", ""); return V.mark?.cm || 0; }, move(from, dx, dy) { if (V.mark) V.mark = { ...V.mark, cm: bound(Math.round((from + dy / unit() / world.CM) * 2) / 2, 0, PULL_MAX) }; }, nudge(dir) { if (V.mark) V.mark = { ...V.mark, cm: bound(V.mark.cm - dir, 0, PULL_MAX) }; }, up: () => onMark?.(V.mark.cm), say: () => `${V.mark?.cm ?? 0} сантиметр` },
}, () => S.busy);
const lineGrip = createGrips(byId("pen"), { line: { name: "Графиктегі түзудің ұшы", drop: true, at: () => chart.map(LINE_X, V.guess), start() { ui.say("", ""); return V.guess; }, move(from, dx, dy) { if (onLine) V.guess = bound(Math.round(from - dy / chart.unitF()), 4, 58); }, nudge(dir) { if (onLine) V.guess = bound(V.guess + dir * 4, 4, 58); }, up: () => onLine?.(V.guess), say: () => `${V.guess} ньютон` } }, () => S.busy);
let home = null;
function hangUp() {
  const W = world.W, p = thing(); if (!p) return; const y = world.endY(first().x) - 0.28; if (Math.abs(p.x) > 0.75 || Math.abs(p.y - y) > 1.1) { Object.assign(p, W.fruitAt ? home : SPOTS[W.spare.indexOf(p)]); ui.fail("Ілмекке жақындат та, жібер."); return; }
  if (W.fruitAt) { Object.assign(W, { fruitAt: null, fruitOn: true }); first().load = weight(3.5); } else { W.spare[W.spare.indexOf(p)] = null; W.hung++; first().load = weight(W.hung); } sound.rustle(); onHang?.();
}
const run = (api, job) => { const id = api.waiter.next(); job(id).catch(ignoreStopped); }, settle = (api, id) => api.waiter.until(() => world.W.springs.every((s) => world.still(s)), id), arm = (...list) => grips.arm(list), dot = () => { V.pts = [...V.pts, [first().x, first().load]]; sound.dot(); };
function reset() { onHang = onLetGo = onLine = onMark = tick = null; Object.assign(V, CLEAN); lineGrip.arm([]); arm(); }
function question(t, api, kind = t.check ? "number" : "choice") { arm(); api.head(t.ask, ""); api.builtin[kind](t, api); if (kind === "number" && matchMedia("(hover:hover)").matches) api.body.querySelector("input").focus({ preventScroll: true }); }
/* Созу жолы: серпімділік шегіне дейін түзу, одан әрі жатыңқы */
const stretchPath = (k, x) => [[0, 0], [Math.min(x, LIMIT), loading(k, Math.min(x, LIMIT))], ...(x > LIMIT ? [[x, loading(k, x)]] : [])];
const allMarks = () => Array.from({ length: 13 }, (_, i) => ({ cm: stretch(SPRINGS.mid.k, i * 5), text: i % 2 ? "" : i ? `${i * 5} Н` : "0" })).filter((q) => q.cm <= 25);
const types = {
  both(t, api) { world.set({ mode: "clay" }); arm("end0", "dough"); const done = new Set(); onLetGo = (i, at) => { if (at < 6) { api.fail("Батыл тарт: 6 см-ден асыр."); return; } done.add(i); if (done.size < 2) { api.say("good", i ? "Енді серіппені тарт." : "Енді қамырды тарт."); return; } arm(); api.say("", ""); run(api, async (id) => { await settle(api, id); await api.waiter.pause(500, id); question(t, api); }); }; },
  push(t, api) {
    let part = 0; world.set(); arm("end0"); onLetGo = (i, at) => {
      if (part === 0) { if (at < 10) { api.fail(`${Math.max(0, at)} см. Тағы төмен тарт.`); return; } part = 1; api.head(t.then, t.thenHint); api.say("good", "Созғанда серіппе қолыңды жоғары тартты."); return; }
      if (at > -5) { api.fail("Жоғары итер: тілше −5-ке жетсін."); return; } arm(); api.say("good", "Қысқанда ол қолыңды төмен итерді."); run(api, async (id) => { await settle(api, id); await api.waiter.pause(900, id); question(t, api); });
    };
  },
  line(t, api) {
    world.set({ spare: SPOTS.map((p) => ({ ...p })) }); arm("load"); onHang = () => { arm(); run(api, async (id) => { await settle(api, id); dot(); const n = world.W.hung; api.say("good", `${n} кг: ${n * 10} Н, ${n * 5} см.`); if (n < 3) { arm("load"); return; } await api.waiter.pause(900, id); api.say("", ""); api.head(t.then, t.thenHint); V.guess = 14; onLine = (f) => { if (!close(f, 40, 2.5)) { api.fail(f < 40 ? "Түзу нүктелерден төмен өтті. Көтер." : "Түзу нүктелерден жоғары өтті. Түсір."); return; } onLine = null; V.guess = 0; V.lines = [ruler("mid")]; lineGrip.arm([]); api.solved(t.good); }; lineGrip.arm(["line"]); }); };
  },
  guess(t, api) { world.set({ hung: 3 }); V.pts = [[5, 10], [10, 20], [15, 30]]; V.lines = [ruler("mid", 15)]; api.builtin.number(t, api); },
  stiff(t, api) { world.set({ hung: 2 }); V.lines = [ruler("mid")]; V.follow = true; api.builtin.number(t, api); },
  pair(t, api) {
    world.set({ mode: "two", kinds: ["thin", "thick"] }); arm("end0", "end1"); V.chart = { mx: 10, mf: 40, sx: 1, sf: 5 }; V.follow = true; V.snap = 5; const done = new Set(); onLetGo = (i, at) => {
      if (at !== 5) { api.fail(`${at} см болды. Дәл 5 см керек.`); return; } const s = world.W.springs[i], f = loading(s.k, 5); if (!done.has(i)) { done.add(i); V.pts = [...V.pts, [5, f]]; V.lines = [...V.lines, ruler(s.kind)]; sound.dot(); } api.say("good", `${i ? "Жуан" : "Жіңішке"} серіппеге ${f} Н кетті.`); if (done.size === 2) { arm(); run(api, async (id) => { await settle(api, id); await api.waiter.pause(1100, id); V.follow = false; api.say("", ""); question(t, api); }); }
    };
  },
  limit(t, api) {
    world.set(); arm("end0"); V.chart = { mx: 40, mf: 80, sx: 10, sf: 20 }; V.follow = true; let bent = false; const s = first(); tick = () => { if (s.to === null) return; const x = Math.max(0, s.x); if (x > (V.trail.at(-1)?.[0] || 0) + 0.4) V.trail = stretchPath(s.k, x); if (!bent && x > LIMIT + 1) { bent = true; sound.bend(); api.say("good", "Қара, график иіле бастады!"); } };
    onLetGo = (i, at) => { if (at < 38) { api.fail(`${at} см. Соңына дейін, 40 см-ге жеткіз.`); if (at <= LIMIT) V.trail = []; return; } tick = null; arm(); V.trail = stretchPath(s.k, at); V.back = [[at, loading(s.k, at)], [leftover(s.k, at), 0]]; run(api, async (id) => { await settle(api, id); api.say("", ""); await api.waiter.pause(1200, id); question(t, api); }); };
  },
  marks(t, api) {
    world.set({ paper: true, spare: [{ ...SPOTS[0] }] }); V.secret = true; V.marks = [{ cm: 0, text: "0" }]; arm("load"); onHang = () => { arm(); run(api, async (id) => {
      await settle(api, id); api.head(t.then, t.thenHint); V.mark = { cm: 10, text: "10 Н" }; arm("mark"); onMark = (cm) => {
        if (!close(cm, 5, 1.5)) { api.fail("Белгі қызыл тілшенің дәл тұсында тұрсын."); return; } sound.pencil(); V.marks = [...V.marks, { cm: 5, text: "10 Н" }]; V.mark = null; onMark = null; arm();
        run(api, async (at) => { Object.assign(world.W, { hung: 0 }); first().load = 0; sound.rustle(); await settle(api, at); api.head(t.last, t.lastHint); V.mark = { cm: 25, text: "30 Н" }; arm("mark"); onMark = (c) => { if (!close(c, 15, 1.5)) { api.fail(close(c, 10, 1.5) ? "Бұл — 20 Н-ның орны. Тағы бір аралық қос." : "0 мен 10 Н арасын үш рет өлшеп сал."); return; } sound.pencil(); V.marks = [...V.marks, { cm: 15, text: "30 Н" }]; V.mark = null; onMark = null; arm(); run(api, async (q) => { await api.waiter.pause(500, q); world.W.hung = 3; first().load = weight(3); sound.rustle(); await settle(api, q); api.solved(t.good); }); }; });
      };
    }); };
  },
  weigh(t, api) { home = { x: 2.2, y: 1.64 }; world.set({ paper: true, fruitAt: { ...home } }); V.secret = true; V.marks = allMarks(); arm("load"); onHang = () => { arm(); run(api, async (id) => { await settle(api, id); await api.waiter.pause(400, id); question(t, api); }); }; },
};
function freeMode(api) {
  api.head(FREE.title, FREE.hint); const row = el("div", "opts"), seen = new Set(); let kind = ""; const go = (name) => { kind = name; seen.add(name); world.set({ kinds: [name] }); Object.assign(V, { chart: { mx: 40, mf: 160, sx: 10, sf: 40 }, lines: [...seen].map((n) => ({ ...ruler(n, LIMIT), name: SPRINGS[n].name })), trail: [], back: null, follow: true }); arm("end0"); api.say("", ""); api.refresh(); };
  tick = () => { const s = first(), x = Math.max(0, s.x); if (s.to !== null && x > LIMIT && x > (V.trail.at(-1)?.[0] || 0) + 0.4) V.trail = stretchPath(s.k, x); }; onLetGo = (i, at) => { if (at > LIMIT) { const { k, peak } = first(); V.back = [[peak, loading(k, peak)], [leftover(k, peak), 0]]; api.say("bad", "Серпімділік шегінен астың: серіппе бүлінді. Жаңасын ал."); } };
  for (const [id, s] of Object.entries(SPRINGS)) { const b = api.button("", s.name, () => { sound.click(); go(id); }); row.append(b); api.onRefresh(() => b.setAttribute("aria-pressed", String(kind === id))); } api.body.append(row); go("mid");
}
/* Жауап дұрыс болса, тәжірибе оны көзбен растайды */
const PROOF = { guess(api, id) { world.W.hung = 4; first().load = weight(4); sound.rustle(); return settle(api, id).then(() => { dot(); V.lines = [ruler("mid")]; }); }, async pair(api, id) { const s = world.W.springs[1]; s.to = 8; V.follow = true; await api.waiter.until(() => s.x === 8, id); V.pts = [...V.pts, [8, 32]]; sound.dot(); } };
ui = createLesson({ id: "spring", steps: STEPS, tasks: TASKS, state: S, sound, types, onFree(api) { reset(); byId("scene").closest(".stage").classList.remove("wide"); freeMode(api); }, onTask(t) { reset(); byId("scene").closest(".stage").classList.toggle("wide", Boolean(t.wide)); }, onSolved(t) { if (t.type === "marks") V.marks = allMarks(); if (t.type === "weigh") V.secret = false; if (PROOF[t.type]) run(ui, (id) => PROOF[t.type](ui, id)); } });
const picture = () => { const W = world.W, one = W.springs[0], xs = world.xs(); return { hand: W.springs.some((s) => s.to !== null), z: BOARD_Z, hide: V.secret, per: V.chart.mf > 60 ? 1.5 / V.chart.mf : 0.034, springs: W.springs.map((s, i) => ({ x: xs[i], y: world.endY(s.x), f: Math.round(world.force(s) * 2) / 2, pull: s.to !== null ? Math.round(world.force(s) * 2) / 2 : s.load, side: i ? 1 : -1 })), dx: W.mode === "one" && !V.marks.length ? { zero: ZERO, y: world.endY(one.x), cm: one.x, z: BOARD_Z } : null, marks: [...V.marks, ...(V.mark ? [{ ...V.mark, live: true }] : [])].map((q) => ({ y: world.endY(q.cm), text: q.text, live: q.live })) }; };
function sketch() { const s = world.W.springs.find((q) => q.to !== null) || first(), f = world.force(s), live = V.follow && s.x > 0.05 && f >= 0; return { ...V.chart, lines: V.lines, pts: V.pts, trail: V.trail, back: V.back, guess: V.guess ? [LINE_X, V.guess] : null, now: live ? [Math.round(s.x * 5) / 5, Math.round(f * 5) / 5] : null }; }
startLab({
  font: ["400 30px Pangolin"], home: () => world.home(),
  create(canvas) { world = createWorld(canvas); overlay = createMarks(byId("over")); chart = createChart(byId("chart")); orbit(canvas, world.stage); ui.go(0); return { stage: world.stage, tick(dt) { world.tick(dt); tick?.(); overlay(picture(), world.screen); chart.draw(sketch()); grips.tick(); lineGrip.tick(); ui.waiter.tick(); } }; },
});

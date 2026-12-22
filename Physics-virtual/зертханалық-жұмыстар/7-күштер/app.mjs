import { angleBetween, cartForces, forceGap, handAt, heading, polar, pullFrom, ringAt, strength, sumForces, turned } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { FORCE_SCALE, TOTAL_COLOR, arcOf, createArrows, createBoard } from "./gauge.mjs";
import { CART_END, COLORS, FRONT, createWorld } from "./world.mjs";
import { el, byId, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";

/* total: "none" | "ask" | "show"; grab — қай арқан сүйреледі; near — дәл жауапқа жабысатын қашықтық, Н */
const S = {}, sound = createSound(), CLOSE = 60, CLEAN = { total: "none", mark: null, ghosts: [], corner: null, arc: false, graph: null, inTheRoad: false, turn: null, held: false }, V = { ...CLEAN };
let world, ui, arrows, board, onSeat = null, onPull = null, onCorner = null, noise = 0;
const W = () => world.W, live = () => W().pulls.filter(Boolean), others = (i) => W().pulls.filter((f, k) => f && k !== i), roadUnit = () => { const a = world.screen(0, 0, FRONT), b = world.screen(1, 0, FRONT); return Math.abs(b[0] - a[0]); };
const text = (v) => `${Math.round(v)} Н`, named = (n, v) => [`${n} ${v}`, v], onRope = (p) => p.side && W().held === null;
const kid = (i) => ({
  name: "Бала", drop: true, at: () => { const w = W(), p = w.people[i]; if (!p || w.mode !== "road") return [-99, -99]; return p.side && w.held !== i ? world.screen(world.seat(p), 0.9, 0.1) : world.screen(p.x, p.y + 0.85, FRONT); },
  start() { ui.say("", ""); const w = W(), p = w.people[i]; if (p.side) Object.assign(p, { x: world.seat(p), y: 0.6, side: 0 }); w.held = i; return { x: p.x, y: p.y }; },
  move(from, dx, dy) { const p = W().people[i]; if (W().held !== i) return; p.x = Math.min(5.4, Math.max(-5.4, from.x + dx / roadUnit())); p.y = Math.min(2.4, Math.max(0, from.y - dy / roadUnit())); }, nudge(dir, axis) { const p = W().people[i]; if (axis === "y") p.y = Math.max(0, p.y + dir * 0.7); else p.x += dir * 0.9; },
  up() { const w = W(), p = w.people[i]; if (w.held !== i) return; w.held = null; if (p.y < 0.35) return; const d = p.x - w.x; if (Math.abs(d) < 0.8) { ui.fail("Арбаның оң не сол жағындағы арқанға апар."); return; } p.side = Math.sign(d); sound.hop(); onSeat?.(p); }, say: () => { const p = W().people[i]; return p ? `${p.f} ньютон` : ""; },
});
/* Сақинадағы арқан: экрандағы нүкте сырмақтың бетіне түсіріледі */
const pull = (i) => ({
  name: `${i + 1}-арқанның ұшы`, drop: true, at: () => { const f = W().pulls[i]; return f && W().mode === "pit" ? world.flat(handAt(W().ring, f), 0.4) : [-99, -99]; },
  start() { ui.say("", ""); V.held = true; Object.assign(W(), { slip: null }); return this.at(); },
  move(from, dx, dy) { const w = W(); if (!V.held || !w.pulls[i]) return; const p = world.under(from[0] + dx, from[1] + dy); if (!p) return; w.pulls[i] = V.turn ? turned(p, w.ring, strength(w.pulls[i]), V.turn) : pullFrom(p, others(i), w.pinned); },
  nudge(dir, axis) { const w = W(), f = w.pulls[i]; if (!f) return; w.pulls[i] = V.turn ? polar(strength(f), Math.min(V.turn[1], Math.max(V.turn[0], heading(f) + dir * 15))) : polar(Math.min(600, Math.max(50, strength(f) + (axis === "y" ? dir * 50 : 0))), heading(f) + (axis === "x" ? dir * 7.5 : 0)); },
  up() { if (!V.held) return; V.held = false; if (W().pulls[i]) onPull?.(i); }, say: () => { const f = W().pulls[i]; return f ? `${Math.round(strength(f))} ньютон, ${Math.round(heading(f))} градус` : ""; },
});
const grips = createGrips(byId("hands"), {
  ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => [`kid${i}`, kid(i)])), pull0: pull(0), pull1: pull(1), pull2: pull(2),
  corner: { name: "Параллелограмның төртінші бұрышы", drop: true, at: () => (V.corner ? world.flat(V.corner) : [-99, -99]), start() { ui.say("", ""); V.held = true; return this.at(); }, move(from, dx, dy) { if (!V.held) return; const p = world.under(from[0] + dx, from[1] + dy); if (p) V.corner = p; }, nudge(dir, axis) { if (V.corner) V.corner = axis === "y" ? [V.corner[0], V.corner[1] + dir * 0.15] : [V.corner[0] + dir * 0.15, V.corner[1]]; }, up() { if (!V.held) return; V.held = false; onCorner?.(); }, say: () => "екі сызық параллель болсын" },
}, () => S.busy);
const later = (api, job) => { const id = api.waiter.next(); job(id).catch(ignoreStopped); };
function reset() { onSeat = onPull = onCorner = null; Object.assign(V, CLEAN); grips.arm([]); }
const crowd = (t) => { world.road(t.people.map(([f, side, fixed]) => ({ f, side, fixed }))); V.total = "none"; }, free = () => W().people.map((p, i) => (p.fixed ? "" : `kid${i}`)).filter(Boolean);
function question(t, api) { api.head(t.ask, t.askHint); api.builtin.number(t, api); V.total = "ask"; if (matchMedia("(hover:hover)").matches) api.body.querySelector("input").focus({ preventScroll: true }); }
/* Тежегіш босайды: арба R бағытында шегіне дейін жүреді не орнында тұрады */
async function release(api, id) { const w = W(), [R] = sumForces(cartForces(w.people)); sound.brake(); w.v = 0; w.go = true; if (Math.abs(R) < 1) { await api.waiter.pause(1300, id); w.go = false; return 0; } await api.waiter.until(() => Math.abs(w.x) >= CART_END, id); return R; }
const types = {
  join(t, api) { crowd(t); const [seat] = free(); grips.arm([seat]); onSeat = (p) => { if (p.side < 0) { p.side = 0; Object.assign(p, { x: p.home, y: 0 }); api.fail("Бұл сол жақ арқан. Екеуі бір жаққа тартсын: оңға апар."); return; } grips.arm([]); later(api, async (id) => { await api.waiter.pause(600, id); await release(api, id); question(t, api); }); }; },
  guess(t, api) {
    crowd(t); const box = el("div", "pick"); let told = false; t.options.forEach((o, i) => box.append(api.button("", o, () => { if (told) return; told = true; sound.click(); box.querySelectorAll("button").forEach((b, k) => { b.disabled = true; b.classList.toggle("sel", k === i); }); later(api, async (id) => { await api.waiter.pause(300, id); await release(api, id); api.say(i === t.right ? "good" : "bad", i === t.right ? "Болжамың дәл!" : t.wrong); await api.waiter.pause(1500, id); api.say("", ""); question(t, api); }); }))); api.body.append(box);
  },
  even(t, api) {
    crowd(t); grips.arm(free()); const go = api.button("go", t.button, () => { grips.arm([]); go.disabled = true; api.say("", ""); later(api, async (id) => { const R = await release(api, id); V.total = "show"; if (!R) { api.solved(t.good); return; } api.fail(R < 0 ? `Солға кетті: сол жақ ${text(-R)}-ға артық. Оң жаққа күш қос.` : `Оңға кетті: оң жақ ${text(R)}-ға артық. Біреуін алып таста.`); await api.waiter.pause(1500, id); W().back = true; await api.waiter.until(() => !W().back, id); V.total = "none"; go.disabled = false; grips.arm(free()); }); }); api.body.append(go);
  },
  swap(t, api) {
    world.pit(t.forces, { view: t.view }); const R = sumForces(t.forces), goal = ringAt(t.forces, false), box = el("div", "pick"); V.mark = goal;
    for (const o of t.options) box.append(api.button("", o, () => {
      sound.click(); V.ghosts = t.forces; world.pit([null, null, [120, 0]], { view: t.view }); W().ring = [...goal]; api.head(t.then, t.thenHint); grips.arm(["pull2"]);
      onPull = () => { const f = W().pulls[2]; if (forceGap(f, R) > CLOSE) { api.fail(`Қазір ${text(strength(f))}. Сақина белгіге жеткен жоқ.`); return; } grips.arm([]); W().pulls[2] = [...R]; sound.slot(); api.solved(o === t.right ? "Болжамың дәл: бір 500 Н күш екеуінің жұмысын істеді." : `Сен ${o} дедің. Іс жүзінде 500 Н жетті.`); };
    })); api.body.append(box);
  },
  corner(t, api) { world.pit(t.forces, { pinned: true, view: t.view }); const R = sumForces(t.forces); V.corner = [2.6, 1.9]; V.arc = true; grips.arm(["corner"]); onCorner = () => { if (forceGap(V.corner.map((v) => v * FORCE_SCALE), R) > CLOSE) { api.fail("Сызықтар әлі параллель емес. Қызыл сызық қызыл күшке, көгі көк күшке параллель болсын."); return; } grips.arm([]); V.corner = R.map((v) => v / FORCE_SCALE); V.total = "show"; sound.slot(); api.solved(`Диагоналі — тең әсерлі күш: R ≈ ${text(strength(R))}.`); }; },
  open(t, api) {
    world.pit([[300, 0], polar(300, 45)], { view: t.view }); Object.assign(V, { total: "show", arc: true, turn: [30, 180], graph: { points: [], full: false } }); grips.arm(["pull1"]);
    onPull = () => { const [a, b] = W().pulls, d = Math.round(angleBetween(a, b)), r = strength(sumForces([a, b])); V.graph = { ...V.graph, points: [...V.graph.points.filter((p) => p[0] !== d), [d, r]] }; if (d !== 120) { api.fail(`${d}°: R = ${text(r)}. Бұрышты ${r > 300 ? "үлкейт" : "кішірейт"}.`); return; } grips.arm([]); V.graph = { ...V.graph, full: true }; sound.slot(); api.solved(t.good); };
  },
  hold(t, api) {
    world.pit([...t.forces, [120, 0]], { pinned: true, view: t.view }); W().free = false; grips.arm(["pull2"]);
    onPull = () => { grips.arm([]); const net = sumForces(W().pulls), done = strength(net) <= CLOSE; if (done) W().pulls[2] = sumForces(t.forces).map((v) => -v); later(api, async (id) => { sound.brake(); W().free = true; if (done) { await api.waiter.pause(900, id); sound.slot(); V.total = "show"; api.solved(t.good); return; } const n = strength(net); W().slip = net.map((v) => v / n * Math.min(1.1, 0.35 + n / 500)); V.total = "show"; api.fail(`Сақина жылжып кетті: әлі R = ${text(n)}. Соған қарсы тарт.`); await api.waiter.pause(1700, id); Object.assign(W(), { slip: null, free: false }); V.total = "none"; grips.arm(["pull2"]); }); };
  },
};
function freeMode(api) {
  api.head(FREE.title, FREE.hint); let n = 2; const row = el("div", "opts wrap"), START = [[300, 0], [0, 200], [-200, -150]], set = () => { world.pit(START.slice(0, n), { view: [0.5, 0.4, 7.6, 8.6] }); Object.assign(V, { total: "show", arc: n === 2 }); grips.arm(START.slice(0, n).map((_, i) => `pull${i}`)); api.refresh(); }; onPull = () => { const r = strength(sumForces(live())); api.say("good", r < 8 ? "R = 0: күштер теңесті." : `R = ${text(r)}`); };
  for (const k of [2, 3]) { const b = api.button("", `${k} күш`, () => { n = k; sound.click(); api.say("", ""); set(); }); row.append(b); api.onRefresh(() => b.setAttribute("aria-pressed", String(n === k))); } api.body.append(row); set();
}
/* Көріністегі жебелер */
function roadArrows() {
  const w = W(), items = [], tags = []; for (const s of [-1, 1]) w.people.filter((p, i) => p.side === s && w.held !== i).forEach((p, i) => { const y = 2.42 + i * 0.44, a = world.screen(w.x + s * 0.15, y), b = world.screen(w.x + s * (0.15 + p.f / 200), y); items.push({ at: a, to: b, color: COLORS[w.people.indexOf(p)], flat: true, name: named("тарту күші", text(p.f)) }); });
  const [R] = sumForces(cartForces(w.people)), high = 2.42 + 0.44 * Math.max(...[-1, 1].map((s) => w.people.filter((p) => p.side === s).length)); if (V.total !== "none") { const say = V.total === "ask" ? "?" : text(Math.abs(R)); if (Math.abs(R) < 1) tags.push({ at: world.screen(w.x, high + 0.12), s: "тең әсерлі күш R = 0", color: TOTAL_COLOR }); else items.push({ at: world.screen(w.x, high + 0.12), to: world.screen(w.x + R / 200, high + 0.12), color: TOTAL_COLOR, total: true, flat: true, name: [`тең әсерлі күш R = ${say}`, `R = ${say}`] }); }
  w.people.forEach((p, i) => { if (!p.side || w.held === i) tags.push({ at: world.screen(p.x, p.y - 0.3, FRONT), s: text(p.f), color: COLORS[i] }); }); return { items, tags };
}
function pitArrows() {
  const w = W(), c = w.ring, items = [], lines = [], tags = [], unit = (f) => f.map((v, k) => c[k] + v / FORCE_SCALE), R = sumForces(live()), start = world.flat(c); w.pulls.forEach((f, i) => { if (f) items.push({ at: start, to: world.flat(unit(f)), color: COLORS[i], name: V.ghosts.length ? named("сенің күшің", text(strength(f))) : named(`тарту күші F${"₁₂₃"[i]} =`, text(strength(f))) }); }); V.ghosts.forEach((f, i) => items.push({ at: world.flat(V.mark), to: world.flat(f.map((v, k) => V.mark[k] + v / FORCE_SCALE)), color: COLORS[i], dim: true, name: [text(strength(f))] }));
  if (V.corner) live().slice(0, 2).forEach((f, i) => lines.push({ at: world.flat(unit(f)), to: world.flat(V.corner), color: COLORS[1 - i] })); else if (V.total === "show" && live().length === 2 && S.free) live().forEach((f, i) => lines.push({ at: world.flat(unit(f)), to: world.flat(unit(R)), color: COLORS[1 - i], thin: true }));
  const mids = live().length === 3 && S.task === TASKS.length - 1 && !S.free; if (V.total === "show") { if (strength(R) < 8) tags.push({ at: start, around: true, s: "R = 0", color: TOTAL_COLOR }); else if (!mids || w.slip) items.push({ at: start, to: world.flat(unit(R)), color: TOTAL_COLOR, total: true, name: [`тең әсерлі күш R = ${text(strength(R))}`, `R = ${text(strength(R))}`] }); }
  const [x] = world.flat([0, 0]), [x1] = world.flat([1, 0]); return { items, lines, tags, mark: V.mark && world.flat(V.mark), arc: V.arc ? arcOf(...live(), start, (x1 - x) * 0.42) : null };
}
const boardView = () => { const w = W(); if (V.graph) { const [a, b] = w.pulls; return { graph: { ...V.graph, now: [angleBetween(a, b), strength(sumForces([a, b]))] } }; } if (w.mode === "road") { const on = w.people.map((p, i) => [p, i]).filter(([p, i]) => p.side && w.held !== i); return { forces: on.map(([p]) => [p.side * p.f, 0]), colors: on.map(([, i]) => COLORS[i]), total: V.total }; } return { forces: w.pulls.filter(Boolean), colors: w.pulls.map((f, i) => (f ? COLORS[i] : "")).filter(Boolean), total: V.total === "none" ? "none" : "show" }; };
ui = createLesson({ id: "sum", steps: STEPS, tasks: TASKS, state: S, sound, types, onFree(api) { reset(); freeMode(api); }, onTask() { reset(); }, onSolved() { if (V.total === "ask") V.total = "show"; } });
startLab({
  font: ["400 30px Kurale", "800 18px 'Wix Madefor Display'"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); arrows = createArrows(byId("over")); board = createBoard(byId("board")); orbit(canvas, world.stage); ui.go(0);
    return { stage: world.stage, tick(dt) {
      world.tick(dt); const w = W(), v = w.mode === "road" ? roadArrows() : { ...pitArrows(), avoid: [0, 1, 2].filter((i) => w.pulls[i]).map((i) => world.flat(handAt(w.ring, w.pulls[i]), 0.4)) }; arrows(JSON.parse(JSON.stringify(v, (k, q) => (typeof q === "number" ? Math.round(q * 2) / 2 : q)))); board(boardView()); noise += dt; if (noise > 0.14) { noise = 0; if (w.mode === "road" && w.go && Math.abs(w.v) > 0.05) sound.roll(); else if (V.held && w.mode === "pit" && live().length) sound.strain(strength(live().at(-1))); } grips.tick(); ui.waiter.tick();
    } };
  },
});

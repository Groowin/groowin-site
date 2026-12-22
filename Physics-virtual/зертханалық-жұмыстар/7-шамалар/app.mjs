import { DIRS, WALKERS, footCount, PIER, total, magnitude, pathLength, blocked, same, vector, add, fmtInt, RING, sideShift } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { createWorld } from "./world.mjs";
import { el, ignoreStopped, byId } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";

const S = { path: 0, moves: [], walked: {} }, sound = createSound(), LETTERS = { N: "С", E: "Ш", S: "О", W: "Б" }, WORDS = { N: "Солтүстік", E: "Шығыс", S: "Оңтүстік", W: "Батыс" };
let world, ui, look = "lake";
const SCENES = { pier: { look: "pier" }, lake: { look: "lake" }, net: { look: "lake", net: true }, prize: { look: "lake", net: true, prize: true } };

function setScene(name) { const s = SCENES[name]; world.clear(); world.place([0, 0]); world.open(false); world.resetWalk(); world.tape(false); world.show(s); S.walked = {}; world.look(look = s.look, true); }
/* Қайықты қадамдармен жүргізеді: әр қадам көрсеткі қалдырады, соңында қызыл қосынды шығады */
async function voyage(moves, sum) {
  const id = ui.waiter.next(); ui.lock(true); world.clear(); world.place([0, 0]); world.open(false); await ui.waiter.pause(150, id); let at = [0, 0];
  const run = async (to, move) => { let done = false; sound.oar(); world.sail(to, move).then(() => { done = true; }); await ui.waiter.until(() => done, id); };
  const rock = blocked(moves), sumSide = moves.length > 1 && moves.every((_, i) => !i || sideShift(moves, i)) ? -0.2 : 0;
  for (const [i, [d, m]] of moves.entries()) {
    const from = at, to = add(from, vector(d, m)), stop = rock && blocked(moves.slice(0, i + 1)) ? rock.at : null, key = "abc"[i], side = sideShift(moves, i);
    if (stop) { const u = DIRS[d], edge = [stop[0] - u[0] * 0.62, stop[1] - u[1] * 0.62]; await run(edge, (p) => world.arrow(key, from, p, side)); world.bump(); sound.bump(); await ui.waiter.pause(700, id); ui.lock(false); return rock.by; }
    await run(to, (p) => { world.arrow(key, from, p, side); if (sum && i) world.arrow("r", [0, 0], p, sumSide); }); at = to;
  }
  if (sum && moves.length > 1) world.arrow("r", [0, 0], at, sumSide); await ui.waiter.pause(350, id); ui.lock(false); return "";
}
/* Қадам құрастырғыш: бағыт батырмалары мен ұзындық */
function planner(t, api) {
  const box = el("div", "plan"), count = t.moves || 3, rows = []; S.moves = Array.from({ length: count }, () => ({ d: "", m: 0 }));
  for (let i = 0; i < count; i++) {
    const r = el("div", "leg"), rose = el("div", "rose"), len = el("div", "len"); r.setAttribute("role", "group"); r.setAttribute("aria-label", `${i + 1}-қадам`); r.append(el("b", "", String(i + 1)));
    for (const d of ["N", "E", "S", "W"]) { const b = api.button("", LETTERS[d], () => { S.moves[i].d = S.moves[i].d === d && count === 3 ? "" : d; sound.click(); api.refresh(); }); b.setAttribute("aria-label", WORDS[d]); b.title = WORDS[d]; b.dataset.d = d; rose.append(b); }
    for (const m of [100, 200, 300, 400]) { const b = api.button("", String(m), () => { S.moves[i].m = S.moves[i].m === m && count === 3 ? 0 : m; sound.click(); api.refresh(); }); b.setAttribute("aria-label", `${m} метр`); b.dataset.m = m; len.append(b); } len.append(el("span", "", "м")); r.append(rose, len); box.append(r); rows.push(r);
  }
  const ready = () => S.moves.filter((q) => q.d && q.m), go = api.button("go", "Жүзу", () => { if (!S.busy && !api.frozen) sailOut().catch(ignoreStopped); }), sailOut = async () => {
    const half = S.moves.findIndex((q) => Boolean(q.d) !== Boolean(q.m)); if (half >= 0) return api.fail(`${half + 1}-қадамда бағытты да, ұзындықты да таңда.`); api.say("", ""); const moves = ready().map((q) => [q.d, q.m]), hit = await voyage(moves, t.sum || t.type === "free"), end = total(moves); S.path = pathLength(moves); if (hit === "rock") return api.fail("Жартасқа соғылдың. Басқа жолмен айналып өт."); if (hit) return api.fail("Жағаға тірелдің. Қысқарақ қадам таңда.");
    if (t.type === "free") return api.say("good", `Жүрген жолы: ${fmtInt(S.path)} м. Орын ауыстыруы: ${fmtInt(magnitude(end))} м.`);
    const exact = t.any || JSON.stringify(moves) === JSON.stringify(t.want); if (!same(end, t.goal) || !exact) return api.fail(t.bad); if (t.any) { world.open(true); sound.coins(); } api.solved(t.good);
  };
  api.body.append(box, go); api.onRefresh(() => { rows.forEach((r, i) => r.querySelectorAll("button").forEach((b) => { b.disabled = S.busy || api.frozen; b.setAttribute("aria-pressed", String(b.dataset.d ? S.moves[i].d === b.dataset.d : S.moves[i].m === Number(b.dataset.m))); })); go.disabled = S.busy || api.frozen || !ready().length || (count < 3 && ready().length < count); });
}
const act = (label, api, run) => { const b = api.button("go", label, () => { if (!S.busy && !api.frozen) run().catch(ignoreStopped); }); api.body.append(b); api.onRefresh(() => { b.disabled = S.busy || api.frozen; }); };
const types = {
  walk(t, api) {
    const box = el("div", "duo"); for (const k of ["father", "child"]) { const w = WALKERS[k], n = el("output", "", "0"), b = api.button(k, "", () => run(k, n).catch(ignoreStopped)); b.append(el("span", "", w.name), n, el("span", "", "табан")); box.append(b); api.onRefresh(() => { b.disabled = S.busy || api.frozen; }); } api.body.append(box);
    const run = async (k, out) => { if (S.busy || api.frozen) return; const id = api.waiter.next(), n = footCount(PIER, WALKERS[k].foot); let got = 0; api.lock(true); world.walk(k, (c) => { if (c !== got) { got = c; out.textContent = String(c); sound.step(k === "father"); } }); await api.waiter.until(() => got === n, id); S.walked[k] = n; api.remember(`${WALKERS[k].name} өлшегенде`, `${n} табан`); api.lock(false); if (S.walked.father && S.walked.child) api.solved("Әкеде 20, балада 30 шықты."); };
  },
  tape: (t, api) => act(t.action, api, async () => { const id = api.waiter.next(); api.lock(true); world.tape(true); sound.tape(); await api.waiter.until(() => world.W.tape >= PIER, id); api.lock(false); api.solved("Таспа көпірдің соңына жетті."); }),
  ring: (t, api) => act(t.action, api, async () => { const id = api.waiter.next(); api.lock(true); world.show({ net: true, circle: true }); sound.oar(); await api.waiter.pause(900, id); api.lock(false); api.solved(`Осы сегіз жердің бәрі ${RING} м қашықта.`); }),
  course: planner, free: planner,
};
TASKS.forEach((t) => { if (t.type === "course" && !t.any) t.want = t.moves === 1 ? [["E", RING]] : [["E", 300], ["N", 400]]; });
ui = createLesson({
  id: "vectors", steps: STEPS, tasks: TASKS, state: S, sound, types,
  onTask(t, fresh) { if (fresh) setScene(t.scene); world.look(look = t.look || (t.scene ? SCENES[t.scene].look : look)); if (t.step === 0 && !t.scene && t.type !== "walk") { world.walkers.father.prints.count = 20; world.walkers.child.prints.count = 30; } },
  onSolved(t) { if (t.play) voyage(t.play, true).catch(ignoreStopped); },
  onFree(api) { setScene("net"); api.head(FREE.title, FREE.hint); planner({ type: "free", moves: 3, sum: true }, api); },
});
startLab({
  font: ["800 40px Manrope"], home: () => world.look(look, true),
  create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage); ui.go(0); return { stage: world.stage, tick(dt) { world.tick(dt); ui.waiter.tick(); }, side: () => (innerWidth > 860 ? byId("card").offsetWidth + 24 : 0) }; },
});

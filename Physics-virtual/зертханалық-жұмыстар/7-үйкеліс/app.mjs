import { CRATE, ROPE_MAX, SACK, STIFF, SURFACES, press, tow, within } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { createForces, createClock, createTrace } from "./gauge.mjs";
import { DECK, FAR, HOME_X, REACH, createWorld } from "./world.mjs";
import { el, byId, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";

const S = {}, sound = createSound(), HAND_MAX = 2.6, SLID = 0.6, PLATES = [{ x: -0.1, y: -0.55 }, { x: 2.1, y: -0.55 }], CART = { x: 3.3, y: -0.5 }, BAG = { x: 2.4, y: -0.4 }, KINDS = ["rubber", "steel"], TINT = { wood: "#f0b574", rubber: "#c9ced3", steel: "#7fd0f2", oil: "#ffd84a", cart: "#7ee0ae" }, LOADS = ["#f0b574", "#ffd84a", "#7ee0ae"];
const CLEAN = { runs: [], live: null, max: 150, lens: null, weight: false, ask: false, rope: false, broken: false }, V = { ...CLEAN };
let world, ui, forces, clock, trace, onPull = null, onBag = null, onLens = null, onPour = null, onPart = null, scrape = 0;
const unit = () => { const a = world.screen(0, 0), b = world.screen(1, 0); return Math.abs(b[0] - a[0]); }, W = () => world.W, crateY = () => DECK + W().up, bag = () => W().spare[W().sacks], free = (p, from, dx, dy) => Object.assign(p, { x: within(from.x + dx / unit(), -3, 4.4), y: within(from.y - dy / unit(), -0.8, 2.6) });
const lay = (p, lift = 0) => { const [x, y, z] = world.lay(p); return world.screen(x, y + lift, z); };
const partGrip = (name, get, put, spot) => ({ name, drop: true, at: () => (get() ? lay(get(), 0.12) : [-99, -99]), start() { ui.say("", ""); return { ...get() }; }, move(from, dx, dy) { if (get()) free(get(), from, dx, dy); }, nudge(dir, axis) { const p = get(); if (!p) return; if (axis === "y") p.y += dir * 0.5; else p.x += dir * 0.6; }, up() { const p = get(); if (!p) return; if (p.y < -0.28 || Math.abs(p.x - W().x) > 1.9) { Object.assign(p, spot); ui.fail("Жәшіктің астына жақындат."); return; } put(); }, say: () => "жәшіктің астына апар" });
const settleOn = (kind) => { const w = W(), was = w.surface; w.plates = w.plates.map((p, i) => (KINDS[i] === kind ? null : KINDS[i] === was ? { ...PLATES[i] } : p)); if (kind === "cart") w.cart = null; else if (was === "cart") w.cart = { ...CART }; w.surface = kind; if (kind === "rubber") sound.thud(); else sound.clang(); onPart?.(kind); };
const grips = createGrips(byId("hands"), {
  ring: {
    name: "Динамометрдің сақинасы", drop: true, at: () => world.screen(W().x + REACH + W().force / STIFF, crateY() + 0.4),
    start() { ui.say("", ""); const w = W(); if (w.back) Object.assign(w, { x: HOME_X, back: false }); w.hand = w.x; w.to = w.x; V.live = { limit: world.limit(), path: 0, color: "#ffffff" }; return w.x; },
    move(from, dx) { const w = W(); if (w.to === null) return; w.to = within(from + dx / unit(), HOME_X, HAND_MAX); }, nudge(dir) { const w = W(); if (w.to !== null) w.to = within(w.to + dir * 0.25, HOME_X, HAND_MAX); },
    up() { const w = W(); if (w.to === null) return; const r = tow(w.x, w.to, world.limit()); Object.assign(w, { x: r.crate, force: r.force, hand: w.to }); const run = { ...V.live, path: Math.max(V.live?.path || 0, w.hand - HOME_X) }; V.live = null; if (!onPull?.(r.force, r.crate - HOME_X, run)) world.release(); }, say: () => `${Math.round(W().force)} ньютон`,
  },
  bag: { name: "10 килограмм қап", drop: true, at: () => (bag() ? lay(bag(), 0.25) : [-99, -99]), start() { ui.say("", ""); return { ...bag() }; }, move(from, dx, dy) { if (bag()) free(bag(), from, dx, dy); }, nudge(dir, axis) { const p = bag(); if (!p) return; if (axis === "y") p.y += dir * 0.5; else p.x += dir * 0.6; }, up() { const p = bag(), w = W(); if (!p) return; if (Math.abs(p.x - w.x) > 1.15 || p.y < 0.55) { Object.assign(p, BAG); ui.fail("Жәшіктің үстіне апарып жібер."); return; } w.spare[w.sacks] = null; w.sacks++; sound.thud(); onBag?.(); }, say: () => "жәшіктің үстіне апар" },
  plate0: partGrip("Резеңке табақ", () => W().plates[0], () => settleOn("rubber"), PLATES[0]), plate1: partGrip("Болат табақ", () => W().plates[1], () => settleOn("steel"), PLATES[1]), cart: partGrip("Арба", () => W().cart, () => settleOn("cart"), CART),
  can: { name: "Май құйғыш", drop: true, at: () => world.screen(W().can ?? -99, DECK + 0.25, 0.85), start() { ui.say("", ""); return W().can; }, move(from, dx) { const w = W(); if (w.can === null) return; w.can = within(from + dx / unit(), -2.7, 4.1); if (w.can - 0.5 < w.oilTo) { w.oilTo = w.can - 0.5; sound.pour(); } }, nudge(dir) { const w = W(); if (w.can === null) return; w.can = within(w.can + dir * 0.8, -2.7, 4.1); w.oilTo = Math.min(w.oilTo, w.can - 0.5); }, up() { if (W().can === null) return; if (W().oilTo > -2.5) { ui.fail("Сол жақ шетке дейін жүргіз."); return; } onPour?.(); }, say: () => "солға жүргіз" },
  lens: { name: "Үлкейткіш", drop: true, at: () => (V.lens ? world.screen(V.lens.x, V.lens.y, 0.5) : [-99, -99]), start() { ui.say("", ""); return { ...V.lens }; }, move(from, dx, dy) { if (V.lens && !V.lens.on) V.lens = { x: within(from.x + dx / unit(), -3, 4), y: within(from.y - dy / unit(), 0, 2.6) }; }, nudge(dir, axis) { if (!V.lens || V.lens.on) return; V.lens = axis === "y" ? { ...V.lens, y: V.lens.y + dir * 0.5 } : { ...V.lens, x: V.lens.x + dir * 0.6 }; }, up() { if (!V.lens || V.lens.on) return; if (Math.abs(V.lens.x - W().x) > 0.95 || Math.abs(V.lens.y - DECK) > 0.42) { ui.fail("Жәшік пен тақтайдың арасындағы сызыққа қой."); return; } onLens?.(); }, say: () => "жәшіктің астына апар" },
}, () => S.busy);
const run = (api, job) => { const id = api.waiter.next(); job(id).catch(ignoreStopped); }, arm = (...list) => grips.arm(list), focusLens = () => { V.lens = { x: W().x, y: DECK, on: true }; sound.click(); }, keep = (r, name, color) => { V.runs = [...V.runs, { ...r, name, color }]; };
function reset() { onPull = onBag = onLens = onPour = onPart = null; Object.assign(V, CLEAN); arm(); }
function question(t, api, kind = t.check ? "number" : "choice") { arm(); api.head(t.ask, ""); api.builtin[kind](t, api); if (kind === "number" && matchMedia("(hover:hover)").matches) api.body.querySelector("input").focus({ preventScroll: true }); }
/* Толық тарту: жәшік айтарлықтай жылжымаса, есептелмейді */
const fullPull = (api, done) => { onPull = (f, moved, r) => { if (moved < SLID) { api.fail(moved > 0.02 ? "Тоқтатпа, оңға қарай тағы тарт." : "Әлі тұр. Қаттырақ тарт."); return false; } return done(f, r); }; arm("ring"); };
const askSoon = (t, api, wait = 700) => { arm(); run(api, async (id) => { await api.waiter.pause(wait, id); question(t, api); }); };
const types = {
  hold(t, api) { world.set(); arm("ring"); onPull = (f, moved) => { if (moved > 0.02) { api.fail("Жылжып кетті. Азырақ тарт."); return false; } if (f < 8) { api.fail("Тым аз. Тағы сәл тарт."); return false; } const n = Math.round(f), w = W(); w.hand = w.to = w.x + n / STIFF; arm(); V.ask = true; V.hand = true; question({ ...t, ask: `Сен ${n} Н күшпен тартып тұрсың. Үйкеліс күші қанша?`, options: ["0 Н, жәшік тұр ғой", `${n} Н, тартуға тең`], good: `Екі күш тең: ${n} Н және ${n} Н. Жәшік сондықтан тұр.` }, api); return true; }; },
  slide(t, api) { world.set(); fullPull(api, (f, r) => { keep(r, "20 кг", TINT.wood); askSoon(t, api); return false; }); },
  lens(t, api) { world.set(); V.lens = { x: 2.2, y: 2 }; arm("lens"); onLens = () => { focusLens(); api.head(t.then, t.thenHint); fullPull(api, () => { askSoon(t, api, 900); return false; }); }; },
  load(t, api) {
    world.set({ spare: [{ ...BAG }] }); V.weight = true; const next = () => fullPull(api, (f, r) => { const kg = world.mass(); keep(r, `${kg} кг`, LOADS[W().sacks]); api.say("good", `${kg} кг: ${Math.round(f)} Н`); if (W().sacks === 2) { askSoon(t, api, 1100); return false; } arm(); run(api, async (id) => { await api.waiter.pause(900, id); W().spare[W().sacks] = { ...BAG }; api.head(t.then, t.thenHint); arm("bag"); }); return false; });
    onBag = () => { api.head(t.pull, ""); next(); }; next();
  },
  mu(t, api) { world.set(); V.weight = true; V.runs = [{ name: "60 Н", limit: 60, path: 4.4, color: TINT.wood }]; api.builtin.number(t, api); },
  plates(t, api) {
    world.set(); V.runs = [{ name: "ағаш", limit: 60, path: 4.4, color: TINT.wood }]; const box = el("div", "pick"); let guess = ""; const place = (i) => { W().plates = [0, 1].map((k) => (k === i ? { ...PLATES[k] } : null)); api.head(t.then, t.thenHint); arm(`plate${i}`); };
    onPart = (kind) => { api.head(t.pull, ""); fullPull(api, (f, r) => { keep(r, SURFACES[kind].name.toLowerCase(), TINT[kind]); arm(); api.say("good", `${SURFACES[kind].name}: ${Math.round(f)} Н`); run(api, async (id) => { await api.waiter.pause(1200, id); if (kind === "rubber") { api.say("", ""); place(1); return; } api.solved(guess === "Резеңке" ? "Болжамың дәл шықты: резеңкеде ең қиын." : `Сен «${guess}» дедің, ал ең қиыны резеңке екен.`); }); return false; }); };
    for (const o of t.options) box.append(api.button("", o, () => { guess = o; sound.click(); place(0); })); api.body.append(box);
  },
  oil(t, api) { world.set({ surface: "steel", can: 4 }); V.runs = [{ name: "болат", limit: 40, path: 4.4, color: TINT.steel }]; arm("can"); onPour = () => { Object.assign(W(), { can: null, surface: "oil" }); focusLens(); api.head(t.then, t.thenHint); fullPull(api, (f, r) => { keep(r, "майлы", TINT.oil); askSoon(t, api, 900); return false; }); }; },
  cart(t, api) { world.set({ cart: { ...CART } }); V.runs = [{ name: "ағаш", limit: 60, path: 4.4, color: TINT.wood }]; arm("cart"); onPart = () => { api.head(t.then, t.thenHint); fullPull(api, (f, r) => { keep(r, "арба", TINT.cart); askSoon(t, api); return false; }); }; },
  rope(t, api) {
    world.set({ sacks: 3, plates: PLATES.map((p) => ({ ...p })), cart: { ...CART }, flag: true }); V.rope = true; const ready = () => arm("ring", ...["plate0", "plate1"].filter((_, i) => W().plates[i]), ...(W().cart ? ["cart"] : [])); ready(); onPart = (kind) => { api.say("good", `${kind === "cart" ? "Арба" : SURFACES[kind].name} жүктің астында. Тартып көр.`); ready(); };
    V.snapped = () => { arm(); sound.snap(); V.live = null; Object.assign(W(), { cut: true, to: null, force: 0, hand: W().x }); api.say("bad", `Арқан үзілді: ${SURFACES[W().surface].name.toLowerCase()} бетінде ${Math.round(world.limit())} Н керек. Басқасын көр.`); run(api, async (id) => { await api.waiter.pause(1500, id); W().cut = false; ready(); }); };
    onPull = (f, moved, r) => { if (W().surface !== "cart") { api.fail("Арқан шегіне жақын. Астына басқа нәрсе қойып көр."); return false; } if (moved < FAR - HOME_X - 0.35) { api.fail("Жалауға дейін жеткіз."); return false; } arm(); keep(r, "арба", TINT.cart); W().force = f; api.solved(t.good); return true; };
  },
};
function freeMode(api) {
  api.head(FREE.title, FREE.hint); let kind = "wood", sacks = 0; const names = ["wood", "rubber", "steel", "oil", "cart"], a = el("div", "opts wrap"), b = el("div", "opts wrap"); const set = () => { world.set({ surface: kind, sacks }); V.live = null; V.max = 300; V.weight = true; V.lens = null; fullPull(api, (f, r) => { V.runs = [...V.runs.slice(-2), { ...r, name: `${SURFACES[kind].name.split(" ")[0]} ${world.mass()}`, color: TINT[kind] }]; api.say("good", `${SURFACES[kind].name}, ${world.mass()} кг: ${Math.round(f)} Н`); return false; }); api.refresh(); };
  for (const k of names) { const q = api.button("", SURFACES[k].name, () => { kind = k; sound.click(); set(); }); a.append(q); api.onRefresh(() => q.setAttribute("aria-pressed", String(kind === k))); } for (const n of [0, 1, 2]) { const q = api.button("", `${CRATE + SACK * n} кг`, () => { sacks = n; sound.click(); set(); }); b.append(q); api.onRefresh(() => q.setAttribute("aria-pressed", String(sacks === n))); } api.body.append(a, b); set();
}
ui = createLesson({ id: "friction", steps: STEPS, tasks: TASKS, state: S, sound, types, onFree(api) { reset(); freeMode(api); }, onTask() { reset(); }, onSolved(t) { V.ask = false; if (t.type === "mu") V.runs = [{ name: "60 Н", limit: 60, path: 4.4, color: TINT.wood }]; } });
startLab({
  font: ["700 30px Geologica"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); forces = createForces(byId("over")); clock = createClock(byId("clock")); trace = createTrace(byId("trace"), STIFF); orbit(canvas, world.stage); ui.go(0);
    return { stage: world.stage, tick(dt) {
      world.tick(dt); const w = W(), f = w.force; if (V.live) { V.live = { ...V.live, path: Math.max(V.live.path, Math.round((w.hand - HOME_X) * 50) / 50) }; const v = (w.x - w.was) / Math.max(dt, 0.001); scrape += dt; if (scrape > 0.1) { scrape = 0; if (v > 0.15) sound.rub(w.surface); else if (Math.abs(w.to - w.hand) > 0.02) sound.strain(f); } if (V.rope && f >= ROPE_MAX) V.snapped(); }
      if (V.lens?.on) V.lens = { ...V.lens, x: w.x, shift: Math.round((w.x - HOME_X) * 70 + Math.min(3, f / 20)) }; const top = crateY() + 0.95 + (w.sacks ? 0.62 : 0) + (w.sacks > 2 ? 0.36 : 0);
      forces({ x: Math.round(w.x * 100) / 100, y: Math.round(crateY() * 100) / 100, top, f: w.cut ? 0 : f, weight: V.weight ? press(world.mass()) : 0, ask: V.ask, lens: V.lens, surface: w.surface, flag: w.flag && w.x < 0.4 ? { x: FAR + 1, y: 1.62 } : null }, world.screen); clock(f, V.max, false); trace({ runs: V.runs, live: V.live, max: V.max, rope: V.rope ? ROPE_MAX : 0 }); grips.tick(); ui.waiter.tick();
    } };
  },
});

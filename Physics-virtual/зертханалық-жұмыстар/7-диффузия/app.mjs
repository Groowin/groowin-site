import { BEANS, DROP, FILM, MILLET, comma, evenness, mixed, spreadRate } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { createTray } from "./gauge.mjs";
import { CUPS, CUP_HOME, CUP_TILT, CUP_TOP, DROPPER_LOW, DROPPER_TOP, FILM_R, JAR_R, LENS_HOME, LENS_LOW, ML, PINCH_LOW, PINCH_TOP, TEMPS, THINGS, createWorld } from "./world.mjs";
import { el, byId, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";
import { createMarks } from "../ортақ/marks.mjs";

const INK = "#2a1420", RUBY = "#a3123a", HANDLE = [0.98, -0.36], LOOK_TIME = 1.2, POUR = 34, STEEP = 0.037, STEEP_END = 0.37, FALL = 3, REST = 0.14, PAUSE = 900, NAMES = { sugar: "Қант", tea: "Шай", steam: "Бу" };
/* pour — стақан цилиндр үстінде; steep — гүл суда; drip — тамшы түсіп келеді */
const CLEAN = { held: "", pour: false, steep: false, drip: false, dwell: 0, seen: {}, read: true, thick: true }, V = {}, S = {}, sound = createSound();
let world, ui, marks, tray, onSeen = null, onPoured = null, onSteeped = null, onFilm = null, clock = 0, rattle = 0;
const W = () => world.W, unit = (z = 0) => world.screen(1, 0, z)[0] - world.screen(0, 0, z)[0], within = (v, a, b) => Math.min(b, Math.max(a, v)), away = [-99, -99], say0 = () => ui.say("", ""), later = (api, job) => { const id = api.waiter.next(); job(id).catch(ignoreStopped); }, empty = () => W().poured >= MILLET;
const grips = createGrips(byId("hands"), {
  lens: { name: "Лупа", tip: "Лупаны сабынан ұстап, заттың үстіне апар.", drop: true, at: () => world.screen(W().lens[0] + HANDLE[0], W().lens[1] + HANDLE[1], LENS_HOME[2]), start() { say0(); V.held = "lens"; return [...W().lens]; }, move([x, y], dx, dy) { const u = unit(LENS_HOME[2]); if (V.held === "lens") aim(x + dx / u, y - dy / u); }, nudge(dir, axis) { const [x, y] = W().lens; if (axis === "y") aim(x, y + dir * 0.3); else aim(x + dir * 0.35, y); }, up() { V.held = ""; }, say: () => NAMES[world.under()] || "бос жер" },
  cup: { name: "Тары салынған стақан", tip: "Стақанды ұстап, цилиндрдің үстіне апар.", drop: true, at: () => (V.pour || (empty() && !S.free) ? away : world.screen(W().cup[0], W().cup[1] + 0.45, 0.3)), start() { say0(); if (empty()) W().poured = 0; V.held = "cup"; return [...W().cup]; }, move([x, y], dx, dy) { if (V.held === "cup") carry(x + dx / unit(), y - dy / unit()); }, nudge(dir, axis) { const [x, y] = W().cup; V.held = "cup"; if (axis === "y") carry(x, y + dir * 0.9); else carry(x + dir * 0.5, y); }, up() { V.held = ""; }, say: () => (V.pour ? "құйылып жатыр" : `биіктігі ${comma(W().cup[1])}`) },
  petals: { name: "Гүл", tip: "Гүлді ұстап, төмен қарай суға түсір.", drop: true, at: () => (V.steep && W().tau.hot < STEEP_END ? away : world.screen(CUPS.cold, V.steep ? PINCH_TOP : W().pinch.cold, 0.1)), start() { say0(); if (V.steep) { V.steep = false; Object.assign(W(), { tau: { cold: 0, hot: 0 }, pinch: { cold: PINCH_TOP, hot: PINCH_TOP } }); } V.held = "petals"; return W().pinch.cold; }, move(from, dx, dy) { if (V.held === "petals") lower(from - dy / unit()); }, nudge(dir) { lower(W().pinch.cold + dir * 0.25); }, up() { if (V.held !== "petals") return; V.held = ""; if (!V.steep) lower(PINCH_TOP); }, say: () => (V.steep ? "суда" : "ауада") },
  dropper: { name: "Тамызғыш", tip: "Тамызғышты ұстап, төмен түсір.", drop: true, at: () => (V.drip || (W().film > 0 && (!S.free || W().film < FILM_R)) ? away : world.screen(0, W().pip + 1.05, 0)), start() { say0(); if (W().film > 0) W().film = 0; V.held = "dropper"; return W().pip; }, move(from, dx, dy) { if (V.held === "dropper") dip(from - dy / unit()); }, nudge(dir) { dip(W().pip + dir * 0.2); }, up() { V.held = ""; }, say: () => (V.drip ? "тамды" : "жоғарыда") },
}, () => S.busy);
function aim(x, y) { W().lens = [within(x, -2.2, 1.85), within(y, LENS_LOW, 2.1)]; }
function carry(x, y) { const w = W(); w.cup = [within(x, CUP_TOP[0], 2.1), within(y, CUP_HOME[1], CUP_TOP[1])]; if (w.cup[0] < 1.5 && w.cup[1] < 2.15) w.cup[0] = 1.5 - (1.5 - w.cup[0]) * (w.cup[1] > 1.9 ? 1 : 0); if (w.cup[1] > 2.1 && w.cup[0] < 1.45) { V.pour = true; V.held = ""; sound.clink(); } }
function lower(y) { const w = W(), v = within(y, PINCH_LOW, PINCH_TOP); w.pinch = { cold: v, hot: v }; if (v <= PINCH_LOW) { V.steep = true; V.held = ""; sound.plop(); } }
function dip(y) { const w = W(); w.pip = within(y, DROPPER_LOW, DROPPER_TOP); if (w.pip <= DROPPER_LOW) { V.drip = true; V.held = ""; w.drop = w.pip; } }
const MOVES = {
  look(w, dt) { const now = world.under(); if (!now || V.seen[now]) { V.dwell = 0; return; } V.dwell += dt; if (V.dwell >= LOOK_TIME) { V.seen[now] = true; V.dwell = 0; sound.found(); onSeen?.(now); } },
  jar(w, dt) {
    const k = Math.min(1, dt * 7), goal = V.pour ? CUP_TOP : V.held === "cup" ? w.cup : CUP_HOME; w.cup = w.cup.map((v, i) => v + (goal[i] - v) * k); w.tilt += ((V.pour ? CUP_TILT : 0) - w.tilt) * k; w.raining = V.pour && w.tilt > 1.6 && !empty();
    if (w.raining) { w.poured = Math.min(MILLET, w.poured + POUR * dt); rattle += dt; if (rattle > 0.08) { rattle = 0; sound.grain(); } } if (V.pour && empty()) { V.pour = false; onPoured?.(); }
  },
  tea(w, dt) { if (!V.steep) return; const y = w.pinch.cold + (REST - w.pinch.cold) * Math.min(1, dt * FALL); w.pinch = { cold: y, hot: y }; if (y > REST + 0.15 || w.tau.hot >= STEEP_END) return; const hot = Math.min(STEEP_END, w.tau.hot + STEEP * dt); w.tau = { hot, cold: hot / spreadRate(TEMPS.hot) }; if (hot >= STEEP_END) onSteeped?.(); },
  film(w, dt) { if (V.drip) { w.drop -= dt * 1.6; if (w.drop <= 0.22) { V.drip = false; w.drop = 0; w.film = 0.05; sound.plop(); } } else if (w.film > 0 && w.film < FILM_R) { w.film = Math.min(FILM_R, w.film + (FILM_R * 1.05 - w.film) * dt * 1.6); if (w.film >= FILM_R) onFilm?.(); } if (V.held !== "dropper") w.pip += (DROPPER_TOP - w.pip) * Math.min(1, dt * 3); },
};
/* ---- сабақ ---- */
function reset() { onSeen = onPoured = onSteeped = onFilm = null; Object.assign(V, CLEAN, { seen: {} }); grips.arm([]); }
const setUp = (mode, more) => { Object.assign(V, CLEAN, { seen: {} }); world.set(mode, more); };
function guess(t, api, act) { const box = el("div", "pick"); t.options.forEach((o, i) => box.append(api.button("", o, () => { sound.click(); box.remove(); api.head(t.then, t.thenHint); act(i === t.right ? t.good : t.miss); }))); api.body.append(box); }
function askNumber(t, api, act) { const form = api.numberForm(t.label, t.unit, (v, done, again) => { const [ok, text] = t.check(v); if (!ok) { api.fail(text); again(); return; } done(); act(); api.solved(text); }); api.body.append(form); }
const types = {
  look(t, api) { setUp("look"); grips.arm(["lens"]); onSeen = (k) => { api.remember(t.names[k], t.gaps[k]); if (Object.keys(V.seen).length === Object.keys(THINGS).length) api.solved(t.good); }; },
  jar(t, api) { setUp("jar"); guess(t, api, () => { grips.arm(["cup"]); onPoured = () => { V.read = false; grips.arm([]); api.head(t.read, t.readHint); askNumber(t, api, () => { V.read = true; }); }; }); },
  tea(t, api) { setUp("tea"); guess(t, api, (text) => { grips.arm(["petals"]); onSteeped = () => { grips.arm([]); api.solved(text); }; }); },
  film(t, api) { setUp("film"); V.thick = false; grips.arm(["dropper"]); onFilm = () => later(api, async (id) => { await api.waiter.pause(PAUSE, id); grips.arm([]); api.head(t.ask, t.askHint); askNumber(t, api, () => { V.thick = true; }); }); },
};
function freeMode(api) {
  let mode = "look"; const ids = { look: "lens", jar: "cup", tea: "petals", film: "dropper" }, box = el("div", "opts wrap"), begin = () => { setUp(mode); grips.arm([ids[mode]]); }; api.head(FREE.title, FREE.hint);
  const change = (act) => { sound.click(); api.waiter.next(); act(); begin(); api.refresh(); }; for (const [k, name] of FREE.modes) { const b = api.button("", name, () => change(() => { mode = k; })); box.append(b); api.onRefresh(() => b.setAttribute("aria-pressed", String(mode === k))); } box.append(api.button("", FREE.again, () => change(() => {}))); api.body.append(box); begin();
}
/* ---- белгілер ---- */
const point = (x, y, z = 0) => world.screen(x, y, z), tag = (x, y, z, s, color, side) => { const [a, b] = point(x, y, z); return { x: a, y: b, s, color, ...(side ? { side } : {}) }; }, line = (p, q) => [...p, ...q];
const MARKS = {
  look: () => ({ tags: [tag(-1.75, -0.12, 0.9, "Қант", INK), tag(0, -0.12, 0.9, "Шай", INK), tag(1.95, -0.12, 0.9, "Бу шығып тұр", INK)] }),
  jar(w) { const tags = [100, 200, 300].map((v) => tag(-JAR_R - 0.14, v * ML, 0.3, String(v), INK, "end")); tags.push(tag(-JAR_R - 0.14, 2.1, 0.3, "мл", INK, "end")); if (!V.pour && !V.held) tags.push(tag(CUP_HOME[0], -0.22, 0.6, empty() ? "бос" : "тары, 100 мл", INK)); return { tags }; },
  tea: () => ({ tags: [tag(CUPS.cold, -0.16, 0.95, "10 °C", "#14508c"), tag(CUPS.hot, -0.16, 0.95, "80 °C", RUBY)] }),
  film(w) { if (w.film < FILM_R) return { tags: [] }; const p = point(0, 0.22), q = point(FILM_R, 0.22); return { lines: [line(p, q)], tags: [tag(0, 0.22, 0.55, "май қабықшасы", INK), tag(FILM_R / 2, 0.42, 0, "r ≈ 12,6 см", INK)] }; },
};
const cell = (name, value, part, tone) => ({ name, value, part, tone });
const READS = {
  look: () => Object.entries({ sugar: "Қатты: қант", tea: "Сұйық: шай", steam: "Газ: бу" }).map(([k, n], i) => { const on = V.seen[k]; return cell(n, on ? "көрдің" : "көрмедің", on ? 1 : world.under() === k ? V.dwell / LOOK_TIME : 0, "abc"[i]); }),
  jar: (w) => [cell("Бұршақ", `${BEANS}\u00a0мл`, 0.67, "a"), cell("Құйылған тары", `${Math.round(w.poured)}\u00a0мл`, w.poured / 300, "b"), cell("Бәрі бірге", V.read && (w.poured === 0 || empty()) ? `${Math.round(mixed(w.poured))}\u00a0мл` : "?", V.read && (w.poured === 0 || empty()) ? mixed(w.poured) / 300 : 0, "c")],
  tea: (w) => [cell("10 °C суда араласты", `${Math.round(evenness(w.tau.cold) * 100)}\u00a0%`, evenness(w.tau.cold), "b"), cell("80 °C суда араласты", `${Math.round(evenness(w.tau.hot) * 100)}\u00a0%`, evenness(w.tau.hot), "a"), cell("Уақыт", "тездетілген", 0, "c")],
  film: (w) => [cell("Тамшы көлемі V", `${comma(DROP)}\u00a0мм³`, 1, "b"), cell("Қабықша ауданы S", `${w.film < FILM_R ? Math.round(FILM * (w.film / FILM_R) ** 2 / 1000) : FILM / 1000}\u00a0000\u00a0мм²`.replace(/^0\u00a0000/, "0"), (w.film / FILM_R) ** 2, "a"), cell("Қалыңдығы d", V.thick && w.film >= FILM_R ? "2\u00a0нм" : "?", V.thick && w.film >= FILM_R ? 1 : 0, "c")],
};
ui = createLesson({ id: "molecules", steps: STEPS, tasks: TASKS, state: S, sound, types, onSolved() { grips.arm([]); }, onFree(api) { reset(); freeMode(api); }, onTask(t) { reset(); if (t.type !== "match") return; if (t.scene) setUp("tea", { tau: { cold: STEEP_END / spreadRate(TEMPS.hot), hot: STEEP_END }, pinch: { cold: REST, hot: REST } }); else { setUp("look"); grips.arm(["lens"]); } } });
startLab({
  font: ["700 28px Literata", "700 18px 'Golos Text'"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); marks = createMarks(byId("over"), INK); tray = createTray(byId("board")); orbit(canvas, world.stage); ui.go(0);
    return { stage: world.stage, tick(dt) { const w = W(); MOVES[w.mode](w, dt); world.tick(dt); clock += dt; if (clock > 0.03) { clock = 0; marks(JSON.parse(JSON.stringify({ arrows: [], lines: [], ...MARKS[w.mode](w) }, (k, q) => (typeof q === "number" ? Math.round(q) : q)))); tray(READS[w.mode](w)); } grips.tick(); ui.waiter.tick(); } };
  },
});

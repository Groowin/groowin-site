import { ROOF, STILL_CM, TANK, TIGHT, WIDE, columnCm, comma, digits, dropCm, flies, jetRange, jetSpeed, liftN, speedAt, windPa } from "./model.mjs";
import { STEPS, TASKS, FREE } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { FAST, FORCE, INK, createSeesaw } from "./gauge.mjs";
import { BARREL, FAN, HOUSE, PIPE, SHEET, WIND, createWorld, jetAt, levelY, roofAt } from "./world.mjs";
import { el, byId, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";
import { createMarks } from "../ортақ/marks.mjs";

/* heads — болжамға дейін жауапты айтпау үшін тақта жасырын; gone — шатыр ұшып кетті; gap — өлшенген айырма көрінсін */
const CLEAN = { held: false, gone: false, gap: false, secret: false, full: false }, V = { ...CLEAN }, S = {}, sound = createSound(), AIM = { area: 4, pail: 2.94, depth: 0.8, wind: 40 };
let world, ui, marks, seesaw, onLid = null, onGate = null, onDip = null, onFan = null, onWind = null, onTap = null, clock = 0, tickle = 0;
const W = () => world.W, unit = () => world.screen(1, 0)[0] - world.screen(0, 0)[0], within = (v, a, b) => Math.min(b, Math.max(a, v)), away = [-99, -99], shown = (mode, f) => () => (W().mode === mode ? f(W()) : away), buzz = (gap, play) => { if (tickle > gap) { tickle = 0; play(); } };
const later = (api, job) => { const id = api.waiter.next(); job(id).catch(ignoreStopped); }, grab = (f) => () => { ui.say("", ""); V.held = true; return f(W()); };
const grip = (name, tip, mode, at, get, set, k, done) => ({ name, tip, drop: true, at: shown(mode, at), start: grab(get), move(from, dx, dy) { if (V.held) set(from + k.drag(dx / unit(), dy / unit())); }, nudge(dir, axis) { const q = Math.abs(k.step); set(Math.round((get(W()) + dir * k.step) / q) * q); }, up() { if (!V.held) return; V.held = false; done?.(); }, say: k.say });
const setArea = (s) => { const w = W(), v = within(Math.abs(s - AIM.area) < 0.22 ? AIM.area : s, TIGHT, WIDE); if (v !== w.area) buzz(0.12, () => sound.rush()); w.area = v; }, setGate = (q) => { const w = W(), v = within(q, 0, 1); if (v !== w.open) buzz(0.12, () => sound.creak()); w.open = v; }, setRule = (c) => { W().rule = Math.round(within(c, 20, 100)); };
const setFan = (x) => { const w = W(), v = within(Math.abs(x) < 0.2 ? 0 : x, FAN.from, 0.9); if (v !== w.fan) buzz(0.16, () => sound.rush()); w.fan = v; }, setWind = (v) => { if (V.gone) return; const w = W(), n = within(Math.round(v), 0, 45); if (n !== w.wind) buzz(0.16, () => sound.rush()); w.wind = n; if (flies(n)) { V.gone = true; V.held = false; w.wind = Math.max(n, AIM.wind); sound.rip(); onWind?.(); } };
const setTap = (h) => { const w = W(), v = Math.round(within(h, TANK.min, TANK.max) * 20) / 20; if (v !== w.depth) buzz(0.1, () => sound.creak()); w.depth = v; }, setPail = (x) => { W().pail = within(x, 1.4, 4.1); };
const grips = createGrips(byId("hands"), {
  lid: grip("Арнаның қақпағы", "Қызыл тұтқадан ұстап, төмен бас.", "pipe", (w) => world.screen(0, roofAt(0, w.area) + 0.85, 0.5), (w) => w.area, setArea, { drag: (x, y) => -y / PIPE.h * WIDE, step: 0.5, say: () => `${comma(W().area)} шаршы сантиметр` }, () => onLid?.(W().area)),
  gate: grip("Қақпа", "Қызыл тұтқаны ұстап, жоғары көтер.", "pipe", (w) => world.screen(PIPE.gate, PIPE.h + 0.25 + w.open * (PIPE.h + 0.1), 0.3), (w) => w.open, setGate, { drag: (x, y) => -y / PIPE.h, step: 0.25, say: () => `${Math.round(W().open * 100)} пайыз ашық` }, () => { if (W().open > 0.85) { W().open = 1; onGate?.(); } }),
  dip: grip("Өлшеу сызығы", "Сызықты ұстап, ортаңғы судың бетіне қой.", "pipe", (w) => world.screen(0.75, levelY(w.rule || 0), 0.15), (w) => w.rule, setRule, { drag: (x, y) => -y / PIPE.cm, step: 5, say: () => `${STILL_CM - W().rule} сантиметр төмен` }, () => onDip?.(STILL_CM - W().rule)),
  fan: grip("Үрлегіш", "Үрлегішті ұстап, парақтардың ортасына сүйре.", "sheet", (w) => world.screen(w.fan, FAN.y + 0.1, 0.7), (w) => w.fan, setFan, { drag: (x) => x * 1.05, step: 0.5, say: () => (W().fan === 0 ? "дәл ортада" : "парақтың астында емес") }, () => onFan?.(W().fan)),
  wind: grip("Жел жебесі", "Жебенің ұшынан ұстап, оңға соз.", "house", (w) => world.screen(WIND.x + 0.9 + w.wind * WIND.k, WIND.y), (w) => w.wind, setWind, { drag: (x) => x / WIND.k, step: 4, say: () => `секундына ${W().wind} метр` }),
  tap: grip("Шүмек", "Шүмекті ұстап, жоғары-төмен жылжыт.", "tank", (w) => { const { x, y } = jetAt(w.depth); return world.screen(x - 0.15, y, 0.2); }, (w) => w.depth, setTap, { drag: (x, y) => y / BARREL.m, step: -0.1, say: () => `${comma(W().depth, 2)} метр тереңде` }, () => onTap?.(jetRange(W().depth))),
  pail: grip("Шелек", "Шелекті ұстап, оңға-солға жылжыт.", "tank", (w) => world.screen(jetAt(0.2).x + (w.pail - 0.2) * BARREL.m, BARREL.floor + 0.3, 0.4), (w) => w.pail, setPail, { drag: (x) => x / BARREL.m, step: 0.1, say: () => `${comma(W().pail)} метр қашықта` }),
}, () => S.busy);
function reset() { onLid = onGate = onDip = onFan = onWind = onTap = null; Object.assign(V, CLEAN); grips.arm([]); }
function question(t, api) { api.head(t.ask, t.askHint); api.builtin.number(t, api); if (matchMedia("(hover:hover)").matches) api.body.querySelector("input").focus({ preventScroll: true }); }
function guess(t, api, run) { V.secret = true; const box = el("div", "pick"); t.options.forEach((o, i) => box.append(api.button("", o, () => { sound.click(); V.secret = false; api.head(t.then, t.thenHint); run(i === t.right ? t.good : t.miss); }))); api.body.append(box); }
const finish = (api, words, wait = 900) => { grips.arm([]); sound.knock(); later(api, async (id) => { await api.waiter.pause(wait, id); api.solved(words); }); };
const types = {
  squeeze(t, api) { world.set("pipe"); guess(t, api, (words) => { grips.arm(["lid"]); onLid = (s) => { if (s === AIM.area) finish(api, words); else if (s < WIDE) api.fail(s > AIM.area ? `${comma(s)} см² болды. Тағы төмен бас.` : `${comma(s)} см² болды. Сәл жоғары көтер.`); }; }); },
  fast(t, api) { world.set("pipe", { area: AIM.area, level: [STILL_CM, 50] }); api.builtin.number(t, api); },
  gate(t, api) { world.set("pipe", { area: AIM.area, open: 0 }); guess(t, api, (words) => { grips.arm(["gate"]); onGate = () => finish(api, words, 1700); }); },
  dip(t, api) { world.set("pipe", { area: AIM.area, level: [STILL_CM, 50], rule: 80 }); grips.arm(["dip"]); onDip = (cm) => { if (Math.abs(cm - 40) > 2) { api.fail(cm < 40 ? "Сызық су бетінен жоғары тұр. Төмен түсір." : "Сызық су бетінен төмен тұр. Көтер."); return; } W().rule = 50; sound.knock(); grips.arm([]); question(t, api); }; },
  sheet(t, api) { world.set("sheet"); guess(t, api, (words) => { grips.arm(["fan"]); onFan = (x) => { if (x === 0) finish(api, words, 1500); else api.fail(x < 0 ? "Үрлегіш әлі ортаға жетпеді. Тағы оңға сүйре." : "Ортадан асып кетті. Сәл солға қайтар."); }; }); },
  roof(t, api) { world.set("house", { wind: 8 }); grips.arm(["wind"]); onWind = () => { grips.arm([]); W().wind = AIM.wind; later(api, async (id) => { await api.waiter.pause(2200, id); question(t, api); }); }; },
  tap(t, api) { world.set("tank", { run: 1, pail: AIM.pail }); grips.arm(["tap"]); onTap = (r) => { if (Math.abs(r - AIM.pail) > 0.12) { api.fail(r < AIM.pail ? "Су шелекке жетпеді. Шүмекті төмен түсір." : "Су шелектен асып кетті. Шүмекті көтер."); return; } W().depth = AIM.depth; grips.arm([]); sound.splash(); later(api, async (id) => { await api.waiter.until(() => W().full > 0.9, id); api.solved(t.good); }); }; },
  jet(t, api) { world.set("tank", { run: 1, depth: AIM.depth, pail: AIM.pail, full: 1 }); api.builtin.number(t, api); },
};
function freeMode(api) {
  const row = el("div", "opts wrap"), tools = el("div", "opts wrap"); let mode = "pipe"; api.head(FREE.title, FREE.hint); const tool = (name, act) => tools.append(api.button("", name, () => { api.say("", ""); act(); })), ARMS = { pipe: ["lid", "gate"], sheet: ["fan"], house: ["wind"], tank: ["tap", "pail"] };
  const open = (m) => { mode = m; reset(); api.say("", ""); tools.replaceChildren(); world.set(m, { pipe: { area: 7 }, sheet: {}, house: { wind: 15 }, tank: { run: 1 } }[m]); V.gap = m === "pipe"; grips.arm(ARMS[m]); if (m === "house") tool(FREE.roof, () => { V.gone = false; Object.assign(W(), { wind: 15, fly: 0 }); sound.knock(); }); if (m === "tank") tool(FREE.empty, () => { W().full = 0; sound.splash(); }); api.refresh(); };
  for (const [m, name] of FREE.modes) { const b = api.button("", name, () => { sound.click(); open(m); }); row.append(b); api.onRefresh(() => b.setAttribute("aria-pressed", String(mode === m))); } api.body.append(row, tools); open("pipe");
}
const live = {
  pipe(w, dt) { const q = 1 - Math.exp(-dt * 5), aim = [STILL_CM, columnCm(w.open, w.area)]; w.level = w.level.map((v, i) => v + (aim[i] - v) * q); }, sheet(w, dt) { const aim = Math.max(0, 1 - Math.abs(w.fan) / 0.6); w.pull += (aim - w.pull) * (1 - Math.exp(-dt * 4)); }, house(w, dt) { if (V.gone && w.fly < 1) w.fly = Math.min(1, w.fly + dt * 0.6); },
  tank(w, dt) { w.into = Math.abs(jetRange(w.depth) - w.pail) < 0.25; if (w.into && w.full < 1) { w.full = Math.min(1, w.full + dt * 0.7); buzz(0.4, () => sound.drop()); } },
};
const arrowAt = (x, y, dx, dy, color, name, at, z = 0) => { const u = unit(), [a, b] = world.screen(x, y, z); return { x: a, y: b, dx: dx * u, dy: -dy * u, color, ...(name ? { name, at: [a + at[0] * u, b - at[1] * u] } : {}) }; }, tagAt = (x, y, s, color, side, z = 0) => { const [a, b] = world.screen(x, y, z); return { x: a, y: b, s, color, ...(side ? { side } : {}) }; };
const drawn = {
  pipe(w) {
    const v2 = speedAt(w.open, w.area), top = roofAt(0, w.area), arrows = [], tags = [], spans = [], lines = []; if (w.open > 0.02 && !V.secret) { arrows.push(arrowAt(-3.9, 0.8, 0.55 * w.open, 0, FAST, `v₁ = ${comma(w.open)} м/с`, [0.35, 0.28], 0.8)); arrows.push(arrowAt(-0.55 * v2 / 2, top / 2, 0.55 * v2, 0, FAST, "", [0, 0], 0.8)); tags.push(tagAt(0, -1, `v₂ = ${comma(v2)} м/с`, FAST, "", 0.8)); }
    tags.push(tagAt(-3.9, -0.57, `S₁ = ${WIDE} см²`, INK, "", 0.8)); if (!V.secret || w.area !== WIDE) tags.push(tagAt(0, -0.57, `S₂ = ${comma(w.area)} см²`, INK, "", 0.8)); if (w.rule !== null || V.gap) { const low = w.rule ?? w.level[1], gap = STILL_CM - low, [x1, y1] = world.screen(-3, levelY(STILL_CM)), [x2] = world.screen(0.9, 0); lines.push([x1, y1, x2, y1]); if (gap > 3) spans.push({ x: world.screen(-0.9, 0)[0], y1, y2: world.screen(0, levelY(low))[1], s: `${Math.round(gap)} см`, color: FORCE, left: true }); } return { arrows, tags, spans, lines };
  },
  sheet(w) { const arrows = [], tags = []; if (w.pull > 0.1) for (const y of [3.2, 2.5]) for (const s of [-1, 1]) { const x = s * (SHEET.x + 1.05 - w.pull * 0.25); arrows.push(arrowAt(x, y, -s * 0.75 * w.pull, 0, FORCE, s > 0 && y > 3 ? "ауа қысады" : "", [-0.1, 0.32])); } if (w.pull < 0.1) tags.push(tagAt(0, 1.25, "парақтар", INK)); return { arrows, tags }; },
  house(w) { const arrows = [arrowAt(WIND.x, WIND.y, 0.9 + w.wind * WIND.k, 0, FAST, `v = ${w.wind} м/с`, [0, 0.55])], tags = []; if (!V.gone) { const f = liftN(w.wind) / ROOF.weight * 1.25; arrows.push(arrowAt(HOUSE.x + 0.5, HOUSE.eave + 0.75, 0, -1.25, INK, "45 000 Н", [0.18, -0.9], 1.6)); if (f > 0.12) arrows.push(arrowAt(HOUSE.x - 0.5, HOUSE.eave + 0.75, 0, f, FORCE, `F = ${digits(Math.round(liftN(w.wind) / 100) * 100)} Н`, [-0.25, Math.max(0.95, f - 0.1)], 1.6)); if (f > 0.12) arrows[arrows.length - 1].side = "end"; } return { arrows, tags }; },
  tank(w) { const o = jetAt(w.depth), v = jetSpeed(w.depth), ground = BARREL.floor, [x1, y1] = world.screen(BARREL.x - BARREL.r, jetAt(0).y), [x2] = world.screen(o.x + 0.15, 0); const [, y2] = world.screen(0, o.y); return { arrows: [arrowAt(o.x + 0.75, o.y + 0.42, v * 0.32, 0, FAST, `v = ${comma(v)} м/с`, [v * 0.16, 0.25])], tags: [tagAt(jetAt(0).x + (w.pail - 0.2) * BARREL.m + 0.65, ground + 0.3, "шелек", INK, "start")], lines: [[x1, y1, x2, y1]], spans: [{ x: world.screen(BARREL.x - BARREL.r - 0.3, 0)[0], y1, y2, s: `h = ${comma(w.depth, 2)} м`, color: FORCE, left: true }] }; },
};
const still = (a, b, note) => ({ a: [a, "?"], b: [b, "?"], tilt: 0, note });
const read = {
  pipe(w) { if (V.secret) return still("Тар жерде v₂", "Тар жерде қысым", "болжап көр"); const v = speedAt(w.open, w.area), d = dropCm(w.open, w.area); return { a: ["Тар жерде v₂", `${comma(v)} м/с`], b: ["Тар жерде баған", `${Math.round(w.level[1])} см`], tilt: Math.min(1, d / 45), note: d < 1 ? "тең" : "тез ақса, қысым аз" }; },
  sheet(w) { if (V.secret) return still("Арада жылдамдық", "Арада қысым", "болжап көр"); const on = w.pull > 0.1; return { a: ["Арада жылдамдық", on ? "үлкен" : "0"], b: ["Арада қысым", on ? "аз" : "p₀"], tilt: w.pull, note: on ? "тез ақса, қысым аз" : "тең" }; },
  house: (w) => ({ a: ["Үстінде жел", `${w.wind} м/с`], b: ["Үстінде қысым", `p₀ − ${digits(windPa(w.wind))} Па`], tilt: w.wind / 45, note: V.gone ? "шатыр ұшты" : "тез соқса, қысым аз" }), tank: (w) => ({ a: ["Ағын жылдамдығы", `${comma(jetSpeed(w.depth))} м/с`], b: ["Шүмектің биіктігі", `${comma(TANK.stand + TANK.water - w.depth, 2)} м`], tilt: w.depth / TANK.max, note: "төмен болса, су тез" }),
};
ui = createLesson({ id: "bernoulli", steps: STEPS, tasks: TASKS, state: S, sound, types, onFree(api) { reset(); freeMode(api); }, onTask(t) { reset(); if (t.type === "match") world.set("house", { wind: 20 }); } });
startLab({
  font: ["800 30px Raleway", "700 18px Onest"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); marks = createMarks(byId("over"), INK); seesaw = createSeesaw(byId("board")); orbit(canvas, world.stage); ui.go(0);
    return { stage: world.stage, tick(dt) { const w = W(); tickle += dt; live[w.mode](w, dt); world.tick(dt); clock += dt; if (clock > 0.05) { clock = 0; marks(JSON.parse(JSON.stringify(drawn[w.mode](w), (k, q) => (typeof q === "number" ? Math.round(q) : q)))); seesaw(read[w.mode](w)); } grips.tick(); ui.waiter.tick(); } };
  },
});

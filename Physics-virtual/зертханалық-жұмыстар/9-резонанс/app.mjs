import { BASE, FADE, G, LENGTHS, PUSH, ROPE, SOFT, TAU, beamPush, clamp, own, ownF, shake, still, sway } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { BEAM_Y, HANG_X, HOUSES, PER_CORD, SWING_TOP, TWINS, createWorld } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const RED = "#b01f25", BLUE = "#1a4c9e", GREEN = "#17633f", GOLD = "#7a4300", INK = "#4a1830", sound = createSound(), T0 = own(ROPE), F16 = ownF(16), MASS = 0.03, WIDE = 0.75;
const rest = () => LENGTHS.map(() => ({ a: 0, w: 0 }));
const S = { a: { a: 0, w: 0 }, auto: true, T: 2, t: 0, pull: 0, amp: 0, l: 0.7, d: { a: 0, w: 0 }, row: rest(), peaks: LENGTHS.map(() => 0), f: 1.1, on: false, ph: 0, base: { x: 0, v: 0 }, goal: 0, tops: HOUSES.map(still), high: [0, 0, 0], twin: [still(), still()], tall: [0, 0], free: true, hold: "", grab: 0, boom: 0 };
const unit = (v, u, n = 0) => `${plain(v, n)}\u00a0${u}`, deg = (a) => Math.round(a * 180 / Math.PI);
let world, clock = 0;
const tug = () => { S.a = { ...S.a, w: S.a.w + PUSH }; S.pull = 1; sound.pull(); }, stopTable = () => Object.assign(S, { on: false, ph: 0, base: { x: 0, v: 0 }, goal: 0 }), run = () => { S.on = !S.on; if (!S.on) S.ph = 0; sound.click(); };
const lead = () => { const best = S.peaks.indexOf(Math.max(...S.peaks)); return S.peaks[best] > 0.05 && S.peaks.every((p, i) => i === best || p * 1.25 < S.peaks[best]) ? best : -1; };
const tell = {
  swing() {
    const near = Math.abs(S.T - T0) < 0.12; ui.law([["T₀", unit(T0, "с", 1), RED], "=", ["2π", "", INK], "·", ["√", "", INK], { over: [["l", unit(ROPE, "м", 1), GOLD]], under: [["g", unit(G, "м/с²", 1), BLUE]] }], ...(S.auto ? [[["T", unit(S.T, "с", 1), near ? GREEN : BLUE], near ? "=" : "≠", ["T₀", unit(T0, "с", 1), RED]]] : []));
    if (S.hold === "seat") return ["Алтыбақанды қоя бер", "Ол өз периодымен тербеледі: бұл – еркін тербеліс.", BLUE];
    if (!S.auto) return S.amp > 0.4 ? ["Ырғақты таптың!", "Аз ғана күшпен алтыбақан биікке көтерілді. Бұл – резонанс.", GREEN] : ["Өзің тартып көр", "«Тарту» батырмасын алтыбақан саған қарай жүргенде бас.", BLUE];
    if (near) return S.amp > 0.4 ? ["Резонанс: амплитуда күрт өсті", "Арқан алтыбақанның өз ырғағымен тартылады.", GREEN] : ["Ырғақ сәйкес келді", "Әр тарту тербелісті күшейтіп жатыр.", GREEN];
    return ["Алтыбақан әлсіз тербеледі", S.T < T0 ? "Арқан тым жиі тартылады. Периодты арттыр." : "Арқан тым сирек тартылады. Периодты азайт.", GOLD];
  },
  barton() { const i = LENGTHS.findIndex((l) => Math.abs(l - S.l) < 0.01), b = lead(); ui.law([["T", unit(own(S.l), "с", 2), RED], "=", ["2π", "", INK], "·", ["√", "", INK], { over: [["l", unit(S.l * 100, "см"), GOLD]], under: [["g", unit(G, "м/с²", 1), BLUE]] }]); if (Math.hypot(S.d.a, S.d.w / 4) < 0.02) return ["Жез шар тыныш тұр", "Оны өзіңе қарай тарт та, қоя бер."]; if (b === i) return ["Ұзындығы тең маятник ең қатты тербеледі", "Екеуінің периоды бірдей: резонанс.", GREEN]; return ["Тербеліс арқалық арқылы беріледі", "Қай маятник қаттырақ тербелерін бақыла.", BLUE]; },
  quake() { if (S.hold) { ui.law(); return ["Үстелді қолмен шайқа", "Баяу шайқасаң – биік үй, жиі шайқасаң – аласа үй тербеледі.", BLUE]; } const i = HOUSES.findIndex((q) => Math.abs(ownF(q.n) / S.f - 1) < 0.07); ui.law([["f", unit(S.f, "Гц", 2), i >= 0 ? GREEN : BLUE], i >= 0 ? "=" : "≠", ["f₀", i >= 0 ? unit(ownF(HOUSES[i].n), "Гц", 2) : "үйдің өз жиілігі", RED]]); if (!S.on) return ["Үстел тыныш тұр", "Қозғалтқышты қос не үстелді қолмен шайқа."]; return i >= 0 ? [`${HOUSES[i].n} қабатты үй резонансқа түсті`, "Жер тербелісінің жиілігі үйдің өз жиілігіне тең.", GREEN] : Math.max(...S.high) > 0.14 ? ["Резонанстан шықты", "Жиілік сәйкес емес, шайқалу біртіндеп басылады.", BLUE] : ["Үйлер аз ғана шайқалады", "Жиілікті өзгерт: әр үйдің өз жиілігі бар.", BLUE]; },
  damper() { ui.law([["f", unit(F16, "Гц", 2), BLUE], "=", ["f₀", unit(F16, "Гц", 2), RED]]); const big = Math.max(...S.tall); if (S.hold === "tower") return ["Екі мұнара бірге иілді", "Қоя бер де, қайсысы бұрын тынатынын бақыла.", BLUE]; if (big < 0.03) return ["Екі мұнара бірдей", "Оң жақтағысының ішінде ауыр шар бос ілінген.", ""]; return S.free ? ["Шар тербелісті өшіреді", "Ол мұнараға қарсы қозғалып, энергияны өзіне алады.", GREEN] : ["Шар бекітілген, пайдасы жоқ", "Екі мұнара да резонанспен шайқалады.", RED]; },
};
const chapters = [
  { id: "swing", name: "Алтыбақан", enter: () => world.show("swing"), controls: [{ kind: "choice", id: "who", label: "Арқанды кім тартады?", options: { friend: "Досың", me: "Өзің" }, get: () => (S.auto ? "friend" : "me"), set: (v) => { Object.assign(S, { auto: v === "friend", t: 0, a: { a: 0, w: 0 } }); } }, { kind: "range", id: "beat", label: "Тарту периоды", min: 14, max: 50, step: 1, jump: 3, when: () => S.auto, get: () => Math.round(S.T * 10), set: (v) => { S.T = v / 10; }, show: (v) => unit(v / 10, "с", 1) }, { kind: "push", id: "g1", when: () => !S.auto, items: { tug: ["Тарту", tug] } }],
    async auto(a) { Object.assign(S, { auto: true, T: 1.8, t: 1.6 }); ui.refresh(); await a.wait(9); await a.glide(1.8, 3.2, 2, (v) => { S.T = Math.round(v * 10) / 10; }); sound.match(); await a.wait(17); } },
  { id: "barton", name: "Кім жауап береді?", enter: () => world.show("barton"), controls: [{ kind: "choice", id: "rope", label: "Жез шардың жібі, см", options: Object.fromEntries(LENGTHS.map((l, i) => [`l${i}`, String(Math.round(l * 100))])), get: () => `l${LENGTHS.indexOf(S.l)}`, set: (v) => { S.l = LENGTHS[Number(v[1])]; } }, { kind: "push", id: "g2", items: { swingit: ["Жез шарды тербету", () => { S.d = { a: 0.32, w: 0 }; sound.click(); }] } }],
    async auto(a) { S.l = 0.7; S.d = { a: 0.32, w: 0 }; sound.click(); ui.refresh(); await a.wait(12); S.l = 1.4; S.row = rest(); S.peaks = LENGTHS.map(() => 0); S.d = { a: 0.32, w: 0 }; sound.click(); ui.refresh(); await a.wait(14); } },
  { id: "quake", name: "Жер сілкінісі", enter: () => world.show("quake"), controls: [{ kind: "range", id: "freq", label: "Жер тербелісінің жиілігі", min: 30, max: 250, step: 5, jump: 10, get: () => Math.round(S.f * 100), set: (v) => { S.f = v / 100; S.on = true; }, show: (v) => unit(v / 100, "Гц", 2) }, { kind: "push", id: "g3", items: { motor: [() => (S.on ? "Тоқтату" : "Қозғалтқышты қосу"), run] } }],
    async auto(a) { S.on = true; S.f = 0.6; ui.refresh(); sound.click(); await a.wait(8); for (const f of [1.1, 2]) { await a.glide(S.f, f, 1.5, (v) => { S.f = Math.round(v * 20) / 20; }); await a.wait(7); } S.on = false; ui.refresh(); await a.wait(3); } },
  { id: "damper", name: "Мұнараны қорғау", enter: () => world.show("damper"), controls: [{ kind: "choice", id: "ballis", label: "Оң жақтағы шар", options: { free: "Бос ілінген", fixed: "Бекітілген" }, get: () => (S.free ? "free" : "fixed"), set: (v) => { S.free = v === "free"; S.twin = S.twin.map((q) => ({ ...q, d: 0, e: 0 })); } }, { kind: "push", id: "g4", items: { ground: [() => (S.on ? "Тоқтату" : "Жерді шайқау"), run] } }],
    async auto(a) { S.free = true; S.on = true; ui.refresh(); sound.click(); await a.wait(13); S.free = false; sound.click(); ui.refresh(); await a.wait(9); S.on = false; S.free = true; ui.refresh(); await a.wait(5); } },
];
const ui = createShow({
  id: "resonance", sound, chapters,
  reset() { stopTable(); Object.assign(S, { hold: "", a: { a: 0, w: 0 }, auto: true, T: 2, t: 0, pull: 0, amp: 0, l: 0.7, d: { a: 0, w: 0 }, row: rest(), peaks: LENGTHS.map(() => 0), f: 0.8, tops: HOUSES.map(still), high: [0, 0, 0], twin: [still(), still()], tall: [0, 0], free: true }); },
  grab: () => ({ swing: () => ({ el: ui.spot(...world.at.puller(), 0.55), round: true, text: "Мені басып, арқанды өзің тарт. Алтыбақанды да ұстап тербетуге болады." }), barton: () => ({ el: ui.spot(...world.at.driver(), 0.4), round: true, text: "Жез шарды өзіңе қарай тарт та, қоя бер." }), quake: () => ({ el: ui.spot(...world.at.table(), 0.5), round: true, text: "Үстелді ұстап, оңға-солға шайқа." }), damper: () => ({ el: ui.spot(...world.at.tower(), 0.6), round: true, text: "Мұнараның басын жанына тарт та, қоя бер." }) })[ui.F.chapter](),
});
const slope = (p) => Math.atan2(p[0], Math.max(0.2, SWING_TOP - p[1]));
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); S.hold = what; const p = world.wall(x, y, 0); if (what === "puller") { if (S.auto) Object.assign(S, { auto: false, t: 0 }); tug(); } if (what === "seat") S.grab = slope(p) - S.a.a; if (what === "driver") S.grab = (world.floor(x, y, BEAM_Y - S.l * PER_CORD)?.z ?? 0) - Math.sin(S.d.a) * S.l * PER_CORD; if (what === "table") { S.on = false; S.grab = p[0] - S.base.x; S.goal = S.base.x; } if (what === "tower") { stopTable(); S.grab = p[0]; } ui.refresh(); return true; },
  drag(x, y) { const h = S.hold, p = world.wall(x, y, 0); if (!p) return; if (h === "seat") S.a = { a: clamp(slope(p) - S.grab, -WIDE, WIDE), w: 0 }; if (h === "driver") { const q = world.floor(x, y, BEAM_Y - S.l * PER_CORD); if (q) S.d = { a: Math.asin(clamp((q.z - S.grab) / (S.l * PER_CORD), -0.45, 0.45)), w: 0 }; } if (h === "table") S.goal = clamp(p[0] - S.grab, -0.16, 0.16); if (h === "tower") { const u = clamp(p[0] - S.grab, -0.4, 0.4); S.twin = [{ ...still(), u }, { ...still(), u }]; } },
  up() { S.hold = ""; S.goal = 0; ui.refresh(); },
};
/* Үстел: қозғалтқыш жүргізеді не қол тартады; қолдың дірілі серіппемен тегістеледі. Үдеуін қайтарады */
function ground(dt, f) {
  if (S.on) { S.ph += TAU * f * dt; const o = TAU * f; S.base = { x: BASE * Math.sin(S.ph), v: BASE * o * Math.cos(S.ph) }; return -BASE * o * o * Math.sin(S.ph); }
  const h = Math.min(dt, 0.04), acc = 260 * (S.goal - S.base.x) - 32 * S.base.v, v = S.base.v + acc * h; S.base = { x: S.base.x + v * h, v }; return acc;
}
const peak = (old, now, dt) => Math.max(Math.abs(now), old * Math.exp(-dt * 0.5));
function move(dt) {
  if (!dt) return; const t = ui.F.chapter;
  if (t === "swing") { S.pull = Math.max(0, S.pull - dt * 2.6); if (S.auto && S.hold !== "seat") { S.t += dt; if (S.t >= S.T) { S.t -= S.T; tug(); } } if (S.hold !== "seat") { const was = S.a.w; S.a = sway(S.a, ROPE, FADE, 0, dt); if (was * S.a.w < 0 && S.amp > 0.2) sound.creak(); } S.amp = Math.hypot(S.a.a, S.a.w / Math.sqrt(G / ROPE)); }
  if (t === "barton") { if (S.hold !== "driver") S.d = sway(S.d, S.l, 0.004, 0, dt); S.row = S.row.map((q, i) => sway(q, LENGTHS[i], SOFT, S.hold ? 0 : beamPush(S.d.a, LENGTHS[i]), dt)); S.peaks = S.peaks.map((p, i) => peak(p, S.row[i].a, dt)); }
  if (t === "quake" || t === "damper") { const n = Math.max(1, Math.ceil(dt / 0.01)), h = dt / n, f = t === "quake" ? S.f : F16; for (let i = 0; i < n; i++) { const acc = ground(h, f); if (t === "quake") S.tops = S.tops.map((q, k) => shake(q, ownF(HOUSES[k].n), acc, h)); else if (S.hold !== "tower") S.twin = S.twin.map((q, k) => shake(q, F16, acc, h, k && S.free ? MASS : 0)); } S.high = S.high.map((p, k) => peak(p, S.tops[k].u, dt)); S.tall = S.tall.map((p, k) => peak(p, S.twin[k].u, dt)); S.boom -= dt; const big = Math.max(...S.high, ...S.tall); if (S.on && S.boom < 0) { S.boom = 0.3; sound.rumble(clamp(big * 3, 0.25, 1)); } }
}
const sync = () => Object.assign(world.W, { a: S.a.a, amp: S.amp, pull: S.pull, l: S.l, drive: S.d.a, rest: S.row.map((q) => q.a), base: S.base.x, tops: S.tops.map((q) => q.u), twin: S.twin.map((q) => q.u), ball: S.twin[1].d, free: S.free });
function readings() {
  const t = ui.F.chapter, at = (...p) => world.screen(...p), [title, text, tone] = tell[t](); ui.say(title, text, tone);
  if (t === "swing") ui.tag("amp", at(-1.75, 0.95, 0.55), `ауытқу ${deg(S.amp)}°`, RED);
  if (t === "barton") LENGTHS.forEach((l, i) => ui.tag(`b${i}`, at(HANG_X[i], BEAM_Y - l * PER_CORD - 0.27, 0), `${deg(S.peaks[i])}°`, i === lead() ? GREEN : INK));
  if (t === "quake") HOUSES.forEach((q, i) => ui.tag(`h${i}`, at(...world.at.roof(i)), `${q.n} қабат, f₀ = ${plain(ownF(q.n), 2)} Гц`, S.high[i] > 0.15 ? RED : INK));
  if (t === "damper") TWINS.forEach((x, i) => ui.tag(`w${i}`, at(x, 3.32, 0), i ? (S.free ? "шары бос" : "шары бекітілген") : "шары бекітілген", i && S.free ? GREEN : INK));
}
ui.start({ font: ["700 18px 'Carlito'"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const g = ui.tick(dt); move(g); sync(); world.tick(dt, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

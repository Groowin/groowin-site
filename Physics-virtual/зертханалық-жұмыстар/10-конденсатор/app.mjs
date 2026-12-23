import { FILLS, SAMPLES, WAVES, capacity, clamp, energy, heard, innerField, joinCaps, relax, station, tuned, turnFor } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { LEFT_X, MID, MM, OUT, PER, SPOTS, TUNER, createWorld } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const RED = "#a8260f", BLUE = "#164f9e", GREEN = "#17653c", PLUM = "#7a1a52", BROWN = "#6a3a0a", sound = createSound(), IN = 0.6;
const S = { stuff: "copper", by: OUT, goal: null, volts: 500, S: 400, d: 5, fill: "glass", share: 0, slide: null, U: 200, Cf: 500, u: 0, lever: 0, spark: 0, ca: 6, cb: 3, src: 12, mode: "row", drag: null, turn: 1, seek: null, hold: "", grab: 0 };
let world, clock = 0;
const eps = () => SAMPLES[S.stuff].eps, inField = () => Math.abs(S.by - MID) < IN, cNow = () => capacity(S.S, S.d, FILLS[S.fill].eps, S.share), mix = () => joinCaps(S.mode, S.ca, S.cb, S.src), dg = (v) => plain(v, v < 10 && v % 1 > 0.05 ? 1 : 0), wave = () => heard(station(tuned(S.turn))), throwKey = (v) => { if (S.lever === v) return; S.lever = v; sound.click(); if (v === 1 && S.u > 20) { const k = Math.min(1, energy(S.Cf, S.u) / 30); S.spark = 0.45 + 0.55 * k; sound.flash(k); } ui.refresh(); }, link = (m) => { if (S.mode !== m) sound.plug(); S.mode = m; ui.refresh(); };
const tell = {
  inside() {
    const e = S.volts / 100; if (!inField()) ui.law(); else ui.law([["E", `ішінде ${plain(innerField(e, eps()), 1)}\u00a0кВ/м`, PLUM], "=", { over: [["E₀", `${plain(e, 1)}\u00a0кВ/м`, BLUE]], under: [["ε", eps() === Infinity ? "∞" : String(eps()), BROWN]] }]);
    if (!inField()) return [`${SAMPLES[S.stuff].name} өрістен тыс`, S.stuff === "copper" ? "Электрондары еркін қозғалып жүр. Үлгіні ұстап, пластиналар арасына түсір." : "Молекулалары әр жаққа қарап тұр. Үлгіні ұстап, пластиналар арасына түсір."];
    if (S.volts < 20) return ["Өріс жоқ", "Кернеуді арттыр."];
    return S.stuff === "copper" ? ["Өткізгіштің ішінде өріс жоқ", "Электрондар солға ығысты да, сыртқы өрісті толық өшірді.", GREEN] : ["Диэлектрик өрісті әлсіретеді", `Молекулалар өріс бойымен бұрылды. Ішіндегі өріс ${eps()} есе әлсіз.`, BLUE];
  },
  size() {
    const f = FILLS[S.fill], full = S.share > 0.95, e = 1 + (f.eps - 1) * S.share; ui.law([["C", `${plain(cNow(), 0)}\u00a0пФ`, PLUM], "=", { over: ["ε₀ ·", ["ε", plain(e, 1), GREEN], "·", ["S", `${plain(S.S, 0)}\u00a0см²`, BLUE]], under: [["d", `${plain(S.d, 1)}\u00a0мм`, BROWN]] }]);
    if (S.share > 0.05) return [full ? `${f.name} толық кірді` : `${f.name} кіріп жатыр`, `Диэлектрик сыйымдылықты ${full ? plain(f.eps, f.eps % 1 ? 1 : 0) + " есе " : ""}арттырады.`, GREEN];
    if (S.d < 2.5) return ["Пластиналар жақын: сыйымдылық үлкен", "Сол кернеуде көп заряд жиналады.", RED]; return ["Пластиналардың арасында ауа", "Оң жақ пластинаны ұстап жақындат. Диэлектрикті жоғарыдан түсір."];
  },
  flash() {
    ui.law([["W", `${plain(energy(S.Cf, S.u), 1)}\u00a0Дж`, PLUM], "=", { over: [["C", `${S.Cf}\u00a0мкФ`, BROWN], "·", ["U²", `(${plain(S.u, 0)}\u00a0В)²`, BLUE]], under: ["2"] }]); if (S.lever === 1) return S.spark > 0.02 || S.u > 5 ? ["Жарқыл!", "Жиналған энергия лездік жарыққа айналды.", RED] : ["Конденсатор бос", "Тұтқаны солға аударсаң, қайта зарядталады."];
    if (S.lever === -1) return S.u < S.U * 0.97 ? ["Конденсатор зарядталып жатыр", "Батареядан заряд пластиналарға жиналады.", BLUE] : ["Конденсатор толық зарядталды", "Энергия пластиналар арасындағы өрісте тұр. Енді тұтқаны оңға аудар.", GREEN];
    return S.u > 5 ? ["Тізбек ажыратулы, заряд сақталып тұр", "Конденсаторға қол тигізуге болмайды: ток соғады.", RED] : ["Конденсатор бос", "Қызыл тұтқаны ұстап, солға аудар: зарядтау басталады."];
  },
  join() {
    const m = mix(), c = (v) => `${dg(v)}\u00a0мкФ`; if (S.mode === "side") { ui.law([["C", c(m.C), PLUM], "=", ["C₁", c(S.ca), GREEN], "+", ["C₂", c(S.cb), BROWN]]); return ["Параллель: сыйымдылық қосылады", "Екеуінің кернеуі бірдей, заряды бөлінеді.", GREEN]; }
    ui.law([["C", c(m.C), PLUM], "=", { over: [["C₁", c(S.ca), GREEN], "·", ["C₂", c(S.cb), BROWN]], under: ["C₁ + C₂"] }]); return ["Тізбектеп: сыйымдылық кемиді", "Екеуінің заряды бірдей, кернеуі бөлінеді. Сары конденсаторды төмен түсір.", BLUE];
  },
  radio() {
    const w = wave(), C = tuned(S.turn); ui.law(); if (w?.k > 0.55) return [`Станция табылды: ${WAVES[w.i].name}`, "Сыйымдылық өзгергенде радио басқа толқынды ұстайды.", GREEN]; if (w) return ["Станция естіліп тұр", "Сәл бұрып, дәл келтір.", BLUE]; return C > 265 ? ["Пластиналар бір-біріне кірді: сыйымдылық үлкен", "Радио төменгі жиілікті ұстайды."] : ["Пластиналар шығып тұр: сыйымдылық аз", "Радио жоғары жиілікті ұстайды. Қызыл тұтқаны айналдырып, станция ізде."];
  },
};
const uf = (v) => `${v}\u00a0мкФ`, chapters = [
  { id: "inside", name: "Өткізгіш пен диэлектрик", enter: () => world.show("inside"), controls: [{ kind: "choice", id: "stuff", label: "Үлгі", options: { copper: "Мыс", glass: "Шыны", wax: "Балауыз" }, get: () => S.stuff, set: (v) => { S.stuff = v; } }, { kind: "range", id: "volts", label: "Пластиналардағы кернеу", min: 0, max: 1000, step: 100, jump: 300, get: () => S.volts, set: (v) => { S.volts = v; }, show: (v) => `${v}\u00a0В` }, { kind: "push", id: "g1", items: { putin: ["Өріске түсіру", () => { S.goal = MID; }], lift: ["Шығару", () => { S.goal = OUT; }] } }],
    async auto(a) { for (const k of ["copper", "glass"]) { Object.assign(S, { stuff: k, by: OUT, volts: 0 }); ui.refresh(); await a.wait(1); await a.glide(0, 1000, 1.5, (v) => { S.volts = Math.round(v); }); await a.wait(2.5); await a.glide(OUT, MID, 2.5, (v) => { S.by = v; }); await a.wait(7); } } },
  { id: "size", name: "Сыйымдылық", enter: () => world.show("size"), controls: [{ kind: "range", id: "area", label: "Пластинаның ауданы S", min: 100, max: 400, step: 50, jump: 100, get: () => S.S, set: (v) => { S.S = v; }, show: (v) => `${plain(v, 0)}\u00a0см²` }, { kind: "range", id: "gap", label: "Ара қашықтық d", min: 1, max: 10, step: 0.5, jump: 2, get: () => S.d, set: (v) => { S.d = v; }, show: (v) => `${plain(v, 1)}\u00a0мм` }, { kind: "choice", id: "fill", label: "Диэлектрик", options: { air: "Ауа", paper: "Қағаз", glass: "Шыны" }, get: () => (S.slide === 0 || (S.slide === null && S.share < 0.05) ? "air" : S.fill), set: (v) => { if (v === "air") S.slide = 0; else { if (S.fill !== v) S.share = 0; S.fill = v; S.slide = 1; } } }],
    async auto(a) { Object.assign(S, { S: 400, d: 8, share: 0, fill: "glass" }); ui.refresh(); await a.wait(3); await a.glide(8, 2, 3, (v) => { S.d = v; }); await a.wait(4); await a.glide(400, 100, 2, (v) => { S.S = v; }); await a.wait(3); await a.glide(100, 400, 1.5, (v) => { S.S = v; }); await a.glide(2, 5, 1, (v) => { S.d = v; }); await a.wait(1.5); await a.glide(0, 1, 3, (v) => { S.share = v; }); await a.wait(5); } },
  { id: "flash", name: "Жарқыл және энергия", enter: () => world.show("flash"), controls: [{ kind: "range", id: "charge", label: "Батарея кернеуі", min: 50, max: 300, step: 50, jump: 100, get: () => S.U, set: (v) => { S.U = v; }, show: (v) => `${v}\u00a0В` }, { kind: "range", id: "big", label: "Сыйымдылық", min: 100, max: 1000, step: 100, jump: 300, get: () => S.Cf, set: (v) => { S.Cf = v; if (S.lever !== -1) S.u = 0; }, show: uf }, { kind: "push", id: "g3", items: { fillup: ["Зарядтау", () => throwKey(-1)], fire: ["Жарқыл", () => throwKey(1)] } }],
    async auto(a) { for (const U of [100, 300]) { Object.assign(S, { U, Cf: 1000, lever: 0 }); ui.refresh(); await a.wait(1.5); throwKey(-1); await a.wait(6.5); throwKey(1); await a.wait(4); } } },
  { id: "join", name: "Конденсаторларды жалғау", enter: () => world.show("join"), controls: [{ kind: "choice", id: "mode", label: "Жалғау", options: { row: "Тізбектеп", side: "Параллель" }, get: () => S.mode, set: link }, { kind: "range", id: "ca", label: "Жасыл конденсатор C₁", min: 1, max: 10, step: 1, jump: 3, get: () => S.ca, set: (v) => { S.ca = v; }, show: uf }, { kind: "range", id: "cb", label: "Сары конденсатор C₂", min: 1, max: 10, step: 1, jump: 3, get: () => S.cb, set: (v) => { S.cb = v; }, show: uf }],
    async auto(a) { Object.assign(S, { ca: 6, cb: 3, mode: "row" }); ui.refresh(); await a.wait(8); link("side"); await a.wait(8); S.cb = 10; ui.refresh(); await a.wait(4); link("row"); await a.wait(6); } },
  { id: "radio", name: "Радио баптау", enter: () => world.show("radio"), controls: [{ kind: "range", id: "turn", label: "Тұтқаны бұру", min: 0, max: 180, step: 1, jump: 20, get: () => S.turn * 180 / Math.PI, set: (v) => { S.seek = null; S.turn = v * Math.PI / 180; }, show: (v) => `${plain(v, 0)}°` }, { kind: "push", id: "g4", items: { next: ["Келесі станция", () => { const f = station(tuned(S.turn)), w = WAVES.find((s) => s.f > f + 15) || WAVES[0]; S.seek = turnFor(w.f); }] } }],
    async auto(a) { S.turn = Math.PI; ui.refresh(); await a.wait(2.5); let from = Math.PI; for (const w of WAVES) { const to = turnFor(w.f); await a.glide(from, to, 3, (v) => { S.turn = v; }); from = to; await a.wait(6); } } },
];
const ui = createShow({
  id: "capacitor", sound, chapters,
  reset(id) { S.hold = ""; if (id === "inside") Object.assign(S, { stuff: "copper", by: OUT, goal: null, volts: 500 }); if (id === "size") Object.assign(S, { S: 400, d: 5, fill: "glass", share: 0, slide: null }); if (id === "flash") Object.assign(S, { U: 200, Cf: 500, u: 0, lever: 0, spark: 0 }); if (id === "join") Object.assign(S, { ca: 6, cb: 3, mode: "row", drag: null }); if (id === "radio") Object.assign(S, { turn: 1, seek: null }); },
  grab: () => ({ inside: () => ({ el: ui.spot(...world.at.block(), 0.6), round: true, text: "Үлгіні ұстап, төмен түсір." }), size: () => ({ el: ui.spot(...world.at.plate(), 0.6), round: true, text: "Пластинаны ұстап жылжыт. Диэлектрикті де ұстап түсіруге болады." }), flash: () => ({ el: ui.spot(...world.at.lever(), 0.4), round: true, text: "Қызыл тұтқаны ұстап, солға аудар: зарядтау. Оңға аудар: жарқыл." }), join: () => ({ el: ui.spot(...world.at.cap(), 0.5), round: true, text: "Сары конденсаторды ұстап, төмен түсір: параллель жалғанады." }), radio: () => ({ el: ui.spot(...world.at.rotor(), 0.3), round: true, text: "Қызыл тұтқаны ұстап, айналдыр." }) })[ui.F.chapter](),
});
const spin = (px, py) => Math.atan2(py - TUNER[1], px - TUNER[0]), hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); const [px, py] = world.wall(x, y); S.hold = what; Object.assign(S, { goal: null, slide: null, seek: null }); S.grab = what === "block" ? py - S.by : what === "plate" ? px - S.d * MM : what === "fill" ? [py, S.share] : what === "lever" ? px - S.lever * 0.6 : what === "cap" ? [px - world.spots()[1][0], py - world.spots()[1][1]] : spin(px, py); ui.refresh(); return true; },
  drag(x, y) {
    const [px, py] = world.wall(x, y), h = S.hold, g = S.grab;
    if (h === "block") S.by = clamp(py - g, MID, OUT);
    if (h === "plate") S.d = clamp((px - g) / MM, 1, 10);
    if (h === "fill") S.share = clamp(g[1] + (g[0] - py) / (Math.sqrt(S.S) / PER + 0.12), 0, 1);
    if (h === "lever") { const v = px - g; if (v < -0.3) throwKey(-1); else if (v > 0.3) throwKey(1); }
    if (h === "cap") S.drag = [clamp(px - g[0], -1.6, 1.6), clamp(py - g[1], 1.6, 3.2)];
    if (h === "rotor") { const a = spin(px, py), d = Math.atan2(Math.sin(a - g), Math.cos(a - g)); S.grab = a; S.turn = clamp(S.turn - d, 0, Math.PI); }
    ui.refresh();
  },
  up() { if (S.hold === "cap" && S.drag) { const m = S.drag[1] < 2.36 ? "side" : "row"; S.drag = null; link(m); } S.hold = ""; ui.refresh(); },
};
const toward = (v, goal, step) => (Math.abs(goal - v) <= step ? goal : v + Math.sign(goal - v) * step);
function move(dt) {
  if (!dt) return; const t = ui.F.chapter; S.spark = Math.max(0, S.spark - dt * 0.8);
  if (t === "inside" && S.goal !== null) { S.by = toward(S.by, S.goal, dt * 1.6); if (S.by === S.goal) { S.goal = null; ui.refresh(); } }
  if (t === "size" && S.slide !== null) { S.share = toward(S.share, S.slide, dt * 0.7); if (S.share === S.slide) { S.slide = null; ui.refresh(); } }
  if (t === "flash" && S.lever) S.u = S.lever < 0 ? relax(S.u, S.U, dt, 0.5 + S.Cf / 1000) : relax(S.u, 0, dt, 0.18);
  if (t === "radio") { if (S.seek !== null) { S.turn = toward(S.turn, S.seek, dt * 0.8); if (S.turn === S.seek) { S.seek = null; } ui.refresh(); } sound.air(dt, wave()); }
}
const sync = () => { const m = mix(); Object.assign(world.W, { stuff: S.stuff, by: S.by, e: S.volts / 1000, S: S.S, d: S.d, fill: S.fill, share: S.share, C: cNow(), u: S.u, U: S.U, lever: S.lever, spark: S.spark, mode: S.mode, drag: S.drag, q1: m.q1, q2: m.q2, src: S.src, turn: S.turn, wave: wave() }); };
function readings() {
  const t = ui.F.chapter, at = (...p) => world.screen(...p), [title, text, tone] = tell[t](); ui.say(title, text, tone);
  if (t === "inside") { ui.tag("ei", at(0, S.by - 0.85, 0.3), inField() && S.volts ? (S.stuff === "copper" ? "ішінде E = 0" : `ішінде E₀ / ${eps()}`) : SAMPLES[S.stuff].name.toLowerCase(), PLUM); ui.tag("eo", at(-1.4, MID + 1.28, 0.3), S.volts ? "E₀" : "", BLUE); }
  if (t === "size") ui.tag("dd", at(LEFT_X + S.d * MM / 2, 0.42, 0.45), `d = ${plain(S.d, 1)} мм`, BROWN);
  if (t === "flash") { ui.tag("kl", at(-0.95, 0.75, 1.1), "зарядтау", BLUE); ui.tag("kr", at(0.95, 0.75, 1.1), "жарқыл", RED); }
  if (t === "join") { const m = mix(), show = !S.drag; world.spots().forEach(([x, y], i) => ui.tag(`c${i}`, at(x, y + 0.45, 0.2), show ? `${dg(i ? m.U2 : m.U1)} В, ${dg(i ? m.q2 : m.q1)} мкКл` : "", i ? BROWN : GREEN)); }
  if (t === "radio") { const C = tuned(S.turn); ui.tag("rc", at(TUNER[0], 3.02, 0), `C = ${plain(C, 0)} пФ`, PLUM); ui.tag("rf", at(1.5, 2.35, 0.3), `${plain(station(C), 0)} кГц`, BROWN); }
}
ui.start({ font: ["700 18px 'Istok Web'"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const g = ui.tick(dt); move(g); sync(); world.tick(dt, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

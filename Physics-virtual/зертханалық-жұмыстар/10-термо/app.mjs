import { COTTON, CRANK_W, K0, Q_MAX, ROOM, SHOVEL, TACTS, V_START, carnot, clamp, firstLaw, fridge, share, squeeze, tactOf } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { CYL_X, HUB, PUMP, SHOVEL_HOME, WHEEL, createWorld, pistonAt, plugPart, plugY, volumeAt } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
import { createDive } from "../ортақ/dive.mjs";
import { cylinderRoom, gasRoom } from "../ортақ/insides.mjs";
const RED = "#a3260f", BLUE = "#1c4f86", GREEN = "#1c6340", GOLD = "#7a4a00", MODE = { free: "Еркін", fixed: "Бекітулі", sealed: "Оқшау" }, NAMES = { suck: "Сору", press: "Сығу", burn: "Жұмыс", out: "Шығару" }, sound = createSound(), STILL = { T: ROOM, part: 1, lit: 0, ash: false, slow: false, peak: ROOM };
const S = { mode: "free", Q: 0, owe: 0, V: V_START, sx: SHOVEL_HOME[0], sy: SHOVEL_HOME[1], coal: true, ratio: 15, push: null, phi: 0.35, run: false, rpm: 20, hot: 823, cold: 303, tap: 0, box: ROOM, back: ROOM, Q1: 0, Q2: 0, turn: 0, spin: 0, motor: false, last: 0, hold: "", grab: 0, ...STILL };
let world, clock = 0, tactWas = "", beat = 0;
const deg = (T) => `${plain(T - K0, 0)}\u00a0°C`, joule = (v) => `${Math.round(v / 10) * 10}`.replace("-", "−") + "\u00a0Дж", lit = (v) => `${plain(v, 1)}\u00a0л`, pct = (v) => `${Math.round(v * 100)}\u00a0%`, watt = (v) => `${Math.round(v)}\u00a0Вт`, now = () => firstLaw(S.mode, S.Q, S.V);
const clean = () => Object.assign(S, { Q: 0, owe: 0, V: V_START, sx: SHOVEL_HOME[0], sy: SHOVEL_HOME[1], coal: true }), feed = () => { if (S.mode === "sealed" || S.Q + S.owe >= Q_MAX) return; S.owe += SHOVEL; sound.coal(); ui.refresh(); }, fresh = () => Object.assign(S, STILL, { push: null }), press = (time) => { if (S.ash || S.part < 0.98) fresh(); S.push = { time, from: S.part }; S.slow = time > 1; }, even = () => Object.assign(S, { box: ROOM, back: ROOM, Q1: 0, Q2: 0, spin: 0, motor: false });
const tell = {
  first() {
    const r = now(); ui.law([["Q", joule(r.Q), RED], "=", ["ΔU", joule(r.dU), GOLD], "+", ["A", joule(r.A), GREEN]]);
    if (S.mode === "sealed") return S.V < 9.5 ? ["Газды қыстың, ол қызды", "Жылу берілген жоқ. Сенің жұмысың ішкі энергияға айналды.", RED] : S.V > 10.5 ? ["Газ ұлғайды, өзі суыды", "Газ жұмысты өзінің ішкі энергиясы есебінен істеді.", BLUE] : ["Цилиндр киізбен оралған", "Жылу кірмейді де, шықпайды да. Поршеньді қызыл сақинасынан ұстап, төмен бас."];
    if (r.Q < 20) return ["Ошаққа көмір сал", "Әр күрек көмірден газ 500 Дж жылу алады."];
    if (S.mode === "fixed") return ["Бар жылу газды қыздыруға кетті", "Поршень қозғалмайды, сондықтан газ жұмыс істемейді: A = 0.", GOLD];
    return ["Жылу екіге бөлінді", "Көбі газды қыздырды, қалғаны поршеньді көтерді.", GREEN];
  },
  flint() {
    ui.law(); if (S.ash) return ["Мақта тұтанды!", "Ауа тез қысылғанда жылу шығып үлгермейді. Дизель қозғалтқышында отын дәл осылай тұтанады.", RED];
    if (S.part < 0.98 || S.push) return S.part * S.ratio < 1.3 && S.peak < COTTON ? [S.slow ? "Баяу бастың: мақта тұтанбады" : "Мақта тұтанбады", S.slow || S.ratio > 4 ? "Ауаның жылуы қабырғаға кетіп үлгерді. Тезірек бас." : "Ауа аз қысылды. Қысу дәрежесін арттыр.", BLUE] : ["Ауа қысылып, қызып жатыр", "Тұтану үшін 232 °C керек.", RED];
    return ["Түтіктің түбінде мақта жатыр", "Тұтқаны ұстап, төмен қарай тез бас."];
  },
  motor() {
    ui.law(); return { suck: ["1-такт. Сору", "Кіргізу клапаны ашық. Поршень төмен түсіп, жанғыш қоспаны сорады.", BLUE], press: ["2-такт. Сығу", "Екі клапан да жабық. Қоспа қысылып, қызады.", BLUE], burn: ["3-такт. Жұмыс жүрісі", "Ұшқын қоспаны тұтатты. Газ ұлғайып, поршеньді итереді. Төрт тактінің ішінде жұмыс істейтіні – осы.", RED], out: ["4-такт. Шығару", "Шығару клапаны ашық. Поршень жанған газды сыртқа айдайды.", GOLD] }[tactOf(S.phi)];
  },
  gain() {
    const n = carnot(S.hot, S.cold); ui.law([["η", pct(n), GREEN], "=", { over: [["T₁", `${S.hot}\u00a0К`, RED], "−", ["T₂", `${S.cold}\u00a0К`, BLUE]], under: [["T₁", `${S.hot}\u00a0К`, RED]] }]);
    if (S.tap < 0.05) return ["Қызыл кранды аш", "Қазандықтағы бу дөңгелекті айналдырады. Бір түйіршік – 10 Дж жылу."];
    if (n < 0.4) return ["Жылудың көбі босқа кетті", "Қыздырғыш пен салқындатқыштың айырмасы аз болса, ПӘК те төмен.", RED];
    return [`Әр 100 түйіршіктің ${Math.round(n * 100)}-і ғана жұмысқа айналды`, "Қалғаны салқындатқышқа кетеді. Бұл – ең үлкен мүмкін ПӘК, нақты машинада одан аз.", GREEN];
  },
  fridge() {
    ui.law([["Q₁", watt(S.Q1), RED], "=", ["Q₂", watt(S.Q2), BLUE], "+", ["A", watt(S.Q1 - S.Q2), GREEN]]);
    if (S.spin > 0.5) return ["Жылу суықтан ыстыққа өтіп жатыр", "Бұл өздігінен болмайды: сен жұмыс істеп тұрсың. Іштен алынған жылу арттағы торға шығады.", GREEN];
    if (S.back - S.box > 4) return ["Айналдыруды тоқтаттың", "Енді жылу өздігінен тек ыстықтан суыққа өтеді. Іші қайта жылынады.", RED];
    return ["Іші де, сырты да 20 °C", "Қызыл дөңгелекті айналдырсаң, компрессор іске қосылады."];
  },
};
const chapters = [
  { id: "first", name: "I заң: жылу және жұмыс", enter: () => world.show("first"), controls: [{ kind: "choice", id: "mode", label: "Поршень", options: MODE, get: () => S.mode, set: (v) => { S.mode = v; clean(); } }, { kind: "push", id: "g1", when: () => S.mode !== "sealed", items: { feed: ["Көмір салу", feed], cool: ["Қайтадан", clean] } }, { kind: "range", id: "volume", when: () => S.mode === "sealed", label: "Көлем V", min: 4, max: 14, step: 0.5, jump: 2, get: () => S.V, set: (v) => { S.V = v; }, show: lit }],
    async auto(a) { for (const m of ["fixed", "free"]) { S.mode = m; clean(); ui.refresh(); await a.wait(1.5); for (let i = 0; i < 2; i++) { S.coal = true; await a.glide(0, 1, 1, (k) => { S.sx = SHOVEL_HOME[0] + (CYL_X - SHOVEL_HOME[0]) * k; S.sy = SHOVEL_HOME[1] - 0.35 * k; }); S.coal = false; feed(); await a.glide(1, 0, 0.7, (k) => { S.sx = SHOVEL_HOME[0] + (CYL_X - SHOVEL_HOME[0]) * k; S.sy = SHOVEL_HOME[1] - 0.35 * k; }); S.coal = true; await a.wait(0.8); } await a.wait(4); } S.mode = "sealed"; clean(); ui.refresh(); await a.wait(2); await a.glide(10, 4, 3, (v) => { S.V = v; }); await a.wait(4.5); await a.glide(4, 14, 4, (v) => { S.V = v; }); await a.wait(4); } },
  { id: "flint", name: "Адиабаталық сығу", enter: () => world.show("flint"), controls: [{ kind: "push", id: "g2", items: { fast: ["Тез басу", () => press(0.16)], slowly: ["Баяу басу", () => press(5)] } }, { kind: "push", id: "g3", items: { lift: ["Жаңа мақта салу", fresh] } }, { kind: "range", id: "ratio", label: "Неше есе қысылады", min: 2, max: 15, step: 1, jump: 3, get: () => S.ratio, set: (v) => { S.ratio = v; fresh(); }, show: (v) => `${v} есе` }],
    async auto(a) { S.ratio = 15; fresh(); ui.refresh(); await a.wait(2); press(5); await a.until(() => !S.push); await a.wait(4); fresh(); ui.refresh(); await a.wait(2); press(0.16); await a.until(() => !S.push); await a.wait(6); } },
  { id: "motor", name: "Іштен жану қозғалтқышы", enter: () => world.show("motor"), controls: [{ kind: "choice", id: "tact", label: "Такт", options: NAMES, get: () => tactOf(S.phi), set: (v) => { S.run = false; S.phi = (TACTS.indexOf(v) + 0.4) * Math.PI; } }, { kind: "push", id: "g4", items: { go: [() => (S.run ? "Тоқтату" : "Іске қосу"), () => { S.run = !S.run; }] } }, { kind: "range", id: "rpm", label: "Айналу жиілігі", min: 5, max: 120, step: 5, jump: 20, get: () => S.rpm, set: (v) => { S.rpm = v; }, show: (v) => `${v} айн/мин` }],
    async auto(a) { S.run = false; ui.refresh(); await a.glide(0, 4 * Math.PI, 26, (v) => { S.phi = v; }); S.rpm = 90; S.run = true; ui.refresh(); await a.wait(6); S.run = false; } },
  { id: "gain", name: "Жылу машинасының ПӘК-і", enter: () => world.show("gain"), controls: [{ kind: "push", id: "g5", items: { tap: [() => (S.tap > 0.05 ? "Кранды жабу" : "Кранды ашу"), () => { S.tap = S.tap > 0.05 ? 0 : 1; sound.knob(); }] } }, { kind: "range", id: "hot", label: "Қыздырғыш T₁", min: 423, max: 873, step: 10, jump: 50, get: () => S.hot, set: (v) => { S.hot = v; }, show: deg }, { kind: "range", id: "cold", label: "Салқындатқыш T₂", min: 273, max: 368, step: 5, jump: 20, get: () => S.cold, set: (v) => { S.cold = v; }, show: deg }],
    async auto(a) { Object.assign(S, { hot: 823, cold: 303, tap: 0 }); ui.refresh(); await a.wait(2); await a.glide(0, 1, 1.4, (v) => { S.tap = v; }); await a.wait(9); await a.glide(823, 423, 4, (v) => { S.hot = Math.round(v); }); await a.wait(7); await a.glide(423, 873, 3, (v) => { S.hot = Math.round(v); }); await a.glide(303, 273, 2, (v) => { S.cold = Math.round(v); }); await a.wait(7); } },
  { id: "fridge", name: "II заң: тоңазытқыш", enter: () => world.show("fridge"), controls: [{ kind: "push", id: "g6", items: { motor: [() => (S.motor ? "Тоқтату" : "Айналдыру"), () => { S.motor = !S.motor; }], even: ["Қайтадан", even] } }],
    async auto(a) { even(); ui.refresh(); await a.wait(2.5); S.motor = true; ui.refresh(); await a.wait(17); S.motor = false; ui.refresh(); await a.wait(15); } },
];
const ui = createShow({
  id: "thermo", sound, chapters,
  reset(id) { S.hold = ""; if (id === "first") { S.mode = "free"; clean(); } if (id === "flint") { S.ratio = 15; fresh(); } if (id === "motor") Object.assign(S, { phi: 0.35, run: false, rpm: 20 }); if (id === "gain") Object.assign(S, { hot: 823, cold: 303, tap: 0 }); if (id === "fridge") even(); },
  grab: () => ({ first: () => S.mode === "sealed" ? { el: ui.spot(...world.at.press(), 0.36), round: true, text: "Сақинадан ұстап, поршеньді төмен бас." } : { el: ui.spot(...world.at.shovel(), 0.5), round: true, text: "Күректі ұстап, көмірді ошаққа апар." }, flint: () => ({ el: ui.spot(...world.at.plunger(), 0.45), round: true, text: "Тұтқаны ұстап, төмен қарай тез бас." }), motor: () => ({ el: ui.spot(...world.at.wheel(), 0.36), round: true, text: "Қызыл дөңгелекті ұстап, айналдыр." }), gain: () => ({ el: ui.spot(...world.at.tap(), 0.36), round: true, text: "Кранды ұстап, оңға тарт: бу ашылады." }), fridge: () => ({ el: ui.spot(...world.at.crank(), 0.34), round: true, text: "Тұтқаны ұстап, дөңгелекті айналдыр." }) })[ui.F.chapter](),
});
const around = (px, py, [cx, cy]) => Math.atan2(cy - py, px - cx), arc = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) {
    sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); const [px, py] = world.wall(x, y); if (what === "shovel" && S.mode === "sealed") return false; if (what === "press" && S.mode !== "sealed") { S.mode = "sealed"; clean(); } if (what === "plunger" && S.ash) fresh();
    S.hold = what; S.push = null; if (what === "wheel") S.run = false; if (what === "crank") S.motor = false; S.grab = { shovel: [px - S.sx, py - S.sy], press: [py, pistonAt(S.V)], plunger: [py, plugY(S.part)], wheel: [around(px, py, HUB)], tap: [px, S.tap], crank: [around(px, py, PUMP)] }[what]; S.last = performance.now(); S.goal = S.part; ui.refresh(); return true;
  },
  drag(x, y) {
    const [px, py] = world.wall(x, y), [a, b] = S.grab, h = S.hold;
    if (h === "shovel") { S.sx = clamp(px - a, -2.5, 0.2); S.sy = clamp(py - b, 0.45, 1.6); if (S.coal && Math.abs(S.sx - CYL_X) < 0.55 && S.sy < 1.05) { S.coal = false; feed(); } if (S.sx < -1.6) S.coal = true; }
    if (h === "press") S.V = clamp(volumeAt(b + py - a), 4, 14);
    if (h === "plunger") S.goal = clamp(plugPart(b + py - a), 1 / S.ratio, 1);
    if (h === "wheel") { const n = around(px, py, HUB); S.phi += arc(n - a); if (S.phi < 0) S.phi += 4 * Math.PI; S.grab = [n]; }
    if (h === "tap") S.tap = clamp(b + (px - a) * 1.4, 0, 1);
    if (h === "crank") { const n = around(px, py, PUMP), d = arc(n - a); S.turn += d; S.pull = (S.pull || 0) + Math.abs(d); S.grab = [n]; }
    ui.refresh();
  },
  up() { if (S.hold === "shovel") { S.sx = SHOVEL_HOME[0]; S.sy = SHOVEL_HOME[1]; S.coal = true; } S.hold = ""; ui.refresh(); },
};
function flintMove(dt) {
  let part = S.part; if (S.hold === "plunger") { if (S.goal < part - 0.01 && S.goal < 0.5) S.slow = performance.now() - S.last > 1500; part = S.goal; if (S.goal > 0.97) S.last = performance.now(); } else if (S.push) { part = Math.max(1 / S.ratio, part - dt / S.push.time * (1 - 1 / S.ratio)); if (part <= 1 / S.ratio + 1e-6) { if (S.push.time < 1) sound.slam(); S.push = null; ui.refresh(); } }
  const from = S.part, n = 8; for (let i = 1; i <= n; i++) { const w = from + (part - from) * i / n; S.T = squeeze(S.T, S.part, w, dt / n); S.part = w; S.peak = Math.max(S.peak, S.T); if (S.T > COTTON && !S.ash) { S.ash = true; S.lit = 1; sound.light(); ui.refresh(); } } S.lit = Math.max(0, S.lit - dt * 0.45);
}
function move(dt) {
  if (!dt) return; const t = ui.F.chapter;
  if (t === "first" && S.owe > 0) { const q = Math.min(S.owe, 280 * dt); S.owe -= q; S.Q += q; }
  if (t === "flint") flintMove(dt);
  if (t === "motor") { if (S.run) S.phi += S.rpm / 60 * 2 * Math.PI * dt; if (S.phi > 40 * Math.PI) S.phi -= 40 * Math.PI; const k = tactOf(S.phi); if (k !== tactWas) { tactWas = k; if (k === "burn") sound.bang(); if (k === "out") sound.chuff(); ui.refresh(); } }
  if (t === "gain" && S.tap > 0.05) { beat -= dt; if (beat < 0) { beat = 0.42; sound.chuff(); } }
  if (t === "fridge") { const own = S.motor ? 5 : S.hold === "crank" ? (S.pull || 0) / dt : 0; S.pull = 0; S.spin += (own - S.spin) * Math.min(1, dt * 3); if (S.motor) S.turn += dt * 5; const n = fridge(S, CRANK_W * clamp(S.spin / 4, 0, 1), dt); Object.assign(S, { box: n.box, back: n.back, Q1: n.Q1, Q2: n.Q2 }); beat -= dt; if (S.spin > 1 && beat < 0) { beat = 0.3; sound.hum(); } }
}
function push() { const r = now(); Object.assign(world.W, { mode: S.mode, V: r.V, T: r.T, Q: r.Q, dU: r.dU, A: r.A, sx: S.sx, sy: S.sy, coal: S.coal, heat: S.owe > 0, part: S.part, tb: S.T, lit: S.lit, ash: S.ash, phi: S.phi, tact: tactOf(S.phi), hot: S.hot, cold: S.cold, flow: S.tap, eta: carnot(S.hot, S.cold), tap: S.tap, box: S.box, back: S.back, turn: S.turn }); }
function readings() {
  const t = ui.F.chapter, [title, text, tone] = tell[t](), at = (...p) => world.screen(...p); ui.say(title, text, tone);
  if (t === "first") { const r = now(); for (const [k, n, c] of [["Q", "жылу Q", RED], ["dU", "ішкі энергия ΔU", GOLD], ["A", "жұмыс A", GREEN]]) { ui.tag(`c${k}`, at(world.colX(k), k === "dU" ? 0.02 : 3.28, 0.3), n, c); } ui.tag("tg", at(CYL_X, 1.55, 0.8), deg(r.T), RED); ui.tag("vg", at(CYL_X - 1.15, pistonAt(r.V), 0), lit(r.V), BLUE); }
  if (t === "flint") { ui.tag("tt", at(1.95, 0.6, 0.4), deg(S.T), RED); ui.tag("tn", at(1.95, 2.95, 0), S.ash ? `ең ыстық кезі ${deg(S.peak)}` : "тұтану 232 °C", S.ash ? RED : GOLD); ui.tag("rt", at(-0.85, plugY(S.part) + 0.1, 0), `${plain(1 / S.part, 1)} есе`, BLUE); }
  if (t === "motor") { ui.tag("in", at(-1.55, 3.95, 0), "жанғыш қоспа", BLUE); ui.tag("ex", at(1.55, 3.95, 0), "жанған газ", GOLD); }
  if (t === "gain") { const s = share(S.hot, S.cold); ui.tag("q1", at(-2.3, 2.95, 0), `Q₁ = 1000 Дж, ${deg(S.hot)}`, RED); ui.tag("aa", at(WHEEL[0] + 0.95, 3.45, 0), `A = ${joule(s.A)}`, GREEN); ui.tag("q2", at(2.35, 2.2, 0), `Q₂ = ${joule(s.Q2)}, ${deg(S.cold)}`, BLUE); }
  if (t === "fridge") { ui.tag("bk", at(1.78, 3.35, 0), `тор ${deg(S.back)}`, RED); ui.tag("wk", at(PUMP[0], 0.08, 0.6), S.spin > 0.5 ? `жұмыс ${watt(S.Q1 - S.Q2)}` : "компрессор", GREEN); }
}
/* «Ішіне кіру» есіктері */
const DOORS = [
  { tab: "motor", at: () => [0, 3.1, 0.4], shift: [150, 0], size: 0.5, room: cylinderRoom, data: () => ({ phi: world.W.phi }), say: () => ({ suck: ["1-такт. Сору", "Сол жақ клапан ашық: поршень төмен түсіп, жанғыш қоспаны сорады."], press: ["2-такт. Сығу", "Екі клапан да жабық. Поршень қоспаны сығып, қыздырады."], burn: ["3-такт. Жұмыс жүрісі", "Ұшқыннан қоспа тұтанды. Қызған газ поршеньді төмен итереді."], out: ["4-такт. Шығару", "Оң жақ клапан ашық: поршень жанған газды сыртқа айдайды."] })[world.W.tact] },
  { tab: "first", at: () => [0, 1.85, 0.4], shift: [0, 0], size: 0.6, room: gasRoom, data: () => ({ T: world.W.T, dense: 7 / world.W.V }), say: ({ T }) => [`Газдың іші, ${Math.round(T)} К`, "Молекулалар үздіксіз соқтығысып ұшады. Көгі баяу, қызылы жылдам. Қабырғаға тиген әр соққы қысым туғызады."] },
];
ui.start({ font: ["600 18px Oswald"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); createDive(ui, world.stage, DOORS, sound); return world; }, tick(dt) { const g = ui.tick(dt); move(g); push(); world.tick(dt, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

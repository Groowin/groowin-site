import { BAND, CELLS, KM, STATIONS, STEP, TAU, caught, clamp, echoMs, feed, follow, lengthOf, nearest, passed, received, seenRate } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { AXIS_Y, DISH_Y, FLY_Y, FROM, GATE_X, HORN, MAST, RADAR, SET, createWorld, kmOf } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const RED = "#b01d14", BLUE = "#1c4fae", GREEN = "#12614a", GOLD = "#7d4b00", INK = "#3a1030", sound = createSound(), EMPTY = Array(CELLS).fill(0), FULL = 24, FLY_V = 2.1, TURN_V = 1.25, BEAT = 0.3;
const S = { mhz: 150, soft: 0, drive: false, q: { y: 0, v: 0, a: 0 }, goal: 0, ph: 0, rest: 0, trace: EMPTY, seen: "both", wall: "none", grid: 0, turn: 0, wph: 0, khz: 820, sing: true, beat: 0, t: 0, spin: 0, jet: [1.5, -0.7], fly: -1, last: null, age: 9, hold: "", grab: 0, from: 0 };
const unit = (v, u, n = 0) => `${plain(v, n)}\u00a0${u}`, lam = () => lengthOf(S.mhz), signal = () => received(S.wall, S.grid, S.turn), station = () => nearest(S.khz), tuned = () => caught(S.khz, station()), lively = () => S.trace.some((v) => Math.abs(v) > 0.05);
let world, clock = 0;
const tell = {
  birth() { ui.law([["λ", unit(lam(), "м", 1), GOLD], "=", { over: [["c", "3·10⁸ м/с", INK]], under: [["ν", unit(S.mhz, "МГц"), RED]] }]); if (S.hold) return ["Зарядты сілкіп көр", "Толқын заряд үдегенде ғана шығады.", BLUE]; if (S.drive) return ["Заряд тербеліп, толқын таратады", "E мен B бір-біріне де, толқынның бағытына да перпендикуляр.", GREEN]; return lively() ? ["Толқын антеннадан кетіп барады", "Ол вакуумда да тарайды: оған орта керек емес.", GREEN] : ["Заряд тыныш, толқын жоқ", "Көк зарядты ұстап, жоғары-төмен сілк."]; },
  gate() { const n = signal(); ui.law([["сигнал", unit(n * 100, "%"), n > 0.5 ? GREEN : n > 0.05 ? GOLD : RED]]); if (S.wall === "metal") return ["Металл толқынды шағылдырады", "Сары толқын кері қайтты. Қабылдағышқа ештеңе жетпейді.", RED]; if (S.wall === "grid") return n < 0.05 ? ["Тор толқынды ұстап қалды", "Сымға параллель E өрісі сымдағы электрондарды тербетеді де, ары өтпейді.", RED] : ["Тордан толқынның бөлігі өтті", "Сымға перпендикуляр E өрісі тордан өтеді.", GREEN]; if (n < 0.05) return ["Қабылдағыш толқынды сезбейді", "Оның антеннасы E өрісіне перпендикуляр тұр. Толқын – көлденең.", RED]; return S.wall === "wood" ? ["Ағаш толқынды өткізеді", "Сондықтан радио үйдің ішінде де ұстайды.", GREEN] : ["Толқын қабылдағышқа жетті", "Қабылдағышты ұстап бұр немесе жолға кедергі қой.", GREEN]; },
  radio() { const n = tuned(), s = station(); ui.law([["контур", unit(S.khz, "кГц"), GOLD], n > 0.5 ? "=" : "≠", ["станция", unit(s.khz, "кГц"), n > 0.5 ? GREEN : RED]]); if (!S.sing) return ["Станция үнсіз толқын таратады", "Толқынның биіктігі өзгермейді, сондықтан ән де жоқ.", GOLD]; return n > 0.5 ? [`«${s.name}» станциясы ұсталды`, "Контур резонансқа түсті. Динамик толқын биіктігінің өзгерісін дыбысқа айналдырады.", GREEN] : ["Шуыл ғана естіледі", "Мыс тұтқаны бұрап, станцияны тап.", RED]; },
  radar() { const km = S.last ? S.last[3] : 0; ui.law([["s", S.last ? unit(km, "км") : "?", GOLD], "=", { over: [["c", "3·10⁸ м/с", INK], ["t", S.last ? unit(echoMs(km), "мс", 2) : "?", RED]], under: [["2", "", INK]] }]); if (S.fly >= 0) return S.fly < flightLen() ? ["Импульс ұшаққа қарай кетті", "Ол жарық жылдамдығымен тарайды.", RED] : ["Шағылған импульс оралды", "Уақыты – ұшаққа дейінгі қашықтықтың өлшемі.", GOLD]; return S.last ? ["Экранда ұшақ көрінді", "Ұшақты ұстап, басқа жерге апар.", GREEN] : ["Радар айналаны шолып тұр", "Сәуле ұшаққа тигенше күт.", BLUE]; },
};
const flightLen = () => kmOf(S.jet) / KM;
const chapters = [
  { id: "birth", name: "Толқын қалай туады?", enter: () => world.show("birth"), controls: [{ kind: "choice", id: "drive", label: "Заряд", options: { off: "Қолмен", on: "Өзі тербеледі" }, get: () => (S.drive ? "on" : "off"), set: (v) => { S.drive = v === "on"; S.ph = 0; S.goal = 0; } }, { kind: "range", id: "freqm", label: "Жиілік", min: 100, max: 250, step: 10, get: () => S.mhz, set: (v) => { S.mhz = v; S.drive = true; }, show: (v) => unit(v, "МГц") }, { kind: "choice", id: "fields", label: "Көрсету", options: { both: "E мен B", e: "E", b: "B" }, get: () => S.seen, set: (v) => { S.seen = v; } }],
    async auto(a) { S.goal = 0.5; await a.wait(4); S.goal = -0.3; await a.wait(4); S.drive = true; S.ph = 0; S.seen = "e"; ui.refresh(); await a.wait(5); S.seen = "both"; ui.refresh(); await a.wait(5); await a.glide(150, 240, 2, (v) => { S.mhz = Math.round(v / 10) * 10; }); await a.wait(6); } },
  { id: "gate", name: "Толқынның қасиеттері", enter: () => world.show("gate"), controls: [{ kind: "choice", id: "walls", label: "Жолдағы кедергі", options: { none: "Жоқ", wood: "Ағаш", metal: "Металл", grid: "Сым тор" }, get: () => S.wall, set: (v) => { S.wall = v; } }, { kind: "range", id: "gridturn", label: "Тордың бұрышы", min: 0, max: 90, step: 5, jump: 15, when: () => S.wall === "grid", get: () => S.grid, set: (v) => { S.grid = v; }, show: (v) => `${v}°` }, { kind: "range", id: "catchturn", label: "Қабылдағыштың бұрышы", min: 0, max: 90, step: 5, jump: 15, get: () => S.turn, set: (v) => { S.turn = v; }, show: (v) => `${v}°` }],
    async auto(a) { const put = (v) => { S.wall = v; sound.click(); ui.refresh(); }; await a.wait(3); put("wood"); await a.wait(4); put("metal"); await a.wait(5); put("none"); await a.glide(0, 90, 2.5, (v) => { S.turn = Math.round(v); }); await a.wait(4); S.turn = 0; put("grid"); await a.wait(5); await a.glide(0, 90, 2.5, (v) => { S.grid = Math.round(v); }); await a.wait(4); } },
  { id: "radio", name: "Радио", enter: () => world.show("radio"), controls: [{ kind: "range", id: "tuner", label: "Қабылдағыш жиілігі", min: BAND[0], max: BAND[1], step: 5, jump: 10, get: () => S.khz, set: (v) => { S.khz = v; }, show: (v) => unit(v, "кГц") }, { kind: "choice", id: "mic", label: "Микрофон", options: { off: "Өшік", on: "Қосулы" }, get: () => (S.sing ? "on" : "off"), set: (v) => { S.sing = v === "on"; } }],
    async auto(a) { S.khz = 820; await a.wait(3); for (const s of STATIONS) { await a.glide(S.khz, s.khz, 2, (v) => { S.khz = Math.round(v / 5) * 5; }); await a.wait(4.5); } S.sing = false; ui.refresh(); await a.wait(4.5); S.sing = true; ui.refresh(); await a.wait(3); } },
  { id: "radar", name: "Радар", enter: () => world.show("radar"), controls: [{ kind: "range", id: "planekm", label: "Ұшаққа дейін", min: 40, max: 170, step: 5, jump: 10, get: () => kmOf(S.jet), set: (v) => { const k = v / kmOf(S.jet); place(RADAR[0] + (S.jet[0] - RADAR[0]) * k, RADAR[1] + (S.jet[1] - RADAR[1]) * k); }, show: (v) => unit(v, "км") }],
    async auto(a) { const scan = async () => { await a.until(() => S.last && S.fly < 0); await a.wait(3); }; await scan(); const from = S.jet; await a.glide(0, 1, 2, (v) => { place(from[0] + (0.6 - from[0]) * v, from[1] + (0.75 - from[1]) * v); }); await scan(); const mid = S.jet; await a.glide(0, 1, 2, (v) => { place(mid[0] + (2.3 - mid[0]) * v, mid[1] + (-0.6 - mid[1]) * v); }); await scan(); } },
];
const place = (x, z) => { S.jet = [clamp(x, -2.3, 2.7), clamp(z, -1.35, 1.0)]; S.last = null; S.fly = -1; };
const ui = createShow({
  id: "radio-waves", sound, chapters,
  reset(id) { Object.assign(S, { mhz: 150, soft: 0, drive: false, q: { y: 0, v: 0, a: 0 }, goal: 0, ph: 0, rest: 0, trace: EMPTY, seen: "both", wall: "none", grid: 0, turn: 0, khz: 820, sing: true, beat: 0, t: 0, spin: -2, jet: [1.5, -0.7], fly: -1, last: null, age: 9, hold: "" }); },
  grab: () => ({ birth: () => ({ el: ui.spot(...world.at.charge(), 0.34), round: true, text: "Көк зарядты ұстап, жоғары-төмен сілк: толқын ұшып шығады." }), gate: () => ({ el: ui.spot(...world.at.turn(), 0.6), round: true, text: "Қабылдағышты ұстап, оңға тартсаң, ол бұрылады." }), radio: () => ({ el: ui.spot(...world.at.knob(), 0.32), round: true, text: "Мыс тұтқаны ұстап, оңға-солға тарт: станцияны ізде." }), radar: () => ({ el: ui.spot(...world.at.jet(), 0.45), round: true, text: "Ұшақты ұстап, кез келген жерге апар." }) })[ui.F.chapter](),
});
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); S.hold = what; const p = world.wall(x, y, 0); if (what === "charge") { S.drive = false; S.grab = p[1] - S.q.y; S.goal = S.q.y; } if (what === "turn") { S.grab = p[0]; S.from = S.turn; } if (what === "knob") { S.grab = p[0]; S.from = S.khz; } if (what === "jet") { const q = world.floor(x, y, FLY_Y); S.grab = [q.x - S.jet[0], q.z - S.jet[1]]; } ui.refresh(); return true; },
  drag(x, y) { const h = S.hold, p = world.wall(x, y, 0); if (h === "charge" && p) S.goal = clamp(p[1] - S.grab, -0.85, 0.85); if (h === "turn" && p) S.turn = clamp(Math.round((S.from + (p[0] - S.grab) * 90) / 5) * 5, 0, 90); if (h === "knob" && p) S.khz = clamp(Math.round((S.from + (p[0] - S.grab) * 420) / 5) * 5, ...BAND); if (h === "jet") { const q = world.floor(x, y, FLY_Y); if (q) place(q.x - S.grab[0], q.z - S.grab[1]); } ui.refresh(); },
  up() { if (S.hold === "charge") S.goal = 0; S.hold = ""; ui.refresh(); },
};
function shake(dt) {
  S.rest += dt; const w = TAU * seenRate(S.mhz);
  while (S.rest >= STEP) { S.rest -= STEP; if (S.drive) { S.ph += w * STEP; const grow = Math.min(1, S.ph / 3), a = -0.72 * grow * Math.sin(S.ph); S.q = { y: -a * 9 / (w * w), v: 0, a: a * FULL }; } else { S.soft += (S.goal - S.soft) * STEP * 11; S.q = follow(S.q, S.soft, STEP); } S.trace = feed(S.trace, clamp(S.q.a / FULL, -1.1, 1.1)); }
}
function radarStep(dt) {
  const turnTo = Math.atan2(S.jet[1] - RADAR[1], S.jet[0] - RADAR[0]), was = S.spin, gap = (((turnTo - was) % TAU) + TAU) % TAU; S.spin += TURN_V * dt; S.age += dt;
  if (S.fly < 0 && S.hold !== "jet" && gap < TURN_V * dt) { S.fly = 0; sound.ping(); }
  if (S.fly >= 0) { S.fly += FLY_V * dt; if (S.fly >= 2 * flightLen()) { S.fly = -1; S.age = 0; S.last = [S.jet[0] - RADAR[0], S.jet[1] - RADAR[1], 1, kmOf(S.jet)]; sound.back(); } }
}
function move(dt) {
  if (!dt) return; const t = ui.F.chapter; if (t === "birth") shake(dt); if (t === "gate") S.wph += TAU * 0.9 * dt; if (t === "radar") radarStep(dt);
  if (t === "radio") { S.t += dt; if (S.t >= BEAT) { S.t -= BEAT; S.beat += 1; const n = tuned(); if (S.sing) sound.note(STATIONS.indexOf(station()), S.beat, n); sound.noise(1 - n); } }
}
const sync = () => { const p = passed(S.wall, S.grid), d = flightLen(); Object.assign(world.W, { y: S.q.y, trace: S.trace, e: S.seen !== "b", b: S.seen !== "e", wall: S.wall, grid: S.grid, turn: S.turn, ph: S.wph, out: p.amp, dir: p.dir, gauge: `${plain(signal() * 100, 0)} %`, khz: S.khz, sing: S.sing, loud: S.sing ? tuned() : 0, spin: S.spin, jet: S.jet, blip: S.last ? [S.last[0], S.last[1], clamp(1.15 - S.age / 6, 0.35, 1)] : [0, 0, 0], go: S.fly >= 0 && S.fly < d ? S.fly : -1, back: S.fly >= d ? S.fly - d : -1 }); };
function readings() {
  const t = ui.F.chapter, at = (...p) => world.screen(...p), [title, text, tone] = tell[t](); ui.say(title, text, tone);
  if (t === "birth") { ui.tag("fe", at(2.7, 2.2, 0), S.seen !== "b" ? "E – электр өрісі" : "", RED); ui.tag("fb", at(2.3, AXIS_Y - 0.5, 0.9), S.seen !== "e" ? "B – магнит өрісі" : "", BLUE); ui.tag("cc", at(2.2, 2.98, 0), "c = 300 000 км/с", INK); }
  if (t === "gate") { ui.tag("sd", at(FROM - 0.1, 2.15, 0), "таратқыш", INK); ui.tag("rc", at(HORN + 0.1, 2.3, 0), "қабылдағыш", INK); }
  if (t === "radio") { ui.tag("sm", at(-0.1, 2.95, 0), S.sing ? "дыбыс толқынның биіктігін өзгертеді" : "биіктігі тұрақты толқын", RED); ui.tag("mc", at(-1.15, 0.28, 1.05), "микрофон", INK); }
  if (t === "radar") ui.tag("km", at(S.jet[0], FLY_Y + 0.42, S.jet[1]), unit(kmOf(S.jet), "км"), GOLD);
}
ui.start({ font: ["700 18px 'Roboto Flex'"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const g = ui.tick(dt); move(g); sync(); world.tick(dt, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

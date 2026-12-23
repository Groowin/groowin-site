import { AIR, BREAK, GAS, beam, bend, clamp, flameCurrent, shine, sparks, stroke } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { AXIS, BALL, CANDLE_AWAY, CM, LEFT_BALL, MAG, PUMP, createWorld } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
import { createDive } from "../ортақ/dive.mjs";
import { atomRoom } from "../ортақ/insides.mjs";
const RED = "#a81c2c", BLUE = "#1d4f9a", GREEN = "#17633f", GOLD = "#7a4300", PLUM = "#7a1450", sound = createSound(), [, LOW, HIGH] = PUMP;
const S = { kV: 3, cx: CANDLE_AWAY, U: 35, gap: 1, q: 0, shots: 0, boom: 0, y: HIGH, p: AIR, gas: "ne", ready: true, stroke: 0, heat: false, hot: 0, plus: true, pole: 1, mx: MAG[0], my: MAG[1], hold: "", grab: [0, 0] };
let world, clock = 0;
const kv = (v, d = 0) => `${plain(v, d)}\u00a0кВ`, cm = (v) => `${plain(v, 1)}\u00a0см`, lit = () => Math.abs(S.cx) < 0.95, suck = () => { S.p = stroke(S.p); sound.pump(); ui.refresh(); }, reach = () => Math.max(0, AXIS - 0.1 - (S.my + 0.36)), turn = () => bend(reach(), S.pole), on = () => beam(S.hot, S.plus);
const tell = {
  flame() { ui.law(); if (!lit()) return ["Ауа ток өткізбейді", "Ауада бос зарядтар жоқ дерлік. Шырақты ұстап, табақшалардың арасына апар."]; if (!S.kV) return ["Жалын ауаны иондады", "Бірақ кернеу жоқ, иондар жан-жаққа тарайды.", GOLD]; return S.kV >= 4.5 ? ["Ток көп өспейді", "Жалын жасаған иондардың бәрі табақшаға жетіп жатыр. Бұл – қанығу.", GOLD] : ["Жалын ауаны иондап, ток жүрді", "Оң иондар минуске, электрондар плюске ұшады. Шырақты алсаң, ток тоқтайды.", GREEN]; },
  spark() {
    ui.law([["U", kv(BREAK * S.gap), PLUM], "=", ["E", "30 кВ/см", GOLD], "·", ["d", cm(S.gap), BLUE]]); return sparks(S.U, S.gap) ? ["Ұшқын! Ауа тесілді", "Электрондар молекулаларды соғып, жаңа электрондар шығарады. Найзағай да осылай пайда болады.", RED] : ["Кернеу жетпейді", `Мұндай саңылауды тесу үшін ${kv(BREAK * S.gap)} керек. Оң жақ шарды жақындат.`, BLUE];
  },
  neon() { ui.law(); const g = shine(S.p); if (g <= 0) return S.p > 700 ? ["Түтікте газ тығыз, жарық жоқ", "Электрондар үдеп үлгермей, молекулаға соғылады. Сорғыны ұстап бас."] : ["Газ сиреп жатыр", "Тағы бірнеше рет сор.", GOLD]; if (g < 0.98) return ["Түтік жарқырай бастады", "Газ сиреген сайын электрондар көбірек үдейді.", GOLD]; return [`${GAS[S.gas].name} жарқырап тұр!`, "Электрондар атомдарды соғады, атомдар жарық шығарады. Әр газдың өз түсі бар.", GREEN]; },
  vacuum() { ui.law(); if (S.hot < 0.55) return ["Вакуумда ток жоқ", "Ішінде заряд таситын ештеңе жоқ. Қылды қыздыр."]; if (!S.plus) return ["Электрондар кері қайтады", "Анод минус болса, электрондарды тебеді. Ток тек бір бағытта жүреді.", RED]; return Math.abs(turn()) > 0.14 ? ["Магнит шоқты бұрды", "Электрон шоғын магнитпен басқаруға болады. Ескі теледидар осылай жұмыс істеген.", GREEN] : ["Қызған қылдан электрондар ұшып шықты", "Олар плюс анодқа ұмтылып, экранға соғылады. Магнитті ұстап жақындат.", GREEN]; },
};
const chapters = [
  { id: "flame", name: "Ауаны иондау", enter: () => world.show("flame"), controls: [{ kind: "choice", id: "fire", label: "Шырақ", options: { away: "Шетте", mid: "Ортада" }, get: () => (lit() ? "mid" : "away"), set: (v) => { S.cx = v === "mid" ? 0 : CANDLE_AWAY; } }, { kind: "range", id: "volts", label: "Кернеу", min: 0, max: 6, step: 0.5, jump: 1, get: () => S.kV, set: (v) => { S.kV = v; }, show: (v) => kv(v, 1) }],
    async auto(a) { Object.assign(S, { kV: 3, cx: CANDLE_AWAY }); ui.refresh(); await a.wait(4); await a.glide(CANDLE_AWAY, 0, 2, (v) => { S.cx = v; }); await a.wait(7); await a.glide(3, 6, 2.5, (v) => { S.kV = v; }); await a.wait(6); await a.glide(0, CANDLE_AWAY, 1.5, (v) => { S.cx = v; }); await a.wait(5); } },
  { id: "spark", name: "Ұшқын және найзағай", enter: () => world.show("spark"), controls: [{ kind: "range", id: "charge", label: "Генератор кернеуі", min: 10, max: 90, step: 5, jump: 20, get: () => S.U, set: (v) => { S.U = v; }, show: (v) => kv(v) }, { kind: "range", id: "gapcm", label: "Саңылау", min: 0.5, max: 3, step: 0.1, jump: 0.5, get: () => S.gap, set: (v) => { S.gap = v; }, show: cm }],
    async auto(a) { Object.assign(S, { U: 35, gap: 3, q: 0 }); ui.refresh(); await a.wait(5); await a.glide(3, 1, 4, (v) => { S.gap = v; }); await a.wait(7); await a.glide(1, 2.5, 2, (v) => { S.gap = v; }); await a.wait(3); await a.glide(35, 85, 3, (v) => { S.U = v; }); await a.wait(7); } },
  { id: "neon", name: "Неон жазу", enter: () => world.show("neon"), controls: [{ kind: "choice", id: "gas", label: "Түтіктегі газ", options: { ne: "Неон", ar: "Аргон", he: "Гелий" }, get: () => S.gas, set: (v) => { S.gas = v; } }, { kind: "push", id: "g1", items: { suck: ["Газды сору", () => { S.stroke = 0.7; }], leak: ["Газ жіберу", () => { S.p = AIR; sound.hiss(); }] } }],
    async auto(a) { Object.assign(S, { p: AIR, gas: "ne", y: HIGH }); ui.refresh(); await a.wait(3); for (let i = 0; i < 6; i++) { S.stroke = 0.7; await a.wait(1.7); } await a.wait(5); for (const g of ["ar", "he", "ne"]) { S.gas = g; sound.click(); ui.refresh(); await a.wait(3.5); } } },
  { id: "vacuum", name: "Вакуумдағы электрон шоғы", enter: () => world.show("vacuum"), controls: [{ kind: "choice", id: "heater", label: "Катод қылы", options: { cold: "Суық", warm: "Қыздыру" }, get: () => (S.heat ? "warm" : "cold"), set: (v) => { S.heat = v === "warm"; sound.click(); } }, { kind: "choice", id: "anode", label: "Анод", options: { pos: "Плюс", neg: "Минус" }, get: () => (S.plus ? "pos" : "neg"), set: (v) => { S.plus = v === "pos"; sound.click(); } }, { kind: "push", id: "g2", items: { bring: [() => (reach() < 0.6 ? "Магнитті алу" : "Магнитті жақындату"), () => { S.my = reach() < 0.6 ? MAG[1] : 1.5; }], swap: ["Полюсін ауыстыру", () => { S.pole *= -1; sound.click(); }] } }],
    async auto(a) { Object.assign(S, { heat: false, hot: 0, plus: true, pole: 1, mx: MAG[0], my: MAG[1] }); ui.refresh(); await a.wait(4); S.heat = true; sound.click(); ui.refresh(); await a.wait(7); await a.glide(MAG[1], 1.5, 2, (v) => { S.my = v; }); await a.wait(5); S.pole = -1; sound.click(); await a.wait(5); await a.glide(1.5, MAG[1], 1, (v) => { S.my = v; }); S.plus = false; sound.click(); ui.refresh(); await a.wait(6); S.plus = true; ui.refresh(); await a.wait(2); } },
];
const ui = createShow({
  id: "discharge", sound, chapters,
  reset(id) { S.hold = ""; if (id === "flame") Object.assign(S, { kV: 3, cx: CANDLE_AWAY }); if (id === "spark") Object.assign(S, { U: 35, gap: 2, q: 0, boom: 0 }); if (id === "neon") Object.assign(S, { p: AIR, gas: "ne", y: HIGH, stroke: 0, ready: true }); if (id === "vacuum") Object.assign(S, { heat: true, hot: 0, plus: true, pole: 1, mx: MAG[0], my: MAG[1] }); },
  grab: () => ({ flame: () => ({ el: ui.spot(...world.at.candle(), 0.55), round: true, text: "Шырақты ұстап, екі табақшаның арасына апар." }), spark: () => ({ el: ui.spot(...world.at.ball(), 0.5), round: true, text: "Оң жақ шарды ұстап, сол жақ шарға жақындат." }), neon: () => ({ el: ui.spot(...world.at.pump(), 0.55), round: true, text: "Сорғының тұтқасын ұстап, жоғары-төмен қозғалт." }), vacuum: () => ({ el: ui.spot(...world.at.magnet(), 0.55), round: true, text: "Магнитті ұстап, түтікке жақындат." }) })[ui.F.chapter](),
});
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); const [px, py] = world.wall(x, y); S.hold = what; S.stroke = 0; S.grab = { candle: () => [px - S.cx, 0], ball: () => [px - S.gap * CM, 0], pump: () => [0, py - S.y], magnet: () => [px - S.mx, py - S.my] }[what](); ui.refresh(); return true; },
  drag(x, y) {
    const [px, py] = world.wall(x, y), h = S.hold, g = S.grab; if (h === "candle") S.cx = clamp(px - g[0], -0.95, 2.5); if (h === "ball") S.gap = clamp(Math.round((px - g[0]) / CM * 10) / 10, 0.5, 3); if (h === "pump") { S.y = clamp(py - g[1], LOW, HIGH); if (S.ready && S.y < LOW + 0.15) { S.ready = false; suck(); } if (S.y > HIGH - 0.2) S.ready = true; }
    if (h === "magnet") { S.mx = clamp(px - g[0], -0.6, 1.3); S.my = clamp(py - g[1], 0.55, 1.55); } ui.refresh();
  },
  up() { if (S.hold === "pump") { S.y = HIGH; S.ready = true; } S.hold = ""; ui.refresh(); },
};
function move(dt) {
  if (!dt) return; const t = ui.F.chapter; S.boom = Math.max(0, S.boom - dt * 1.6); if (t === "spark") { S.q = Math.min(S.U, S.q + dt * 55); if (sparks(S.q, S.gap)) { S.q = 0; S.shots += 1; S.boom = 1; sound.zap(); } }
  if (t === "neon" && S.stroke > 0) { const was = S.stroke; S.stroke = Math.max(0, S.stroke - dt); S.y = S.stroke > 0.35 ? LOW : HIGH; if (was > 0.4 && S.stroke <= 0.4) suck(); } if (t === "vacuum") S.hot = clamp(S.hot + (S.heat ? 0.6 : -0.6) * dt, 0, 1);
}
const sync = () => Object.assign(world.W, { kV: S.kV, cx: S.cx, lit: lit(), I: flameCurrent(S.kV, lit()), gap: S.gap, q: S.q, shots: S.shots, boom: S.boom, y: S.y, p: S.p, glow: shine(S.p), gas: S.gas, hot: S.hot, plus: S.plus, beam: on(), bend: turn(), pole: S.pole, mx: S.mx, my: S.my });
function readings() {
  const t = ui.F.chapter, at = (...p) => world.screen(...p), [title, text, tone] = tell[t](); ui.say(title, text, tone);
  if (t === "spark") ui.tag("gp", at(LEFT_BALL + BALL + S.gap * CM / 2, 0.34, 0.75), cm(S.gap), BLUE); if (t === "neon") ui.tag("pr", at(0.45, 0.72, 1.05), "қысым", PLUM);
  if (t === "vacuum") { ui.tag("ka", at(-1.75, AXIS - 0.72, 0.3), "катод", RED); ui.tag("an", at(-1.0, AXIS - 0.72, 0.3), "анод", GOLD); ui.tag("sc", at(1.95, AXIS + 1.12, 0), "экран", GREEN); }
}
/* «Ішіне кіру» есіктері */
const DOORS = [
  { tab: "neon", at: () => [0, 1.9, 0.2], size: 1, room: atomRoom, data: () => ({ gas: S.gas, hit: world.W.glow, color: GAS[S.gas].color }), say: ({ hit }) => (hit < 0.02 ? [`${GAS[S.gas].name} атомы`, "Ортасында ядро, айналасында электрондар. Газ тығыз кезде оған жылдам электрон жете алмайды."] : [`${GAS[S.gas].name} атомы жарқырап тұр`, "Жылдам электрон соғылып, атомның электронын жоғары деңгейге көтереді. Ол қайтып түскенде жарық шығады."]) },
];
ui.start({ font: ["700 18px Scada"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); createDive(ui, world.stage, DOORS, sound); return world; }, tick(dt) { const g = ui.tick(dt); move(g); sync(); world.tick(dt, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

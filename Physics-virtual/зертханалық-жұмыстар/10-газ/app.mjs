import { K0, PLACES_T, ROOM_T, VALVE, boyle, charles, clamp, floatT, kinetic, lift, sail, speedOf, tight, vent, warmFlask, weight, airMass } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { AIR_SPOT, BURNER_AWAY, DEEP, FLASK, JARS, createWorld, plungerV, plungerX } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
import { createDive } from "../ортақ/dive.mjs";
import { gasRoom } from "../ортақ/insides.mjs";
const RED = "#b01242", BLUE = "#1f4fa3", GREEN = "#1d6a3a", GOLD = "#7a4c00", KIND = { helium: "Гелий", nitrogen: "Азот", carbon: "CO₂" }, SPOT = { nitro: "Азотта", ice: "Мұзда", air: "Ауада", hot: "Ыстықта" }, sound = createSound(), START_N = 20, FILLS = { few: 2.5, mid: 5, much: 7.5 };
const S = { count: START_N, T: 300, kind: "nitrogen", stroke: 0, armed: false, V: 50, work: 5, hx: AIR_SPOT[0], hy: AIR_SPOT[1], Th: ROOM_T, spot: "air", V0: 4, tx: BURNER_AWAY, Tf: ROOM_T, p0: 101, first: 101, jet: 0, burn: false, men: 2, Tin: 283, v: 0, high: 0, out: 283, pullY: 0, top: 0, hold: "", grab: 0 };
let world, clock = 0, roar = 0;
const cel = (T) => `${plain(T - K0, 0)}\u00a0°C`, kel = (T) => `${Math.round(T)}\u00a0К`, kpa = (v) => `${Math.round(v)}\u00a0кПа`, ml = (v) => `${Math.round(v)}\u00a0мл`, lit = (v) => `${plain(v, 1)}\u00a0л`, met = (v) => `${Math.round(v)}\u00a0м`, kn = (v) => `${plain(v / 1000, 1)}\u00a0кН`;
const pump = () => { if (S.count < 60) { S.count += 5; sound.pump(); ui.refresh(); } }, hang = () => Object.assign(S, { hx: AIR_SPOT[0], hy: AIR_SPOT[1], spot: "air" }), sealed = () => Object.assign(S, { Tf: ROOM_T, p0: S.first, jet: 0 }), landed = () => Object.assign(S, { burn: false, Tin: S.out, v: 0, high: 0, top: 0 }), near = () => clamp(1 - Math.abs(S.tx - FLASK[0]) / 0.9, 0, 1), dip = (k) => { S.spot = k; if (k === "air") hang(); else { S.hx = JARS[k]; S.hy = DEEP; if (k === "nitro") sound.fizz(); } };
const tell = {
  kin() {
    const p = kinetic(S.count, S.T); ui.law([["p", kpa(p), RED], "=", ["n", `${plain(S.count / 10, 1)}·10²⁵ 1/м³`, BLUE], "·", ["k", "тұрақты", GOLD], "·", ["T", kel(S.T), GREEN]]);
    if (S.count >= 60) return ["Молекула көп, соққы жиі", "Газдың қысымы – қабырғаға тиген молекулалардың соққысы.", RED];
    if (S.T > 430) return ["Ыстық газдың молекулалары жылдам", "Қабырғаға қаттырақ әрі жиірек соғылады, қысым артады.", RED];
    if (S.T < 200) return ["Суық газ баяу қозғалады", "Соққысы әлсіз, қысымы төмен.", BLUE];
    if (S.kind !== "nitrogen") return [S.kind === "helium" ? "Гелий жеңіл, сондықтан жылдам" : "CO₂ ауыр, сондықтан баяу", "n мен T бірдей болса, қысым да бірдей: газдың түріне байланысты емес.", GOLD];
    return ["Әр жарқыл – қабырғаға бір соққы", "Осы соққылардың қосындысы газ қысымын береді."];
  },
  iso() {
    const p = boyle(S.work, S.V); ui.law([["p", kpa(p), RED], "·", ["V", ml(S.V), BLUE], "=", ["const", `${plain(S.work, 1)}\u00a0Дж`, GREEN]]);
    if (p > 160) return ["Көлем кеміді, қысым артты", "Молекулалар тар жерде қабырғаға жиі соғылады. Ішіндегі шар қысылып қалды.", RED];
    if (p < 75) return ["Көлем артты, қысым кеміді", "Шарды сырттан қысатын күш азайып, ол үлкейді.", BLUE];
    return ["Температура өзгермейді", "Поршеньді жылжытсаң, p мен V өзгереді, ал көбейтіндісі сол қалпы қалады."];
  },
  bar() {
    const V = charles(S.V0, S.Th); ui.law([{ over: [["V", lit(V), BLUE]], under: [["T", kel(S.Th), RED]] }, "=", ["const", `${plain(S.V0 / ROOM_T * 1000, 1)}\u00a0мл/К`, GREEN]]);
    const same = Math.abs(S.Th - PLACES_T[S.spot]) < 1;
    if (S.spot === "nitro") return [same ? `Шар ${plain(S.V0 / V, 1)} есе кішірейді` : "Шар суып, кішірейіп жатыр", "Сұйық азот −196 °C. Гелий жоғалған жоқ: шарды шығарсаң, қайта үлкейеді.", BLUE];
    if (S.spot === "hot") return ["Шар үлкейді", "Қызған газ көбірек орын алады. Қысымы сыртқы ауамен тең күйінде қалады.", RED];
    if (S.spot === "ice") return ["Шар сәл кішірейді", "20 °C-тан 0 °C-қа түсу – кельвинмен есептегенде 7 % ғана.", BLUE];
    return S.Th < 280 ? ["Шар жылынып, қайта үлкейіп жатыр", "Көлем мен абсолют температура бірге өзгереді.", GREEN] : ["Шарды ыдысқа батыр", "Резеңке жұқа, сондықтан ішіндегі қысым өзгермейді деп аламыз."];
  },
  hor() {
    const p = tight(S.p0, S.Tf), lost = S.p0 < S.first - 0.5; ui.law([{ over: [["p", kpa(p), RED]], under: [["T", kel(S.Tf), GOLD]] }, "=", ["const", `${plain(S.p0 / ROOM_T, 2)}\u00a0кПа/К`, GREEN]]);
    if (S.jet > 0.1) return ["Клапан ашылды", `Қысым ${VALVE} кПа-ға жетіп, артық газ сыртқа шықты.`, RED];
    if (lost && S.Tf < 330) return ["Қысым бастапқыдан төмен болып қалды", "Газдың бір бөлігі клапаннан шығып кеткен.", BLUE];
    if (near() > 0.3) return ["Көлем өзгермейді, қысым артып жатыр", "Молекулалар жылдамдап, қабырғаға қаттырақ соғылады. Жабық баллонды отқа жақындатуға болмайды.", RED];
    return S.Tf > 320 ? ["Колба суып жатыр", "Температурамен бірге қысым да төмендейді.", BLUE] : ["Колба тығыз жабылған", "Жанарғыны ұстап, колбаның астына жылжыт."];
  },
  fly() {
    ui.law([["p", "101\u00a0кПа", BLUE], "·", ["V", "2200\u00a0м³", BLUE], "=", { over: [["m", `${Math.round(airMass(S.Tin))}\u00a0кг`, RED]], under: [["M", "0,029", GOLD]] }, "·", ["R", "8,31", GOLD], "·", ["T", kel(S.Tin), RED]]);
    const need = floatT(S.out, S.men);
    if (S.high > 1) return [S.v > 0.15 ? "Шар көтеріліп барады" : S.v < -0.15 ? "Шар төмен түсіп барады" : "Шар ауада қалқып тұр", S.v < -0.15 ? "Ішіндегі ауа суып, ауырлады. Қайта қыздырсаң, көтеріледі." : "Қызған ауаның бір бөлігі сыртқа шықты, шар жеңілдеді. Архимед күші ауырлық күшін жеңді.", S.v < -0.15 ? BLUE : GREEN];
    return S.burn || S.Tin > S.out + 8 ? [`Көтерілу үшін ${cel(need)} керек`, `Қазір ішінде ${cel(S.Tin)}. T артқан сайын қабықтағы ауаның массасы m кемиді.`, RED] : ["Шар жерде тұр", "Сары арқанды төмен тарт: оттық ішкі ауаны қыздырады."];
  },
};
const chapters = [
  { id: "kin", name: "Газ қысымы", enter: () => world.show("kin"), controls: [{ kind: "push", id: "g1", items: { more: ["Газ енгізу", pump], less: ["Газ шығару", () => { S.count = Math.max(10, S.count - 5); sound.vent(); }] } }, { kind: "range", id: "warmth", label: "Температура T", min: 150, max: 600, step: 10, jump: 50, get: () => S.T, set: (v) => { S.T = v; }, show: kel }, { kind: "choice", id: "kindg", label: "Газ", options: KIND, get: () => S.kind, set: (v) => { S.kind = v; } }],
    async auto(a) { Object.assign(S, { count: START_N, T: 300, kind: "nitrogen" }); ui.refresh(); await a.wait(4); for (let i = 0; i < 6; i++) { await a.glide(0, 1, 0.55, (v) => { S.stroke = v; }); pump(); await a.glide(1, 0, 0.45, (v) => { S.stroke = v; }); } await a.wait(4); await a.glide(300, 600, 4, (v) => { S.T = Math.round(v / 10) * 10; }); await a.wait(4); await a.glide(600, 300, 1.5, (v) => { S.T = Math.round(v / 10) * 10; }); S.count = 30; S.kind = "helium"; ui.refresh(); await a.wait(5); S.kind = "carbon"; ui.refresh(); await a.wait(5); } },
  { id: "iso", name: "Изотермалық процесс", enter: () => world.show("iso"), controls: [{ kind: "range", id: "vol", label: "Көлем V", min: 20, max: 100, step: 1, jump: 10, get: () => S.V, set: (v) => { S.V = v; }, show: ml }, { kind: "choice", id: "gasm", label: "Шприцтегі ауа", options: { few: "Аз", mid: "Орташа", much: "Көп" }, get: () => Object.keys(FILLS).find((k) => FILLS[k] === S.work), set: (v) => { S.work = FILLS[v]; } }],
    async auto(a) { S.work = 5; S.V = 50; ui.refresh(); await a.wait(2.4); await a.glide(50, 25, 3, (v) => { S.V = v; }); await a.wait(4); await a.glide(25, 100, 4.5, (v) => { S.V = v; }); await a.wait(4); await a.glide(100, 50, 2.4, (v) => { S.V = v; }); await a.wait(1); S.work = 7.5; ui.refresh(); await a.wait(3.5); } },
  { id: "bar", name: "Изобаралық процесс", enter: () => world.show("bar"), controls: [{ kind: "choice", id: "spot", label: "Шар қайда", options: SPOT, get: () => S.spot, set: dip }, { kind: "range", id: "size", label: "20 °C-тағы көлемі", min: 2, max: 5, step: 0.5, jump: 1, get: () => S.V0, set: (v) => { S.V0 = v; }, show: lit }],
    async auto(a) { hang(); S.V0 = 4; S.Th = ROOM_T; ui.refresh(); await a.wait(1.6); for (const k of ["nitro", "hot"]) { await a.glide(0, 1, 1.5, (q) => { S.hx = JARS[k] * Math.min(1, q * 1.6); S.hy = AIR_SPOT[1] + (DEEP - AIR_SPOT[1]) * clamp(q * 2 - 1, 0, 1); }); dip(k); ui.refresh(); await a.wait(7); await a.glide(1, 0, 1.5, (q) => { S.hx = JARS[k] * Math.min(1, q * 1.6); S.hy = AIR_SPOT[1] + (DEEP - AIR_SPOT[1]) * clamp(q * 2 - 1, 0, 1); }); dip("air"); ui.refresh(); await a.wait(5); } } },
  { id: "hor", name: "Изохоралық процесс", enter: () => world.show("hor"), controls: [{ kind: "push", id: "g4", items: { under: [() => (near() > 0.3 ? "Жанарғыны алу" : "Астына қою"), () => { S.tx = near() > 0.3 ? BURNER_AWAY : FLASK[0]; sound.slide(); }], seal: ["Қайта толтыру", sealed] } }, { kind: "range", id: "first", label: "20 °C-тағы қысым", min: 60, max: 180, step: 5, jump: 20, get: () => S.first, set: (v) => { S.first = v; sealed(); }, show: kpa }],
    async auto(a) { S.first = 100; for (const p of [100, 150]) { S.first = p; sealed(); S.tx = BURNER_AWAY; ui.refresh(); await a.wait(1.8); await a.glide(BURNER_AWAY, FLASK[0], 1.2, (x) => { S.tx = x; }); await a.wait(p === 100 ? 9 : 11); await a.glide(FLASK[0], BURNER_AWAY, 1, (x) => { S.tx = x; }); await a.wait(p === 100 ? 5 : 9); } } },
  { id: "fly", name: "Күй теңдеуі, әуе шары", enter: () => world.show("fly"), controls: [{ kind: "push", id: "g5", items: { burn: [() => (S.burn ? "Оттықты сөндіру" : "Оттықты жағу"), () => { S.burn = !S.burn; }] } }, { kind: "range", id: "men", label: "Жолаушы", min: 1, max: 4, step: 1, jump: 1, get: () => S.men, set: (v) => { S.men = v; }, show: (v) => `${v} адам` }, { kind: "range", id: "outer", label: "Сыртқы ауа", min: 263, max: 303, step: 1, jump: 10, get: () => S.out, set: (v) => { S.out = v; S.Tin = Math.max(S.Tin, v); }, show: cel }],
    async auto(a) { S.men = 2; S.out = 283; landed(); ui.refresh(); await a.wait(3); S.burn = true; ui.refresh(); await a.until(() => S.high > 6); S.burn = false; ui.refresh(); await a.wait(17); } },
];
const ui = createShow({
  id: "gas", sound, chapters,
  reset(id) { S.hold = ""; if (id === "kin") Object.assign(S, { count: START_N, T: 300, kind: "nitrogen", stroke: 0 }); if (id === "iso") Object.assign(S, { V: 50, work: 5 }); if (id === "bar") { hang(); Object.assign(S, { V0: 4, Th: ROOM_T }); } if (id === "hor") { S.first = 100; S.tx = BURNER_AWAY; sealed(); } if (id === "fly") { S.men = 2; S.out = 283; landed(); } },
  grab: () => ({ kin: () => ({ el: ui.spot(...world.at.pump(), 0.5), round: true, text: "Сорғының тұтқасын төмен баса бер: ыдысқа газ кіреді." }), iso: () => ({ el: ui.spot(...world.at.rod(), 0.5), round: true, text: "Поршеньді ұстап, оңға-солға жылжыт." }), bar: () => ({ el: ui.spot(...world.at.helium(), 0.6), round: true, text: "Шарды ұстап, сұйық азотқа батыр." }), hor: () => ({ el: ui.spot(...world.at.torch(), 0.55), round: true, text: "Жанарғыны ұстап, колбаның астына жылжыт." }), fly: () => ({ el: ui.spot(...world.at.pull(), 0.4), round: true, text: "Сары арқанды төмен тартып ұстап тұр: оттық жанады." }) })[ui.F.chapter](),
});
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); const [px, py] = world.wall(x, y); S.hold = what; S.grab = { pump: [py, S.stroke], rod: [px, plungerX(S.V)], helium: [px - S.hx, py - S.hy], torch: [px, S.tx], pull: [py, 0] }[what]; ui.refresh(); return true; },
  drag(x, y) {
    const [px, py] = world.wall(x, y), [a, b] = S.grab, h = S.hold;
    if (h === "pump") { S.stroke = clamp(b + (a - py) / 0.85, 0, 1); if (S.stroke < 0.25) S.armed = true; if (S.stroke > 0.75 && S.armed) { S.armed = false; pump(); } }
    if (h === "rod") { S.V = clamp(plungerV(b + px - a), 20, 100); }
    if (h === "helium") { S.hx = clamp(px - a, -2.3, 2.3); const jar = Object.keys(JARS).find((k) => Math.abs(JARS[k] - S.hx) < 0.38); S.hy = clamp(py - b, jar ? DEEP : 1.75, 2.8); const now = jar && S.hy < 1.35 ? jar : "air"; if (now !== "air") S.hx = JARS[jar] + clamp(S.hx - JARS[jar], -0.18, 0.18); if (now !== S.spot) { S.spot = now; if (now === "nitro") sound.fizz(); } }
    if (h === "torch") S.tx = clamp(b + px - a, FLASK[0] - 0.4, 2.3);
    if (h === "pull") { S.pullY = clamp(py - a, -0.16, 0); S.burn = S.pullY < -0.03; }
    ui.refresh();
  },
  up() { if (S.hold === "helium") dip(S.spot); if (S.hold === "pull") { S.burn = false; } S.hold = ""; ui.refresh(); },
};
function move(dt) {
  if (S.hold !== "pump" && !ui.F.auto) S.stroke += (0 - S.stroke) * Math.min(1, dt * 6); if (S.hold !== "pump" && S.stroke < 0.2) S.armed = true; if (S.hold !== "pull") S.pullY += ((S.burn ? -0.14 : 0) - S.pullY) * Math.min(1, dt * 10);
  if (!dt) return; const t = ui.F.chapter;
  if (t === "bar") S.Th += (PLACES_T[S.spot] - S.Th) * (1 - Math.exp(-(S.spot === "air" ? 0.7 : 0.9) * dt));
  if (t === "hor") { S.Tf = warmFlask(S.Tf, near(), dt); const left = vent(S.p0, S.Tf); if (left < S.p0 - 1e-6) { if (S.jet < 0.2) sound.vent(); S.jet = 1; } else S.jet = Math.max(0, S.jet - dt * 0.7); S.p0 = left; }
  if (t === "fly") { const n = sail(S, { burn: S.burn, men: S.men, Tout: S.out }, dt); if (n.high === 0 && S.high > 0) sound.slide(); Object.assign(S, n); if (S.high > 220) S.burn = false; roar -= dt; if (S.burn && roar < 0) { roar = 0.4; sound.burner(); } }
  if (t === "kin" && Math.random() < dt * S.count * 0.12) sound.tick();
}
function push() {
  Object.assign(world.W, { count: S.count, T: S.T, kind: S.kind, pace: speedOf(S.kind, S.T) / 517, p: kinetic(S.count, S.T), stroke: S.stroke, V: S.V, pB: boyle(S.work, S.V), fill: S.work / 2.5, hx: S.hx, hy: S.hy, vol: charles(S.V0, S.Th), spot: S.spot, tx: S.tx, Tf: S.Tf, pD: tight(S.p0, S.Tf), gone: S.p0 / 100, jet: S.jet, burn: S.burn ? 1 : 0, men: S.men, high: S.high, up: lift(S.out, S.high) / 27000 * 1.5, down: weight(S.Tin, S.men, S.high) / 27000 * 1.5, pullY: S.pullY });
}
function readings() {
  const t = ui.F.chapter, [title, text, tone] = tell[t](), at = (...p) => world.screen(...p); ui.say(title, text, tone);
  if (t === "kin") { ui.tag("n", at(0, 2.5, 0), `${S.count}·10²² молекула`, BLUE); ui.tag("v", at(0, -0.2, 1.1), `орташа жылдамдық ${Math.round(speedOf(S.kind, S.T) / 10) * 10} м/с`, GREEN); }
  if (t === "iso") { ui.tag("vb", at(plungerX(S.V), 2.12, 0), ml(S.V), BLUE); }
  if (t === "bar") { const r = world.at.helR(); ui.tag("vh", at(S.hx + r + 0.42, S.hy + (S.spot === "air" ? 0 : 0.62), 0.3), lit(charles(S.V0, S.Th)), BLUE); ui.tag("jn", at(JARS.nitro, 0.02, 0.9), "сұйық азот −196 °C", BLUE); ui.tag("ji", at(JARS.ice, 0.02, 0.9), "мұзды су 0 °C", BLUE); ui.tag("jh", at(JARS.hot, 0.02, 0.9), "ыстық су 90 °C", RED); ui.tag("th", at(S.hx - r - 0.42, S.hy + (S.spot === "air" ? 0 : 0.62), 0.3), cel(S.Th), RED); }
  if (t === "hor") { ui.tag("cl", at(FLASK[0] - 0.55, 3.66, 0), S.jet > 0.1 ? "газ шығып жатыр" : `клапан ${VALVE} кПа`, GOLD); }
  if (t === "fly") { const y = world.craftY(); ui.tag("fa", at(1.65, y + 4.05, 0), `F Архимед ${kn(lift(S.out, S.high))}`, GREEN); ui.tag("mg", at(1.65, y + 0.72, 0), `ауырлық ${kn(weight(S.Tin, S.men, S.high))}`, RED); ui.tag("ti", at(-1.75, y + 3.2, 0), `іші ${cel(S.Tin)}`, RED); ui.tag("hi", at(-1.35, y + 0.4, 0), met(S.high), BLUE); }
}
/* «Ішіне кіру» есіктері */
const DOORS = [
  { tab: "kin", at: () => [0.1, 1.5, 0.6], shift: [0, 84], size: 0.9, room: gasRoom, data: () => ({ T: world.W.T, kind: world.W.kind, dense: world.W.count / 40 }), say: ({ T }) => [`Газдың іші, ${Math.round(T)} К`, "Молекулалар үздіксіз соқтығысып ұшады. Көгі баяу, қызылы жылдам. Қабырғаға тиген әр соққы қысым туғызады."] },
  { tab: "hor", at: () => [0, 1.75, 0.3], shift: [0, 96], size: 0.6, room: gasRoom, data: () => ({ T: world.W.Tf, dense: 0.6 }), say: ({ T }) => [`Газдың іші, ${Math.round(T)} К`, "Молекулалар үздіксіз соқтығысып ұшады. Көгі баяу, қызылы жылдам. Қабырғаға тиген әр соққы қысым туғызады."] },
];
ui.start({ font: ["700 18px Cuprum"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); createDive(ui, world.stage, DOORS, sound); return world; }, tick(dt) { const g = ui.tick(dt); move(g); push(); world.tick(dt, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

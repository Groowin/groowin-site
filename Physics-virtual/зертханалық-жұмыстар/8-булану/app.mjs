import { AREA, FLOW, LADLE, LIQUIDS, PLACES, ROOM, SPEED, START_G, bathWarm, chill, clamp, dewPoint, fog, humidity, loss, satP, satRho, satT, vapour, warmTo, wetBulb } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { BOWL, COOL_X, CUP, FAN, GLASS_X, LEFT_X, PAIL, POUR_X, RIGHT_X, STILL_X, STOVE_X, createWorld, pistonP, pistonY } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
import { createDive } from "../ортақ/dive.mjs";
import { waterRoom } from "../ортақ/insides.mjs";
const RED = "#a5371a", BLUE = "#0b6670", GREEN = "#22663c", GOLD = "#7a4a00", LIQ = { water: "Су", spirit: "Спирт", oil: "Май" }, FLUID = { water: "Су", spirit: "Спирт", ether: "Эфир" }, sound = createSound();
const S = { liq: "water", wide: true, warm: 20, wind: 0, m: [START_G, START_G], p: PLACES.sea, t: 20, on: false, fluid: "water", dose: 200, q: 0, fire: false, air: 30, rho: 9, burst: 0, lx: PAIL[0], ly: PAIL[1], tilt: 0, poured: false, phi: 0.5, cup: ROOM, ice: 0, dew: 0, found: null, ix: BOWL[0], iy: BOWL[1], hold: "", grab: 0 };
let world, clock = 0, pop = 0;
const deg = (v, n = 0) => `${plain(v, n)}\u00a0°C`, kpa = (v) => `${plain(v, v < 30 ? 1 : 0)}\u00a0кПа`, gram = (v, n = 0) => `${plain(v, n)}\u00a0г`, pct = (v) => `${Math.round(v * 100)}\u00a0%`, wet3 = (v) => `${plain(v, 1)}\u00a0г/м³`, mps = (v) => `${plain(v, 1)}\u00a0м/с`;
const rates = () => [loss("water", 20, 0, AREA.wide), loss(S.liq, S.warm, S.wind, S.wide ? AREA.wide : AREA.narrow)], refill = () => { S.m = [START_G, START_G]; }, cold = () => Object.assign(S, { t: 20, on: false }), full = () => Object.assign(S, { q: 0, fire: false }), freshAir = () => Object.assign(S, { rho: 9, burst: 0, lx: PAIL[0], ly: PAIL[1], tilt: 0 }), freshCup = () => Object.assign(S, { cup: ROOM, ice: 0, dew: 0, found: null, ix: BOWL[0], iy: BOWL[1] });
const boiling = () => S.on && S.t >= satT(S.p) - 0.3 || S.t > satT(S.p) + 0.2, pour = () => { S.rho = Math.min(satRho(S.air) + 12, S.rho + LADLE); S.burst = 1; sound.hiss(); }, dropIce = () => { S.ice = Math.min(22, S.ice + 7); S.ix = BOWL[0]; S.iy = BOWL[1]; sound.ice(); };
const tell = {
  evap() {
    ui.law(); const [a, b] = rates(), gone = S.m.map((m) => START_G - m), ratio = b / a;
    if (S.liq === "oil") return ["Май буланбайды десе де болады", "Молекулалары ірі, бір-біріне мықты тартылған. Бетінен ұшып шыға алмайды.", GOLD];
    if (S.m[1] <= 0) return ["Оң жақтағы ыдыс құрғап қалды", `Осы уақытта сол жақтан ${gram(gone[0])} ғана су кетті. Енді басқа жағдайды тексер.`, GREEN];
    if (ratio > 1.3) return [`Оң жақта ${plain(ratio, ratio < 10 ? 1 : 0)} есе тез буланады`, S.wind > 0.3 ? "Жел су бетіндегі буды әкетеді, молекулалар кері қайта алмайды." : S.warm > 24 ? "Ыстық суда жылдам молекулалар көп: олар бетінен үзіліп шығады." : "Спирт молекулалары бір-біріне әлсіз тартылған.", GREEN];
    if (ratio < 0.8) return ["Тар ыдыста баяу буланады", "Булану тек сұйықтың бетінде жүреді. Беті төрт есе кіші.", GREEN];
    return ["Екі ыдыста да 100 г су", "Булану кез келген температурада жүреді. Оң жақтың бір шартын өзгертіп, салыстыр."];
  },
  boil() {
    const top = satT(S.p), e = satP(Math.min(S.t, 121)), go = boiling(); ui.law([["p<sub>қ</sub>", kpa(e), RED], go ? "=" : "<", ["p", kpa(S.p), BLUE]]);
    if (go) return [`${deg(top)} – су қайнап жатыр`, S.p < 90 ? "Қысым аз болса, су төмен температурада қайнайды. Биік тауда ет ұзақ піседі." : S.p > 115 ? "Қысым жоғары болса, қайнау температурасы да жоғары. Қысымды қазанда тамақ тез піседі." : "Бу сұйықтың ішінде де пайда болады. Қайнап тұрғанда температура өзгермейді.", GREEN];
    if (S.on) return ["Су қызып жатыр", "Қаныққан будың қысымы p<sub>қ</sub> сыртқы қысым p-ға жеткенде су қайнайды.".replace("p<sub>қ</sub>", "pқ"), RED];
    return S.t > 45 ? ["Су ыстық, бірақ қайнап тұрған жоқ", `Поршеньді жоғары тартып, қысымды азайт: ${deg(S.t)}-та да қайнайды.`] : ["Плитканы қос", "Поршеньмен судың үстіндегі қысымды өзгертуге болады."];
  },
  steam() {
    const { L } = LIQUIDS[S.fluid], g = vapour(S.fluid, S.q) * 1000; ui.law([["Q", `${Math.round(S.q / 1000)}\u00a0кДж`, RED], "=", ["L", `${plain(L / 1e6, 1)}\u00a0МДж/кг`, GOLD], "·", ["m", gram(g), GREEN]]);
    if (S.fire) return ["Бу салқын түтікте сұйыққа айналады", "Булануға кеткен жылу конденсация кезінде толық қайтып, айналасындағы суды жылытады.", RED];
    if (S.q > 0) return [`${S.dose} кДж жылу ${gram(g)} ${{ water: "суды", spirit: "спиртті", ether: "эфирді" }[S.fluid]} буландырды`, S.fluid === "water" ? "Енді спиртпен қайтала: сол жылумен екі еседен көп буланады." : "L аз болғандықтан судан көп буланды.", GREEN];
    return ["Қайнап тұрған сұйықты буландырамыз", "L – меншікті булану жылуы: 1 кг сұйықты буға айналдыруға керек жылу."];
  },
  humid() {
    const cap = satRho(S.air), f = humidity(S.rho, S.air), over = fog(S.rho, S.air); ui.law([["φ", pct(f), RED], "=", { over: [["ρ", wet3(Math.min(S.rho, cap)), BLUE]], under: [["ρ<sub>қ</sub>", wet3(cap), GOLD]] }]);
    if (over > 0.3) return ["Ауа буға қанықты", "Артық бу ұсақ тамшыға айналып, тұман болды. Екі термометр бірдей көрсетеді.", BLUE];
    if (f > 0.7) return ["Ауа ылғалды", "Су нашар буланады, сондықтан ылғал термометр аз суиды.", BLUE];
    if (f < 0.35) return ["Ауа құрғақ", "Ылғал мақтадан су тез буланып, термометрді суытады. Айырмасы үлкен.", GOLD];
    return ["Ылғалдылық қалыпты", "Адамға 40–60 % ылғалдылық жайлы."];
  },
  dew() {
    const d = dewPoint(S.phi); ui.law([["φ", S.found === null ? "?" : pct(S.phi), RED], "=", { over: [["ρ<sub>қ</sub>(t<sub>ш</sub>)", S.found === null ? "?" : wet3(satRho(d)), BLUE]], under: [[`ρ<sub>қ</sub>(${ROOM}°)`, wet3(satRho(ROOM)), GOLD]] }]);
    if (S.dew > 0.05) return [`Шық нүктесі t = ${deg(d)}`, "Ыдыс қабырғасындағы ауа осы температурада қанықты да, артық бу тамшыға айналды.", GREEN];
    if (S.ice > 0) return ["Ыдыс суып жатыр", "Сыртқы бетін бақыла: қашан тұманданады?", BLUE];
    return S.cup < ROOM - 3 ? ["Шық әлі түскен жоқ", "Тағы мұз сал."] : ["Мұзды ыдысқа сал", "Ауа неғұрлым ылғалды болса, шық соғұрлым ерте түседі."];
  },
};
const LIQ_CTRL = { kind: "choice", id: "liq", label: "Оң жақтағы сұйық", options: LIQ, get: () => S.liq, set: (v) => { S.liq = v; refill(); } };
const chapters = [
  { id: "evap", name: "Булану", enter: () => world.show("evap"), controls: [LIQ_CTRL, { kind: "choice", id: "dish", label: "Ыдысы", options: { wide: "Кең", narrow: "Тар" }, get: () => (S.wide ? "wide" : "narrow"), set: (v) => { S.wide = v === "wide"; refill(); } }, { kind: "range", id: "warm", label: "Температурасы", min: 20, max: 60, step: 1, jump: 10, get: () => S.warm, set: (v) => { S.warm = v; refill(); }, show: deg }, { kind: "range", id: "wind", label: "Жел", min: 0, max: 4, step: 0.1, jump: 1, get: () => S.wind, set: (v) => { S.wind = v; }, show: mps }],
    async auto(a) { const plan = [{ warm: 55 }, { wind: 4 }, { wide: false }, { liq: "spirit" }]; for (const one of plan) { Object.assign(S, { liq: "water", wide: true, warm: 20 }); await a.glide(S.wind, 0, 0.4, (v) => { S.wind = v; }); refill(); if (one.wind) await a.glide(0, 4, 1.4, (v) => { S.wind = v; }); else Object.assign(S, one); refill(); ui.refresh(); await a.wait(6); } } },
  { id: "boil", name: "Қайнау", enter: () => world.show("boil"), controls: [{ kind: "push", id: "g2", items: { fire: [() => (S.on ? "Сөндіру" : "Плитканы қосу"), () => { S.on = !S.on; sound.knob(); }], fresh: ["Салқын су", cold] } }, { kind: "choice", id: "where", label: "Қысымы қай жердегідей", options: { sea: "Теңіз", peak: "Хан Тәңірі", pot: "Қысымды қазан" }, get: () => Object.keys(PLACES).find((k) => Math.abs(PLACES[k] - S.p) < 0.6), set: (v) => { S.p = PLACES[v]; sound.air(); } }, { kind: "range", id: "press", label: "Қысым p", min: 10, max: 200, step: 1, jump: 10, get: () => S.p, set: (v) => { S.p = v; }, show: kpa }],
    async auto(a) { S.p = PLACES.sea; cold(); ui.refresh(); await a.wait(1); S.on = true; sound.knob(); ui.refresh(); await a.until(() => S.t >= satT(S.p) - 0.1); await a.wait(4); S.on = false; ui.refresh(); await a.glide(pistonY(S.p), pistonY(PLACES.peak), 2, (y) => { S.p = pistonP(y); }); sound.air(); await a.wait(3); await a.glide(pistonY(PLACES.peak), pistonY(PLACES.pot), 2, (y) => { S.p = pistonP(y); }); S.on = true; ui.refresh(); await a.until(() => S.t >= satT(S.p) - 0.1); await a.wait(4); } },
  { id: "steam", name: "Меншікті булану жылуы", enter: () => world.show("steam"), controls: [{ kind: "choice", id: "fluid", label: "Сұйық", options: FLUID, get: () => S.fluid, set: (v) => { S.fluid = v; full(); } }, { kind: "range", id: "dose", label: "Берілетін жылу Q", min: 50, max: 200, step: 10, jump: 50, get: () => S.dose, set: (v) => { S.dose = v; full(); }, show: (v) => `${v}\u00a0кДж` }, { kind: "push", id: "g3", items: { distil: [() => (S.fire ? "Тоқтату" : "Жағу"), () => { if (!S.fire && S.q >= S.dose * 1000) full(); S.fire = !S.fire; sound.knob(); }], again3: ["Қайта құю", full] } }],
    async auto(a) { S.dose = 200; for (const k of ["water", "spirit"]) { S.fluid = k; full(); ui.refresh(); await a.wait(1.6); S.fire = true; sound.knob(); ui.refresh(); await a.until(() => !S.fire); await a.wait(3.6); } } },
  { id: "humid", name: "Ауаның ылғалдылығы", enter: () => world.show("humid"), controls: [{ kind: "push", id: "g4", items: { ladle: ["Тасқа су құю", pour], vent: ["Желдету", freshAir] } }, { kind: "range", id: "air", label: "Ауа температурасы", min: 20, max: 48, step: 1, jump: 5, get: () => S.air, set: (v) => { S.air = v; }, show: deg }],
    async auto(a) { S.air = 40; freshAir(); ui.refresh(); await a.wait(3); for (let i = 0; i < 3; i++) { await a.glide(0, 1, 1, (k) => { S.lx = PAIL[0] + (POUR_X - PAIL[0]) * k; S.ly = PAIL[1] + 0.85 * k; }); await a.glide(0, 1, 0.5, (k) => { S.tilt = k; }); pour(); await a.wait(1); S.tilt = 0; await a.glide(1, 0, 0.8, (k) => { S.lx = PAIL[0] + (POUR_X - PAIL[0]) * k; S.ly = PAIL[1] + 0.85 * k; }); await a.wait(1.4); } await a.glide(40, 26, 4, (v) => { S.air = Math.round(v); }); await a.wait(5); } },
  { id: "dew", name: "Шық нүктесі", enter: () => world.show("dew"), controls: [{ kind: "push", id: "g5", items: { ice: ["Мұз салу", dropIce], tepid: ["Жылы су құю", freshCup] } }, { kind: "range", id: "phi", label: "Бөлмедегі ылғалдылық φ", min: 0.3, max: 0.9, step: 0.05, jump: 0.1, get: () => S.phi, set: (v) => { S.phi = v; freshCup(); }, show: pct }],
    async auto(a) { for (const f of [0.8, 0.4]) { S.phi = f; freshCup(); ui.refresh(); await a.wait(1.4); while (S.found === null) { await a.glide(0, 1, 0.9, (k) => { S.ix = BOWL[0] + (CUP[0] - BOWL[0]) * k; S.iy = BOWL[1] + Math.sin(k * Math.PI * 0.6) * 1.25; }); dropIce(); let left = 2.6; await a.until((dt) => (left -= dt) <= 0 || S.found !== null); } await a.wait(5); } } },
];
const ui = createShow({
  id: "vapour", sound, chapters,
  reset(id) { S.hold = ""; if (id === "evap") { Object.assign(S, { liq: "water", wide: true, warm: 20, wind: 0 }); refill(); } if (id === "boil") { S.p = PLACES.sea; cold(); } if (id === "steam") { Object.assign(S, { fluid: "water", dose: 200 }); full(); } if (id === "humid") { S.air = 30; freshAir(); } if (id === "dew") { S.phi = 0.5; freshCup(); } },
  grab: () => ({ evap: () => ({ el: ui.spot(...world.at.fan(), 0.7), round: true, text: "Желдеткішті ұстап, ыдысқа жақындат." }), boil: () => ({ el: ui.spot(...world.at.piston(), 0.55), round: true, text: "Поршеньді ұстап, жоғары-төмен жылжыт: қысым өзгереді." }), steam: () => ({ el: ui.spot(...world.at.knob(), 0.34), round: true, text: "Тұтқаны ұстап, оңға бұра: плитка қосылады." }), humid: () => ({ el: ui.spot(...world.at.ladle(), 0.6), round: true, text: "Ожауды ұстап, ыстық тастың үстіне апар." }), dew: () => ({ el: ui.spot(...world.at.ice(), 0.36), round: true, text: "Мұзды ұстап, мыс ыдысқа сал." }) })[ui.F.chapter](),
});
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); const [px, py] = world.wall(x, y); S.hold = what; S.grab = { fan: [px, S.wind], piston: [py, pistonY(S.p)], knob: [px, S.fire ? 1 : 0], ladle: [px - S.lx, py - S.ly], ice: [px - S.ix, py - S.iy] }[what]; ui.refresh(); return true; },
  drag(x, y) {
    const [px, py] = world.wall(x, y), [a, b] = S.grab, h = S.hold;
    if (h === "fan") S.wind = clamp(b + (a - px) / (FAN[0] - FAN[1]) * 4, 0, 4);
    if (h === "piston") S.p = clamp(pistonP(b + py - a), 10, 200);
    if (h === "knob") { const on = b + (px - a) * 1.6 > 0.5; if (on !== S.fire) { if (on && S.q >= S.dose * 1000) full(); S.fire = on; sound.knob(); } }
    if (h === "ladle") { S.lx = clamp(px - a, POUR_X - 0.4, 0.9); S.ly = clamp(py - b, S.lx < -0.45 ? 1.75 : 0.95, 2.5); const over = S.lx < POUR_X + 0.15; if (over && !S.poured) { S.poured = true; pour(); } if (!over && S.lx > POUR_X + 0.5) S.poured = false; }
    if (h === "ice") { S.ix = clamp(px - a, -2.3, 0.6); S.iy = clamp(py - b, 0.4, 2.6); if (Math.abs(S.ix - CUP[0]) < 0.5) { if (S.iy < CUP[1]) { S.hold = ""; dropIce(); } } else if (Math.abs(S.ix) < 0.75) S.iy = Math.max(1.6, S.iy); }
    ui.refresh();
  },
  up() { if (S.hold === "ice") { S.ix = BOWL[0]; S.iy = BOWL[1]; } S.hold = ""; S.poured = false; ui.refresh(); },
};
const fizz = (dt, power) => { pop -= dt; if (pop < 0 && power > 0.3) { pop = 0.07 + Math.random() * 0.12; sound.bubble(); } };
function move(dt) {
  if (!dt) return; const t = ui.F.chapter;
  if (t === "evap") { const r = rates(); S.m = S.m.map((m, i) => Math.max(0, m - r[i] * SPEED * dt)); }
  if (t === "boil") { S.t = warmTo(S.t, S.p, S.on, dt); if (boiling()) fizz(dt, 1); }
  if (t === "steam" && S.fire) { S.q = Math.min(S.dose * 1000, S.q + FLOW * dt); fizz(dt, 0.8); if (S.q >= S.dose * 1000) { S.fire = false; sound.done(); ui.refresh(); } }
  if (t === "humid") { S.burst *= Math.exp(-0.8 * dt); const cap = satRho(S.air); if (S.rho > cap) S.rho = Math.max(cap, S.rho - 0.5 * dt); if (S.hold === "ladle" || ui.F.auto) { if (S.hold) S.tilt += ((S.poured ? 1 : 0) - S.tilt) * Math.min(1, dt * 8); } else { S.tilt += (0 - S.tilt) * Math.min(1, dt * 6); S.lx += (PAIL[0] - S.lx) * Math.min(1, dt * 3); S.ly += (PAIL[1] - S.ly) * Math.min(1, dt * 3); } }
  if (t === "dew") { const n = chill(S.cup, S.ice, dt), d = dewPoint(S.phi); S.cup = n.t; S.ice = n.ice; S.dew = clamp(S.dew + (S.cup < d ? 0.3 : -0.12) * dt, 0, 1); if (S.dew > 0.05 && S.found === null) { S.found = S.cup; sound.drip(); ui.refresh(); } }
}
function push() {
  const r = rates(), dried = S.m.map((m) => (m > 0 ? 1 : 0)), top = satT(S.p); Object.assign(world.W, { liq: S.liq, wide: S.wide, warm: S.warm, wind: S.wind, m: S.m, flow: r.map((v, i) => dried[i] * Math.min(75, 9 * Math.sqrt(v * SPEED * 4))), p: S.p, t: S.t, on: S.on, seethe: boiling() ? 1 : S.on ? clamp((S.t - top + 28) / 80, 0, 0.3) : 0, fluid: S.fluid, fire: S.fire ? 1 : 0, left: 0.5 - vapour(S.fluid, S.q), got: vapour(S.fluid, S.q), bath: 20 + bathWarm(S.q), air: S.air, tw: wetBulb(S.air, humidity(S.rho, S.air)), fog: clamp(fog(S.rho, S.air) / 5, 0, 1), burst: S.burst, lx: S.lx, ly: S.ly, tilt: S.tilt, cup: S.cup, dew: S.dew, phi: S.phi, ix: S.ix, iy: S.iy, ice: S.ice });
}
function readings() {
  const t = ui.F.chapter, [title, text, tone] = tell[t](), at = (...p) => world.screen(...p); ui.say(title, text, tone);
  if (t === "evap") { ui.tag("e0", at(LEFT_X, 2.35, 0), `су, 20 °C: −${gram(START_G - S.m[0], 1)}`, BLUE); ui.tag("e1", at(RIGHT_X, 2.35, 0), `${LIQ[S.liq].toLowerCase()}, ${deg(S.warm)}: −${gram(START_G - S.m[1], 1)}`, RED); ui.tag("wind", at(world.at.fan()[0], 2.2, 0), S.wind > 0.1 ? mps(S.wind) : "", GOLD); }
  if (t === "boil") { ui.tag("bt", at(-1.05, world.at.heat(S.t), 0), deg(S.t), RED); ui.tag("top", at(1.6, 0.75, 0), `қайнау температурасы ${deg(satT(S.p))}`, GREEN); }
  if (t === "steam") { ui.tag("bath", at(COOL_X, 0.32, 0.9), `салқын су ${deg(20 + bathWarm(S.q))}`, BLUE); ui.tag("still", at(STILL_X, 1.25, 0.6), S.fire ? "бу" : "", RED); }
  if (t === "humid") { const tw = wetBulb(S.air, humidity(S.rho, S.air)); ui.tag("dry", at(1.32, 3.02, 0), `құрғақ ${deg(S.air)}`, RED); ui.tag("wet", at(2.2, 3.02, 0), `ылғал ${deg(tw)}`, BLUE); }
  if (t === "dew") { ui.tag("ct", at(0.62, world.at.cup(S.cup), 0), deg(S.cup, 1), RED); ui.tag("hy", at(1.8, 1.78, 0), `φ = ${pct(S.phi)}`, GOLD); }
}
/* «Ішіне кіру» есіктері */
const DOORS = [
  { tab: "evap", when: () => S.liq === "water", at: () => [1.05, 1.3, 0.4], shift: [0, 0], size: 0.5, room: waterRoom, data: () => ({ t: world.W.warm, boil: 0 }), say: ({ t, boil }) => (boil > 0.05 ? ["Су қайнап жатыр", "Буға айналған молекулалар көпіршік құрап, судың ішінен көтеріледі."] : [`Судың іші, ${Math.round(t)} °C`, "Молекулалар бір-біріне тартылып тұр. Беттегі ең жылдамдары ғана үзіліп, буға айналады."]) },
  { tab: "boil", at: () => [0, 1.55, 0.4], size: 0.6, room: waterRoom, data: () => ({ t: world.W.t, boil: world.W.seethe > 0.5 ? world.W.seethe : 0 }), say: ({ t, boil }) => (boil > 0.05 ? ["Су қайнап жатыр", "Буға айналған молекулалар көпіршік құрап, судың ішінен көтеріледі."] : [`Судың іші, ${Math.round(t)} °C`, "Молекулалар бір-біріне тартылып тұр. Беттегі ең жылдамдары ғана үзіліп, буға айналады."]) },
];
ui.start({ font: ["700 18px Arsenal"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); createDive(ui, world.stage, DOORS, sound); return world; }, tick(dt) { const g = ui.tick(dt); move(g); push(); world.tick(dt, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

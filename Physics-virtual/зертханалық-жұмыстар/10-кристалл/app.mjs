import { SALT_MELT, TIN_MELT, T_COLD, T_HOT, clamp, grown, loose, sagRate, solubility, spot } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { ANVIL, HAMMER, NEEDLE, NET, ROD_Y, SLAB, SLAB_Y, SOLUTE, createWorld } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const RED = "#a3281c", BLUE = "#1f4fa8", GREEN = "#1d6a45", VIOLET = "#5b2ba8", KINDS = { salt: "Ас тұзы", diamond: "Алмас", graphite: "Графит", glass: "Шыны" }, NAMES = { calcite: "Кальцит", glass: "Шыны" }, sound = createSound(), NEW_BARS = { tin: 0, tinGone: 0, rosin: 0 };
const S = { lift: 1, goal: 1, temp: T_HOT, cool: 0, pace: "slow", kind: "salt", heat: 20, turnX: 0.2, turnY: 0.5, mx: HAMMER[0], my: HAMMER[1], hits: 0, smash: 0, blow: null, oven: 20, ...NEW_BARS, nx: NEEDLE[0], ny: NEEDLE[1], touch: "", marks: { gypsum: null, glass: null }, aim: null, hold: "", grab: 0 };
let world, clock = 0, tick = 0;
const deg = (t) => `${plain(t, 0)}\u00a0°C`, gram = (v) => `${plain(v, 0)}\u00a0г`, wetSeed = () => S.lift < 0.3;
const pour = () => Object.assign(S, { lift: 1, goal: 1, temp: T_HOT, cool: 0 }), chill = () => { S.goal = 0; S.cool = S.pace === "slow" ? 50 / 9 : 40; ui.refresh(); }, anew = () => Object.assign(S, { hits: 0, smash: 0, blow: null, mx: HAMMER[0], my: HAMMER[1] }), wipe = () => Object.assign(S, { marks: { gypsum: null, glass: null }, aim: null, touch: "", nx: NEEDLE[0], ny: NEEDLE[1] });
const strike = (what) => { if (S.blow) return; S.blow = { what, k: 0, from: [S.mx, S.my], hit: false }; }, land = (what) => { if (what === "glass") { if (!S.smash) sound.smash(); else sound.crack(); S.smash = 1; } else { S.hits = Math.min(3, S.hits + 1); sound.crack(); } ui.refresh(); };
const press = (what) => { S.aim = { what, left: 5 }; S.marks = { ...S.marks, [what]: null }; S.nx = SLAB[what]; S.ny = SLAB_Y; };
const tell = {
  grow() {
    const m = grown(S.temp); if (S.temp > T_HOT - 1) return S.lift > 0.3 ? ["Ыстық қаныққан купорос ерітіндісі", "Таяқшаны ұстап, жіптегі кішкентай ұрықты ерітіндіге түсір."] : ["Ұрық ерітіндіде", "Енді ерітіндіні суыт."];
    if (S.pace === "fast") return ["Тез суыту: көп ұсақ кристалл", "Бөлшектер бір жерге жиналып үлгермейді, бірден жүздеген кристалл басталады.", RED];
    return S.temp > T_COLD + 1 ? ["Кристалл өсіп жатыр", "Су суыған сайын аз зат ерітеді. Артығы ұрыққа қатар-қатар қонады.", BLUE] : [`Бір үлкен кристалл: ${gram(m)}`, "Баяу өскен кристалдың қырлары тегіс болады.", GREEN];
  },
  net() {
    const k = S.kind, hot = S.heat; if (k === "salt") return hot >= SALT_MELT ? ["Тор бұзылды: тұз балқыды", "Дәл 801 °C-та бөлшектер орнынан кетті.", RED] : ["Натрий мен хлор кезектесіп тұр", "Реті еш жерде бұзылмайды. Сондықтан тұздың кристалы текше болады.", BLUE];
    if (k === "diamond") return ["Әр көміртек атомы төртеуімен байланысқан", "Барлық бағытта берік, сондықтан алмас – өте қатты зат.", BLUE];
    if (k === "graphite") return ["Дәл сол көміртек, бірақ қабат-қабат", "Қабаттар арасы әлсіз. Қарындаш қағазға сондықтан жазады.", VIOLET];
    return loose(k, hot) > 0 ? ["Шыны біртіндеп жұмсарып жатыр", "Оның нақты балқу температурасы жоқ.", RED] : ["Шыныда рет жоқ", "Көршілер бар, бірақ қайталанатын тор жоқ. Бұл – аморфты дене.", VIOLET];
  },
  split() {
    if (S.hits && S.smash) return ["Кристалл түзу сынады, шыны – қалай болса солай", "Кристалдың ішінде жазықтықтар бар, шыныда ондай жазықтық жоқ.", GREEN];
    if (S.hits) return ["Кальцит жазықтық бойымен бөлінді", "Әр сынығы бастапқы пішінін қайталайды. Тағы ұрып көр.", BLUE];
    if (S.smash) return ["Шыны ретсіз сынықтарға бөлінді", "Екі бірдей сынық таппайсың.", RED];
    return ["Сол жақта кальцит, оң жақта шыны", "Балғаны ұстап, біреуінің үстіне апарып жібер."];
  },
  soft() {
    if (S.tinGone > 0.05) return ["Қалайы 232 °C-та бірден балқыды", "Кристалдың нақты балқу температурасы болады.", RED];
    if (S.rosin > 0.08) return ["Шайыр иіліп барады, қалайы түзу тұр", "Аморфты зат біртіндеп жұмсарады, оның нақты балқу нүктесі жоқ.", VIOLET];
    return ["Сол жақта қалайы, оң жақта шайыр", "Тұтқаны оңға бұрап, пешті қыздыр."];
  },
  wax() {
    const a = S.marks.gypsum?.time > 1, b = S.marks.glass?.time > 1; if (a && b) return ["Гипсте сопақ, шыныда дөңгелек", "Кристалдың қасиеті бағытқа байланысты. Бұл – анизотропия.", GREEN];
    if (a) return ["Гипсте балауыз сопақ болып еріді", "Кристалл жылуды бір бағытта жақсырақ өткізеді.", BLUE];
    if (b) return ["Шыныда балауыз дөңгелек болып еріді", "Шыны жылуды барлық бағытта бірдей өткізеді.", VIOLET];
    return ["Екі пластинаға балауыз жағылған", "Ыстық инені ұстап, пластинаға тигізіп тұр."];
  },
};
const chapters = [
  { id: "grow", name: "Кристалл өсіру", enter: () => world.show("grow"), controls: [{ kind: "choice", id: "pace", label: "Суыту", options: { slow: "Баяу, 3 күн", fast: "Тез, 5 минут" }, get: () => S.pace, set: (v) => { S.pace = v; pour(); } }, { kind: "push", id: "g1", items: { chill: ["Суыту", chill], pour: ["Қайтадан", pour] } }],
    async auto(a) { for (const p of ["slow", "fast"]) { S.pace = p; pour(); ui.refresh(); await a.wait(2.5); await a.glide(1, 0, 1.5, (v) => { S.lift = S.goal = v; }); await a.wait(1.5); chill(); await a.until(() => S.temp <= T_COLD + 0.1); await a.wait(5); } } },
  { id: "net", name: "Кристалдық тор", enter: () => world.show("net"), controls: [{ kind: "choice", id: "kind", label: "Зат", options: KINDS, get: () => S.kind, set: (v) => { S.kind = v; } }, { kind: "range", id: "heat", label: "Температура", min: 20, max: 1000, step: 10, jump: 100, get: () => S.heat, set: (v) => { S.heat = v; }, show: deg }],
    async auto(a) { S.heat = 20; for (const k of ["salt", "glass", "diamond", "graphite"]) { S.kind = k; S.heat = 20; ui.refresh(); const y = S.turnY; await a.glide(y, y + 1.4, 3.6, (v) => { S.turnY = v; }); if (k === "salt" || k === "glass") { await a.glide(20, 1000, 3.4, (v) => { S.heat = v; }); await a.wait(2.6); } } S.heat = 20; } },
  { id: "split", name: "Қалай сынады", enter: () => world.show("split"), controls: [{ kind: "push", id: "g2", items: { hitA: ["Кальцитті ұру", () => strike("calcite")], hitB: ["Шыныны ұру", () => strike("glass")] } }, { kind: "push", id: "g3", items: { anew: ["Жаңа үлгілер", anew] } }],
    async auto(a) { anew(); ui.refresh(); await a.wait(2.5); for (let i = 0; i < 3; i++) { strike("calcite"); await a.until(() => !S.blow); await a.wait(2.5); } strike("glass"); await a.until(() => !S.blow); await a.wait(6); } },
  { id: "soft", name: "Балқу нүктесі", enter: () => world.show("soft"), controls: [{ kind: "range", id: "oven", label: "Пештің температурасы", min: 20, max: 260, step: 2, jump: 20, get: () => S.oven, set: (v) => { S.oven = v; }, show: deg }, { kind: "push", id: "g4", items: { bars: ["Жаңа таяқшалар", () => Object.assign(S, NEW_BARS, { oven: 20 })] } }],
    async auto(a) { Object.assign(S, NEW_BARS, { oven: 20 }); ui.refresh(); await a.wait(2.5); await a.glide(20, 95, 5, (v) => { S.oven = v; }); await a.wait(6); await a.glide(95, 228, 6, (v) => { S.oven = v; }); await a.wait(3); await a.glide(228, 236, 2, (v) => { S.oven = v; }); await a.wait(6); } },
  { id: "wax", name: "Анизотропия", enter: () => world.show("wax"), controls: [{ kind: "push", id: "g5", items: { pressA: ["Гипске тигізу", () => press("gypsum")], pressB: ["Шыныға тигізу", () => press("glass")] } }, { kind: "push", id: "g6", items: { wipe: ["Балауызды қайта жағу", wipe] } }],
    async auto(a) { wipe(); ui.refresh(); await a.wait(2); for (const k of ["gypsum", "glass"]) { const x = S.nx; await a.glide(0, 1, 1, (v) => { S.nx = x + (SLAB[k] - x) * v; }); press(k); await a.until(() => !S.aim); await a.wait(1.5); } await a.wait(4); } },
];
const ui = createShow({
  id: "crystal", sound, chapters,
  reset(id) { S.hold = ""; if (id === "grow") { S.pace = "slow"; pour(); } if (id === "net") Object.assign(S, { kind: "salt", heat: 20, turnX: 0.2, turnY: 0.5 }); if (id === "split") anew(); if (id === "soft") Object.assign(S, NEW_BARS, { oven: 20 }); if (id === "wax") wipe(); },
  grab: () => ({ grow: () => ({ el: ui.spot(...world.at.stick(), 0.4), round: true, text: "Таяқшаны ұстап, ұрықты ерітіндіге түсір." }), net: () => ({ el: ui.spot(...world.at.net(), 0.9), round: true, text: "Торды ұстап, айналдырып қара." }), split: () => ({ el: ui.spot(...world.at.maul(), 0.5), round: true, text: "Балғаны ұстап, үлгінің үстіне апар да, жібер." }), soft: () => ({ el: ui.spot(...world.at.knob(), 0.32), round: true, text: "Тұтқаны ұстап, оңға тарт: пеш қызады." }), wax: () => ({ el: ui.spot(...world.at.needle(), 0.42), round: true, text: "Ыстық инені ұстап, пластинаға апар." }) })[ui.F.chapter](),
});
const over = (px, py) => Object.keys(SLAB).find((k) => Math.abs(px - SLAB[k]) < 0.78 && Math.abs(py - SLAB_Y) < 0.78) || "";
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what || S.blow) return false; ui.hands(); const [px, py] = world.wall(x, y); S.hold = what; S.aim = null; S.grab = { stick: [py + (1 - S.lift) * 0.98], net: [px, py, S.turnX, S.turnY], maul: [px - S.mx, py - S.my], knob: [px, S.oven], needle: [px - S.nx, py - S.ny] }[what]; ui.refresh(); return true; },
  drag(x, y) {
    const [px, py] = world.wall(x, y), [a, b, c, d] = S.grab, h = S.hold;
    if (h === "stick") S.lift = S.goal = clamp(1 - (a - py) / 0.98, 0, 1);
    if (h === "net") { S.turnY = d + (px - a) * 1.1; S.turnX = clamp(c - (py - b) * 0.9, -1.4, 1.4); }
    if (h === "maul") { S.mx = clamp(px - a, -2, 2); S.my = clamp(py - b, 2.05, 3); }
    if (h === "knob") S.oven = clamp(b + (px - a) * 110, 20, 260);
    if (h === "needle") { S.nx = clamp(px - a, -2.4, 2.4); S.ny = clamp(py - b, 0.9, 2.8); }
    ui.refresh();
  },
  up() { const h = S.hold; S.hold = ""; if (h === "stick") { S.goal = S.lift < 0.6 ? 0 : 1; if (!S.goal) sound.dip(); } if (h === "maul") { const k = Object.keys(ANVIL).find((n) => Math.abs(S.mx - ANVIL[n]) < 0.8); if (k) strike(k); } if (h === "needle") S.touch = ""; ui.refresh(); },
};
function heatWax(dt) {
  let k = ""; if (S.aim) { k = S.aim.what; S.aim.left -= dt; if (S.aim.left <= 0) { S.aim = null; S.nx = NEEDLE[0]; ui.refresh(); } } else if (S.hold === "needle") k = over(S.nx, S.ny); if (k !== S.touch) { S.touch = k; if (k && !S.marks[k]) S.marks = { ...S.marks, [k]: { x: S.nx, y: S.ny, time: 0 } }; ui.refresh(); }
  if (!k) return; const m = S.marks[k]; if (Math.hypot(m.x - S.nx, m.y - S.ny) < 0.35) S.marks = { ...S.marks, [k]: { ...m, time: Math.min(6, m.time + dt) } }; else if (S.hold) S.marks = { ...S.marks, [k]: { x: S.nx, y: S.ny, time: 0 } }; tick -= dt; if (tick < 0) { tick = 0.4; sound.sizzle(); }
}
function move(dt) {
  if (!dt) return; const t = ui.F.chapter;
  if (t === "grow") { if (S.hold !== "stick") S.lift += (S.goal - S.lift) * Math.min(1, dt * 6); if (S.cool && S.lift < 0.1) { S.temp = Math.max(T_COLD, S.temp - S.cool * dt); tick -= dt; if (tick < 0) { tick = 0.45; sound.grow(); } if (S.temp <= T_COLD) { S.cool = 0; sound.done(); ui.refresh(); } } }
  if (t === "split" && S.blow) { const b = S.blow, x = ANVIL[b.what], low = b.what === "glass" ? S.smash ? 0.95 : 1.95 : S.hits > 2 ? 1.35 : 1.95; b.k += dt / 0.9; const k = b.k; if (k < 0.45) { const q = k / 0.45; S.mx = b.from[0] + (x - b.from[0]) * q; S.my = b.from[1] + (2.95 - b.from[1]) * q; } else if (k < 0.6) S.my = 2.95 - (2.95 - low) * ((k - 0.45) / 0.15) ** 2; else { if (!b.hit) { b.hit = true; land(b.what); } S.my = low + (HAMMER[1] - low) * Math.min(1, (k - 0.6) / 0.4); } if (k >= 1) { S.blow = null; ui.refresh(); } }
  if (t === "soft") { S.rosin = Math.min(1.35, S.rosin + sagRate(S.oven) * dt * 0.55); if (S.oven >= TIN_MELT) { if (!S.tinGone) sound.melt(); S.tin = Math.min(0.35, S.tin + dt * 0.4); S.tinGone = Math.min(1, S.tinGone + dt * 0.3); } }
  if (t === "wax") heatWax(dt);
}
const push = () => { const m = grown(S.temp) / grown(T_COLD); Object.assign(world.W, { lift: S.lift, temp: S.temp, one: S.pace === "slow" ? 0.12 + 0.98 * Math.cbrt(m) : 0.12 + 0.1 * Math.cbrt(m), many: S.pace === "fast" ? Math.cbrt(m) : 0, kind: S.kind, heat: S.heat, turnX: S.turnX, turnY: S.turnY, mx: S.mx, my: S.my, hits: S.hits, smash: S.smash, oven: S.oven, tin: S.tin, tinGone: S.tinGone, rosin: S.rosin, nx: S.nx, ny: S.ny, touch: !!S.touch, marks: S.marks }); };
function readings() {
  const t = ui.F.chapter, [title, text, tone] = tell[t](), at = (...p) => world.screen(...p); ui.say(title, text, tone); ui.law();
  if (t === "grow") { ui.tag("tp", at(1.75, 2.85, 0), deg(S.temp), RED); ui.tag("sb", at(-1.75, SOLUTE - 0.2, 0), `еріп тұр ${gram(solubility(S.temp))}`, BLUE); ui.tag("cr", at(-1.75, 0.75, 0), S.temp < T_HOT - 1 ? `кристалл ${gram(grown(S.temp))}` : "", GREEN); }
  if (t === "net") { ui.tag("n1", at(-1.9, 0.75, 0), S.kind === "salt" ? "Na⁺ сары, Cl⁻ жасыл" : S.kind === "glass" ? "аморфты" : "көміртек", S.kind === "glass" ? VIOLET : BLUE); ui.tag("n2", at(1.9, 0.75, 0), deg(S.heat), RED); }
  if (t === "split") { ui.tag("c1", at(ANVIL.calcite, 0.1, 1.05), `кальцит${S.hits ? `, ${2 ** S.hits} бөлік` : ", кристалл"}`, BLUE); ui.tag("c2", at(ANVIL.glass, 0.1, 1.05), "шыны, аморфты", VIOLET); }
  if (t === "soft") { ui.tag("s1", at(-1.1, ROD_Y + 0.35, 0), "қалайы", BLUE); ui.tag("s2", at(1.1, ROD_Y + 0.35, 0), "шайыр", VIOLET); ui.tag("s3", at(2.2, 2.8, 0), deg(S.oven), RED); }
  if (t === "wax") { ui.tag("w1", at(SLAB.gypsum, 0.5, 0.3), "гипс, кристалл", BLUE); ui.tag("w2", at(SLAB.glass, 0.5, 0.3), "шыны, аморфты", VIOLET); }
}
ui.start({ font: ["700 18px 'Ysabeau Office'"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const g = ui.tick(dt); move(g); push(); world.tick(dt, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

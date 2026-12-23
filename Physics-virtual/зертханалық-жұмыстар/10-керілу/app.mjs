import { FILM_MAX, FLUIDS, G, LEAST, clamp, dropMass, extra, film, floats, hold, rise, trade } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { BAR_X, BUB, BUB_X, HANG, LIFT, NOZZLE, POOL, RAIL, SEA, SHELF, TUBES, TUBE_X, WIDE, barAt, createWorld, pullAt } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const RED = "#a81f2a", BLUE = "#155a9c", GREEN = "#1c6b3f", PINK = "#a81860", FLOOR = SHELF - SEA, sound = createSound();
const S = { water: "water", grams: 1, y: LIFT, set: false, down: false, wide: 0.06, pull: 0.03, film: true, back: false, burst: 0, kind: "water", rn: 1, tap: 0, grow: 0.3, fall: -1, count: 0, splash: 0, fluid: "water", dip: 0, goal: 0, levels: [0, 0, 0, 0], dye: 0, ra: 0.012, rb: 0.025, open: 0, flow: 0, hold: "", grab: 0 };
let world, clock = 0;
const milli = (v, d = 1) => `${plain(v * 1000, d)}\u00a0мН`, mm = (v, d = 0) => `${plain(v * 1000, d).replace("-", "−")}\u00a0мм`, cm = (v) => `${plain(v * 100, 0)}\u00a0см`, pa = (v) => `${plain(v, 1)}\u00a0Па`, rests = () => S.set && floats(S.water, S.grams), sunk = () => S.set && !floats(S.water, S.grams);
const lay = () => Object.assign(S, { set: true }), lift = () => Object.assign(S, { set: false, y: LIFT, down: false }), soak = () => Object.assign(S, { film: true, pull: 0.012, back: false, burst: 0 }), emptyCup = () => Object.assign(S, { count: 0, fall: -1, grow: 0.3 }), blow = () => Object.assign(S, { ra: 0.012, rb: 0.025, open: 0, flow: 0 }), rip = () => { if (!S.film) return; S.film = false; S.burst = 1; sound.pop(); ui.refresh(); };
const tell = {
  clip() {
    const f = hold(S.water), w = S.grams / 1000 * G; ui.law([["mg", milli(w), RED], w <= f ? "<" : ">", ["2σℓ", milli(f), BLUE]]);
    if (!S.set) return ["Қыстырғыш – болат, судан 8 есе тығыз", "Соған қарамастан ол су бетінде жата алады. Ұстап, суға қой."];
    if (rests()) return ["Су беті қыстырғышты ұстап тұр", "Беті серпімді қабықтай майысты. Су өлшегіш жәндік те осылай жүреді.", GREEN];
    return S.water === "soap" ? ["Сабынды су ұстай алмады", "Сабын беттік керілуді үш есеге жуық азайтады.", RED] : ["Тым ауыр: қабық жыртылды", "Салмақ беттік керілу күшінен асып кетті.", RED];
  },
  skin() {
    const f = S.film ? film(S.wide) : 0; ui.law([["F", milli(f), BLUE], "=", ["2σℓ", `2 · 25 мН/м · ${cm(S.wide)}`, PINK]]);
    if (!S.film) return ["Қабық жарылды", "Жақтауды сабынды суға қайта батыр.", RED];
    if (S.back) return ["Қабық өзі жиырылды", "Сұйық беті әрқашан кішірейгісі келеді.", GREEN];
    return ["Сырғыманы сақинасынан тарт", "Қабық қанша созылса да, күш өзгермейді. Ол тек сымның ұзындығына байланысты."];
  },
  drip() {
    const m = dropMass(S.kind, S.rn / 1000); ui.law([["σ", `${plain(FLUIDS[S.kind].s * 1000, 0)}\u00a0мН/м`, PINK], "=", { over: [["m₁g", milli(m * G, 2), RED]], under: [["2πr", mm(2 * Math.PI * S.rn / 1000, 1), BLUE]] }]);
    if (S.tap < 0.05 && !S.count) return ["Қызғылт шүмекті аш", "Тамшы бірден үзілмейді: оны су қабығы ұстап тұрады."];
    if (S.kind === "spirit") return ["Спирттің тамшысы жеңіл", "Оның беттік керілуі судан үш есе аз, сондықтан тамшы ерте үзіледі.", GREEN];
    return ["Тамшы өсіп, мойны жіңішкереді", "Салмағы беттік керілу күшіне теңескенде, ол үзіледі.", BLUE];
  },
  stem() {
    const h = rise(S.fluid, 5e-4); ui.law([["h", mm(h), GREEN], "=", { over: [["2σcosθ", "", BLUE]], under: [["ρgr", "r = 0,5\u00a0мм", RED]] }]);
    if (S.dip < 0.6) return ["Түтіктерді сұйыққа түсір", "Қызғылт тақтайшадан ұстап, төмен тарт."];
    return S.fluid === "mercury" ? ["Сынап төмен түсті", "Сынап шыныға жұқпайды. Түтік жіңішке болған сайын ол тереңірек түседі.", RED] : ["Түтік жіңішке болса, сұйық биік көтеріледі", "Гүл де суды сабағындағы жіңішке түтіктермен тартады: ақ гүл көгеріп барады.", GREEN];
  },
  pair() {
    const small = Math.min(S.ra, S.rb); ui.law([["Δp", pa(extra(small)), RED], "=", { over: [["4σ", "100\u00a0мН/м", PINK]], under: [["r", mm(small), BLUE]] }]);
    if (S.open < 0.5) return ["Екі көпіршік, арасы жабық", "Шүмекті ашсаң, қайсысы кішірейеді?"];
    if (small <= LEAST + 2e-4) return ["Кішісі үлкеніне қосылды", "Көпіршік кіші болған сайын, ішіндегі қысым жоғары.", GREEN];
    return S.flow ? ["Ауа кішісінен үлкеніне өтіп жатыр", "Кіші көпіршіктің қысымы жоғары, ол ауаны итеріп шығарады.", RED] : ["Радиустары тең, қысымдары да тең", "Ауа ешқайда ақпайды.", BLUE];
  },
};
const chapters = [
  { id: "clip", name: "Су бетінің қабығы", enter: () => world.show("clip"), controls: [{ kind: "choice", id: "water", label: "Сұйық", options: { water: "Таза су", soap: "Сабынды су" }, get: () => S.water, set: (v) => { S.water = v; S.down = false; } }, { kind: "range", id: "grams", label: "Қыстырғыштың массасы", min: 0.2, max: 3, step: 0.1, jump: 0.5, get: () => S.grams, set: (v) => { S.grams = v; if (S.down) lift(); }, show: (v) => `${plain(v, 1)} г` }, { kind: "push", id: "g1", items: { lay: ["Суға қою", lay], lift: ["Көтеру", lift] } }],
    async auto(a) { S.water = "water"; S.grams = 1; lift(); ui.refresh(); await a.wait(2.5); await a.glide(LIFT, 0, 2.5, (v) => { S.y = v; }); lay(); ui.refresh(); await a.wait(5.5); S.water = "soap"; ui.refresh(); await a.wait(5.5); S.water = "water"; S.grams = 2.5; lift(); ui.refresh(); await a.wait(2); await a.glide(LIFT, 0, 2, (v) => { S.y = v; }); lay(); ui.refresh(); await a.wait(5); } },
  { id: "skin", name: "Керілу күші", enter: () => world.show("skin"), controls: [{ kind: "range", id: "wide", label: "Сымның ұзындығы ℓ", min: 0.03, max: 0.09, step: 0.01, jump: 0.02, get: () => S.wide, set: (v) => { S.wide = v; }, show: cm }, { kind: "range", id: "pull", label: "Созу", min: 0.005, max: 0.08, step: 0.005, jump: 0.02, get: () => S.pull, set: (v) => { S.pull = v; S.back = false; }, show: cm }, { kind: "push", id: "g2", items: { rip: ["Жару", rip], soak: ["Қайта батыру", soak] } }],
    async auto(a) { S.wide = 0.06; soak(); ui.refresh(); await a.wait(1.5); await a.glide(0.012, 0.075, 4, (v) => { S.pull = v; }); await a.wait(3.5); S.back = true; ui.refresh(); await a.wait(4.5); S.back = false; await a.glide(0.06, 0.09, 2, (v) => { S.wide = Math.round(v * 100) / 100; }); await a.glide(0.005, 0.06, 3, (v) => { S.pull = v; }); await a.wait(4); rip(); await a.wait(3); soak(); } },
  { id: "drip", name: "Тамшының үзілуі", enter: () => world.show("drip"), controls: [{ kind: "choice", id: "kind", label: "Сұйық", options: { water: "Су", spirit: "Спирт" }, get: () => S.kind, set: (v) => { S.kind = v; emptyCup(); } }, { kind: "range", id: "rn", label: "Ұштың радиусы r", min: 0.5, max: 2, step: 0.1, jump: 0.5, get: () => S.rn, set: (v) => { S.rn = v; emptyCup(); }, show: (v) => `${plain(v, 1)} мм` }, { kind: "push", id: "g3", items: { tap: [() => (S.tap > 0.05 ? "Шүмекті жабу" : "Шүмекті ашу"), () => { S.tap = S.tap > 0.05 ? 0 : 0.6; sound.knob(); }], empty: ["Төгу", emptyCup] } }],
    async auto(a) { Object.assign(S, { kind: "water", rn: 1, tap: 0 }); emptyCup(); ui.refresh(); await a.wait(1.5); await a.glide(0, 0.45, 1, (v) => { S.tap = v; }); await a.until(() => S.count >= 3); S.rn = 2; emptyCup(); ui.refresh(); await a.until(() => S.count >= 2); S.kind = "spirit"; emptyCup(); ui.refresh(); await a.until(() => S.count >= 3); S.tap = 0; } },
  { id: "stem", name: "Капиллярлық", enter: () => world.show("stem"), controls: [{ kind: "choice", id: "fluid", label: "Сұйық", options: { water: "Су", spirit: "Спирт", mercury: "Сынап" }, get: () => S.fluid, set: (v) => { S.fluid = v; } }, { kind: "push", id: "g4", items: { dip: [() => (S.goal > 0.5 ? "Көтеру" : "Түсіру"), () => { S.goal = S.goal > 0.5 ? 0 : 1; }], bloom: ["Жаңа ақ гүл", () => { S.dye = 0; }] } }],
    async auto(a) { Object.assign(S, { fluid: "water", dip: 0, goal: 0, dye: 0 }); ui.refresh(); await a.wait(2); await a.glide(0, 1, 2.5, (v) => { S.dip = S.goal = v; }); ui.refresh(); await a.wait(12); for (const f of ["spirit", "mercury"]) { S.fluid = f; ui.refresh(); await a.wait(7); } } },
  { id: "pair", name: "Екі көпіршік", enter: () => world.show("pair"), controls: [{ kind: "range", id: "ra", label: "Сол жақтағы радиус", min: 0.007, max: 0.03, step: 0.001, jump: 0.005, get: () => S.ra, set: (v) => { S.ra = v; S.open = 0; }, show: mm }, { kind: "range", id: "rb", label: "Оң жақтағы радиус", min: 0.007, max: 0.03, step: 0.001, jump: 0.005, get: () => S.rb, set: (v) => { S.rb = v; S.open = 0; }, show: mm }, { kind: "push", id: "g5", items: { lever: [() => (S.open > 0.5 ? "Шүмекті жабу" : "Шүмекті ашу"), () => { S.open = S.open > 0.5 ? 0 : 1; sound.knob(); }], blow: ["Қайта үрлеу", blow] } }],
    async auto(a) { blow(); ui.refresh(); await a.wait(3.5); await a.glide(0, 1, 1, (v) => { S.open = v; }); await a.until(() => Math.min(S.ra, S.rb) <= LEAST + 1e-4); await a.wait(5); Object.assign(S, { ra: 0.02, rb: 0.02, open: 0 }); ui.refresh(); await a.wait(2); S.open = 1; ui.refresh(); await a.wait(5); } },
];
const ui = createShow({
  id: "skin", sound, chapters,
  reset(id) { S.hold = ""; if (id === "clip") { S.water = "water"; S.grams = 1; lift(); } if (id === "skin") { S.wide = 0.06; soak(); S.pull = 0.03; } if (id === "drip") { Object.assign(S, { kind: "water", rn: 1, tap: 0 }); emptyCup(); } if (id === "stem") Object.assign(S, { fluid: "water", dip: 0, goal: 0, dye: 0 }); if (id === "pair") blow(); },
  grab: () => ({ clip: () => ({ el: ui.spot(...world.at.clip(), 0.55), round: true, text: "Қыстырғышты ұстап, су бетіне түсір." }), skin: () => ({ el: ui.spot(...world.at.bar(), 0.34), round: true, text: "Сақинадан ұстап, оңға тарт." }), drip: () => ({ el: ui.spot(...world.at.tap(), 0.36), round: true, text: "Шүмекті ұстап, оңға бұра: сұйық тамады." }), stem: () => ({ el: ui.spot(...world.at.rack(), 0.36), round: true, text: "Ұстап, түтіктерді сұйыққа түсір." }), pair: () => ({ el: ui.spot(...world.at.lever(), 0.36), round: true, text: "Шүмекті ұстап, оңға бұра." }) })[ui.F.chapter](),
});
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); const [px, py] = world.wall(x, y); S.hold = what; if (what === "clip") { S.set = false; S.down = false; } if (what === "bar") { S.back = false; if (!S.film) soak(); } S.grab = { clip: py - S.y, bar: px - barAt(S.pull), tap: px - S.tap, rack: py + S.dip * 0.95, lever: px - S.open * 0.6 }[what]; ui.refresh(); return true; },
  drag(x, y) {
    const [px, py] = world.wall(x, y), h = S.hold;
    if (h === "clip") S.y = clamp(py - S.grab, floats(S.water, S.grams) ? 0 : -0.1, 1.5);
    if (h === "bar") { S.pull = clamp(pullAt(px - S.grab), 0.003, 0.09); if (S.pull > FILM_MAX) rip(); }
    if (h === "tap") S.tap = clamp(px - S.grab, 0, 1);
    if (h === "rack") S.dip = S.goal = clamp((S.grab - py) / 0.95, 0, 1);
    if (h === "lever") S.open = clamp((px - S.grab) / 0.6, 0, 1);
    ui.refresh();
  },
  up() { if (S.hold === "clip") lay(); if (S.hold === "bar" && S.film) S.back = true; if (S.hold === "rack") S.goal = S.dip > 0.4 ? 1 : 0; if (S.hold === "lever") { S.open = S.open > 0.35 ? 1 : 0; sound.knob(); } S.hold = ""; ui.refresh(); },
};
function move(dt) {
  if (!dt) return; const t = ui.F.chapter;
  if (t === "clip" && S.set) { const rest = -0.26 * S.grams / 1000 * G / hold(S.water); if (rests()) { S.y = S.y > rest ? Math.max(rest, S.y - dt * (S.y > 0 ? 2.4 : 0.9)) : Math.min(rest, S.y + dt); if (!S.down && S.y <= rest + 1e-3) { S.down = true; sound.plip(); ui.refresh(); } } else { S.y = Math.max(FLOOR, S.y - dt * (S.y > 0 ? 2.4 : 1.1)); if (!S.down && S.y < -0.2) { S.down = true; sound.sink(); ui.refresh(); } } }
  if (t === "skin") { if (S.back && S.film) S.pull = Math.max(0.004, S.pull - dt * 0.09); S.burst = Math.max(0, S.burst - dt * 1.4); }
  if (t === "drip") { if (S.tap > 0.05) S.grow += dt * S.tap; if (S.grow >= 1) { S.grow = 0.02; S.fall = 0; ui.refresh(); } if (S.fall >= 0) { S.fall += dt * 2.4; if (S.fall >= 1) { S.fall = -1; S.count++; S.splash = 1; sound.plip(); ui.refresh(); } } S.splash = Math.max(0, S.splash - dt * 1.6); }
  if (t === "stem") { if (S.hold !== "rack") S.dip += (S.goal - S.dip) * Math.min(1, dt * 4); S.levels = S.levels.map((h, i) => h + ((S.dip > 0.2 ? rise(S.fluid, TUBES[i] / 1000) : 0) - h) * Math.min(1, dt * 1.6)); S.dye = Math.min(1, S.dye + dt / 16); }
  if (t === "pair") { const [a, b] = trade(S.ra, S.rb, S.open > 0.5 ? 1 : 0, dt); S.flow = Math.abs(a - S.ra) < 1e-9 ? 0 : a < S.ra ? 1 : -1; S.ra = a; S.rb = b; }
}
const push = () => Object.assign(world.W, { y: S.y, dent: S.set && rests() ? Math.max(0, -S.y) : S.hold === "clip" ? Math.max(0, -S.y) : 0, grams: S.grams, soapy: S.water === "soap", arrows: rests() && S.down ? 1 : 0, wide: S.wide, pull: S.pull, film: S.film, force: S.film ? film(S.wide) : 0, burst: S.burst, rn: S.rn, grow: S.grow, kind: ui.F.chapter === "stem" ? S.fluid : S.kind, fall: S.fall, count: S.count, splash: S.splash, tap: S.tap, dip: S.dip, levels: S.levels, dye: S.dye, ra: S.ra, rb: S.rb, open: S.open, flow: S.flow });
function readings() {
  const t = ui.F.chapter, [title, text, tone] = tell[t](), at = (...p) => world.screen(...p); ui.say(title, text, tone);
  if (t === "clip") { const on = rests() && S.down; ui.tag("fw", at(0.02, SEA + S.y - S.grams * 0.6 - 0.18, 0.42), on ? "салмақ" : "", RED); ui.tag("fs", at(-1.3, SEA + 0.75, 0.3), on ? "беттік керілу" : "", BLUE); ui.tag("bug", at(1.5, SEA + 0.42, -0.2), S.water === "water" ? "су өлшегіш" : "", GREEN); }
  if (t === "skin") { const h = S.wide * WIDE, x = barAt(S.pull); ui.tag("wl", at(BAR_X - 0.42, RAIL - h / 2, 0), `ℓ = ${cm(S.wide)}`, PINK); ui.tag("ar", at((BAR_X + x) / 2, RAIL + 0.22, 0), S.film ? `ауданы ${plain(S.wide * S.pull * 1e4, 0)} см²` : "", BLUE); }
  if (t === "drip") { ui.tag("one", at(1.15, NOZZLE - 0.25, 0), `бір тамшы ${plain(dropMass(S.kind, S.rn / 1000) * 1e6, 0)} мг`, RED); ui.tag("num", at(1.1, 0.62, 0.4), S.count ? `${S.count} тамшы` : "", BLUE); }
  if (t === "stem") { TUBES.forEach((r, i) => { ui.tag(`r${i}`, at(TUBE_X[i], 0.08, 0.7), `${i ? "" : "r = "}${plain(r, r < 0.5 ? 2 : r < 1 ? 1 : 0)} мм`, BLUE); ui.tag(`h${i}`, at(TUBE_X[i] + 0.38, world.topOf(i) + (S.fluid === "mercury" ? -0.05 : 0.06), 0.1), S.dip > 0.6 ? mm(S.levels[i]) : "", S.fluid === "mercury" ? RED : GREEN); }); ui.tag("fl", at(2.1, 3.0, 0), "көк бояулы су", BLUE); }
  if (t === "pair") for (const [k, r, x] of [["pa", S.ra, -BUB_X], ["pb", S.rb, BUB_X]]) ui.tag(k, at(x, HANG - r * 2000 * BUB - 0.2, 0), `${mm(r)}, ${pa(extra(r))}`, r === Math.min(S.ra, S.rb) ? RED : BLUE);
}
ui.start({ font: ["700 18px 'SN Pro'"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const g = ui.tick(dt); move(g); push(); world.tick(dt, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

import { MAINS, TOAST, TOOLS, WIRES, amps, clamp, joule, kilowattHours, power, source, trips } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { LOW_Y, PLUG_ON, SWITCH, TOOL_X, TOP_Y, TRACK, createWorld } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
import { createDive } from "../ортақ/dive.mjs";
import { wireRoom } from "../ортақ/insides.mjs";
const RED = "#a92412", BLUE = "#0f5c94", GREEN = "#19663f", PLUM = "#7d1f5e", GOLD = "#7a4c00", sound = createSound(), HOUR = 600, FAST = 10, RBIG = 20;
const S = { emf: 12, r: 1, R: 5, key: true, plugged: [false, false, false, false], secs: 0, Ws: 0, limit: 10, up: true, late: 0, stuff: "nichrome", cur: 8, by: TOP_Y, in: false, Q: 0, t: 0, ready: false, hold: "", grab: [0, 0], at: [0, 0], moved: false };
let world, clock = 0;
const num = (v, d = 1) => plain(v, Math.abs(v % 1) > 0.04 ? d : 0), amp = (v) => `${v < 0.005 ? "0" : plain(v, v < 10 ? 1 : 0)}\u00a0А`, volt = (v) => `${num(Math.abs(v) < 0.04 ? 0 : v)}\u00a0В`, ohm = (v) => `${num(v)}\u00a0Ом`, src = () => source(S.emf, S.r, S.R, S.key), live = () => ui.F.chapter !== "fuse" || S.up, load = () => (live() ? power(S.plugged.map((p, i) => p && S.hold !== `plug${i}`)) : 0), watt = (P) => P >= 1000 ? `${String(P / 1000).replace(".", ",")}\u00a0кВт` : `${P}\u00a0Вт`, plugIn = (i, v = !S.plugged[i]) => { if (S.plugged[i] !== v) { S.plugged = S.plugged.map((p, k) => (k === i ? v : p)); sound.plug(); } ui.refresh(); }, flip = (v) => { if (S.up !== v) { S.up = v; S.late = 0; if (v) sound.plug(); else sound.trip(); } ui.refresh(); }, dip = (v) => { if (S.in === v) return; S.in = v; S.by = v ? LOW_Y : TOP_Y; sound.push(); if (v) { S.Q = 0; S.t = 0; S.ready = false; } ui.refresh(); }, loaf = () => Object.assign(S, { by: TOP_Y, in: false, Q: 0, t: 0, ready: false });
const tell = {
  source() {
    const m = src(); ui.law([["ℰ", volt(S.emf), PLUM], "=", ["U", volt(m.U), BLUE], "+", ["I·r", volt(m.lost), RED]]); if (!S.key) return ["Кілт ажыратулы: кернеу ЭҚК-ке тең", "Ток жоқ, сондықтан батареяның ішінде ештеңе жоғалмайды.", BLUE];
    if (S.R < 0.4) return ["Қысқа тұйықталу!", "Бүкіл энергия батареяның ішінде жылуға айналады, ол қызып кетеді.", RED]; if (m.lost > S.emf * 0.3) return ["Кернеу азайып кетті", "Ток үлкен, батареяның өз кедергісі көп кернеу алып қояды.", RED]; return ["Кернеу ЭҚК-тен сәл аз", "Батареяның өзінде де кедергі бар. Қызыл сырғытпаны солға жылжытып көр.", GREEN];
  },
  meter() {
    const P = load(), h = S.secs / 3600; ui.law([["A", `${plain(kilowattHours(1, S.Ws), 2)}\u00a0кВт·сағ`, PLUM], "=", ["P", watt(P), RED], "·", ["t", `${plain(h, 1)}\u00a0сағ`, BLUE]]); if (!P) return ["Ешбір құрал қосылмаған", "Есептегіш тоқтап тұр. Ашаны ұстап, розеткаға сұқ."];
    return P > 1000 ? ["Қыздыратын құрал көп энергия жұмсайды", "Есептегіштің дөңгелегі жылдам айналады. Мұнда 1 секунд – 10 минут.", RED] : ["Есептегіш баяу айналады", "Шам мен желдеткіштің қуаты аз. Енді шәйнекті қосып көр.", GREEN];
  },
  toast() {
    const R = WIRES[S.stuff].R; ui.law([["Q", `${plain(S.Q / 1000, 1)}\u00a0кДж`, PLUM], "=", ["I²", `(${plain(S.cur, 0)}\u00a0А)²`, BLUE], "·", ["R", ohm(R), GOLD], "·", ["t", `${plain(S.t, 0)}\u00a0с`, GREEN]]); if (S.ready) return [`Нан ${plain(S.t, 0)} секундта қуырылды`, "Токты екі есе азайтып көр: уақыт төрт есе ұзарады.", GREEN];
    if (!S.in) return ["Тостер бос жұмыс істемейді", "Нанды ұстап, төмен түсір."]; return S.stuff === "copper" ? ["Мыс сым қызбайды", "Кедергісі өте аз, сондықтан жылу да аз бөлінеді. Нан ақ күйінде қалады.", BLUE] : ["Нихром сым қызып, нанды қуырып жатыр", "Кедергісі үлкен сымда жылу көп бөлінеді.", RED];
  },
  fuse() {
    const P = power(S.plugged), I = amps(P); ui.law([["I", `${plain(I, 1)}\u00a0А`, I > S.limit ? RED : GREEN], "=", { over: [["P", watt(P), PLUM]], under: [["U", `${MAINS}\u00a0В`, BLUE]] }]); if (!S.up) return I > S.limit ? ["Автомат токты ажыратты", `Ток ${S.limit} А-ден асып кетті, сым қызып өртенуі мүмкін еді. Бір құралды суырып, тетікті жоғары көтер.`, RED] : ["Енді қосуға болады", "Автоматтың қызыл тетігін жоғары көтер.", GREEN];
    if (!P) return ["Барлық құрал ажыратулы", "Ашаларды бірінен соң бірін розеткаға сұқ."]; return I > S.limit * 0.75 ? ["Ток шекке жақындады", "Тағы бір ірі құрал қоссаң, автомат ажыратады.", GOLD] : ["Ток қалыпты", `Автомат ${S.limit} А-ге дейін шыдайды.`, GREEN];
  },
};
const plugButtons = (id) => ({ kind: "push", id, items: Object.fromEntries(TOOLS.map((t, i) => [`${id}${t.id}`, [() => `${t.name} ${S.plugged[i] ? "✓" : ""}`, () => plugIn(i)]])) });
const chapters = [
  { id: "source", name: "ЭҚК және ішкі кедергі", enter: () => world.show("source"), controls: [{ kind: "choice", id: "key", label: "Кілт", options: { on: "Қосулы", off: "Ажыратулы" }, get: () => (S.key ? "on" : "off"), set: (v) => { S.key = v === "on"; sound.plug(); } }, { kind: "range", id: "outer", label: "Сыртқы кедергі R", min: 0, max: RBIG, step: 1, jump: 5, get: () => S.R, set: (v) => { S.R = v; }, show: ohm }, { kind: "range", id: "inner", label: "Батареяның ішкі кедергісі r", min: 0.5, max: 4, step: 0.5, jump: 1, get: () => S.r, set: (v) => { S.r = v; }, show: ohm }],
    async auto(a) { Object.assign(S, { key: false, R: 11, r: 1 }); ui.refresh(); await a.wait(5); S.key = true; sound.plug(); ui.refresh(); await a.wait(5); await a.glide(11, 2, 3, (v) => { S.R = v; }); await a.wait(5); await a.glide(2, 0, 2, (v) => { S.R = v; }); await a.wait(6); S.R = 5; ui.refresh(); await a.wait(2); } },
  { id: "meter", name: "Токтың жұмысы мен қуаты", enter: () => world.show("meter"), controls: [plugButtons("ga"), { kind: "push", id: "g2", items: { zero: ["Есептегішті нөлге қою", () => Object.assign(S, { secs: 0, Ws: 0 })] } }],
    async auto(a) { Object.assign(S, { plugged: [false, false, false, false], secs: 0, Ws: 0 }); ui.refresh(); await a.wait(3); plugIn(0); await a.wait(2); plugIn(1); await a.wait(6); plugIn(2); await a.wait(7); plugIn(3); await a.wait(6); plugIn(2); plugIn(3); await a.wait(4); } },
  { id: "toast", name: "Джоуль–Ленц заңы", enter: () => world.show("toast"), controls: [{ kind: "range", id: "cur", label: "Ток күші I", min: 2, max: 8, step: 1, jump: 2, get: () => S.cur, set: (v) => { S.cur = v; if (!S.in) loaf(); }, show: (v) => `${plain(v, 0)}\u00a0А` }, { kind: "choice", id: "stuff", label: "Қыздырғыш сым", options: { nichrome: "Нихром", copper: "Мыс" }, get: () => S.stuff, set: (v) => { S.stuff = v; loaf(); } }, { kind: "push", id: "g3", items: { insert: [() => (S.in ? "Нанды алу" : "Нан салу"), () => dip(!S.in)] } }],
    async auto(a) { Object.assign(S, { cur: 8, stuff: "nichrome" }); loaf(); ui.refresh(); await a.wait(2.5); dip(true); await a.until(() => S.ready); await a.wait(5); S.cur = 5; loaf(); ui.refresh(); await a.wait(1.5); dip(true); await a.until(() => S.ready); await a.wait(4); S.stuff = "copper"; S.cur = 8; loaf(); ui.refresh(); await a.wait(1); dip(true); await a.wait(6); dip(false); } },
  { id: "fuse", name: "Сақтандырғыш автомат", enter: () => world.show("fuse"), controls: [plugButtons("gb"), { kind: "choice", id: "limit", label: "Автомат шегі", options: { a6: "6 А", a10: "10 А", a16: "16 А" }, get: () => `a${S.limit}`, set: (v) => { S.limit = Number(v.slice(1)); } }, { kind: "push", id: "g4", items: { reset: ["Автоматты қосу", () => flip(true)] } }],
    async auto(a) { Object.assign(S, { plugged: [true, false, false, false], limit: 10, up: true }); ui.refresh(); await a.wait(3.5); plugIn(2); await a.wait(4.5); plugIn(3); await a.until(() => !S.up); await a.wait(6); flip(true); await a.until(() => !S.up); await a.wait(3); plugIn(3); await a.wait(3); flip(true); await a.wait(4.5); } },
];
const ui = createShow({
  id: "power", sound, chapters,
  reset(id) { S.hold = ""; if (id === "source") Object.assign(S, { emf: 12, r: 1, R: 5, key: true }); if (id === "meter") Object.assign(S, { plugged: [false, false, false, false], secs: 0, Ws: 0 }); if (id === "toast") { Object.assign(S, { cur: 8, stuff: "nichrome" }); loaf(); } if (id === "fuse") Object.assign(S, { plugged: [true, false, true, false], limit: 10, up: true, late: 0 }); },
  grab: () => ({ source: () => ({ el: ui.spot(...world.at.slide(), 0.4), round: true, text: "Қызыл сырғытпаны ұстап, солға-оңға жылжыт." }), meter: () => ({ el: ui.spot(...world.at.plug(), 0.35), round: true, text: "Ашаны ұстап, жоғарыдағы розеткаға сұқ." }), toast: () => ({ el: ui.spot(...world.at.bread(), 0.5), round: true, text: "Нанды ұстап, тостерге түсір." }), fuse: () => ({ el: ui.spot(...world.at.breaker(), 0.45), round: true, text: "Бұл – автомат. Ажырап кетсе, қызыл тетігін жоғары көтер." }) })[ui.F.chapter](),
});
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); const [px, py] = world.wall(x, y); S.hold = what; S.moved = false; if (what === "slide") S.grab = [px - S.R / RBIG * (TRACK[1] - TRACK[0]), py]; if (what === "bread") S.grab = [px, py - S.by]; if (what === "breaker") S.grab = [px, py]; if (what.startsWith("plug")) { const i = Number(what.at(-1)), p = world.plugAt(i); S.was = S.plugged[i]; S.grab = [px - p[0], py - p[1], px, py]; S.at = [p[0], p[1]]; } ui.refresh(); return true; },
  drag(x, y) {
    const [px, py] = world.wall(x, y), h = S.hold; if (h === "slide") S.R = clamp((px - S.grab[0]) / (TRACK[1] - TRACK[0]), 0, 1) * RBIG; if (h === "bread" && !S.moved) { const v = py - S.grab[1]; if (!S.in) { S.by = clamp(v, LOW_Y, TOP_Y); if (v < LOW_Y + 0.25) { dip(true); S.moved = true; } } else if (v > LOW_Y + 0.35) { dip(false); S.moved = true; } }
    if (h === "breaker") { if (py - S.grab[1] > 0.12) flip(true); if (py - S.grab[1] < -0.12) flip(false); } if (h.startsWith("plug")) { S.at = [px - S.grab[0], clamp(py - S.grab[1], 0.13, 3)]; if (Math.hypot(px - S.grab[2], py - S.grab[3]) > 0.1) S.moved = true; } ui.refresh();
  },
  up() { const h = S.hold, i = Number(h.at(-1)); S.hold = ""; if (h === "bread" && !S.in) S.by = TOP_Y; if (h.startsWith("plug")) { const near = Math.hypot(S.at[0] - TOOL_X[i], S.at[1] - PLUG_ON[0]) < 0.75; plugIn(i, S.moved ? near : !S.was); } ui.refresh(); },
};
function move(dt) {
  if (!dt) return; const t = ui.F.chapter; if (t === "meter") { const P = load(); if (P) { S.secs += dt * HOUR; S.Ws += P * dt * HOUR; } }
  if (t === "fuse" && S.up && trips(load(), S.limit)) { S.late += dt; if (S.late > 1.1) flip(false); } else S.late = 0;
  if (t === "toast" && S.in && !S.ready) { S.t += dt * FAST; S.Q += joule(S.cur, WIRES[S.stuff].R, dt * FAST); if (S.Q >= TOAST) { S.ready = true; S.in = false; S.by = TOP_Y; sound.pop(); ui.refresh(); } }
}
const sync = () => { const m = src(); Object.assign(world.W, { x: S.R / RBIG, U: m.U, I: m.I, heat: m.heat, on: S.key, plugged: S.plugged, held: S.hold.startsWith("plug") ? Number(S.hold.at(-1)) : -1, at: S.at, live: live(), P: load(), kwh: kilowattHours(1, S.Ws), up: ui.F.chapter !== "fuse" || S.up, by: S.by, cur: S.in ? S.cur : 0, brown: S.Q / TOAST, stuff: S.stuff, glow: S.in && S.stuff === "nichrome" ? (S.cur / 8) ** 2 * 1.05 : 0 }); };
function readings() {
  const t = ui.F.chapter, at = (...p) => world.screen(...p), [title, text, tone] = tell[t](); ui.say(title, text, tone);
  if (t === "source") { const m = src(); ui.tag("ri", at(-1.35, 0, 1), `ішкі кедергі ${ohm(S.r)}`, RED); ui.tag("ro", at((TRACK[0] + TRACK[1]) / 2, 0.02, 1.1), `R = ${ohm(S.R)}`, GOLD); }
  if (t === "meter" || t === "fuse") { TOOLS.forEach((d, i) => ui.tag(`p${i}`, at(TOOL_X[i], 1.36, -0.6), `${d.name}, ${watt(d.P)}`, [GOLD, BLUE, RED, GREEN][i])); if (t === "fuse") ui.tag("lim", at(SWITCH[0] + 0.95, SWITCH[1], -1), `${S.limit} А`, RED); }
  if (t === "toast") ui.tag("tt", at(1.75, 1.95, 0.3), S.in || S.ready ? `${plain(S.t, 0)} с` : "", GREEN);
}
/* «Ішіне кіру» есіктері */
const DOORS = [
  { tab: "toast", at: () => [0, 1.35, 0.5], shift: [0, 60], size: 0.6, room: wireRoom, data: () => ({ I: world.W.cur / 10, heat: Math.min(1, world.W.glow) }), say: ({ I }) => (Math.abs(I) < 0.01 ? ["Ток жоқ", "Көк ұшқындар – еркін электрондар. Олар иондардың арасында бет-бетімен қозғалады."] : ["Электрондар бір жаққа ағып барады", "Өріс оларды ығыстырады, бұл – электр тогы. Жолай иондарға соғылып, спиральді қыздырады."]) },
];
ui.start({ font: ["700 18px Geist"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); createDive(ui, world.stage, DOORS, sound); return world; }, tick(dt) { const g = ui.tick(dt); move(g); sync(); world.tick(dt, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

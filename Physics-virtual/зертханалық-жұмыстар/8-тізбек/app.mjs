import { clamp, loop, node, parallelLamps, seriesLamps } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { COIL, FLOOR, KNEE, LAMP_X, UP, createWorld } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
import { createDive } from "../ортақ/dive.mjs";
import { wireRoom } from "../ортақ/insides.mjs";
const RED = "#a81e38", BLUE = "#214a9c", GREEN = "#14655c", PLUM = "#6b2391", GOLD = "#7a4d00", sound = createSound(), RMAX = 24, RMIN = 2;
const S = { U: 12, r: [6, 6, 6], on: [true, true, true], ra: 6, rb: 12, e1: 9, e2: 3, r1: 4, r2: 8, hold: "", grab: [0, 0], lift: [0, 0] };
let world, clock = 0;
const amp = (v) => v < 0.005 ? "0\u00a0А" : `${plain(v, v < 1 ? 2 : 1)}\u00a0А`, volt = (v) => `${plain(v, Math.abs(v % 1) > 0.04 ? 1 : 0).replace("-", "−")}\u00a0В`, ohm = (v) => `${plain(v, Math.abs(v % 1) > 0.04 ? 1 : 0)}\u00a0Ом`, lampsNow = () => S.r.map((r, i) => ({ r, on: S.on[i] && S.hold !== `lamp${i}` })), solve = () => (ui.F.chapter === "side" ? parallelLamps : seriesLamps)(S.U, lampsNow()), pass = () => node(S.U, S.ra, S.rb), ring = () => loop(S.e1, S.e2, S.r1, S.r2);
const swap = (i, v = !S.on[i]) => { if (S.on[i] === v) return; S.on = S.on.map((o, k) => (k === i ? v : o)); if (v) sound.lampIn(); else sound.lampOut(); ui.refresh(); }, slot = (r) => (r - RMIN) / (RMAX - RMIN), INK = [RED, GOLD, BLUE];
const tell = {
  row() {
    const m = solve(); if (!m.I) { ui.law([["I", "0\u00a0А", PLUM]]); return ["Бір шам жоқ: бәрі сөнді", "Токтың жүретін жалғыз жолы үзілді. Шамды орнына сал.", RED]; }
    ui.law([["U", volt(S.U), PLUM], "=", ...m.each.flatMap((e, i) => [...(i ? ["+"] : []), [["U₁", "U₂", "U₃"][i], volt(e.U), INK[i]]])]); return ["Ток үш шамнан бірдей өтеді", S.r[1] === S.r[0] ? "Батарея кернеуі шамдарға бөлінеді. Бір шамды ұстап, жоғары тартып көр." : "Кедергісі үлкен шамға көп кернеу түседі, ол жарығырақ жанады.", BLUE];
  },
  side() {
    const m = solve(), n = lampsNow().filter((l) => l.on).length; ui.law([["I", amp(m.I), PLUM], "=", ...m.each.flatMap((e, i) => [...(i ? ["+"] : []), [["I₁", "I₂", "I₃"][i], amp(e.I), INK[i]]])]); if (!n) return ["Барлық шам алынды", "Токтың жүретін жолы жоқ.", RED];
    return n < 3 ? ["Бір жол үзілді, қалғаны жанып тұр", "Әр шамның өз жолы бар. Үйдегі шамдар да осылай жалғанған.", GREEN] : ["Әр шамда батареяның толық кернеуі", "Токтар қосылады. Бір шамды ұстап, жоғары тартып көр.", BLUE];
  },
  node() {
    const m = pass(); ui.law([["I", amp(m.I), PLUM], "=", ["I₁", amp(m.Ia), RED], "+", ["I₂", amp(m.Ib), GOLD]]); if (Math.abs(S.ra - S.rb) < 0.6) return ["Кедергілер тең: ток тең бөлінді", "Түйінге қанша ток кірсе, сонша ток шығады.", GREEN]; return ["Ток кедергісі аз жолға көбірек кетеді", "Түйінге кірген ток шыққан токтардың қосындысына тең. Сырғытпаны ұстап жылжыт.", BLUE];
  },
  loop() {
    const m = ring(); ui.law([["ℰ₁", volt(S.e1), RED], S.e2 < 0 ? "−" : "+", ["ℰ₂", volt(Math.abs(S.e2)), GOLD], "=", ["I·R₁", volt(m.U1), BLUE], "+", ["I·R₂", volt(m.U2), GREEN]]);
    if (S.e2 < 0) return ["Екінші батарея кері қосылған", "Ол зарядты көтермейді, төмен түсіреді. Ток азаяды.", RED]; return ["Батарея көтереді, кедергі түсіреді", "Бір айналымда қанша көтерілсе, сонша түседі. Қызыл батареяның төбесін ұстап, жоғары тарт.", BLUE];
  },
};
const press = { kind: "range", id: "volts", label: "Батарея кернеуі", min: 3, max: 24, step: 3, jump: 6, get: () => S.U, set: (v) => { S.U = v; }, show: volt }, middle = (id) => ({ kind: "range", id, label: "Ортаңғы шамның кедергісі", min: 2, max: 24, step: 2, jump: 6, get: () => S.r[1], set: (v) => { S.r = [S.r[0], v, S.r[2]]; }, show: ohm }), pulls = (id) => ({ kind: "push", id, items: Object.fromEntries([0, 1, 2].map((i) => [`${id}l${i}`, [() => `${i + 1}-шам: ${S.on[i] ? "алу" : "салу"}`, () => swap(i)]])) }), fresh = () => Object.assign(S, { U: 12, r: [6, 6, 6], on: [true, true, true] });
const chapters = [
  { id: "row", name: "Тізбектеп жалғау", enter: () => world.show("row"), controls: [press, middle("mid"), pulls("ga")],
    async auto(a) { fresh(); S.U = 24; ui.refresh(); await a.wait(6); swap(1, false); await a.wait(6); swap(1, true); await a.wait(3); await a.glide(6, 24, 3, (v) => { S.r = [6, v, 6]; }); await a.wait(6); } },
  { id: "side", name: "Параллель жалғау", enter: () => world.show("side"), controls: [{ ...press, id: "volts2" }, middle("mid2"), pulls("gb")],
    async auto(a) { fresh(); ui.refresh(); await a.wait(6); swap(1, false); await a.wait(6); swap(1, true); await a.wait(3); await a.glide(6, 24, 3, (v) => { S.r = [6, v, 6]; }); await a.wait(6); } },
  { id: "node", name: "Кирхгофтың 1-ережесі", enter: () => world.show("node"), controls: [{ kind: "range", id: "ra", label: "Қызыл тармақ R₁", min: RMIN, max: RMAX, step: 1, jump: 6, get: () => S.ra, set: (v) => { S.ra = v; }, show: ohm }, { kind: "range", id: "rb", label: "Сары тармақ R₂", min: RMIN, max: RMAX, step: 1, jump: 6, get: () => S.rb, set: (v) => { S.rb = v; }, show: ohm }],
    async auto(a) { Object.assign(S, { U: 12, ra: 12, rb: 12 }); ui.refresh(); await a.wait(5); await a.glide(12, 3, 3, (v) => { S.ra = v; }); await a.wait(6); await a.glide(3, 24, 4, (v) => { S.ra = v; }); await a.wait(6); } },
  { id: "loop", name: "Кирхгофтың 2-ережесі", enter: () => world.show("loop"), controls: [{ kind: "range", id: "e1", label: "Қызыл батарея ℰ₁", min: 6, max: 12, step: 1, jump: 3, get: () => S.e1, set: (v) => { S.e1 = v; }, show: volt }, { kind: "range", id: "e2", label: "Сары батарея ℰ₂", min: -5, max: 6, step: 1, jump: 3, get: () => S.e2, set: (v) => { S.e2 = v; }, show: volt }, { kind: "range", id: "r1", label: "Артқы кедергі R₁", min: 2, max: 12, step: 1, jump: 4, get: () => S.r1, set: (v) => { S.r1 = v; }, show: ohm }],
    async auto(a) { Object.assign(S, { e1: 6, e2: 0, r1: 4, r2: 8 }); ui.refresh(); await a.wait(5); await a.glide(6, 12, 3, (v) => { S.e1 = v; }); await a.wait(5); await a.glide(4, 12, 3, (v) => { S.r1 = v; }); await a.wait(4); await a.glide(0, 6, 2, (v) => { S.e2 = v; }); await a.wait(4); await a.glide(6, -5, 3, (v) => { S.e2 = v; }); await a.wait(5); } },
];
const ui = createShow({
  id: "circuits", sound, chapters,
  reset(id) { S.hold = ""; if (id === "row" || id === "side") fresh(); if (id === "node") Object.assign(S, { U: 12, ra: 6, rb: 12 }); if (id === "loop") Object.assign(S, { e1: 9, e2: 3, r1: 4, r2: 8 }); },
  grab: () => ({ row: () => ({ el: ui.spot(...world.at.lamp(), 0.5), round: true, text: "Шамды ұстап, жоғары тартып ал." }), side: () => ({ el: ui.spot(...world.at.lamp(), 0.5), round: true, text: "Шамды ұстап, жоғары тартып ал." }), node: () => ({ el: ui.spot(...world.at.slide(), 0.35), round: true, text: "Қызыл сырғытпаны ұстап, оңға-солға жылжыт." }), loop: () => ({ el: ui.spot(...world.at.tower(), 0.4), round: true, text: "Қызыл батареяның төбесін ұстап, жоғары-төмен тарт." }) })[ui.F.chapter](),
});
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); const [px, py] = world.wall(x, y), i = Number(what.at(-1)); S.hold = what; S.lift = what.startsWith("lamp") && !S.on[i] ? [0, 0.6] : [0, 0]; S.was = what.startsWith("lamp") && S.on[i]; S.grab = what.startsWith("lamp") ? [px, py - S.lift[1]] : what.startsWith("slide") ? [px - slot(i ? S.rb : S.ra) * (COIL[1] - COIL[0])] : [py - (i ? S.e2 : S.e1) * UP]; S.moved = false; ui.refresh(); return true; },
  drag(x, y) {
    const [px, py] = world.wall(x, y), h = S.hold, i = Number(h.at(-1)); if (h.startsWith("lamp")) S.lift = [clamp(px - S.grab[0], -1, 1), clamp(py - S.grab[1], 0, 1.3)]; S.moved = true;
    if (h.startsWith("slide")) { const r = RMIN + clamp((px - S.grab[0]) / (COIL[1] - COIL[0]), 0, 1) * (RMAX - RMIN); if (i) S.rb = r; else S.ra = r; }
    if (h.startsWith("tower")) { const v = (py - S.grab[0]) / UP; if (i) S.e2 = clamp(v, -5, 6); else S.e1 = clamp(v, 6, 12); }
    ui.refresh();
  },
  up() { const h = S.hold, i = Number(h.at(-1)); S.hold = ""; if (h.startsWith("lamp")) { const out = S.was ? S.lift[1] > 0.35 || Math.abs(S.lift[0]) > 0.5 : S.moved ? S.lift[1] > 0.9 : false; swap(i, !out); } ui.refresh(); },
};
const sync = () => { const t = ui.F.chapter, W = world.W; if (t === "row" || t === "side") { const m = solve(); Object.assign(W, { U: S.U, on: S.on, held: S.hold.startsWith("lamp") ? Number(S.hold.at(-1)) : -1, lift: S.lift, flows: m.each.map((e) => e.I), P: m.each.map((e) => e.P) }); } if (t === "node") Object.assign(W, { U: S.U, node: pass(), slots: [slot(S.ra), slot(S.rb)] }); if (t === "loop") { const m = ring(); Object.assign(W, { heights: m.heights, I: m.I }); } };
function readings() {
  const t = ui.F.chapter, at = (...p) => world.screen(...p), [title, text, tone] = tell[t](); ui.say(title, text, tone);
  if (t === "row" || t === "side") { const m = solve(); LAMP_X.forEach((x, i) => { const on = S.on[i] && S.hold !== `lamp${i}`; ui.tag(`l${i}`, at(x, 1.72, -0.3), on ? `${volt(m.each[i].U)}, ${amp(m.each[i].I)}` : "", INK[i]); }); ui.tag("tot", at(1.75, 0.35, 1.75), `жалпы ток ${amp(m.I)}`, PLUM); }
  if (t === "node") { const m = pass(); ui.tag("na", at(-1.15, 0.45, -1.1), `I₁ = ${amp(m.Ia)}`, RED); ui.tag("nb", at(-1.15, 0.45, 0.62), `I₂ = ${amp(m.Ib)}`, GOLD); ui.tag("nt", at(-2.3, 0.5, 0), `I = ${amp(m.I)}`, PLUM); ui.tag("nz", at(2.3, 0.5, 0), `I = ${amp(m.I)}`, PLUM); }
  if (t === "loop") { const p = world.roadPts(), m = ring(), mid = (a, b) => a.map((v, i) => (v + b[i]) / 2); ui.tag("h1", at(p[1][0] - 0.55, (p[0][1] + p[1][1]) / 2, p[1][2]), `+${volt(S.e1)}`, RED); ui.tag("h2", at(p[4][0] + 0.55, (p[3][1] + p[4][1]) / 2, p[4][2]), `${S.e2 >= 0 ? "+" : ""}${volt(S.e2)}`, GOLD); const a = mid(p[2], p[3]), b = mid(p[5], p[6]); ui.tag("d1", at(a[0], a[1] + 0.4, a[2]), `−${volt(m.U1)}`, BLUE); ui.tag("d2", at(b[0], b[1] - 0.35, b[2]), `−${volt(m.U2)}`, GREEN); ui.tag("ci", at(0, 0.1, 1.5), `ток ${amp(m.I)}`, PLUM); }
}
/* «Ішіне кіру» есіктері */
const DOORS = [
  { tab: "row", at: () => [world.lampAt(1)[0], 1.25, world.lampAt(1)[2] ?? 0], shift: [0, 62], size: 0.4, room: wireRoom, data: () => ({ I: Math.min(1, world.W.flows[1] / 2.5), heat: Math.min(1, world.W.P[1] / 26) }), say: ({ I }) => (Math.abs(I) < 0.01 ? ["Ток жоқ", "Көк ұшқындар – еркін электрондар. Олар иондардың арасында бет-бетімен қозғалады."] : ["Электрондар бір жаққа ағып барады", "Өріс оларды ығыстырады, бұл – электр тогы. Жолай иондарға соғылып, қылды қыздырады."]) },
  { tab: "side", at: () => [world.lampAt(1)[0], 1.25, world.lampAt(1)[2] ?? 0], shift: [0, 62], size: 0.4, room: wireRoom, data: () => ({ I: Math.min(1, world.W.flows[1] / 2.5), heat: Math.min(1, world.W.P[1] / 26) }), say: ({ I }) => (Math.abs(I) < 0.01 ? ["Ток жоқ", "Көк ұшқындар – еркін электрондар. Олар иондардың арасында бет-бетімен қозғалады."] : ["Электрондар бір жаққа ағып барады", "Өріс оларды ығыстырады, бұл – электр тогы. Жолай иондарға соғылып, қылды қыздырады."]) },
];
ui.start({ font: ["700 18px Merriweather"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); createDive(ui, world.stage, DOORS, sound); return world; }, tick(dt) { const g = ui.tick(dt); sync(); world.tick(dt, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

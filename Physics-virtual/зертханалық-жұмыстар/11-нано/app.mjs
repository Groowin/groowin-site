import { THINGS, clamp, dotWave, pieceEdge, sizeAt, totalArea, tubeWidth, tunnel, whereIs } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { AREA, CUBE, DOT, DOTS, M, PLATE, RAIL_N, ROLL_Y, ZOOM_Y, createWorld } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const RED = "#b0301c", BLUE = "#0b5a8f", GREEN = "#0f5f4a", GOLD = "#8a4300", INK = "#14292b", sound = createSound(), [X0, Y0] = PLATE, ROWS = 26, SCAN = 15;
const START_SPOTS = [[-0.85, -0.45], [-0.3, 0.5], [0.25, -0.5], [0.8, 0.35], [0.1, 0.1]].map(([x, z]) => [X0 + x, z]);
const S = { u: 0.1, n: 1, areaN: 1, gap: 0, tip: [X0 - 0.9, 0.6], gapD: 0.5, guests: START_SPOTS, held: -1, scan: null, seen: false, roll: 0, rollTo: null, d: 3, hold: "", grab: 0 };
const unit = (v, u, n = 0) => `${plain(v, n)}\u00a0${u}`, metres = (m) => (m >= 9.95e-5 ? unit(m * 1e3, "мм", 1) : m >= 9.95e-7 ? unit(m * 1e6, "мкм", m < 1e-5 ? 1 : 0) : unit(m * 1e9, "нм", m < 9.95e-10 ? 2 : m < 9.95e-9 ? 1 : 0)), POWER = { [-4]: "0,1 мм", [-5]: "10 мкм", [-6]: "1 мкм", [-7]: "100 нм", [-8]: "10 нм", [-9]: "1 нм", [-10]: "0,1 нм" };
let world, clock = 0;
const nearest = () => S.guests.findIndex(([x, z]) => Math.hypot(x - S.tip[0], z - S.tip[1]) < 0.2);
const tell = {
  scale() { const s = sizeAt(S.u); ui.law([["1\u00a0нм", "нанометр", RED], "=", ["10<sup>–9</sup>\u00a0м", "метрдің миллиардтан бірі", BLUE]]); return s > 1.05e-7 ? ["Бұл әлі нано емес", `Экранда шамамен ${metres(s)} өлшемді денелер. Әрі қарай үлкейт.`, BLUE] : s >= 9.5e-10 ? ["Нано әлемге кірдің", `Мұнда өлшем ${metres(s)} шамасында. Нанотехнология 1–100 нм аралығында жұмыс істейді.`, GREEN] : ["Атомның өзіне жеттің", "Нанобөлшек осындай ондаған, мыңдаған атомнан құралады.", GOLD]; },
  cut() { const n = S.n; ui.law([["S", unit(totalArea(n), "нм²"), RED], "=", ["S₀", unit(totalArea(1), "нм²"), INK], "·", [`${n}`, "", BLUE]]); return n === 1 ? ["Алтын текше, қыры 8 нм", "Атомдардың көбі ішінде жасырынып тұр.", BLUE] : [`Беті ${n} есе көбейді`, `Алтынның мөлшері сол күйі, бірақ қыры ${unit(pieceEdge(n), "нм", n % 2 && n > 1 || n === 6 ? 1 : 0)}. Сондықтан нанобөлшек әлдеқайда белсенді.`, GREEN]; },
  probe() { const I = tunnel(S.gapD); ui.law([["d", unit(S.gapD, "нм", 2), BLUE], "→", ["I", unit(I, "нА", I < 1 ? 2 : 1), RED]]); return S.held >= 0 ? ["Атом инеге ілінді", "Оны басқа жерге апарып қой.", RED] : S.scan ? ["Ине бетті жолма-жол аралап жүр", "Атомның үстінде көтеріледі. Экранға сол биіктік түседі.", BLUE] : nearest() >= 0 ? ["Ине атомның дәл үстінде", "Атомды іліп алуға болады.", GREEN] : S.seen ? ["Жеке атомдар көрінді!", "Инені көк атомға апарып, оны іліп ал.", GREEN] : ["Инені беттің үстімен жүргіз", "Ине 0,1 нм жақындаса, ток 9 есе дерлік артады. Сол арқылы бетті сезеді.", BLUE]; },
  carbon() { const u = S.roll; if (u > 0.985) { ui.law([["диаметрі", unit(tubeWidth(M), "нм", 2), BLUE]], [["нанотүтікше", "≈\u00a050\u00a0ГПа", RED], ">", ["болат", "≈\u00a01\u00a0ГПа", INK]]); return ["Көміртек нанотүтікшесі дайын", "Жуандығы бірдей болат сымнан ондаған есе берік, өзі жеңіл.", GREEN]; } ui.law([["қалыңдығы", "1\u00a0атом", BLUE]]); return u < 0.03 ? ["Графен: бір қабат көміртек атомы", "Шетінен ұстап, орап көр.", BLUE] : ["Графен оралып жатыр", "Екі шеті түйіскенше ора.", GOLD]; },
  dots() { const w = dotWave(S.d); ui.law([["d", unit(S.d, "нм", 1), BLUE], "→", ["λ", unit(w, "нм"), RED]]); return [w < 485 ? "Кішкентай нүкте көк жарқырайды" : w < 505 ? "Нүкте көгілдір жарқырайды" : w < 565 ? "Нүкте жасыл жарқырайды" : w < 600 ? "Нүкте сары жарқырайды" : "Үлкен нүкте қызыл жарқырайды", "Зат біреу ғана – CdSe. Түсін тек өлшемі өзгертеді.", GREEN]; },
};
const setN = (n) => { if (n !== S.n) { S.n = n; sound.split(n); } };
function toggle() { S.scan = null; if (S.held >= 0) { const [x, z] = S.tip, h = S.held; S.guests = S.guests.map((q, i) => (i === h ? [x, z] : q)); S.held = -1; sound.put(); return; } const k = nearest(); if (k >= 0) { S.held = k; sound.take(); } }
const startScan = () => { if (S.held >= 0) toggle(); world.wipe(); S.scan = 0; S.seen = false; };
const slider = (id, label, more) => ({ kind: "range", id, label, ...more });
const chapters = [
  { id: "scale", name: "Нано қандай кіші?", enter: () => world.show("scale"), controls: [{ kind: "push", id: "jump", items: { ha: ["Шаш", () => fly("hair")], vi: ["Вирус", () => fly("virus")], dn: ["ДНҚ", () => fly("dna")], at: ["Атом", () => fly("atom")] } }, slider("zoomer", "Үлкейту", { min: 0, max: 100, step: 1, jump: 5, get: () => Math.round(S.u * 100), set: (v) => { S.u = v / 100; S.to = null; }, show: () => metres(sizeAt(S.u)) })],
    async auto(a) { const to = (k, sec) => a.glide(S.u, spotOf(k), sec, (u) => { S.u = u; }); S.to = null; S.u = 0.02; ui.refresh(); await a.wait(3); await to("blood", 3); await a.wait(2.5); await to("virus", 5); await a.wait(3); await to("dna", 4); await a.wait(3); await to("atom", 3); await a.wait(3); } },
  { id: "cut", name: "Беті неге маңызды?", enter: () => world.show("cut"), controls: [slider("slice", "Қырын нешеге бөлеміз?", { min: 1, max: 8, step: 1, jump: 1, get: () => S.n, set: setN, show: (v) => `${v}` })],
    async auto(a) { S.n = 1; ui.refresh(); await a.wait(4.5); for (const n of [2, 4, 8]) { setN(n); ui.refresh(); await a.wait(6); } } },
  { id: "probe", name: "Атомды көру, жылжыту", enter: () => { world.show("probe"); }, controls: [{ kind: "push", id: "stm", items: { shot: ["Бетін сканерлеу", startScan], grabit: [() => (S.held >= 0 ? "Атомды қою" : "Атомды іліп алу"), toggle] } }, slider("near", "Иненің қашықтығы", { min: 40, max: 80, step: 5, jump: 5, get: () => Math.round(S.gapD * 100), set: (v) => { S.gapD = v / 100; }, show: (v) => unit(v / 100, "нм", 2) })],
    async auto(a) { S.guests = START_SPOTS; S.held = -1; S.gapD = 0.5; startScan(); ui.refresh(); await a.until(() => S.scan === null); await a.wait(1.5); const go = (x, z, sec) => { const [p, q] = S.tip; return a.glide(0, 1, sec, (k) => { S.tip = [p + (x - p) * k, q + (z - q) * k]; }); }; const [x, z] = S.guests[4]; await go(x, z, 2); toggle(); ui.refresh(); await a.wait(1.2); await go(X0 - 0.55, 0.05, 2.5); toggle(); ui.refresh(); await a.wait(3); } },
  { id: "carbon", name: "Графен мен нанотүтікше", enter: () => world.show("carbon"), controls: [{ kind: "push", id: "wrap", items: { turn: [() => ((S.rollTo ?? S.roll) > 0.5 ? "Жазып жіберу" : "Түтікше жасау"), () => { S.rollTo = (S.rollTo ?? S.roll) > 0.5 ? 0 : 1; }] } }],
    async auto(a) { const to = (v, sec) => a.glide(S.roll, v, sec, (u) => { S.roll = u; }); S.rollTo = null; S.roll = 0; ui.refresh(); await a.wait(4); await to(1, 6); sound.closed(); await a.wait(7); await to(0, 3); await a.wait(1); } },
  { id: "dots", name: "Кванттық нүктелер", enter: () => world.show("dots"), controls: [slider("dia", "Нүктенің диаметрі", { min: 20, max: 65, step: 1, jump: 5, get: () => Math.round(S.d * 10), set: (v) => { S.d = v / 10; }, show: (v) => unit(v / 10, "нм", 1) })],
    async auto(a) { const to = (v, sec) => a.glide(S.d, v, sec, (d) => { S.d = d; }); S.d = 2; ui.refresh(); await a.wait(4); await to(3, 2.5); await a.wait(3); await to(4, 2.5); await a.wait(2.5); await to(6.5, 3); await a.wait(4); } },
];
const spotOf = (k) => clamp(whereIs(THINGS[k][1]) + (k === "atom" ? 0 : 0.02), 0, 1), fly = (k) => { S.to = spotOf(k); };
const ui = createShow({
  id: "nano", sound, chapters,
  reset() { Object.assign(S, { u: 0.1, to: null, n: 1, areaN: 1, gap: 0, tip: [X0 - 0.9, 0.6], gapD: 0.5, guests: START_SPOTS, held: -1, scan: null, seen: false, roll: 0, rollTo: null, d: 3, hold: "" }); world?.wipe(); },
  grab: () => ({ scale: () => ({ el: ui.spot(...world.at.slot(S.u), 0.3), round: true, text: "Тұтқаны ұстап, оңға сырғыт: көрініс үлкейеді." }), cut: () => ({ el: ui.spot(CUBE[0], CUBE[1], 0, 0.7), round: true, text: "Текшені ұстап, сыртқа қарай тарт: ол бөлшектенеді." }), probe: () => ({ el: ui.spot(S.tip[0], Y0 + 0.5, S.tip[1], 0.4), round: true, text: "Инені ұстап, беттің үстімен жүргіз." }), carbon: () => ({ el: ui.spot(...world.edgeAt(S.roll), 0.4), round: true, text: "Графеннің шетінен ұстап, жоғары тарт." }), dots: () => ({ el: ui.spot(...world.at.slot((S.d - DOTS[0]) / (DOTS[1] - DOTS[0])), 0.3), round: true, text: "Тұтқаны ұстап, нүктенің өлшемін өзгерт." }) })[ui.F.chapter](),
});
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); S.hold = what; S.from = { n: S.n, roll: S.roll }; if (what === "tip") { const g = world.floor(x, y, Y0 + 0.5); S.scan = null; S.grab = g ? [g.x - S.tip[0], g.z - S.tip[1]] : [0, 0]; } else if (what === "cube") { const p = world.wall(x, y, 0); S.grab = Math.hypot(p[0] - CUBE[0], p[1] - CUBE[1]); } else if (what === "edge") { S.rollTo = null; S.grab = world.wall(x, y, 0)[1]; } else { S.to = null; S.grab = world.wall(x, y, RAIL_N[3])[0] - world.at.slot(what === "zoom" ? S.u : (S.d - DOTS[0]) / (DOTS[1] - DOTS[0]))[0]; } ui.refresh(); return true; },
  drag(x, y) { const h = S.hold; if (!h) return; if (h === "tip") { const g = world.floor(x, y, Y0 + 0.5); if (g) S.tip = [clamp(g.x - S.grab[0], X0 - AREA[0], X0 + AREA[0]), clamp(g.z - S.grab[1], -AREA[1], AREA[1])]; } else if (h === "cube") { const p = world.wall(x, y, 0); setN(clamp(Math.round(S.from.n + (Math.hypot(p[0] - CUBE[0], p[1] - CUBE[1]) - S.grab) * 5), 1, 8)); } else if (h === "edge") S.roll = clamp(S.from.roll + (world.wall(x, y, 0)[1] - S.grab) / 1.1, 0, 1); else { const u = clamp((world.wall(x, y, RAIL_N[3])[0] - S.grab - RAIL_N[0]) / 2 / RAIL_N[2] + 0.5, 0, 1); if (h === "zoom") S.u = u; else S.d = DOTS[0] + u * (DOTS[1] - DOTS[0]); } ui.refresh(); },
  up() { const h = S.hold; S.hold = ""; if (h === "edge" && S.roll > 0.8) S.rollTo = 1; ui.refresh(); },
};
function move(dt) {
  const t = ui.F.chapter;
  if (t === "scale" && S.to != null) { const d = S.to - S.u, step = dt * 0.22; S.u = Math.abs(d) <= step ? S.to : S.u + Math.sign(d) * step; if (S.u === S.to) S.to = null; ui.refresh(); }
  if (t === "cut") { const k = Math.min(1, dt * 5); S.gap += ((S.n > 1 ? 0.35 / S.n : 0) - S.gap) * k; S.areaN += (S.n - S.areaN) * k; }
  if (t === "probe") { if (S.scan !== null) { S.scan += dt / SCAN; if (S.scan >= 1) { S.scan = null; S.seen = true; sound.done(); ui.refresh(); } else { const r = S.scan * ROWS, row = Math.floor(r), f = r - row, was = S.tip; S.tip = [X0 + AREA[0] * (2 * (row % 2 ? 1 - f : f) - 1), AREA[1] * (2 * (row + 0.5) / ROWS - 1)]; if (was[1] === S.tip[1]) trace(was, S.tip, 4.2); } } else if (S.held < 0) { const p = S.last || S.tip; if (p[0] !== S.tip[0] || p[1] !== S.tip[1]) trace(p, S.tip, 5); } S.last = S.tip; }
  if (t === "carbon" && S.rollTo !== null) { const step = dt * 0.45, d = S.rollTo - S.roll; if (Math.abs(d) <= step) { S.roll = S.rollTo; if (S.roll === 1) sound.closed(); S.rollTo = null; ui.refresh(); } else S.roll += Math.sign(d) * step; }
}
function trace([x, z], [p, q], wide) { const n = Math.max(1, Math.ceil(Math.hypot(p - x, q - z) / 0.02)); for (let i = 1; i <= n; i++) { const a = x + (p - x) * i / n, b = z + (q - z) * i / n, h = world.heightAt(a, b, S.guests); world.paint(a, b, h, wide); if (i === n && h > 0.08) sound.bump(h); } }
function sync() { Object.assign(world.W, { u: S.u, n: S.n, areaN: S.areaN, gap: S.gap, tip: S.tip, gapD: S.gapD, guests: S.guests, held: S.held, roll: S.roll, d: S.d, wave: dotWave(S.d) }); }
function readings() {
  const t = ui.F.chapter, at = (...p) => world.screen(...p), [title, text, tone] = tell[t](); ui.say(title, text, tone);
  if (t === "scale") { for (const [k, it] of Object.entries(world.items)) if (it.s > 0.35 && it.s < 3.4) ui.tag(k, at(it.side * 0.72 * it.s, ZOOM_Y + Math.min(1.45, 0.62 * it.s), 0), `${THINGS[k][0]}, ${metres(THINGS[k][1])}`, INK); ui.tag("br", at(0, 0.92, 1.0), POWER[world.W.bar], RED); }
  if (t === "cut") ui.tag("ar", at(2.0, 1.12 + 0.42 * Math.sqrt(S.areaN), -0.25), "жалпы беті", RED);
  if (t === "probe") ui.tag("sc", at(1.85, 2.2, -0.1), "микроскоп экраны", BLUE);
  if (t === "carbon" && S.roll < 0.03) ui.tag("ed", at(0, ROLL_Y - 0.28, 1.75), "осы шетінен ұста", RED);
  if (t === "dots") { ui.tag("nk", at(DOT[0], DOT[1] + 1.12, 0), `нанокристалл, ${unit(S.d, "нм", 1)}`, BLUE); ui.tag("uv", at(1.2, 3.2, 0), "ультракүлгін шам", INK); }
}
ui.start({ font: ["700 18px 'Commissioner'"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const g = ui.tick(dt); move(g); sync(); world.tick(g, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

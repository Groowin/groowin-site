import { CELLS, LEFT, LONG, MU, TAU, WALL, WAVE_V, clamp, pair, pathGap, rope, size, slit, speed, wave } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { HALF_Z, M_X, RIGHT, ROPE_Y, SEEN, SLINKY_Y, SOLO_Y, WATER_Y, X0, createWorld } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const RED = "#b3221a", BLUE = "#14598a", GREEN = "#14663c", GOLD = "#6f4a00", INK = "#0b3440", sound = createSound(), PULSE = 0.42, HANDY = 2.4;
const S = { a: rope(), b: rope(), ya: 0, yb: 0, goalA: 0, goalB: 0, pa: 9, pb: 9, on: false, t: 0, front: [-1, -1], solo: rope(), f: 0.75, F: 4.5, fixed: false, ph: 0, ran: 0, lam: 0.55, gap: 1.4, both: true, width: 1.8, spot: [1.2, 0], beat: 0, hold: "", grab: [0, 0], stale: true };
const unit = (v, u, n = 0) => `${plain(v, n)}\u00a0${u}`, vel = () => speed(S.F), lamR = () => vel() / S.f, order = () => 2 * LONG / lamR(), ratio = () => pathGap(S.spot[0], S.spot[1], S.gap) / S.lam;
const flick = (k) => { if (k !== "b") { S.pa = 0; S.front = [0, S.front[1]]; } if (k !== "a") { S.pb = 0; S.front = [S.front[0], 0]; } S.on = false; sound.flick(); };
/* Тар саңылаудан өткен толқын әлсіз: көрінуі үшін биіктігі үлкейтіледі */
const seenSlit = (x, z) => { const k = x > WALL ? clamp(1.1 / S.width, 1, 3.2) : 1; return slit(x, z, S.width, S.lam).map((v) => v * k); }, here = () => size(pair(S.spot[0], S.spot[1], S.gap, S.lam, S.both));
let world, clock = 0;
const tell = {
  travel() { ui.law(); if (S.hold) return S.hold === "rope" ? ["Арқанды жоғары-төмен сілк", "Қызыл нүкте толқынға көлденең тербеледі. Бұл – көлденең толқын.", BLUE] : ["Серіппені алға-артқа сілк", "Қызыл орам толқын бойымен тербеледі. Бұл – бойлық толқын.", BLUE]; const live = Math.max(...S.a.y.map(Math.abs), ...S.b.y.map(Math.abs)) > 0.02; return live ? ["Толқын жүреді, зат орнында қалады", "Қызыл нүктені бақыла: ол тербеледі, бірақ алға кетпейді.", GREEN] : ["Арқан да, серіппе де тыныш", "Қызыл тұтқаны ұстап сілк немесе батырманы бас."]; },
  length() { ui.law([["λ", unit(lamR(), "м", 1), RED], "=", { over: [["v", unit(vel(), "м/с", 1), BLUE]], under: [["ν", unit(S.f, "Гц", 2), GREEN]] }]); if (!S.fixed) return ["Толқын ұзындығы – екі өркештің арасы", "Жиі тербетсең, толқын қысқарады. Қатты керсең, ұзарады.", BLUE]; const n = order(), k = Math.round(n); return Math.abs(n - k) < 0.08 && k > 0 ? [`Тұрғын толқын: ${k} шоқ`, "Арқан бойына жарты толқындар дәл сыйды.", GREEN] : ["Шағылған толқын бөгет жасайды", "Жиілікті өзгерт: жарты толқындар арқанға дәл сыйсын.", GOLD]; },
  pair() { if (!S.both) { ui.law(); return ["Бір көзден дөңгелек толқын тарайды", "Екінші көзді қос.", BLUE]; } const r = ratio(), near = Math.abs(r - Math.round(r)), whole = near < 0.13, half = near > 0.37; ui.law([["Δd", unit(pathGap(S.spot[0], S.spot[1], S.gap) * 10, "см", 1), GOLD], "=", [plain(r, 1), "", whole ? GREEN : half ? RED : INK], "·", ["λ", unit(S.lam * 10, "см", 1), BLUE]]); return whole ? ["Қалтқы қатты тербеледі", "Екі толқынның өркештері қабаттасып, бірін-бірі күшейтеді.", GREEN] : half ? ["Қалтқы тыныш тұр", "Өркеш ойысқа келіп, екі толқын бірін-бірі өшіреді.", RED] : ["Толқындар қабаттасып жатыр", "Қалтқыны жылжытып, тыныш жерді тап.", BLUE]; },
  slit() { ui.law([["саңылау", unit(S.width * 10, "см"), GOLD], ["λ", unit(S.lam * 10, "см", 1), BLUE]]); const q = S.width / S.lam; return q < 1.15 ? ["Толқын жан-жаққа таралды", "Саңылау толқын ұзындығынан үлкен емес: дифракция айқын.", GREEN] : q < 2.4 ? ["Толқын шеттен бұрылып өтеді", "Саңылауды тағы тарылт.", BLUE] : ["Толқын тура дерлік өтеді", "Саңылау кең, оның екі жағында көлеңке қалады.", GOLD]; },
};
const lamKnob = (id) => ({ kind: "range", id, label: "Толқын ұзындығы", min: 30, max: 90, step: 5, jump: 10, get: () => Math.round(S.lam * 100), set: (v) => { S.lam = v / 100; S.stale = true; }, show: (v) => unit(v / 10, "см", 1) });
const chapters = [
  { id: "travel", name: "Көлденең, бойлық толқын", enter: () => world.show("travel"), controls: [{ kind: "push", id: "g1", items: { pulseA: ["Арқанды сілку", () => flick("a")], pulseB: ["Серіппені сілку", () => flick("b")] } }, { kind: "choice", id: "steady", label: "Тербету", options: { once: "Бір серпін", more: "Үздіксіз" }, get: () => (S.on ? "more" : "once"), set: (v) => { S.on = v === "more"; S.t = 0; } }],
    async auto(a) { flick("a"); await a.wait(5); flick("b"); await a.wait(5); flick(""); await a.wait(5); S.on = true; S.t = 0; ui.refresh(); await a.wait(10); } },
  { id: "length", name: "Толқын ұзындығы", enter: () => world.show("length"), controls: [{ kind: "range", id: "freq", label: "Жиілік", min: 30, max: 150, step: 5, get: () => Math.round(S.f * 100), set: (v) => { S.f = v / 100; S.ran = 0; }, show: (v) => unit(v / 100, "Гц", 2) }, { kind: "choice", id: "taut", label: "Керу күші", options: { n1: "2,9 Н", n2: "4,5 Н", n3: "6,5 Н" }, get: () => ({ 2.88: "n1", 4.5: "n2", 6.48: "n3" })[S.F], set: (v) => { S.F = { n1: 2.88, n2: 4.5, n3: 6.48 }[v]; S.ran = 0; } }, { kind: "choice", id: "tail", label: "Арқанның шеті", options: { free: "Жұтады", fixed: "Шағылдырады" }, get: () => (S.fixed ? "fixed" : "free"), set: (v) => { S.fixed = v === "fixed"; S.solo = rope(); S.ran = 0; } }],
    async auto(a) { Object.assign(S, { f: 0.75, F: 4.5, fixed: false }); ui.refresh(); await a.wait(6); await a.glide(0.75, 1.25, 1.5, (v) => { S.f = Math.round(v * 20) / 20; S.ran = 0; }); await a.wait(5); S.fixed = true; S.solo = rope(); S.ran = 0; S.f = 0.5; sound.click(); ui.refresh(); await a.wait(9); S.f = 0.75; ui.refresh(); await a.wait(9); } },
  { id: "pair", name: "Интерференция", enter: () => world.show("pair"), controls: [lamKnob("lamA"), { kind: "range", id: "apart", label: "Көздердің арасы", min: 60, max: 240, step: 10, jump: 20, get: () => Math.round(S.gap * 100), set: (v) => { S.gap = v / 100; S.stale = true; }, show: (v) => unit(v / 10, "см") }, { kind: "choice", id: "srcs", label: "Көздер", options: { one: "Біреу", two: "Екеу" }, get: () => (S.both ? "two" : "one"), set: (v) => { S.both = v === "two"; S.stale = true; } }],
    async auto(a) { Object.assign(S, { both: false, stale: true, spot: [1.2, 0] }); ui.refresh(); await a.wait(3); S.both = true; S.stale = true; sound.click(); ui.refresh(); await a.wait(4); const seek = (n) => { for (let z = 0; z < 1.5; z += 0.005) if (pathGap(1.2, z, S.gap) / S.lam >= n) return z; return 1.4; }, half = seek(0.5), one = seek(1); await a.glide(0, half, 2.5, (v) => { S.spot = [1.2, v]; }); await a.wait(5); await a.glide(half, one, 2.5, (v) => { S.spot = [1.2, v]; }); await a.wait(4); } },
  { id: "slit", name: "Дифракция", enter: () => world.show("slit"), controls: [{ kind: "range", id: "wide", label: "Саңылаудың ені", min: 20, max: 260, step: 10, jump: 20, get: () => Math.round(S.width * 100), set: (v) => { S.width = v / 100; S.stale = true; }, show: (v) => unit(v / 10, "см") }, lamKnob("lamB")],
    async auto(a) { Object.assign(S, { width: 2.2, lam: 0.45, stale: true, spot: [0.3, 1.2] }); ui.refresh(); await a.wait(5); await a.glide(2.2, 0.4, 4, (v) => { S.width = Math.round(v * 10) / 10; S.stale = true; }); await a.wait(5); await a.glide(0.45, 0.8, 2, (v) => { S.lam = Math.round(v * 20) / 20; S.stale = true; }); await a.wait(5); } },
];
const ui = createShow({
  id: "waves", sound, chapters,
  reset(id) { Object.assign(S, { a: rope(), b: rope(), ya: 0, yb: 0, goalA: 0, goalB: 0, pa: 9, pb: 9, on: false, t: 0, front: [-1, -1], solo: rope(), f: 0.75, F: 4.5, fixed: false, ph: 0, ran: 0, lam: id === "slit" ? 0.45 : 0.55, gap: 1.4, both: true, width: 1.8, spot: id === "slit" ? [0.3, 1.2] : [1.2, 0], hold: "", stale: true }); },
  grab: () => ({ travel: () => ({ el: ui.spot(...world.at.rope(), 0.3), round: true, text: "Қызыл тұтқаны ұстап, жоғары-төмен сілк." }), length: () => ({ el: ui.spot(...world.at.crank(), 0.45), round: true, text: "Дөңгелекті ұстап, жоғары тартсаң – жиі, төмен тартсаң – сирек айналады." }), pair: () => ({ el: ui.spot(...world.at.buoy(), 0.32), round: true, text: "Қалтқыны ұстап, судың басқа жеріне апар." }), slit: () => ({ el: ui.spot(...world.at.jaw(), 0.35), round: true, text: "Сары қалқанды ұстап, саңылауды тарылт не кеңейт." }) })[ui.F.chapter](),
});
const flatAt = (x, y) => { const p = world.floor(x, y, WATER_Y + 0.12); return p ? [p.x, p.z] : null; };
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); S.hold = what; const p = world.wall(x, y, 0); if (what === "rope") { S.on = false; S.grab = [0, p[1] - S.ya]; S.goalA = S.ya; } if (what === "coil") { S.on = false; S.grab = [p[0] - S.yb, 0]; S.goalB = S.yb; } if (what === "crank") S.grab = [S.f, p[1]]; const q = flatAt(x, y); if (what === "buoy" && q) S.grab = [q[0] - S.spot[0], q[1] - S.spot[1]]; if (what.startsWith("jaw") && q) S.grab = [0, Math.abs(q[1]) - S.width / 2]; ui.refresh(); return true; },
  drag(x, y) {
    const h = S.hold, p = world.wall(x, y, 0); if (!p) return; if (h === "rope") S.goalA = clamp(p[1] - S.grab[1], -0.45, 0.45); if (h === "coil") S.goalB = clamp(p[0] - S.grab[0], -0.3, 0.3); if (h === "crank") S.f = clamp(Math.round((S.grab[0] + (p[1] - S.grab[1]) * 0.8) * 20) / 20, 0.3, 1.5); if (h === "crank") S.ran = 0;
    const q = flatAt(x, y); if (q && h === "buoy") S.spot = [clamp(q[0] - S.grab[0], h && ui.F.chapter === "slit" ? WALL + 0.25 : LEFT + 0.35, RIGHT - 0.2), clamp(q[1] - S.grab[1], -HALF_Z + 0.2, HALF_Z - 0.2)]; if (q && h.startsWith("jaw")) { S.width = clamp(Math.round((Math.abs(q[1]) - S.grab[1]) * 20) / 10, 0.2, 2.6); S.stale = true; } ui.refresh();
  },
  up() { S.hold = ""; S.goalA = S.goalB = 0; ui.refresh(); },
};
const bump = (t, high) => (t < PULSE ? high * Math.sin(Math.PI * t / PULSE) ** 2 : 0);
function move(dt) {
  if (!dt) return; const t = ui.F.chapter;
  if (t === "travel") {
    S.pa += dt; S.pb += dt; S.t += dt; const beat = S.on ? Math.sin(TAU * 0.8 * S.t) * Math.min(1, S.t * 2) : 0, k = Math.min(1, dt * 18); S.ya = S.hold === "rope" || Math.abs(S.ya) > 0.004 && !S.on && S.pa > PULSE ? S.ya + (S.goalA - S.ya) * k : bump(S.pa, 0.42) + beat * 0.26; S.yb = S.hold === "coil" || Math.abs(S.yb) > 0.004 && !S.on && S.pb > PULSE ? S.yb + (S.goalB - S.yb) * k : bump(S.pb, 0.28) + beat * 0.17;
    S.a = wave(S.a, S.ya, HANDY, 0.05, false, dt); S.b = wave(S.b, S.yb, HANDY, 0.05, false, dt); S.front = S.front.map((f) => (f >= 0 && f < 9 ? f + HANDY * dt : -1));
  }
  if (t === "length") { S.ph += TAU * S.f * dt; S.ran += dt; S.solo = wave(S.solo, Math.sin(S.ph) * (S.fixed ? 0.08 : 0.3), vel(), S.fixed ? 0.25 : 0, S.fixed, dt); }
  if (t === "pair" || t === "slit") S.beat = (S.beat + TAU * WAVE_V / S.lam * dt) % TAU;
}
/* λ-ны көрсететін қызыл өлшеуіш: екі өркештің не екі түйіннің арасы, көрініс бірлігінде */
function span() {
  const l = lamR(); if (S.fixed) { const n = Math.round(order()); return Math.abs(order() - n) < 0.08 && n > 0 ? [X0 + (LONG - LONG / n) * M_X, X0 + LONG * M_X, 0.72] : [0, 0, 0]; }
  const crest = (((S.ph - Math.PI / 2) / TAU * l) % l + l) % l; return crest + l < LONG && crest + l < S.ran * vel() ? [X0 + crest * M_X, X0 + (crest + l) * M_X, 0.5] : [0, 0, 0];
}
function sync() {
  const t = ui.F.chapter, W = world.W; if (S.stale && (t === "pair" || t === "slit")) { S.stale = false; world.field(t === "pair" ? (x, z) => pair(x, z, S.gap, S.lam, S.both) : seenSlit); }
  Object.assign(W, { a: S.a.y, b: S.b.y, solo: S.solo.y, ph: S.ph, fixed: S.fixed, front: S.front, buoy: S.spot, gap: S.gap, both: S.both, width: S.width, beat: S.beat }); if (t === "length") W.span = span(); if (t === "pair" || t === "slit") { const [A, B] = t === "pair" ? pair(S.spot[0], S.spot[1], S.gap, S.lam, S.both) : seenSlit(...S.spot); W.lift = A * Math.cos(S.beat) + B * Math.sin(S.beat); }
}
function readings() {
  const t = ui.F.chapter, at = (...p) => world.screen(...p), [title, text, tone] = tell[t](); ui.say(title, text, tone); const mid = X0 + SEEN / CELLS * LONG * M_X;
  if (t === "travel") { ui.tag("tr", at(mid + 1.75, ROPE_Y - 0.62, 0), "көлденең толқын", BLUE); ui.tag("lo", at(mid + 1.75, SLINKY_Y + 0.45, 0), "бойлық толқын", BLUE); }
  if (t === "length") { const [a, b, y] = span(); ui.tag("lam", at((a + b) / 2, SOLO_Y + y + 0.22, 0.1), b > a ? (S.fixed ? `λ/2 = ${unit(lamR() / 2, "м", 1)}` : `λ = ${unit(lamR(), "м", 1)}`) : "", RED); ui.tag("len", at(0, 0.35, 0), `арқан ${LONG} м, 1 метрі ${plain(MU, 1)} кг, v = √(F/μ) = ${unit(vel(), "м/с", 1)}`, INK); }
  if (t === "pair") { const p = world.at.buoy(); ui.tag("amp", at(p[0], p[1] + 0.62, p[2]), `биіктігі ${unit(here() * 10, "мм")}`, RED); }
}
ui.start({ font: ["700 18px 'PT Sans Caption'"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const g = ui.tick(dt); move(g); sync(); world.tick(dt, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

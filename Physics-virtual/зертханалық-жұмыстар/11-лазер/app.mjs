import { MASS, byVoltage, clamp, createLaser, landing, spotWidth, waveLength } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { BOARD, CRYSTAL, CY, FLY_Y, GUN_X, HIT_X, METRES, RAIL_K, RAIL_P, RAIL_V, SLIT_X, U_SPAN, WALL_X, createWorld } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const RED = "#b3261a", BLUE = "#23409c", GREEN = "#12633a", GOLD = "#7a4c00", INK = "#1a2150", sound = createSound();
/* Денелер: ең үлкен жылдамдығы, м/с */
const BODY = { electron: ["Электрон", 1e7], proton: ["Протон", 1e7], ball: ["Доп", 30] }, FULL = 1600;
const S = { source: "lamp", prism: false, metres: 3, pump: 0, laser: createLaser(), show: [0, 0], body: "electron", share: 0.3, x: -1.2, U: 100, slits: 2, rate: "one", shots: [], marks: [], owe: 0, hold: "", grab: 0 };
const unit = (v, u, n = 0) => `${plain(v, n)}\u00a0${u}`, speed = () => BODY[S.body][1] * S.share, lambda = () => waveLength(MASS[S.body], speed());
const width = (m) => (m < 0.1 ? unit(m * 1000, "мм") : unit(m, "м", 1)), power = (v) => { const e = Math.floor(Math.log10(v)); return `${plain(v / 10 ** e, 1)}·10<sup>${e < 0 ? "−" : ""}${Math.abs(e)}</sup>`; };
let world, clock = 0;
const tell = {
  beam() { const w = spotWidth(S.source, S.metres), lamp = S.source === "lamp"; if (S.prism) { ui.law(); return lamp ? ["Шам жарығы түстерге жіктелді", "Ақ жарықта толқын ұзындығы әртүрлі сәулелер аралас.", GOLD] : ["Лазер жіктелмейді: бір ғана түс", "Барлық толқынының ұзындығы бірдей.", GREEN]; } ui.law([["қашықтық", unit(S.metres, "м", 1), BLUE], "", ["дақ ені", width(w), RED]]); return lamp ? ["Шам жарығы жан-жаққа жайылады", "Экран алыстаған сайын дақ үлкейіп, күңгірттенеді.", GOLD] : ["Лазер сәулесі жайылмайды", "Экран алыстаса да, дақ кішкентай әрі жарық.", GREEN]; },
  crystal() { const l = S.laser, up = Math.round(S.show[0]), low = 33 - up, on = S.show[1] > 4; ui.law([["қозған", `${up} атом`, GOLD], up > low ? ">" : up < low ? "<" : "=", ["қозбаған", `${low} атом`, BLUE]]); return S.pump < 0.02 && !on ? ["Лазер өшірулі", up > 3 ? "Атомдар қалған энергиясын шығарып жатыр." : "Атомдар энергия алған жоқ. Толтыру шамын қос.", BLUE] : on ? ["Лазер жұмыс істеп тұр", "Фотон қозған атомнан өзіне дәл ұқсас фотон шығарады, ол айналар арасында көбейеді.", GREEN] : ["Сәуле әлі шықпайды", "Фотондарды қозбаған атомдар жұтып қояды. Қозған атом көп болуы керек.", RED]; },
  matter() { const lam = lambda(), nm = lam * 1e9, big = S.body !== "ball"; ui.law([["λ", nm > 1e-5 ? unit(nm, "нм", nm < 0.01 ? 5 : 3) : `${power(lam)}\u00a0м`, RED], "=", { over: [["h", "", INK]], under: [["m", `${power(MASS[S.body])}\u00a0кг`, BLUE], "·", ["v", big ? unit(speed() / 1000, "км/с") : unit(speed(), "м/с"), GREEN]] }]); return S.body === "electron" ? [nm > 0.1 ? "Толқыны атомнан ұзын" : "Толқыны атомнан қысқа", "Жылдамырақ ұшса, толқыны қысқарады.", GREEN] : S.body === "proton" ? ["Протонның толқыны көрінбейді", "Ол электроннан 1836 есе ауыр, толқыны сонша есе қысқа.", GOLD] : ["Доптың толқыны жоқтың қасы", "Масса үлкен, сондықтан толқынды ешбір аспап байқамайды.", BLUE]; },
  slits() { const n = S.marks.length, two = S.slits === 2; ui.law([["λ", unit(byVoltage(S.U), "нм", 2), RED], "", ["U", unit(S.U, "В"), BLUE], "", ["түскені", `${n}`, GREEN]]); return n < 60 ? ["Әр электрон бір нүкте қалдырады", "Қай жерге түсетінін алдын ала білу мүмкін емес.", BLUE] : !two ? ["Бір саңылау: жолақ жоқ", "Қосылатын екінші толқын жоқ.", GOLD] : n < 350 ? ["Нүктелер жиналып жатыр", "Кей жерге жиі, кей жерге сирек түседі.", BLUE] : ["Электрондар жолақ түзді!", "Бұл – интерференция: электрон екі саңылаудан толқын болып өтеді.", GREEN]; },
};
const wipe = () => { S.marks = []; S.shots = []; world?.clearMarks(); }, setU = (v) => { S.U = clamp(Math.round(v / 5) * 5, ...U_SPAN); };
const chapters = [
  { id: "beam", name: "Шам мен лазер", enter: () => world.show("beam"), controls: [{ kind: "choice", id: "source", label: "Жарық көзі", options: { lamp: "Шам", laser: "Лазер" }, get: () => S.source, set: (v) => { S.source = v; } }, { kind: "choice", id: "way", label: "Сәуленің жолы", options: { free: "Бос", prism: "Призма" }, get: () => (S.prism ? "prism" : "free"), set: (v) => { S.prism = v === "prism"; } }, { kind: "range", id: "metres", label: "Экранға дейін", min: 10, max: 100, step: 1, jump: 5, get: () => Math.round(S.metres * 10), set: (v) => { S.metres = v / 10; }, show: (v) => unit(v / 10, "м", 1) }],
    async auto(a) { const far = (to) => a.glide(S.metres, to, 3, (v) => { S.metres = v; }), pick = (o) => { Object.assign(S, o); sound.click(); ui.refresh(); }; pick({ source: "lamp", prism: false, metres: 1.5 }); await a.wait(3); await far(8); await a.wait(3); pick({ source: "laser" }); await a.wait(3); await far(1.5); await far(8); await a.wait(2); pick({ prism: true, source: "lamp" }); await a.wait(5); pick({ source: "laser" }); await a.wait(5); } },
  { id: "crystal", name: "Лазердің ішінде", enter: () => world.show("crystal"), controls: [{ kind: "range", id: "pump", label: "Толтыру шамы", min: 0, max: 100, step: 1, jump: 5, get: () => Math.round(S.pump * 100), set: (v) => { S.pump = v / 100; }, show: (v) => `${v}\u00a0%` }],
    async auto(a) { const to = (v, sec) => a.glide(S.pump, v, sec, (p) => { S.pump = p; }); S.pump = 0; await a.wait(3); await to(0.12, 2); await a.wait(6); await to(0.9, 3); await a.wait(10); await to(0, 2); await a.wait(3); } },
  { id: "matter", name: "Бөлшек те толқын", enter: () => world.show("matter"), controls: [{ kind: "choice", id: "body", label: "Не ұшады?", options: { electron: "Электрон", proton: "Протон", ball: "Доп" }, get: () => S.body, set: (v) => { S.body = v; } }, { kind: "range", id: "pace", label: "Жылдамдығы", min: 10, max: 100, step: 1, jump: 5, get: () => Math.round(S.share * 100), set: (v) => { S.share = v / 100; }, show: () => (S.body === "ball" ? unit(speed(), "м/с") : unit(speed() / 1000, "км/с")) }],
    async auto(a) { const to = (v, sec) => a.glide(S.share, v, sec, (p) => { S.share = p; }), pick = (b) => { S.body = b; sound.click(); ui.refresh(); }; pick("electron"); S.share = 0.12; await a.wait(5); await to(0.5, 4); await a.wait(2); await to(1, 3); await a.wait(3); pick("proton"); await a.wait(5); pick("ball"); await a.wait(5); } },
  { id: "slits", name: "Электрон және екі саңылау", enter: () => world.show("slits"), controls: [{ kind: "choice", id: "gate", label: "Саңылау", options: { two: "Екеуі ашық", one: "Біреуі ашық" }, get: () => (S.slits === 2 ? "two" : "one"), set: (v) => { S.slits = v === "two" ? 2 : 1; wipe(); } }, { kind: "choice", id: "rate", label: "Электрон ағыны", options: { one: "Бір-бірлеп", many: "Көп" }, get: () => S.rate, set: (v) => { S.rate = v; } }, { kind: "range", id: "volt", label: "Үдететін кернеу", min: 50, max: 200, step: 5, jump: 25, get: () => S.U, set: (v) => { setU(v); wipe(); }, show: (v) => unit(v, "В") }],
    async auto(a) { const set = (o) => { Object.assign(S, o); wipe(); sound.click(); ui.refresh(); }; set({ slits: 2, rate: "one", U: 50 }); await a.wait(6); S.rate = "many"; ui.refresh(); await a.wait(11); set({ U: 200 }); await a.wait(8); set({ slits: 1, U: 50 }); await a.wait(7); } },
];
const ui = createShow({
  id: "laser", sound, chapters,
  reset() { Object.assign(S, { source: "lamp", prism: false, metres: 3, pump: 0, laser: createLaser(), show: [0, 0], body: "electron", share: 0.3, x: -1.2, U: 100, slits: 2, rate: "one", owe: 0, hold: "" }); wipe(); },
  grab: () => ({ beam: () => ({ el: ui.spot(...world.at.wall(S.metres), 0.4), round: true, text: "Экранды ұстап, жарық көзінен алыстат." }), crystal: () => ({ el: ui.spot(...world.at.pump(S.pump), 0.3), round: true, text: "Тұтқаны ұстап, толтыру шамын күшейт." }), matter: () => ({ el: ui.spot(...world.at.speed(S.share), 0.3), round: true, text: "Тұтқаны ұстап, жылдамдығын өзгерт. Толқынға қара." }), slits: () => ({ el: ui.spot(...world.at.volt(S.U), 0.3), round: true, text: "Тұтқаны ұстап, кернеуді өзгерт. Экрандағы жолақтарға қара." }) })[ui.F.chapter](),
});
const DEPTH = { wall: 0, pump: RAIL_P[3], speed: RAIL_V[3], volt: RAIL_K[3] }, VALUE = { wall: () => S.metres, pump: () => S.pump, speed: () => S.share, volt: () => S.U };
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); S.hold = what; S.grab = world.wall(x, y, DEPTH[what])[0] - world.at[what](VALUE[what]())[0]; ui.refresh(); return true; },
  drag(x, y) { const h = S.hold, p = h && world.wall(x, y, DEPTH[h]); if (!p) return; const q = p[0] - S.grab, along = (rail) => (q - rail[0]) / 2 / rail[2] + 0.5; if (h === "wall") S.metres = clamp(1 + (q - WALL_X[0]) / (WALL_X[1] - WALL_X[0]) * 9, ...METRES); if (h === "pump") S.pump = clamp(along(RAIL_P), 0, 1); if (h === "speed") S.share = clamp(along(RAIL_V), 0.1, 1); if (h === "volt") { const was = S.U; setU(50 + along(RAIL_K) * 150); if (S.U !== was) wipe(); } ui.refresh(); },
  up() { S.hold = ""; ui.refresh(); },
};
function move(dt) {
  const t = ui.F.chapter;
  if (t === "crystal") { S.laser.step(dt, S.pump); const k = Math.min(1, dt * 1.6); S.show = [S.show[0] + (S.laser.up - S.show[0]) * k, S.show[1] + (S.laser.flux - S.show[1]) * k]; }
  sound.beam(t === "crystal" ? clamp(S.show[1] / 14, 0, 1) * 0.02 : 0);
  if (t === "matter") { S.x += dt * (0.25 + 0.9 * S.share); if (S.x > BOARD[0] + 2.2) S.x = BOARD[0] - 2.2; }
  if (t === "slits") { const many = S.rate === "many"; S.owe += dt * (many ? 75 : 3); while (S.owe > 1) { S.owe -= 1; if (S.marks.length + S.shots.length < FULL) { const z = landing(S.U, S.slits), y = 1.62 + (Math.random() - 0.5) * 1.35, side = S.slits === 1 ? 1 : Math.random() < 0.5 ? 1 : -1; if (S.shots.length < 58) S.shots.push({ z, y, side, u: 0 }); else S.marks.push([z, y]); } } for (const s of S.shots) s.u += dt * 0.9; while (S.shots.length && S.shots[0].u >= 1) { const s = S.shots.shift(); S.marks.push([s.z, s.y]); sound.tick(); } }
}
function sync() { Object.assign(world.W, { source: S.source, prism: S.prism, metres: S.metres, pump: S.pump, laser: S.laser, body: S.body, share: S.share, wave: lambda() * 1e9, x: S.x, U: S.U, slits: S.slits, shots: S.shots, marks: S.marks }); }
function readings() {
  const t = ui.F.chapter, at = (...p) => world.screen(...p), [title, text, tone] = tell[t](); ui.say(title, text, tone);
  if (t === "crystal") { ui.tag("m1", at(CRYSTAL[0] - 0.07, CY + 0.78, 0), "айна", INK); ui.tag("m2", at(CRYSTAL[1] + 0.35, CY + 0.78, 0), "жартылай мөлдір айна", INK); ui.tag("pl", at((CRYSTAL[0] + CRYSTAL[1]) / 2, CY + 0.95, 0), "толтыру шамы", BLUE); }
  if (t === "matter") ui.tag("at", at(-1.5, BOARD[1] - 0.68, 0), "атом: 0,1 нм", GREEN);
  if (t === "slits") { ui.tag("gn", at(GUN_X - 0.2, FLY_Y + 0.35, 0), "электрон зеңбірегі", INK); ui.tag("sl", at(SLIT_X, 2.25, 0), S.slits === 2 ? "екі саңылау" : "бір саңылау", INK); ui.tag("sc", at(HIT_X, 2.68, 0), "экран", INK); }
}
ui.start({ font: ["700 18px 'Nunito'"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const g = ui.tick(dt); move(g); sync(); world.tick(g, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

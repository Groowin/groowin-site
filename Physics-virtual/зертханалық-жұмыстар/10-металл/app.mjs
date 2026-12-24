import { METALS, ROOM, TC, WARM, ceramic, clamp, cool, floats, inertia, kick, relax, resist } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { BAR, CAN_X, DRUM, HOVER, RAIL, REST, createWorld } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const RED = "#a81c40", BLUE = "#125a94", GREEN = "#17633f", PLUM = "#6d2480", GOLD = "#7a4300", sound = createSound(), UMAX = 6, R0 = 1, COIL0 = 10, AWAY = 1.35, FULL = 600;
const S = { U: 3, t: 20, w: 0, turn: 0, eturn: 0, slip: 0, braked: false, last: 0, torch: AWAY, fire: null, stuff: "copper", hot: ROOM, T: WARM, bath: 0, cx: CAN_X, cy: 0, pour: 0, busy: 0, mx: 0, my: REST, spin: 0, sc: false, hold: "", grab: [0, 0], was: 0 };
let world, clock = 0;
const deg = (v) => `${plain(v, 0).replace("-", "−")}\u00a0°C`, amp = (v) => `${plain(v, 1)}\u00a0А`, ohm = (v, d = 1) => `${plain(v, d)}\u00a0Ом`, volt = (v) => `${plain(v, 1)}\u00a0В`, bulk = () => resist(R0, METALS.copper.alpha, S.t), coilR = () => resist(COIL0, METALS[S.stuff].alpha, S.hot), under = () => S.torch > -1.7 && S.torch < 0.7;
const spinUp = (w) => { S.w = w; S.braked = false; S.slip = 0; sound.whirr(); ui.refresh(); }, stopDrum = () => { if (Math.abs(S.w) < 0.4) return; S.slip = S.w; S.last = S.w; S.w = 0; S.braked = true; sound.brake(); ui.refresh(); }, pourNow = () => { S.busy = 2.6; };
const tell = {
  gas() {
    const I = S.U / bulk(); ui.law([["I", amp(I), PLUM], "=", { over: [["U", volt(S.U), RED]], under: [["R", ohm(bulk(), 2), GOLD]] }]); if (S.U < 0.05) return ["Электрондар ретсіз қозғалып жүр", "Кернеу жоқ, сондықтан ток та жоқ."]; if (S.t > 250) return ["Иондар қатты тербеліп, жолды бөгейді", "Электрондар иондармен жиі соқтығысады. Кедергі артты, ток азайды.", RED]; if (S.t < -80) return ["Иондар тыныш тұр", "Электрондарға жол ашық. Кедергі аз, ток үлкен.", BLUE]; return ["Металда ток – электрондардың ағыны", "Көк электрондар плюске қарай ығысады. Қызыл тұтқаны ұстап жылжыт.", GREEN];
  },
  drum() {
    ui.law(); if (S.braked && Math.abs(S.slip) > 0.35) return ["Барабан тоқтады, электрондар әлі жүріп барады!", "Олар инерциямен қозғалып, қысқа ток тудырды.", RED]; if (S.braked) return ["Стрелка секіріп, нөлге қайтты", `Стрелканың бағыты металдағы ток тасушылардың теріс зарядталғанын көрсетті. Барабанды кері жаққа айналдырып көр.`, GREEN];
    return Math.abs(S.w) > 0.4 ? ["Барабан мен электрондар бірге айналып тұр", "Енді көк тежегішті бас: кенет тоқтайды.", BLUE] : ["Мыс сым оралған барабан", "Қызыл тұтқасынан ұстап айналдыр да, көк тежегішпен кенет тоқтат."];
  },
  heat() {
    const m = METALS[S.stuff]; ui.law([["R", ohm(coilR()), PLUM], "=", ["R₀", ohm(COIL0, 0), GREEN], "· (1 +", ["α", S.stuff === "copper" ? "0,0043" : "0,00002", GOLD], "·", ["t", deg(S.hot), RED], ")"]); if (S.hot < 60) return [`${m.name} сым суық`, "Жанарғыны ұстап, сымның астына апар."];
    return S.stuff === "copper" ? ["Мыс қызды: кедергі артты, шам күңгірттенді", "Металл қызғанда иондар қаттырақ тербеледі.", RED] : ["Константан қызды, кедергі өзгермеді", "Сондықтан ол дәл өлшейтін құралдарда қолданылады.", GREEN];
  },
  ice() {
    ui.law(); if (floats(S.T)) return S.my > REST + 0.1 ? ["Магнит ауада қалқып тұр", "Керамиканың кедергісі дәл нөл. Ол асқынөткізгіш болып, магнитті тебеді.", GREEN] : ["Керамика асқынөткізгіш болды", "Кедергісі дәл нөл.", GREEN];
    if (S.bath > 0.02) return ["Керамика салқындап жатыр", `${TC} К-ге жеткенде кедергі бірден жоғалады.`, BLUE]; return S.T < 250 ? ["Керамика жылып кетті", "Кедергі қайта пайда болды, магнит түсті. Тағы азот құйып көр.", RED] : ["Қара керамика бөлме температурасында", "Азот құйылған ыдысты ұстап, астаушаның үстіне апар."];
  },
};
const chapters = [
  { id: "gas", name: "Еркін электрондар", enter: () => world.show("gas"), controls: [{ kind: "range", id: "volts", label: "Кернеу U", min: 0, max: UMAX, step: 0.5, jump: 2, get: () => S.U, set: (v) => { S.U = v; }, show: volt }, { kind: "range", id: "temp", label: "Температура", min: -200, max: 600, step: 20, jump: 200, get: () => S.t, set: (v) => { S.t = v; }, show: deg }],
    async auto(a) { Object.assign(S, { U: 0, t: 20 }); ui.refresh(); await a.wait(5); await a.glide(0, 5, 2.5, (v) => { S.U = v; }); await a.wait(5); await a.glide(20, 600, 3, (v) => { S.t = v; }); await a.wait(6); await a.glide(600, -200, 4, (v) => { S.t = v; }); await a.wait(6); } },
  { id: "drum", name: "Токты электрон тасиды", enter: () => world.show("drum"), controls: [{ kind: "push", id: "g1", items: { left: ["↺ Солға айналдыру", () => spinUp(-9)], right: ["↻ Оңға айналдыру", () => spinUp(9)] } }, { kind: "push", id: "g2", items: { halt: ["Кенет тоқтату", stopDrum] } }],
    async auto(a) { for (const w of [9, -9]) { spinUp(w); await a.wait(5); stopDrum(); await a.wait(6.5); } } },
  { id: "heat", name: "Кедергі және температура", enter: () => world.show("heat"), controls: [{ kind: "choice", id: "stuff", label: "Сым", options: { copper: "Мыс", constantan: "Константан" }, get: () => S.stuff, set: (v) => { S.stuff = v; S.hot = ROOM; } }, { kind: "push", id: "g3", items: { burn: ["Қыздыру", () => { S.fire = -0.5; }], chill: ["Суыту", () => { S.fire = AWAY; }] } }],
    async auto(a) { for (const m of ["copper", "constantan"]) { Object.assign(S, { stuff: m, hot: ROOM, torch: AWAY }); ui.refresh(); await a.wait(3); await a.glide(AWAY, -0.5, 2, (v) => { S.torch = v; }); await a.wait(9); await a.glide(-0.5, AWAY, 1.5, (v) => { S.torch = v; }); } } },
  { id: "ice", name: "Асқынөткізгіштік", enter: () => world.show("ice"), controls: [{ kind: "push", id: "g4", items: { nitro: ["Сұйық азот құю", pourNow] } }, { kind: "push", id: "g5", items: { whirl: ["Магнитті айналдыру", () => { S.spin = 9; }], dry: ["Азотты төгу", () => { S.bath = 0; }] } }],
    async auto(a) { Object.assign(S, { T: WARM, bath: 0, my: REST, spin: 0 }); ui.refresh(); await a.wait(3); pourNow(); await a.until(() => floats(S.T)); await a.wait(5); S.spin = 9; await a.wait(6); S.bath = 0; ui.refresh(); await a.until(() => !floats(S.T)); await a.wait(5); } },
];
const ui = createShow({
  id: "metals", sound, chapters,
  reset(id) { S.hold = ""; if (id === "gas") Object.assign(S, { U: 3, t: 20 }); if (id === "drum") Object.assign(S, { w: 0, slip: 0, braked: false, turn: 0, eturn: 0 }); if (id === "heat") Object.assign(S, { stuff: "copper", hot: ROOM, torch: AWAY, fire: null }); if (id === "ice") Object.assign(S, { T: WARM, bath: 0, cx: CAN_X, cy: 0, pour: 0, busy: 0, mx: 0, my: REST, spin: 0, sc: false }); },
  grab: () => ({ gas: () => ({ el: ui.spot(...world.at.knob(), 0.35), round: true, text: "Қызыл тұтқаны ұстап, оңға-солға жылжыт: кернеу өзгереді." }), drum: () => ({ el: ui.spot(...world.at.drum(), 0.45), round: true, text: "Қызыл тұтқадан ұстап айналдыр. Сосын көк тежегішті бас." }), heat: () => ({ el: ui.spot(...world.at.torch(), 0.45), round: true, text: "Жанарғыны ұстап, сымның астына апар." }), ice: () => ({ el: ui.spot(...world.at.can(), 0.65), round: true, text: "Азот құйылған ыдысты ұстап, ақ астаушаның үстіне апар." }) })[ui.F.chapter](),
});
const around = (px, py) => Math.atan2(py - DRUM[1], px - DRUM[0]), hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); const [px, py] = world.wall(x, y); S.hold = what; S.fire = null; if (what === "pad") stopDrum(); S.grab = what === "knob" ? [px - S.U / UMAX * (RAIL[1] - RAIL[0])] : what === "drum" ? [around(px, py), performance.now()] : what === "torch" ? [px - S.torch] : what === "can" ? [px - S.cx, py - S.cy] : [px - S.mx, py - S.my]; if (what === "drum") Object.assign(S, { w: 0, slip: 0, braked: false }); if (what === "can") S.busy = 0; ui.refresh(); return true; },
  drag(x, y) {
    const [px, py] = world.wall(x, y), h = S.hold, g = S.grab; if (h === "knob") S.U = clamp((px - g[0]) / (RAIL[1] - RAIL[0]), 0, 1) * UMAX; if (h === "torch") S.torch = clamp(px - g[0], -1.3, AWAY);
    if (h === "drum") { const a = around(px, py), d = -Math.atan2(Math.sin(a - g[0]), Math.cos(a - g[0])), now = performance.now(), ms = Math.max(8, now - g[1]); S.turn += d; S.eturn += d; S.w = clamp(S.w * 0.6 + d / ms * 1000 * 0.4, -12, 12); S.grab = [a, now]; }
    if (h === "can") { S.cx = clamp(px - g[0], 0.9, 2.6); S.cy = clamp(py - g[1], 0, 1.3); } if (h === "magnet") { S.mx = clamp(px - g[0], -0.7, 0.7); S.my = clamp(py - g[1], floats(S.T) ? HOVER - 0.25 : REST, 2.6); } ui.refresh();
  },
  up() { const h = S.hold; S.hold = ""; if (h === "drum" && Math.abs(S.w) > 0.8) { S.w = Math.sign(S.w) * Math.max(7, Math.abs(S.w)); sound.whirr(); } if (h === "can") { S.cx = CAN_X; S.cy = 0; } if (h === "magnet") S.mx = 0; ui.refresh(); },
};
function chilly(dt) {
  if (S.busy > 0) { S.busy = Math.max(0, S.busy - dt); S.cx = S.busy ? 1.55 : CAN_X; S.cy = S.busy ? 0.95 : 0; } const over = S.cx < 1.85, pouring = over && (S.busy > 0 ? S.busy < 2.1 : S.hold === "can"); if (pouring && !S.pour) sound.pour(); S.pour = pouring ? 1 : 0; if (pouring) { S.cy = Math.max(S.cy, 0.85); S.bath = Math.min(1, S.bath + dt * 0.7); } else S.bath = Math.max(0, S.bath - dt * 0.035);
  S.T = cool(S.T, S.bath > 0.02 ? 1 : 0, dt); S.spin *= Math.exp(-dt * (floats(S.T) ? 0.06 : 4)); const cold = floats(S.T); if (cold !== S.sc) { S.sc = cold; if (cold) sound.rise(); else sound.land(); ui.refresh(); } if (S.hold !== "magnet") S.my = relax(S.my, cold ? HOVER : REST, dt, cold ? 0.4 : 0.12);
}
function move(dt) {
  if (!dt) return; const t = ui.F.chapter; if (t === "drum") { if (S.hold !== "drum") { S.turn += S.w * dt; S.eturn += S.w * dt; } if (S.braked) { S.slip = inertia(S.slip, dt); S.eturn += S.slip * dt; } }
  if (t === "heat") { if (S.fire !== null) { const d = S.fire - S.torch; S.torch += Math.sign(d) * Math.min(Math.abs(d), dt * 2); if (Math.abs(d) < 0.01) S.fire = null; } S.hot = relax(S.hot, under() ? FULL : ROOM, dt, under() ? 3.2 : 2); } if (t === "ice") chilly(dt);
}
const sync = () => Object.assign(world.W, { u: S.U / UMAX, t: S.t, I: S.U / bulk(), turn: S.turn, eturn: S.eturn, needle: S.braked ? kick(S.slip) / 9 : 0, braked: S.braked, torch: S.torch, look: S.stuff, hot: S.hot, R: coilR(), bright: clamp((COIL0 / coilR()) ** 2, 0, 1), T: S.T, ohm: ceramic(S.T), bath: S.bath, held: S.hold, mx: S.mx, my: S.my, spin: S.spin, cx: S.cx, cy: S.cy, pour: S.pour });
function readings() {
  const t = ui.F.chapter, at = (...p) => world.screen(...p), [title, text, tone] = tell[t](); ui.say(title, text, tone);
  if (t === "gas") { ui.tag("el", at(-1.2, 0.62, 0.7), "көк – электрон", BLUE); ui.tag("io", at(0.95, 0.62, 0.7), "қызыл – ион", RED); }
  if (t === "drum") ui.tag("pd", at(DRUM[0] + 1.75, DRUM[1] + 0.42, 0), "тежегіш", BLUE);
  if (t === "ice") { ui.tag("rk", at(-2.1, 1.32, 0.4), "кедергі", RED); ui.tag("tk", at(-2.1, -0.02, 0.75), "температура", BLUE); }
}
ui.start({ font: ["700 18px 'Inter Tight'"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const g = ui.tick(dt); move(g); sync(); world.tick(dt, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

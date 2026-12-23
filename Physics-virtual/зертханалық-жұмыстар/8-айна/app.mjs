import { RAD, clamp, focus, grown, shade } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { ARC, AXIS, BALL_R, BIG, CANVAS_X, EYE, LAMP_X, LINE_Y, POLE, SPOT_Y, TALL, createWorld } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const RED = "#b3261b", BLUE = "#1d4a9c", GREEN = "#17633f", GOLD = "#7a5000", INK = "#1b2440", CM = 40, CM4 = 25, sound = createSound(), FOCAL = 0.8;
const S = { ball: -0.35, big: false, angle: 40, rough: false, hero: [-1.2, -0.3], d: 2.4, bend: "in", hold: "", grab: 0 };
const unit = (v, u, n = 0) => `${plain(v, n)}\u00a0${u}`, near = () => S.ball - LAMP_X, FAR = CANVAS_X - 0.05 - LAMP_X, dark = () => shade(BALL_R, S.big ? BIG : 0, near(), FAR), F = () => (S.bend === "in" ? FOCAL : -FOCAL);
/* Кескін: [x, ұлғаюы]; экранға сыймаса – null */
const image = () => { const f = focus(S.d, F()), m = grown(S.d, F()), x = POLE - f; return Number.isFinite(f) && x > -2.85 && x < 3.3 && Math.abs(m) < 2.6 ? [x, m] : null; };
let world, clock = 0;
const tell = {
  shadow() { const q = dark(); if (S.big) { ui.law([["көлеңке", unit(2 * q.full * CM, "см"), INK], ["шала көлеңке", unit(2 * q.half * CM, "см"), GOLD]]); return ["Көлеңкенің айналасында шала көлеңке бар", "Оған шамның бір бөлігінен ғана жарық түседі.", GOLD]; } ui.law([["H", unit(2 * q.full * CM, "см"), RED], "=", ["h", unit(2 * BALL_R * CM, "см"), INK], "·", { over: [["экранға дейін", unit(FAR * CM, "см"), BLUE]], under: [["шарға дейін", unit(near() * CM, "см"), GOLD]] }]); return ["Жарық түзу сызықпен таралады", "Шар жолын жапқан жерде анық көлеңке түседі.", GREEN]; },
  bounce() { ui.law([["α", `${plain(S.angle, 0)}°`, RED], "=", ["β", `${plain(S.angle, 0)}°`, GOLD]]); return S.rough ? ["Жарық жан-жаққа шашырады", "Әр төмпешікте заң сақталады, бірақ олар әр жаққа қарап тұр. Қағаз да солай көрінеді.", GOLD] : S.angle < 3 ? ["Сәуле келген жолымен қайтты", "Түсу бұрышы нөлге тең.", BLUE] : ["Түсу бұрышы шағылу бұрышына тең", "Параллель сәулелер параллель күйінде шағылады.", GREEN]; },
  flat() { const d = -S.hero[0] * CM; ui.law([["адам", unit(d, "см"), RED], "=", ["кескін", unit(d, "см"), BLUE]]); return ["Кескін айнаның ар жағында көрінеді", "Ол жалған: сәуле көзге тек айнадан келеді. Екеуі айнадан бірдей қашықта.", GREEN]; },
  curved() {
    const f = focus(S.d, F()), im = image(), gone = !Number.isFinite(f) || Math.abs(f) > 40, sign = (v) => (v < 0 ? "–" : "") + unit(Math.abs(v) * CM4, "см"); ui.law([{ over: [["1", "", INK]], under: [["F", sign(F()), GREEN]] }, "=", { over: [["1", "", INK]], under: [["d", sign(S.d), BLUE]] }, "+", { over: [["1", "", INK]], under: [["f", gone ? "∞" : sign(f), RED]] }]);
    if (S.bend === "out") return ["Кескін жалған, тура, кіші", "Дөңес айна көп жерді көрсетеді, сондықтан ол жол бұрылысында тұрады.", BLUE]; if (Math.abs(S.d - FOCAL) < 0.06) return ["Шам фокуста: кескін жоқ", "Шағылған сәулелер параллель кетеді. Прожектор осылай жұмыс істейді.", GOLD]; if (S.d < FOCAL) return ["Кескін жалған, тура, үлкейген", "Бетке қарайтын айна осылай үлкейтеді.", GREEN]; if (!im) return ["Кескін тым алыста", "Шамды айнадан алыстат.", GOLD]; return Math.abs(S.d - 2 * FOCAL) < 0.06 ? ["Кескін шын, төңкерілген, тең", "Шам екі фокус қашықтығында тұр.", GREEN] : S.d > 2 * FOCAL ? ["Кескін шын, төңкерілген, кіші", "Шамды айнаға жақындатсаң, кескін өседі.", GREEN] : ["Кескін шын, төңкерілген, үлкен", "Шам F пен 2F арасында тұр.", GREEN];
  },
};
const chapters = [
  { id: "shadow", name: "Көлеңке", enter: () => world.show("shadow"), controls: [{ kind: "choice", id: "lamps", label: "Шам", options: { dot: "Нүктедей", big: "Үлкен" }, get: () => (S.big ? "big" : "dot"), set: (v) => { S.big = v === "big"; } }, { kind: "range", id: "ballx", label: "Шамнан шарға дейін", min: 82, max: 180, step: 2, jump: 10, get: () => Math.round(near() * CM), set: (v) => { S.ball = LAMP_X + v / CM; }, show: (v) => unit(v, "см") }],
    async auto(a) { const go = (from, to, sec) => a.glide(from, to, sec, (v) => { S.ball = v; }); await a.wait(3); await go(-0.35, 1.4, 3); await a.wait(3); await go(1.4, -0.45, 3); S.big = true; sound.click(); ui.refresh(); await a.wait(5); await go(-0.45, 1.4, 4); await a.wait(4); } },
  { id: "bounce", name: "Шағылу заңы", enter: () => world.show("bounce"), controls: [{ kind: "range", id: "angle", label: "Түсу бұрышы", min: 0, max: 70, step: 1, jump: 5, get: () => S.angle, set: (v) => { S.angle = v; }, show: (v) => `${v}°` }, { kind: "choice", id: "face", label: "Бет", options: { mirror: "Айна", rough: "Кедір-бұдыр" }, get: () => (S.rough ? "rough" : "mirror"), set: (v) => { S.rough = v === "rough"; } }],
    async auto(a) { const go = (to, sec) => a.glide(S.angle, to, sec, (v) => { S.angle = Math.round(v); }); await a.wait(3); await go(65, 3); await a.wait(3); await go(0, 4); await a.wait(3); await go(45, 2.5); S.rough = true; sound.click(); ui.refresh(); await a.wait(5); await go(20, 3); await a.wait(3); } },
  { id: "flat", name: "Жазық айна", enter: () => world.show("flat"), controls: [{ kind: "range", id: "herod", label: "Айнаға дейін", min: 20, max: 88, step: 2, jump: 10, get: () => Math.round(-S.hero[0] * CM), set: (v) => { S.hero = [-v / CM, S.hero[1]]; }, show: (v) => unit(v, "см") }],
    async auto(a) { const go = (to, sec) => { const from = S.hero; return a.glide(0, 1, sec, (v) => { S.hero = [from[0] + (to[0] - from[0]) * v, from[1] + (to[1] - from[1]) * v]; }); }; await a.wait(5); await go([-0.55, -0.3], 3); await a.wait(4); await go([-2.0, -0.8], 4); await a.wait(4); await go([-1.2, 0.2], 3); await a.wait(3); } },
  { id: "curved", name: "Сфералық айна", enter: () => world.show("curved"), controls: [{ kind: "choice", id: "bends", label: "Айна", options: { in: "Ойыс", out: "Дөңес" }, get: () => S.bend, set: (v) => { S.bend = v; } }, { kind: "range", id: "candled", label: "Айнаға дейін", min: 8, max: 108, step: 1, jump: 4, get: () => Math.round(S.d * CM4), set: (v) => { S.d = v / CM4; }, show: (v) => unit(v, "см") }],
    async auto(a) { const go = (to, sec) => a.glide(S.d, to, sec, (v) => { S.d = v; }); S.d = 3.4; await a.wait(4); await go(1.6, 4); await a.wait(3.5); await go(1.2, 2); await a.wait(3.5); await go(0.8, 1.5); await a.wait(3.5); await go(0.35, 1.5); await a.wait(3.5); S.bend = "out"; sound.click(); ui.refresh(); await go(1.6, 2); await a.wait(4); } },
];
const ui = createShow({
  id: "mirrors", sound, chapters,
  reset() { Object.assign(S, { ball: -0.35, big: false, angle: 40, rough: false, hero: [-1.2, -0.3], d: 2.4, bend: "in", hold: "" }); },
  grab: () => ({ shadow: () => ({ el: ui.spot(...world.at.ball(), 0.42), round: true, text: "Қызыл шарды ұстап, шам мен экранның арасында жылжыт." }), bounce: () => ({ el: ui.spot(...world.at.laser(), 0.5), round: true, text: "Жарық көзін ұстап, доғаның бойымен жүргіз." }), flat: () => ({ el: ui.spot(...world.at.hero(), 0.65), round: true, text: "Адамды ұстап, айнаның алдында жүргіз." }), curved: () => ({ el: ui.spot(...world.at.wick(), 0.42), round: true, text: "Шырақты ұстап, айнаға жақындат не алыстат." }) })[ui.F.chapter](),
});
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); S.hold = what; const p = world.wall(x, y, 0); if (what === "ball") S.grab = p[0] - S.ball; if (what === "wick") S.grab = p[0] - (POLE - S.d); if (what === "laser") S.grab = Math.atan2(-p[0], p[1] - SPOT_Y) / RAD - S.angle; if (what === "hero") { const q = world.floor(x, y, 0.8); S.grab = [q.x - S.hero[0], q.z - S.hero[1]]; } ui.refresh(); return true; },
  drag(x, y) { const h = S.hold, p = world.wall(x, y, 0); if (h === "hero") { const q = world.floor(x, y, 0.8); if (q) S.hero = [clamp(q.x - S.grab[0], -2.2, -0.5), clamp(q.z - S.grab[1], -1.1, 0.7)]; } else if (p) { if (h === "ball") S.ball = clamp(p[0] - S.grab, LAMP_X + 2.05, LAMP_X + 4.5); if (h === "wick") S.d = clamp(POLE - (p[0] - S.grab), 0.32, 4.32); if (h === "laser") S.angle = clamp(Math.round(Math.atan2(-p[0], Math.max(0.05, p[1] - SPOT_Y)) / RAD - S.grab), 0, 70); } ui.refresh(); },
  up() { S.hold = ""; ui.refresh(); },
};
const sync = () => Object.assign(world.W, { ball: S.ball, big: S.big, shade: dark(), angle: S.angle, rough: S.rough, hero: S.hero, candle: POLE - S.d, F: F(), image: image() });
function readings() {
  const t = ui.F.chapter, at = (...p) => world.screen(...p), [title, text, tone] = tell[t](); ui.say(title, text, tone);
  if (t === "shadow") { ui.tag("sc", at(CANVAS_X, LINE_Y + 1.25, 0), "экран", INK); }
  if (t === "bounce") { const m = (S.angle / 2 + 2) * RAD, r = 1.02; ui.tag("al", at(-Math.sin(m) * r, SPOT_Y + Math.cos(m) * r, 0.05), S.angle > 14 ? `α = ${plain(S.angle, 0)}°` : "", RED); ui.tag("be", at(Math.sin(m) * r, SPOT_Y + Math.cos(m) * r, 0.05), S.angle > 14 && !S.rough ? `β = ${plain(S.angle, 0)}°` : "", GOLD); }
  if (t === "flat") { const d = unit(-S.hero[0] * CM, "см"); ui.tag("d1", at(S.hero[0] / 2, 0.02, S.hero[1] + 0.68), d, RED); ui.tag("d2", at(-S.hero[0] / 2, 0.02, S.hero[1] + 0.68), d, BLUE); ui.tag("vi", at(-S.hero[0], 1.78, S.hero[1]), "кескін", BLUE); ui.tag("ey", at(EYE[0], EYE[1] + 0.36, EYE[2]), "көз", INK); }
  if (t === "curved") { const im = image(), low = AXIS + 0.2; ui.tag("ff", at(POLE - F(), low, 0), "F", GREEN); ui.tag("f2", at(POLE - 2 * F(), low, 0), "2F", GREEN); ui.tag("im", at(im ? im[0] : 0, AXIS + (im ? TALL * im[1] + Math.sign(im[1]) * 0.32 : 0), 0), im ? (im[0] < POLE ? "шын кескін" : "жалған кескін") : "", RED); }
}
ui.start({ font: ["700 18px 'Roboto'"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const g = ui.tick(dt); sync(); world.tick(dt, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

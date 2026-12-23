import { KEYS, LAYERS, PLANETS, clamp, ellipse, heatAt, layerAt, orbitSpeed, period } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { BALL_Y, LAW3, OVAL, ROW, ROW_Y, STAR, STAR_R, UNIT, createWorld, probeAt } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const RED = "#a63a12", BLUE = "#0f5a73", GREEN = "#1d6036", GOLD = "#7c4a05", INK = "#12282e", sound = createSound(), SPAN = 30, HOME = [ROW.earth, ROW_Y - 0.75], A_MIN = 0.4, A_MAX = 3, CERES = 2.77;
const S = { years: 0, run: true, chosen: "earth", M: 0.6, e: 0.5, a: 1.52, turn: 0, turnE: 0, count: 0, guest: HOME, r: 0.12, hold: "", grab: 0 };
const unit = (v, u, n = 0) => `${plain(v, n)}\u00a0${u}`, years = (T) => (T < 1 ? unit(T * 365.25, "тәулік") : unit(T, "жыл", T < 10 ? 1 : 0)), wrap = (v, n) => ((v % n) + n) % n;
let world, clock = 0, beat = 0, fly = null;
const km = (R) => `${String(Math.round(R * 127.42) * 100).replace(/(\d)(?=(\d{3})+$)/g, "$1\u00a0")}\u00a0км`;
const host = () => { const [x, y] = S.guest; if (Math.abs(y - ROW_Y) > 1.1) return ""; let best = "", gap = 1e9; for (const k of KEYS) { const d = Math.hypot(x - ROW[k], y - ROW_Y) - PLANETS[k][3] * UNIT; if (d < 0.1 && d < gap) { gap = d; best = k; } } return best; };
const tell = {
  system() { const [name, a, T, , fact] = PLANETS[S.chosen]; ui.law([[name, "", GOLD]], [["қашықтық", unit(a, "а.б.", a < 10 ? 2 : 0), BLUE], "", ["жылы", years(T), RED]]); return [`${name}: Күннен ${KEYS.indexOf(S.chosen) + 1}-планета`, fact, GREEN]; },
  oval() { const [x, y] = ellipse(S.M, S.e), r = Math.hypot(x, y); ui.law([["S₁", "бір ай", RED], "=", ["S₂", "бір ай", BLUE]], [["r", unit(r, "а.б.", 2), BLUE], "", ["v", unit(orbitSpeed(r), "км/с", 1), RED]]); return S.e < 0.03 ? ["Орбита дерлік шеңбер", "Жылдамдық өзгермейді. Жердің орбитасы осыған жақын.", BLUE] : r < 1 - S.e * 0.6 ? ["Күнге жақын: ең жылдам", "Қысқа да жалпақ сектор. Ауданы бәрібір басқалармен тең.", RED] : r > 1 + S.e * 0.6 ? ["Күннен алыс: ең баяу", "Ұзын да жіңішке сектор. Ауданы бәрібір тең.", BLUE] : ["Тең уақытта тең аудан", "Планета Күнге жақындаса жылдамдайды, алыстаса баяулайды.", GREEN]; },
  third() { const T = period(S.a), near = KEYS.find((k) => Math.abs(PLANETS[k][1] - S.a) < 0.03), dwarf = Math.abs(CERES - S.a) < 0.02; ui.law([["T²", plain(T * T, 2), RED], "=", ["a³", plain(S.a ** 3, 2), BLUE]], [["a", unit(S.a, "а.б.", 2), BLUE], "", ["T", years(T), RED]]); return [dwarf ? "Бұл – ергежейлі планета Церера" : near ? `Бұл – ${PLANETS[near][0]} орбитасы` : S.a < 1 ? "Жерден жылдам айналады" : "Жерден баяу айналады", S.a < 0.97 ? "Күнге жақын планетаның жолы қысқа әрі жылдамдығы үлкен." : S.a > 1.03 ? "Алыс планетаның жолы ұзын, өзі де баяу ұшады. Сондықтан жылы ұзақ." : "Бір айналымы дәл бір жыл.", GREEN]; },
  sizes() { const k = host(); if (!k || k === "earth") { ui.law([["Жердің диаметрі", km(1), BLUE]]); return ["Планеталар бір масштабта тұр", "Сол жақта – Күннің шеті ғана. Жерді ұстап, басқа планетаға апар.", BLUE]; } const [name, , , R] = PLANETS[k], big = R > 1; ui.law([[name, km(R), RED], "=", ["Жер", km(1), BLUE], "·", [plain(R, R < 10 ? 1 : 0), "", INK]]); return big ? [`${name} Жерден ${plain(R, R < 10 ? 1 : 0)} есе үлкен`, `Қатарынан ${Math.round(R)} Жер сияды.`, GREEN] : [`${name} Жерден кіші`, `Диаметрі Жердікінің ${Math.round(R * 100)}\u00a0%-ы.`, GREEN]; },
  star() { const i = layerAt(S.r), T = heatAt(S.r); ui.law([["T", T > 0.1 ? unit(T, "млн °C", 1) : `≈ ${unit(Math.round(T * 1e4) * 100, "°C")}`, RED]], [["ортасынан", `${Math.round(S.r * 100)}\u00a0% радиус`, BLUE]]); return [LAYERS[i][0], ["Мұнда сутегі ядролары қосылып, гелий түзіледі. Күннің бүкіл энергиясы осыдан.", "Энергия сәуле болып өтеді. Сыртқа шығуына жүз мыңдаған жыл кетеді.", "Ыстық газ көтеріліп, суығы төмен түседі: қайнап жатқан су сияқты.", "Біз көретін жарық бет. Қара дақтар – салқындау жерлер.", "Өте сирек, бірақ қайтадан ыстық. Толық тұтылуда ғана көрінеді."][i], [RED, GOLD, GOLD, GREEN, BLUE][i]]; },
};
const chapters = [
  { id: "system", name: "Сегіз планета", enter: () => world.show("system"), controls: [{ kind: "push", id: "flow", items: { play: [() => (S.run ? "Уақытты тоқтату" : "Уақытты жүргізу"), () => { S.run = !S.run; }] } }, { kind: "range", id: "elapsed", label: "Өткен уақыт", min: 0, max: SPAN * 10, step: 1, jump: 10, get: () => Math.round(wrap(S.years, SPAN) * 10), set: (v) => { S.years = v / 10; }, show: (v) => unit(v / 10, "жыл", 1) }],
    async auto(a) { S.run = true; S.years = 0; for (const k of KEYS) { S.chosen = k; sound.lap(520 + KEYS.indexOf(k) * 60); ui.refresh(); await a.wait(3); } } },
  { id: "oval", name: "Тең аудандар заңы", enter: () => world.show("oval"), controls: [{ kind: "range", id: "stretch", label: "Орбитаның созылуы", min: 0, max: 70, step: 1, jump: 5, get: () => Math.round(S.e * 100), set: (v) => { S.e = v / 100; }, show: (v) => plain(v / 100, 2) }],
    async auto(a) { const to = (v, sec) => a.glide(S.e, v, sec, (e) => { S.e = e; }); S.e = 0; S.M = 0; ui.refresh(); await a.wait(5); await to(0.6, 3); await a.wait(14); await to(0.3, 2); await a.wait(3); } },
  { id: "third", name: "Жылдың ұзақтығы", enter: () => world.show("third"), controls: [{ kind: "push", id: "pick", items: { me: ["Меркурий", () => { fly = 0.387; }], ma: ["Марс", () => { fly = 1.524; }], ce: ["Церера", () => { fly = CERES; }] } }, { kind: "range", id: "axis", label: "Күнге дейінгі қашықтық", min: 39, max: 300, step: 1, jump: 10, get: () => Math.round(S.a * 100), set: (v) => { S.a = v / 100; fly = null; }, show: (v) => unit(v / 100, "а.б.", 2) }],
    async auto(a) { const to = (v, sec) => a.glide(S.a, v, sec, (x) => { S.a = x; }); fly = null; S.a = 1; S.turn = S.turnE; ui.refresh(); await a.wait(5); await to(0.387, 2); await a.wait(5); await to(1.524, 2.5); await a.wait(5); await to(CERES, 2.5); await a.wait(5); } },
  { id: "sizes", name: "Шын өлшемдері", enter: () => { S.guest = HOME; world.show("sizes"); }, controls: [{ kind: "push", id: "carry", items: { jp: ["Юпитерге", () => { fly = "jupiter"; }], sa: ["Сатурнға", () => { fly = "saturn"; }], mr: ["Марсқа", () => { fly = "mars"; }] } }],
    async auto(a) { const go = (k, sec) => { const [x, y] = S.guest, [p, q] = k ? spotFor(k) : HOME; return a.glide(0, 1, sec, (u) => { S.guest = [x + (p - x) * u, y + (q - y) * u]; }); }; fly = null; S.guest = HOME; ui.refresh(); await a.wait(5); for (const k of ["mars", "jupiter", "saturn", "neptune"]) { await go(k, 1.8); sound.lap(); await a.wait(3.4); } await go("", 2); } },
  { id: "star", name: "Күннің іші", enter: () => world.show("star"), controls: [{ kind: "range", id: "depth", label: "Ортасынан қашықтық", min: 0, max: 140, step: 1, jump: 10, get: () => Math.round(S.r * 100), set: (v) => { S.r = v / 100; }, show: (v) => `${v}\u00a0%` }],
    async auto(a) { S.r = 0.1; ui.refresh(); await a.wait(6); for (const r of [0.48, 0.85, 1, 1.3]) { await a.glide(S.r, r, 2.5, (v) => { S.r = v; }); await a.wait(4.5); } } },
];
const spotFor = (k) => [ROW[k], ROW_Y - PLANETS[k][3] * UNIT * 0.62];
const ui = createShow({
  id: "planets", sound, chapters,
  reset() { Object.assign(S, { years: 0, run: true, chosen: "earth", M: 0.6, e: 0.5, a: 1.52, turn: 0, turnE: 0, guest: HOME, r: 0.12, hold: "" }); fly = null; },
  grab: () => ({ system: () => ({ el: ui.spot(...world.planetAt(S.chosen), 0.25), round: true, text: "Кез келген планетаны ұстап, Күнді айналдыра жүргіз." }), oval: () => ({ el: ui.spot(...world.place(S.M, S.e), 0.05, 0.25), round: true, text: "Планетаны ұстап, орбита бойымен жүргіз." }), third: () => ({ el: ui.spot(...world.freeAt(), 0.25), round: true, text: "Қызыл планетаны ұстап, Күннен алыстат не жақындат." }), sizes: () => ({ el: ui.spot(...HOME, 1.05, 0.2), round: true, text: "Жерді ұстап, басқа планетаның үстіне апар." }), star: () => ({ el: ui.spot(...probeAt(S.r), 0.3), round: true, text: "Термометрді ұстап, Күннің ішінен сыртына қарай жылжыт." }) })[ui.F.chapter](),
});
const hand = {
  hover: (x, y) => { S.over = world.hand(x, y); return S.over ? "pointer" : "grab"; },
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); S.hold = what; S.over = ""; fly = null; if (PLANETS[what]) { S.chosen = what; S.run = false; S.last = turnOf(x, y, BALL_Y); } if (what === "guest") { const p = world.wall(x, y, 1.05); S.grab = [p[0] - S.guest[0], p[1] - S.guest[1]]; } if (what === "probe") S.grab = reach(x, y) - S.r; ui.refresh(); return true; },
  drag(x, y) { const h = S.hold; if (!h) return; if (PLANETS[h]) { const a = turnOf(x, y, BALL_Y); if (a !== null && S.last !== null) S.years += (wrap(a - S.last + Math.PI, 2 * Math.PI) - Math.PI) / 2 / Math.PI * PLANETS[h][2]; S.last = a; } if (h === "planet") { const [p, q] = world.wall(x, y, 0.05); let best = S.M, gap = 1e9; for (let i = 0; i < 240; i++) { const m = i / 240 * 2 * Math.PI, [u, v] = world.place(m, S.e), d = Math.hypot(u - p, v - q); if (d < gap) { gap = d; best = m; } } S.M = best; } if (h === "free") { const g = world.floor(x, y, LAW3[1]); if (g) { S.a = clamp(Math.hypot(g.x, g.z) / LAW3[2], A_MIN, A_MAX); S.turn = Math.atan2(-g.z, g.x); } } if (h === "guest") { const p = world.wall(x, y, 1.05); S.guest = [clamp(p[0] - S.grab[0], -2.6, 2.9), clamp(p[1] - S.grab[1], 0.5, 3)]; } if (h === "probe") S.r = clamp(reach(x, y) - S.grab, 0, 1.4); ui.refresh(); },
  up() { S.hold = ""; ui.refresh(); },
};
const turnOf = (x, y, h) => { const g = world.floor(x, y, h); return g ? Math.atan2(-g.z, g.x) : null; };
/* Экрандағы нүкте → қиманың оң қабырғасы бойындағы радиус */
const reach = (x, y) => { const [ax] = world.screen(...probeAt(0)), [bx] = world.screen(...probeAt(1)); return (x - ax) / (bx - ax); };
/* Көмек терезесі ашық тұрғанда планеталар тоқтайды: әйтпесе «Түсіндім» түймесі планетамен бірге қашады */
const helpOpen = () => { const c = document.querySelector(".coach"); return Boolean(c) && !c.hidden; };
function move(dt) {
  if (helpOpen()) return;
  const t = ui.F.chapter;
  if (t === "system" && S.run && !S.hold && !(S.over && !ui.F.auto)) S.years += dt * 0.35;
  if (t === "oval" && S.hold !== "planet") S.M = wrap(S.M + dt * 0.7, 2 * Math.PI);
  if (t === "third") { if (typeof fly === "number") { const d = fly - S.a, step = dt * 1.6; if (Math.abs(d) <= step) { S.a = fly; fly = null; } else S.a += Math.sign(d) * step; ui.refresh(); } const w = dt * 2 * Math.PI / 3, was = Math.floor(S.turnE / 2 / Math.PI); S.turnE += w; if (S.hold !== "free") S.turn += w / period(S.a); if (Math.floor(S.turnE / 2 / Math.PI) > was) sound.lap(880); }
  if (t === "sizes" && typeof fly === "string") { const [p, q] = spotFor(fly), [x, y] = S.guest, k = Math.min(1, dt * 4); S.guest = [x + (p - x) * k, y + (q - y) * k]; if (Math.hypot(p - x, q - y) < 0.01) { fly = null; sound.lap(); } }
  sound.roar(t === "star" ? 0.02 * (1 - clamp(S.r, 0, 1)) : 0);
}
function sync() { const M = S.M, [x, y] = ellipse(M, S.e), [p, q] = ellipse(M + 0.01, S.e), v = orbitSpeed(Math.hypot(x, y)) / 29.78 * 0.42, l = Math.hypot(p - x, q - y), T = heatAt(S.r); Object.assign(world.W, { years: S.years, chosen: S.chosen, M, e: S.e, vx: (p - x) / l * v, vy: (q - y) / l * v, a: S.a, turn: S.turn, turnE: S.turnE, guest: S.guest, host: host() === "earth" ? "" : host(), r: S.r, heat: T > 0.1 ? T.toFixed(1).replace(".", ",") : "0,0055", note: "температура, млн °C" }); }
function readings() {
  const t = ui.F.chapter, at = (...p) => world.screen(...p); if (t === "system" && S.run && ++beat % 8 === 0) ui.refresh(); const [title, text, tone] = tell[t](); ui.say(title, text, tone);
  if (t === "system") { const p = world.planetAt(S.chosen); ui.tag("nm", at(p[0], p[1] + 0.36, p[2]), PLANETS[S.chosen][0], RED); }
  if (t === "oval") { const e = S.e * OVAL[2]; ui.tag("sn", at(OVAL[0] + e, OVAL[1] - 0.3, 0.1), "Күн", GOLD); }
  if (t === "third") { const p = world.freeAt(); ui.tag("fr", at(p[0], p[1] + 0.27, p[2]), years(period(S.a)), RED); ui.tag("ea", at(Math.cos(S.turnE) * LAW3[2], LAW3[1] - 0.24, -Math.sin(S.turnE) * LAW3[2]), "Жер", BLUE); }
  if (t === "sizes") { for (const k of KEYS) { const up = [0, 0.27, 0.54, 0.81, 0, 0, 0, 0.27][KEYS.indexOf(k)]; ui.tag(`p${k}`, at(ROW[k], ROW_Y + PLANETS[k][3] * UNIT + 0.2 + up, 0), PLANETS[k][0], INK); } ui.tag("su", at(-2.72, 0.75, 0), "Күн", GOLD); }
  if (t === "star") { const names = [[0.12, "ядро"], [0.48, "сәулелік тасымал"], [0.85, "конвекция"]]; names.forEach(([r, n], i) => { const d = r * STAR_R * Math.SQRT1_2; ui.tag(`l${i}`, at(STAR[0] - d, STAR[1] + [0.42, -0.42, 0.42][i], d), n, INK); }); ui.tag("cr", at(STAR[0] + 1.05, STAR[1] + 1.15, 0), "тәж", RED); }
}
ui.start({ font: ["700 18px 'Geologica'"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); canvas.addEventListener("pointerleave", () => { S.over = ""; }); return world; }, tick(dt) { const g = ui.tick(dt); move(g); sync(); world.tick(g, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

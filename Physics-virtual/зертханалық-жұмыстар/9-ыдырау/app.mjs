import { ATOMS, CHAIN, PASS, alive, clamp, counts, left, lives } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { CORE, FILM_Y, LIFT, PATH_Y, PLATE_X, PLUCK, RAIL_B, RAIL_T, REACH, SRC_X, TUBE_X, T_MAX, createWorld } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const RED = "#a82a10", BLUE = "#164fae", GREEN = "#2f5a10", GOLD = "#735000", INK = "#23281a", sound = createSound();
const RAY = { alpha: ["α", RED], beta: ["β", BLUE], gamma: ["γ", GOLD] }, PLATE = { paper: "қағаз", alum: "алюминий, 5 мм", lead: "қорғасын, 5 см" };
const ISOTOPE = { iodine: ["Йод-131", 8, "күн"], cesium: ["Цезий-137", 30, "жыл"], carbon: ["Көміртек-14", 5730, "жыл"] };
const S = { B: 0, kind: "alpha", plate: "paper", lift: 1, aim: 1, flying: [], owe: 0, rate: 620, iso: "iodine", periods: 0, lives: lives(), run: false, k: 0, pull: null, fly: null, hold: "", grab: 0 };
const unit = (v, u, n = 0) => `${plain(v, n)}\u00a0${u}`, nuclide = (z, a, sym) => `<sup>${a}</sup><sub>${z}</sub>${sym}`, down = () => S.lift < 0.35;
let world, clock = 0;
const tell = {
  rays() { ui.law([["α", "+2e", RED], "", ["β", "–e", BLUE], "", ["γ", "заряды жоқ", GOLD]]); const b = S.B; if (Math.abs(b) < 0.03) return ["Өріс жоқ: үш сәуле бірге ұшады", "Магнитті қосып, оларды ажырат.", INK]; return [b > 0 ? "α солға, β оңға бұрылды" : "α оңға, β солға бұрылды", "Зарядтары қарама-қарсы. γ – жарық сияқты толқын, сондықтан бұрылмайды.", GREEN]; },
  shield() { const [s, c] = RAY[S.kind], pass = PASS[S.kind][S.plate], name = { paper: "Қағаз", alum: "Алюминий", lead: "Қорғасын" }[S.plate]; ui.law([["санауыш", unit(counts(S.kind, S.plate, down()), "рет/мин"), c]]); if (!down()) return [`${s}-сәуле санауышқа жетіп тұр`, "Бөгетті төмен түсіріп, жолын жап.", c]; return pass > 0.5 ? [`${name} ${s}-сәулені тоқтата алмады`, S.kind === "gamma" ? "γ-сәуле өте өтімді." : "β-бөлшек қағаздан оңай өтеді.", RED] : pass > 0 ? ["Қорғасын γ-сәулені қатты әлсіретті", "Түгел тоқтату үшін бұдан да қалың бөгет керек.", GREEN] : [`${name} ${s}-сәулені тоқтатты`, "Санауыш енді тек табиғи фонды сезеді.", GREEN]; },
  half() { const [name, T, u] = ISOTOPE[S.iso], n = alive(S.lives, S.periods), p = S.periods; ui.law([["N", `${n}`, GREEN], "≈", ["N₀", `${ATOMS}`, INK], "·", [`2<sup>–${plain(p, 1)}</sup>`, `${plain(left(1, p), 2)}`, RED]], [["уақыт", unit(p * T, u, T < 100 ? 1 : 0), BLUE], "", ["T", unit(T, u), INK]]); return p < 0.05 ? [`${name}: ${ATOMS} атом`, "Уақытты жылжыт та, қаншасы қалғанын көр.", INK] : p < 0.95 ? ["Атомдар кез келген сәтте ыдырайды", "Қайсысының кезегі келгенін ешкім білмейді.", BLUE] : [`${plain(p, Math.abs(p - Math.round(p)) < 0.05 ? 0 : 1)} период өтті: ${n} атом қалды`, "Әр период сайын қалғанының жартысы ыдырайды.", GREEN]; },
  chain() { const c = CHAIN[S.k], n = CHAIN[S.k + 1]; if (!n) { ui.law([[nuclide(c[2], c[3], c[0]), "тұрақты", GREEN]]); return ["Қорғасын-206: ыдырау бітті", "Уран 14 рет ыдырап, тұрақты қорғасынға айналды.", GREEN]; } const alpha = c[5] === "alpha"; ui.law([[nuclide(c[2], c[3], c[0]), c[4], INK], "→", [nuclide(n[2], n[3], n[0]), n[1].split("-")[0], GREEN], "+", alpha ? [nuclide(2, 4, "He"), "α", RED] : [nuclide("–1", 0, "e"), "β", BLUE]]); const Name = c[1][0].toUpperCase() + c[1].slice(1); return alpha ? [`${Name} α-бөлшек шығарады`, "Ядро 2 протон мен 2 нейтроннан айырылады.", RED] : [`${Name} β-бөлшек шығарады`, "Нейтрон протонға айналып, электрон ұшып шығады.", BLUE]; },
};
/* Ыдырау: бөлшек ұшады, ядро келесі элементке айналады */
function decay(from = PLUCK) { if (S.fly || S.k >= CHAIN.length - 1) return; const kind = CHAIN[S.k][5], d = Math.hypot(from[0] - CORE[0], from[1] - CORE[1]) || 1; S.fly = { kind, x: from[0], y: from[1], vx: (from[0] - CORE[0]) / d, vy: (from[1] - CORE[1]) / d, u: 0 }; S.k += 1; S.pull = null; sound.decay(kind === "alpha"); }
const chapters = [
  { id: "rays", name: "Үш сәуле", enter: () => world.show("rays"), controls: [{ kind: "range", id: "magnet", label: "Магнит өрісі", min: -100, max: 100, step: 5, jump: 10, get: () => Math.round(S.B * 100), set: (v) => { S.B = v / 100; }, show: (v) => `${v < 0 ? "–" : ""}${Math.abs(v)}\u00a0%` }],
    async auto(a) { const to = (v, sec) => a.glide(S.B, v, sec, (b) => { S.B = b; }); S.B = 0; await a.wait(4); await to(1, 5); await a.wait(6); await to(-1, 6); await a.wait(5); await to(0, 2); } },
  { id: "shield", name: "Не тоқтатады?", enter: () => { S.flying = []; world.show("shield"); }, controls: [{ kind: "choice", id: "kind", label: "Сәуле", options: { alpha: "α", beta: "β", gamma: "γ" }, get: () => S.kind, set: (v) => { S.kind = v; S.flying = []; } }, { kind: "choice", id: "slab", label: "Бөгет", options: { paper: "Қағаз", alum: "Алюминий", lead: "Қорғасын" }, get: () => S.plate, set: (v) => { S.plate = v; } }, { kind: "push", id: "lower", items: { go: [() => (S.aim ? "Бөгетті түсіру" : "Бөгетті көтеру"), () => { S.aim = S.aim ? 0 : 1; sound.plate(); }] } }],
    async auto(a) { const set = async (kind, plate, sec) => { S.aim = 1; if (kind !== S.kind) S.flying = []; S.kind = kind; S.plate = plate; ui.refresh(); await a.wait(1.8); S.aim = 0; sound.plate(); ui.refresh(); await a.wait(sec); }; await set("alpha", "paper", 4); await set("beta", "paper", 3); await set("beta", "alum", 4); await set("gamma", "alum", 3); await set("gamma", "lead", 4.5); } },
  { id: "half", name: "Жартылай ыдырау", enter: () => { S.run = false; world.show("half"); }, controls: [{ kind: "choice", id: "iso", label: "Изотоп", options: { iodine: "Йод-131", cesium: "Цезий-137", carbon: "C-14" }, get: () => S.iso, set: (v) => { S.iso = v; S.periods = 0; S.lives = lives(); } }, { kind: "range", id: "clock", label: "Өткен уақыт", min: 0, max: 50, step: 1, jump: 5, get: () => Math.round(S.periods * 10), set: (v) => { S.periods = v / 10; }, show: (v) => `${plain(v / 10, 1)}\u00a0T` }],
    async auto(a) { const to = (v, sec) => a.glide(S.periods, v, sec, (p) => { S.periods = p; }); S.periods = 0; S.lives = lives(); await a.wait(2.5); await to(1, 4); await a.wait(3); await to(2, 3); await a.wait(3); await to(3, 2); await a.wait(2); await to(5, 2.5); await a.wait(2); } },
  { id: "chain", name: "Уран неге айналады?", enter: () => { S.fly = S.pull = null; world.show("chain"); }, controls: [{ kind: "push", id: "step", items: { next: [() => (S.k >= CHAIN.length - 1 ? "Ыдырау бітті" : "Ыдырату"), () => decay()], over: ["Ураннан бастау", () => { S.k = 0; S.fly = null; }] } }],
    async auto(a) { S.k = 0; S.fly = null; ui.refresh(); await a.wait(3.5); for (let i = 0; i < CHAIN.length - 1; i++) { decay(); ui.refresh(); await a.wait(i < 3 ? 3.5 : 1.3); } await a.wait(2); } },
];
const ui = createShow({
  id: "decay", sound, chapters,
  reset() { Object.assign(S, { B: 0, kind: "alpha", plate: "paper", lift: 1, aim: 1, flying: [], owe: 0, rate: 620, iso: "iodine", periods: 0, lives: lives(), k: 0, pull: null, fly: null, hold: "" }); },
  grab: () => ({ rays: () => ({ el: ui.spot(...world.at.field(S.B), 0.3), round: true, text: "Тұтқаны ұстап, магнит өрісін күшейт не бағытын ауыстыр." }), shield: () => ({ el: ui.spot(...world.at.plate(1), 0.45), round: true, text: "Бөгетті ұстап, сәуленің жолына төмен түсір." }), half: () => ({ el: ui.spot(...world.at.time(S.periods), 0.3), round: true, text: "Тұтқаны ұстап, уақытты алға жылжыт." }), chain: () => ({ el: ui.spot(...world.at.pluck(), 0.35), round: true, text: "Жарқыраған бөлшекті ұстап, ядродан жұлып ал." }) })[ui.F.chapter](),
});
const DEPTH = { field: RAIL_B[3], plate: 0, time: RAIL_T[3], pluck: 0.3 };
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what || (what === "pluck" && (S.fly || S.k >= CHAIN.length - 1))) return false; ui.hands(); S.hold = what; const p = world.wall(x, y, DEPTH[what]); S.grab = what === "field" ? p[0] - world.at.field(S.B)[0] : what === "time" ? p[0] - world.at.time(S.periods)[0] : what === "plate" ? p[1] - world.at.plate(S.lift)[1] : 0; if (what === "pluck") S.pull = [PLUCK[0], PLUCK[1]]; ui.refresh(); return true; },
  drag(x, y) { const h = S.hold, p = h && world.wall(x, y, DEPTH[h]); if (!p) return; if (h === "field") { const b = clamp((p[0] - S.grab - RAIL_B[0]) / RAIL_B[2], -1, 1); S.B = Math.abs(b) < 0.05 ? 0 : b; } if (h === "time") S.periods = clamp(((p[0] - S.grab - RAIL_T[0]) / 2 / RAIL_T[2] + 0.5) * T_MAX, 0, T_MAX); if (h === "plate") S.lift = S.aim = clamp((p[1] - S.grab - PATH_Y) / LIFT, 0, 1); if (h === "pluck" && S.pull) S.pull = [p[0], p[1]]; ui.refresh(); },
  up() { const h = S.hold; S.hold = ""; if (h === "plate") { S.aim = S.lift < 0.5 ? 0 : 1; sound.plate(); } if (h === "pluck" && S.pull) { if (Math.hypot(S.pull[0] - PLUCK[0], S.pull[1] - PLUCK[1]) > 0.25) decay(S.pull); else S.pull = null; } ui.refresh(); },
};
function move(dt) {
  const t = ui.F.chapter;
  if (t === "shield") {
    if (S.hold !== "plate") S.lift += (S.aim - S.lift) * Math.min(1, dt * 7); const shut = down(), stop = PLATE_X - (S.plate === "lead" ? 0.2 : 0.07), speed = { alpha: 1.1, beta: 2, gamma: 2.4 }[S.kind]; S.owe += dt * 11; while (S.owe > 1) { S.owe -= 1; S.flying.push({ x: SRC_X + 0.12, y: PATH_Y + (Math.random() - 0.5) * 0.16, z: (Math.random() - 0.5) * 0.16, met: false }); }
    S.flying = S.flying.filter((p) => { p.x += dt * speed; if (!p.met && p.x > stop) { p.met = true; if (shut && Math.random() > PASS[S.kind][S.plate]) return false; } if (p.x > TUBE_X) { sound.geiger(); return false; } return true; }); S.rate += (counts(S.kind, S.plate, shut) - S.rate) * Math.min(1, dt * 2.4);
  }
  if (S.fly) { S.fly.u += dt; const v = S.fly.kind === "alpha" ? 1.5 : 2.6; S.fly.x += S.fly.vx * v * dt; S.fly.y += S.fly.vy * v * dt; if (S.fly.u > 1.3) S.fly = null; }
}
function sync() { Object.assign(world.W, { B: S.B, kind: S.kind, plate: S.plate, lift: S.lift, flying: S.flying, rate: S.rate, periods: S.periods, lives: S.lives, k: S.k, hold: S.pull, fly: S.fly }); }
function readings() {
  const t = ui.F.chapter, at = (...p) => world.screen(...p), [title, text, tone] = tell[t](); ui.say(title, text, tone);
  if (t === "rays") { const b = S.B, off = (r) => (Math.abs(b) < 0.03 ? 0 : Math.sign(b) * (r / Math.abs(b) - Math.sqrt((r / Math.abs(b)) ** 2 - REACH ** 2))), far = Math.abs(b) > 0.3; ui.tag("ta", at(far ? -off(6) : -0.35, FILM_Y - 0.2 - (far ? 0.12 : 0), 0.2), "α", RED); ui.tag("tb", at(far ? off(2.3) + 0.25 * Math.sign(b) : 0.35, FILM_Y - 0.2, 0.2), "β", BLUE); ui.tag("tg", at(0.16 * (far ? Math.sign(b) || 1 : 0), FILM_Y - 0.2, 0.2), "γ", GOLD); ui.tag("mg", at(1.3, 1.45, -0.4), "магнит полюсі", INK); }
  if (t === "shield") { ui.tag("pl", at(PLATE_X, 2.98, 0), PLATE[S.plate], INK); ui.tag("gm", at(TUBE_X + 0.5, PATH_Y - 0.62, 0.3), "Гейгер санауышы", INK); }
  if (t === "chain") { const c = CHAIN[S.k]; ui.tag("nm", at(CORE[0], 2.72, 0), c[1], INK); }
}
ui.start({ font: ["700 18px 'Fira Sans'"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const g = ui.tick(dt); move(g); sync(); world.tick(g, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

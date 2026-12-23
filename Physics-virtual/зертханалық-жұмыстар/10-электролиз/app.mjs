import { METAL, clamp, equivalent, gas, glow, mass } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { DISH, FULL, MATCH, RAIL, SPOON_DOWN, SPOON_UP, TUBES, createWorld } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const RED = "#a32a12", BLUE = "#1d5690", GREEN = "#14603f", GOLD = "#7a4300", PLUM = "#6a2a6e", sound = createSound(), MOST = 4, HOME = [DISH[0] - 0.1, 0.95], OVER = [0.3, 2.35], MINUTE = 60, LIMIT = 30 * 60, GAS_SPEED = 20, ENOUGH = 8;
const S = { stuff: "salt", spoons: 0, sx: HOME[0], sy: HOME[1], spill: 0, scoop: 0, y: SPOON_UP, way: 1, amp: 3, coat: 0, metal: "cu", on: false, m: 0, t: 0, h2: 0, o2: 0, mx: MATCH[0], my: MATCH[1], pop: 0, flare: 0, trip: null, was: [0, 0], linger: 0, tested: "", hold: "", grab: [0, 0], moved: false };
let world, clock = 0;
const amp = (v) => `${plain(v, 0)}\u00a0А`, ml = (v) => `${plain(v, 0)}\u00a0мл`, wet = () => S.y < 2.2, plating = () => (wet() ? S.amp : 0), addSpoon = () => { if (!S.scoop && S.spoons < MOST) S.scoop = 2.4; }, wash = (stuff = S.stuff) => Object.assign(S, { stuff, spoons: 0, scoop: 0, spill: 0, sx: HOME[0], sy: HOME[1] }), dip = (v) => { S.y = v ? SPOON_DOWN : SPOON_UP; sound.dip(); ui.refresh(); }, run = (v) => { S.on = v; sound.click(); ui.refresh(); };
const light = (tube) => { const id = tube ? "o2" : "h2"; if (S[id] < ENOUGH) return; S.tested = id; if (tube) { S.flare = 1; sound.flare(); } else { S.pop = 1; sound.pop(); } S[id] = 0; ui.refresh(); }, carry = (tube) => { S.trip = { tube, t: 0 }; };
const tell = {
  ions() {
    ui.law(); if (!S.spoons) return ["Таза су токты өткізбейді дерлік", `Қасықпен ${S.stuff === "salt" ? "тұзды" : "қантты"} алып, суға сеп.`]; if (S.stuff === "sugar") return ["Қант еріді, бірақ шам жанбайды", "Қант молекулалары зарядсыз, сондықтан токты тасымайды.", BLUE];
    return ["Тұз иондарға ыдырады, шам жанды", "Оң иондар минуске, теріс иондар плюске қарай жүзеді. Осы – сұйықтағы ток.", GREEN];
  },
  plating() {
    ui.law(); if (!wet()) return S.coat > 0.5 ? ["Қасық мыспен қапталды!", "Мыс жұқа қабат болып қонды.", GOLD] : ["Қасық ауада тұр", "Оны ұстап, көк ерітіндіге батыр."]; if (S.way > 0) return S.coat > 0.98 ? ["Қасық толық қапталды", "Енді оны көтеріп қара.", GOLD] : ["Мыс қасыққа қонып жатыр", "Оң мыс иондары минусқа, яғни қасыққа барады. Сол жақтағы мыс табақ жұқарады.", GREEN];
    return S.coat < 0.02 ? ["Қасықта мыс қалмады", "Полюстерді қайта ауыстырсаң, мыс қайтадан қонады.", BLUE] : ["Мыс қасықтан кетіп жатыр", "Полюстер ауысты: енді мыс табаққа қайтады.", RED];
  },
  faraday() {
    ui.law([["m", `${plain(S.m, 2)}\u00a0г`, PLUM], "=", ["k", `${plain(equivalent(S.metal), 2)}\u00a0мг/Кл`, GOLD], "·", ["I", amp(S.amp), RED], "·", ["t", `${plain(Math.floor(S.t / 60) * 60, 0)}\u00a0с`, BLUE]]); if (S.t >= LIMIT) return [`30 минутта ${plain(S.m, 2)} г ${METAL[S.metal].name.toLowerCase()} бөлінді`, "Басқа металл не басқа ток таңдап, салыстырып көр.", GREEN];
    return S.on ? ["Пластина ауырлап барады", "Мұнда 1 секунд – 1 минут. Қызыл тұтқамен токты өзгертіп көр.", GREEN] : ["Ток қосылмаған", "«Токты қосу» батырмасын бас."];
  },
  water() {
    ui.law(); if (S.tested === "h2" && S.pop > 0.02) return ["Пақ! Бұл – сутек", "Сутек ауамен араласып, дыбыс шығарып жанады.", BLUE]; if (S.tested === "o2" && S.flare > 0.02) return ["От лап етті: бұл – оттек", "Оттекте зат жақсырақ жанады.", RED]; if (S.h2 >= FULL) return ["Сутек оттектен екі есе көп", "Су H₂O: екі сутек, бір оттек. Шырпыны ұстап, түтіктің аузына апар.", GREEN];
    return S.on ? ["Ток суды екі газға ыдыратып жатыр", "Минуста сутек, плюсте оттек бөлінеді.", GREEN] : Math.max(S.h2, S.o2) > ENOUGH ? ["Газ жиналды", "Шырпыны ұстап, түтіктің аузына апар.", GOLD] : ["Түтіктерде су тұр", "Токты қос: электродтардан көпіршік шығады."];
  },
};
const ampRange = (id, max) => ({ kind: "range", id, label: "Ток күші", min: 1, max, step: 1, jump: 2, get: () => S.amp, set: (v) => { S.amp = v; }, show: amp });
const chapters = [
  { id: "ions", name: "Ерітіндідегі иондар", enter: () => world.show("ions"), controls: [{ kind: "choice", id: "stuff", label: "Не ерітеміз", options: { salt: "Тұз", sugar: "Қант" }, get: () => S.stuff, set: (v) => wash(v) }, { kind: "push", id: "g1", items: { pinch: ["Бір қасық қосу", addSpoon], fresh: ["Суды ауыстыру", () => wash()] } }],
    async auto(a) { wash("sugar"); ui.refresh(); await a.wait(3); addSpoon(); await a.wait(7); wash("salt"); ui.refresh(); await a.wait(2.5); for (let i = 0; i < 3; i++) { addSpoon(); await a.wait(3); } await a.wait(6); } },
  { id: "plating", name: "Мыспен қаптау", enter: () => world.show("plating"), controls: [{ kind: "push", id: "g2", items: { sink: [() => (wet() ? "Қасықты көтеру" : "Қасықты батыру"), () => dip(!wet())] } }, ampRange("force", 5), { kind: "choice", id: "pole", label: "Қасық жалғанған полюс", options: { neg: "Минус", pos: "Плюс" }, get: () => (S.way > 0 ? "neg" : "pos"), set: (v) => { S.way = v === "neg" ? 1 : -1; sound.click(); } }],
    async auto(a) { Object.assign(S, { coat: 0, way: 1, amp: 5, y: SPOON_UP }); ui.refresh(); await a.wait(3); dip(true); await a.until(() => S.coat >= 1); await a.wait(1); dip(false); await a.wait(5); dip(true); await a.wait(1); S.way = -1; sound.click(); ui.refresh(); await a.until(() => S.coat <= 0); await a.wait(3); } },
  { id: "faraday", name: "Фарадей заңы", enter: () => world.show("faraday"), controls: [{ kind: "choice", id: "metal", label: "Бөлінетін металл", options: { cu: "Мыс", ag: "Күміс", ni: "Никель" }, get: () => S.metal, set: (v) => Object.assign(S, { metal: v, m: 0, t: 0 }) }, ampRange("power", 10), { kind: "push", id: "g3", items: { start: [() => (S.on ? "Токты тоқтату" : "Токты қосу"), () => { if (S.t >= LIMIT) Object.assign(S, { m: 0, t: 0 }); run(!S.on); }], clean: ["Нөлден бастау", () => Object.assign(S, { m: 0, t: 0 })] } }],
    async auto(a) { for (const [metal, I] of [["cu", 3], ["cu", 9], ["ag", 9]]) { Object.assign(S, { metal, amp: I, m: 0, t: 0, on: true }); ui.refresh(); await a.until(() => S.t >= 600); S.on = false; ui.refresh(); await a.wait(2.5); } } },
  { id: "water", name: "Суды ыдырату", enter: () => world.show("water"), controls: [{ kind: "push", id: "g4", items: { split: [() => (S.on ? "Токты тоқтату" : "Токты қосу"), () => { S.tested = ""; run(!S.on); }] } }, ampRange("rate", 5), { kind: "push", id: "g5", items: { testh: ["Сол түтікке шырпы", () => carry(0)], testo: ["Оң түтікке шырпы", () => carry(1)] } }],
    async auto(a) { Object.assign(S, { h2: 0, o2: 0, amp: 3, tested: "", on: false }); ui.refresh(); await a.wait(3); run(true); await a.until(() => S.h2 >= FULL); await a.wait(5); carry(0); await a.wait(6); carry(1); await a.wait(6); } },
];
const ui = createShow({
  id: "ions", sound, chapters,
  reset(id) { S.hold = ""; S.trip = null; if (id === "ions") wash("salt"); if (id === "plating") Object.assign(S, { y: SPOON_UP, way: 1, amp: 3, coat: 0 }); if (id === "faraday") Object.assign(S, { metal: "cu", amp: 5, on: true, m: 0, t: 0 }); if (id === "water") Object.assign(S, { h2: 0, o2: 0, amp: 3, on: false, tested: "", pop: 0, flare: 0, mx: MATCH[0], my: MATCH[1] }); },
  grab: () => ({ ions: () => ({ el: ui.spot(...world.at.scoop(), 0.45), round: true, text: "Қасықты ұстап, судың үстіне апар." }), plating: () => ({ el: ui.spot(...world.at.ladle(), 0.6), round: true, text: "Қасықты ұстап, ерітіндіге батыр." }), faraday: () => ({ el: ui.spot(...world.at.slide(), 0.35), round: true, text: "Қызыл тұтқаны ұстап жылжыт: ток күші өзгереді." }), water: () => ({ el: ui.spot(...world.at.match(), 0.45), round: true, text: "Газ жиналған соң, шырпыны ұстап, түтіктің аузына апар." }) })[ui.F.chapter](),
});
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); const [px, py] = world.wall(x, y); S.hold = what; S.moved = false; S.trip = null; if (what === "scoop") S.scoop = 0; S.grab = what === "scoop" ? [px - S.sx, py - S.sy] : what === "ladle" ? [px, py - S.y] : what === "slide" ? [px - (S.amp - 1) / 9 * (RAIL[1] - RAIL[0])] : [px - S.mx, py - S.my]; ui.refresh(); return true; },
  drag(x, y) {
    const [px, py] = world.wall(x, y), h = S.hold, g = S.grab; if (h === "scoop") { S.sx = clamp(px - g[0], -1.2, 2.6); S.sy = clamp(py - g[1], 0.8, 2.9); if (S.sx < 1.75) S.sy = Math.max(S.sy, 2.3); if (S.sx < 1.4 && !S.moved && S.spoons < MOST) { S.moved = true; S.spill = 1.2; sound.pour(); S.spoons += 1; } if (S.sx > 2) S.moved = false; }
    if (h === "ladle") { const was = wet(); S.y = clamp(py - g[1], SPOON_DOWN, SPOON_UP); if (wet() !== was) sound.dip(); } if (h === "slide") S.amp = clamp(Math.round(1 + (px - g[0]) / (RAIL[1] - RAIL[0]) * 9), 1, 10); if (h === "match") { S.mx = clamp(px - g[0], -1.8, 2.3); S.my = clamp(py - g[1], 0.9, 3.4); if (Math.abs(S.mx - TUBES[0]) < 1.05 && S.my < 3.15) S.my = Math.max(S.my, S.my > 2.2 ? 3.15 : S.my); } ui.refresh();
  },
  up() { const h = S.hold; S.hold = ""; if (h === "scoop") [S.sx, S.sy] = HOME; if (h === "ladle") S.y = S.y < 2.35 ? SPOON_DOWN : SPOON_UP; if (h === "match") [S.mx, S.my] = MATCH; ui.refresh(); },
};
function move(dt) {
  if (!dt) return; const t = ui.F.chapter; S.spill = Math.max(0, S.spill - dt); S.pop = Math.max(0, S.pop - dt * 0.4); S.flare = Math.max(0, S.flare - dt * 0.35);
  if (t === "ions" && S.scoop > 0) { const was = S.scoop; S.scoop = Math.max(0, S.scoop - dt); [S.sx, S.sy] = S.scoop > 0.5 ? OVER : HOME; if (was > 1.7 && S.scoop <= 1.7) { S.spill = 1.1; S.spoons = Math.min(MOST, S.spoons + 1); sound.pour(); } }
  if (t === "plating") S.coat = clamp(S.coat + S.way * plating() * dt * 0.028, 0, 1); if (t === "faraday" && S.on) { const d = Math.min(dt * MINUTE, LIMIT - S.t); S.t += d; S.m += mass(S.metal, S.amp, d); if (S.t >= LIMIT) { S.on = false; ui.refresh(); } }
  if (t === "water") { if (S.on) { S.h2 += gas(S.amp, dt * GAS_SPEED, 2); S.o2 += gas(S.amp, dt * GAS_SPEED, 4); if (S.h2 >= FULL) { S.h2 = FULL; S.on = false; ui.refresh(); } } if (S.hold === "match") { const near = TUBES.findIndex((tx) => Math.hypot(S.mx - tx, S.my - 3.2) < 0.38); const still = Math.hypot(S.mx - S.was[0], S.my - S.was[1]) < 0.02; S.linger = near >= 0 && still ? S.linger + dt : 0; S.was = [S.mx, S.my]; if (S.linger > 0.3) light(near); } if (S.trip) { S.trip.t += dt; const k = S.trip; if (k.t < 0.6) [S.mx, S.my] = [k.tube ? 1.4 : 0, 3.6]; else if (k.t < 2.6) { [S.mx, S.my] = [TUBES[k.tube], 3.25]; if (k.t > 1 && !k.lit) { k.lit = true; light(k.tube); } } else { [S.mx, S.my] = MATCH; S.trip = null; } } }
}
const sync = () => { const p = ui.F.chapter === "plating"; Object.assign(world.W, { stuff: S.stuff, spoons: S.spoons, bright: glow(S.stuff, S.spoons), sx: S.sx, sy: S.sy, spill: S.spill, y: S.y, coat: S.coat, I: p ? plating() : S.amp, way: S.way, metal: S.metal, m: S.m, t: S.t, amp: S.amp, on: S.on, h2: S.h2, o2: S.o2, mx: S.mx, my: S.my, pop: S.pop, flare: S.flare }); };
function readings() {
  const t = ui.F.chapter, at = (...p) => world.screen(...p), [title, text, tone] = tell[t](); ui.say(title, text, tone);
  if (t === "ions") { const salt = S.stuff === "salt" && S.spoons; ui.tag("na", at(-0.8, 0.02, 0.8), salt ? "натрий ионы, +" : "", RED); ui.tag("cl", at(0.8, 0.02, 0.8), salt ? "хлор ионы, −" : "", GREEN); }
  if (t === "plating") { ui.tag("an", at(-1.4, 0.02, 0.8), "мыс табақ", GOLD); ui.tag("io", at(0.4, 0.02, 0.8), "қызғылт сары – мыс ионы", RED); }
  if (t === "faraday") ui.tag("pl", at(2.45, 1.3, 0.3), `${METAL[S.metal].name.toLowerCase()} қабаты`, GOLD);
  if (t === "water") { ui.tag("hh", at(TUBES[0] - 0.75, 2.75, 0), `сутек ${ml(S.h2)}`, BLUE); ui.tag("oo", at(TUBES[1] + 0.8, 2.75, 0), `оттек ${ml(S.o2)}`, RED); }
}
ui.start({ font: ["700 18px 'TikTok Sans'"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const g = ui.tick(dt); move(g); sync(); world.tick(dt, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

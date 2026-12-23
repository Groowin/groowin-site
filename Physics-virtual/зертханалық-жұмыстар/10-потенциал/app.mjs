import { DROP_M, DROP_Q, G, balance, clamp, evenField, flux, inside, potential, work } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { CM, FLOOR_PLATE, HUB, MARKS, RISE, TILT, UNIT, createWorld, landAt } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const RED = "#a82212", BLUE = "#164f94", GREEN = "#17693a", PLUM = "#8a1350", BROWN = "#6b3a0c", sound = createSound();
const CORE = () => [{ x: 0, y: 0, q: 2 }, { x: 0.23, y: 0.02, q: 0 }], HILLS = () => [{ x: -0.12, y: 0, q: 2 }, { x: 0.12, y: 0, q: -2 }], RIDGE = [{ x: 0, y: 0.03, q: 2 }, { x: 0.12, y: -0.12, q: -1 }], LANES = { short: "Төте", over: "Төбемен", long: "Айналып" };
const S = { r: 0.12, core: CORE(), hills: HILLS(), flag: [0, 0.1], rover: [...MARKS.a], trail: [[...MARKS.a]], len: 0, run: null, volts: 0, d: 1, drop: 0.2, hold: "", grab: 0 };
let world, clock = 0, sums = 0;
const nc = (v) => `${v < 0 ? "−" : ""}${Math.abs(v)}\u00a0нКл`, volt = (v) => `${plain(v, 0).replace("-", "−").replace(/^−0$/, "0")}\u00a0В`, tint = (q) => q > 0 ? RED : q < 0 ? BLUE : "#5b5b5b", cm = (v, d = 0) => `${plain(v, d)}\u00a0см`, hillsNow = () => ui.F.chapter === "route" ? RIDGE : S.hills, at2 = (p) => potential(hillsNow(), ...p), home = () => Object.assign(S, { rover: [...MARKS.a], trail: [[...MARKS.a]], len: 0, run: null }), arrived = () => Math.hypot(S.rover[0] - MARKS.b[0], S.rover[1] - MARKS.b[1]) < 0.02;
const step = (p) => { const l = S.trail.at(-1), d = Math.hypot(p[0] - l[0], p[1] - l[1]); S.len += Math.hypot(p[0] - S.rover[0], p[1] - S.rover[1]); S.rover = p; if (d > 0.006) S.trail = [...S.trail, p].slice(-420); }, ways = { short: (k) => [MARKS.a[0] + (MARKS.b[0] - MARKS.a[0]) * k, MARKS.a[1] + (MARKS.b[1] - MARKS.a[1]) * k + Math.sin(k * Math.PI) * 0.03], over: (k) => [MARKS.a[0] + (MARKS.b[0] - MARKS.a[0]) * k, MARKS.a[1] + (MARKS.b[1] - MARKS.a[1]) * k - Math.sin(k * Math.PI) * 0.05], long: (k) => [-0.2 + 0.4 * k + Math.sin(k * Math.PI * 2) * -0.06, MARKS.a[1] + (MARKS.b[1] - MARKS.a[1]) * k - Math.sin(k * Math.PI) * 0.25] }, go = (lane) => { home(); S.run = { lane, k: 0 }; ui.refresh(); }, preset = (a, b) => { S.hills = [{ x: -0.12, y: 0, q: a }, { x: 0.12, y: 0, q: b }]; };
const upForce = () => DROP_Q * evenField(S.volts, S.d / 100) / (DROP_M * G);
const tell = {
  gauss() {
    const q = inside(S.core, S.r).reduce((s, c) => s + c.q, 0), out = S.core.some((c) => c.q && Math.hypot(c.x, c.y) >= S.r), f = flux(S.core, S.r); ui.law([["Φ", `${plain(f, 0).replace("-", "−")}\u00a0В·м`, PLUM], "=", { over: [["q", `ішінде ${nc(q)}`, tint(q)]], under: [["ε₀", "", BROWN]] }]);
    if (!q && out) return ["Ағын нөлге тең", "Сырттағы зарядтың сызықтары бір жағынан кіріп, екінші жағынан шығып кетеді.", BLUE];
    if (!q) return ["Ішіндегі зарядтардың қосындысы нөл", "Неше сызық шықса, сонша сызық кіреді.", BLUE];
    return [q > 0 ? "Сызықтар беттен сыртқа шығады" : "Сызықтар бетке кіреді", "Беттің өлшемі маңызды емес. Ағын тек ішіндегі зарядқа байланысты. Зарядты ұстап, сыртқа шығарып көр.", q > 0 ? GREEN : PLUM];
  },
  land() {
    const v = at2(S.flag); ui.law(); if (Math.abs(v) < 12) return ["Жалауша нөл деңгейде", "Мұнда оң және теріс зарядтардың әсері теңеседі. Жалаушаны ұстап, төбеге көтер."];
    return v > 0 ? ["Оң заряд – төбе", "Биіктік потенциалды көрсетеді. Қоңыр сызықта потенциал бірдей: бұл – эквипотенциал сызық.", RED] : ["Теріс заряд – шұңқыр", "Оң сынақ заряд төбеден шұңқырға қарай сырғиды.", BLUE];
  },
  route() {
    const a = at2(MARKS.a), v = at2(S.rover); ui.law([["A", `${plain(work(1, a, v), 0).replace("-", "−").replace(/^−0$/, "0")}\u00a0нДж`, PLUM], "=", "q", "·", "(", ["φ₁", volt(a), GREEN], "−", ["φ₂", volt(v), RED], ")"]);
    if (arrived()) return [`B нүктесі. Жүрген жолың ${cm(S.len * 100)}`, "Басқа жолмен жүріп көр: жол ұзарса да, жұмыс өзгермейді.", GREEN];
    if (S.len < 0.01) return ["Сары зарядты A-дан B-ға апар", "Қалаған жолыңмен жүргіз."]; return ["Өріс жұмысы өзгеріп жатыр", "Төбеге шыққанда теріс, түскенде оң жұмыс істеледі.", BLUE];
  },
  drop() {
    const n = upForce(); ui.law([["E", `${plain(S.volts / S.d / 10, 1)}\u00a0кВ/м`, PLUM], "=", { over: [["U", volt(S.volts), RED]], under: [["d", cm(S.d, 1), BROWN]] }]);
    if (S.volts < 5) return ["Кернеу жоқ: май тамшысы түсіп кетеді", "Кернеуді арттыр немесе жоғарғы пластинаны ұстап, жақындат."];
    if (Math.abs(n - 1) < 0.035) return ["Тамшы ауада қалқып тұр", "Электр күші тамшының салмағына тең. Электронның заряды осылай өлшенген.", GREEN];
    return n < 1 ? ["Өріс әлсіз, тамшы түсіп барады", "Кернеуді арттыр немесе пластиналарды жақындат.", RED] : ["Өріс күшті, тамшы көтеріліп барады", "Теріс тамшыны жоғарғы оң пластина тартады.", BLUE];
  },
};
const chapters = [
  { id: "gauss", name: "Гаусс теоремасы", enter: () => world.show("gauss"), controls: [{ kind: "range", id: "qa", label: "Бірінші заряд", min: -4, max: 4, step: 1, jump: 1, get: () => S.core[0].q, set: (v) => { S.core = [{ ...S.core[0], q: v }, S.core[1]]; }, show: nc }, { kind: "range", id: "qb", label: "Екінші заряд", min: -4, max: 4, step: 1, jump: 1, get: () => S.core[1].q, set: (v) => { S.core = [S.core[0], { ...S.core[1], q: v }]; }, show: nc }, { kind: "range", id: "rad", label: "Беттің радиусы", min: 0.06, max: 0.2, step: 0.01, jump: 0.04, get: () => S.r, set: (v) => { S.r = v; }, show: (v) => cm(v * 100) }],
    async auto(a) { S.core = CORE(); S.r = 0.12; ui.refresh(); await a.wait(4); await a.glide(0.12, 0.2, 2, (v) => { S.r = v; }); await a.wait(2); await a.glide(0.2, 0.1, 2, (v) => { S.r = v; }); await a.wait(2); await a.glide(0, 0.17, 4, (v) => { S.core = [{ ...S.core[0], x: v }, S.core[1]]; }); await a.wait(5); S.core = [{ x: -0.04, y: 0, q: 2 }, { x: 0.04, y: 0, q: -2 }]; ui.refresh(); await a.wait(6); } },
  { id: "land", name: "Потенциал бедері", enter: () => world.show("land"), controls: [{ kind: "range", id: "ha", label: "Сол жақ заряд", min: -2, max: 2, step: 1, jump: 1, get: () => S.hills[0].q, set: (v) => { S.hills = [{ ...S.hills[0], q: v }, S.hills[1]]; }, show: nc }, { kind: "range", id: "hb", label: "Оң жақ заряд", min: -2, max: 2, step: 1, jump: 1, get: () => S.hills[1].q, set: (v) => { S.hills = [S.hills[0], { ...S.hills[1], q: v }]; }, show: nc }, { kind: "push", id: "g1", items: { back: ["Орнына қайтару", () => { S.hills = HILLS(); S.flag = [0, 0.1]; }] } }],
    async auto(a) { S.hills = HILLS(); S.flag = [0, 0.1]; ui.refresh(); await a.wait(3); await a.glide(0, 1, 4, (k) => { S.flag = [-0.1 * k, 0.1 - 0.06 * k]; }); await a.wait(3.5); await a.glide(0, 1, 5, (k) => { S.flag = [-0.1 + 0.2 * k, 0.04]; }); await a.wait(4); preset(2, 2); ui.refresh(); await a.wait(3); await a.glide(0.12, 0.03, 4, (x) => { S.hills = [{ ...S.hills[0], x: -x }, { ...S.hills[1], x }]; }); await a.wait(4); } },
  { id: "route", name: "Өрістің жұмысы", enter: () => world.show("route"), controls: [{ kind: "push", id: "g2", items: Object.fromEntries(Object.entries(LANES).map(([k, n]) => [k, [n, () => go(k)]])) }, { kind: "push", id: "g3", items: { start: ["A нүктесіне қайтару", home] } }],
    async auto(a) { home(); ui.refresh(); await a.wait(3); for (const k of ["short", "over", "long"]) { go(k); await a.until(() => !S.run); await a.wait(4); } } },
  { id: "drop", name: "Кернеу және өріс", enter: () => world.show("drop"), controls: [{ kind: "range", id: "volts", label: "Кернеу U", min: 0, max: 1000, step: 10, jump: 100, get: () => S.volts, set: (v) => { S.volts = v; }, show: volt }, { kind: "range", id: "gap", label: "Пластиналардың арасы d", min: 0.5, max: 2, step: 0.1, jump: 0.5, get: () => S.d, set: (v) => { S.d = v; }, show: (v) => cm(v, 1) }, { kind: "push", id: "g4", items: { fresh: ["Жаңа тамшы", () => { S.drop = 0.9; }], hover: ["Тамшыны қалқыту", () => { S.volts = Math.round(balance(S.d / 100)); if (S.drop < 0.1 || S.drop > 0.9) S.drop = 0.5; }] } }],
    async auto(a) { Object.assign(S, { volts: 0, d: 1, drop: 0.95 }); ui.refresh(); await a.wait(3.5); S.drop = 0.45; await a.glide(0, 490, 2, (v) => { S.volts = v; }); S.volts = 490; await a.wait(5); await a.glide(1, 0.8, 1.5, (v) => { S.d = v; }); await a.wait(3.5); await a.glide(0.8, 1.5, 2, (v) => { S.d = v; }); await a.wait(4); S.volts = Math.round(balance(0.015)); S.drop = 0.5; ui.refresh(); await a.wait(5); } },
];
const ui = createShow({
  id: "potential", sound, chapters,
  reset(id) { S.hold = ""; if (id === "gauss") Object.assign(S, { core: CORE(), r: 0.12 }); if (id === "land") Object.assign(S, { hills: HILLS(), flag: [0, 0.1] }); if (id === "route") home(); if (id === "drop") Object.assign(S, { volts: 0, d: 1, drop: 0.9 }); },
  grab: () => ({ gauss: () => ({ el: ui.spot(...world.at.core(), 0.3), round: true, text: "Зарядты ұстап, шардан сыртқа шығар." }), land: () => ({ el: ui.spot(...world.at.gauge(), 0.42), round: true, text: "Жалаушаны ұстап, бедер үстімен жүргіз. Зарядтар да жылжиды." }), route: () => ({ el: ui.spot(...world.at.rover(), 0.32), round: true, text: "Сары зарядты ұстап, B жалаушасына апар." }), drop: () => ({ el: ui.spot(...world.at.slab(), 0.45), round: true, text: "Жоғарғы пластинаны ұстап, жоғары-төмен жылжыт." }) })[ui.F.chapter](),
});
const flat = (px, py, [a, b, h]) => { const y = clamp((py - b) * TILT / UNIT, -0.19, 0.19); return [clamp((px - a) / UNIT, -0.285, 0.285), y, h]; };
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); const [px, py] = world.wall(x, y), i = Number(what.at(-1)), from = (p) => [px - p[0] * UNIT, py - p[1] * UNIT / TILT]; S.hold = what; S.run = null; if (what === "rover" && arrived()) home(); S.grab = what.startsWith("core") ? [px - S.core[i].x * UNIT, py - S.core[i].y * UNIT] : what.startsWith("peak") ? from([S.hills[i].x, S.hills[i].y]) : what === "gauge" ? from(S.flag) : what === "rover" ? from(S.rover) : [py - S.d * CM]; ui.refresh(); return true; },
  drag(x, y) {
    const [px, py] = world.wall(x, y), h = S.hold, i = Number(h.at(-1)), g = S.grab;
    if (h.startsWith("core")) { const was = Math.hypot(S.core[i].x, S.core[i].y) < S.r, n = { ...S.core[i], x: clamp((px - g[0]) / UNIT, -0.26, 0.26), y: clamp((py - g[1]) / UNIT, -0.19, 0.19) }; S.core = S.core.map((c, k) => (k === i ? n : c)); if (was !== Math.hypot(n.x, n.y) < S.r) sound.cross(); }
    const [a, b] = flat(px, py, g); if (h.startsWith("peak")) S.hills = S.hills.map((c, k) => (k === i ? { ...c, x: a, y: b } : c)); if (h === "gauge") S.flag = [a, b]; if (h === "rover") { step([a, b]); if (arrived() && !S.done) { S.done = true; sound.land(); } if (!arrived()) S.done = false; }
    if (h === "slab") S.d = clamp((py - g[0]) / CM, 0.5, 2); ui.refresh();
  },
  up() { S.hold = ""; ui.refresh(); },
};
function move(dt) {
  if (!dt) return; const t = ui.F.chapter;
  if (t === "route" && S.run) { const r = S.run; r.k = Math.min(1, r.k + dt / (r.lane === "long" ? 5 : 3.5)); step(ways[r.lane](r.k)); sums -= dt; if (sums < 0) { sums = 0.25; sound.glide(); } if (r.k >= 1) { S.run = null; sound.land(); ui.refresh(); } }
  if (t === "drop") { const a = upForce() - 1, was = S.drop; S.drop = clamp(S.drop + (Math.abs(a) < 0.035 ? 0 : clamp(a, -1, 1.5) * 0.3 / S.d) * dt, 0, 1); if (S.drop !== was && (S.drop === 0 || S.drop === 1)) sound.land(); }
}
const pushAll = () => Object.assign(world.W, { r: S.r, core: S.core, hills: hillsNow(), flag: S.flag, rover: S.rover, trail: S.trail, volts: S.volts, d: S.d, drop: S.drop, up: upForce() });
function readings() {
  const t = ui.F.chapter, at = (...p) => world.screen(...p), [title, text, tone] = tell[t](); ui.say(title, text, tone);
  if (t === "gauss") { S.core.forEach((c, i) => ui.tag(`q${i}`, at(HUB[0] + c.x * UNIT, HUB[1] + c.y * UNIT - 0.32, 0.1), c.q ? nc(c.q) : "", tint(c.q))); ui.tag("go", at(-2, 0.75, 0), "жасыл нүкте – шығады", GREEN); ui.tag("gi", at(-2, 0.4, 0), "қызғылт нүкте – кіреді", PLUM); }
  if (t === "land") { const [x, y, z] = world.onLand(S.hills, S.flag); ui.tag("fv", at(x + 0.1, y + 0.95, z), `φ = ${volt(at2(S.flag))}`, PLUM); }
  if (t === "route") { for (const [k, n, c] of [["a", "A", GREEN], ["b", "B", PLUM]]) { const [x, y, z] = world.onLand(RIDGE, MARKS[k]); ui.tag(`m${k}`, at(x + 0.12, y + 0.9, z), `${n}: ${volt(at2(MARKS[k]))}`, c); } ui.tag("ln", at(-1.9, 0.35, 1.7), S.len > 0.01 ? `жол ${cm(S.len * 100)}` : "", BROWN); }
  if (t === "drop") { const y = FLOOR_PLATE + 0.12 + S.drop * (S.d * CM - 0.24); ui.tag("dw", at(0.75, y - 0.2, 0.4), "салмақ", RED); ui.tag("du", at(-0.85, y + 0.2, 0.4), S.volts > 5 ? "электр күші" : "", BLUE); ui.tag("dd", at(-2.35, FLOOR_PLATE + S.d * CM / 2, 0), `d = ${cm(S.d, 1)}`, BROWN); }
}
ui.start({ font: ["700 18px Montserrat"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const g = ui.tick(dt); move(g); pushAll(); world.tick(dt, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

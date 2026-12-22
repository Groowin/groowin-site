import { FULL, LIQUIDS, MATTER, POUR, density, level, massOf, scale, sunk, volumeOf } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { CM, GLASS, ML, SPOTS, createWorld } from "./world.mjs";
import { byId } from "../ортақ/flow.mjs";
import { plain } from "../ортақ/free-plot.mjs";
import { createFree } from "../ортақ/free-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const RUST = "#9c3512", BLUE = "#155f92", GREEN = "#2c6b34", OVER = GLASS.rim + 0.12, FLY = 5.5, SETTLE_S = 0.6, REACH = 0.75;
/* place — керн тұрған орын, path — ұшатын нүктелері, m және v — осы керннің өлшенгені */
const V = { matter: "iron", length: 3, liquid: "water", place: "tray", at: [...SPOTS.tray], path: [], held: false, grab: [], level: POUR, press: false, still: 0, m: null, v: null, points: [] }, sound = createSound();
let world, clock = 0; const rho = () => MATTER[V.matter].rho, volume = () => volumeOf(V.length), inGlass = () => V.place === "glass" && !V.path.length && !V.held, floats = () => rho() < LIQUIDS[V.liquid].rho, deep = () => (V.press ? 1 : sunk(rho(), LIQUIDS[V.liquid].rho)), name = () => MATTER[V.matter].name, g3 = (v) => `${plain(v, 1)}\u00a0г/см³`;
const target = () => (inGlass() ? level(V.matter, volume(), V.liquid, V.press) : POUR), rest = () => (V.place !== "glass" ? SPOTS[V.place] : [GLASS.x, Math.max(GLASS.base, GLASS.base + V.level * ML - deep() * V.length * CM)]);
const blank = () => Object.assign(V, { m: null, v: null, still: 0, press: false });
const keep = () => { if (V.points.length) ui.keep({ name: name().toLowerCase(), points: [[0, 0], ...[...V.points].sort((a, b) => a[0] - b[0])] }); };
/* Керн көтеріліп, керек жердің үстіне барып түседі */
function send(place) { if (place === V.place && !V.path.length) return; const up = Math.max(V.at[1], V.place === "glass" || place === "glass" ? OVER : 1.1); V.path = [[V.at[0], up], [SPOTS[place][0], up], "land"]; V.place = place; V.press = false; V.still = 0; }
function change(next) { if (next.matter) { keep(); V.points = []; } Object.assign(V, next); blank(); sound.swap(); }
function landed() { V.path = []; if (V.place === "glass") sound.splash(); else sound.put(rho() > 2); ui.refresh(); }
/* Авто: темірдің екі керні, сосын алюминий мен қарағай */
async function auto(a) { for (const [matter, length] of [["iron", 2], ["iron", 4], ["aluminium", 4], ["pine", 4]]) { change(matter === V.matter ? { length } : { matter, length }); ui.refresh(); send("scale"); await a.until(() => V.m !== null); await a.wait(0.7); send("glass"); await a.until(() => V.still > 1); if (floats()) { await a.wait(2.2); V.press = true; ui.refresh(); } await a.until(() => V.v !== null); await a.wait(1.8); } }
function move(dt) {
  if (!V.held && V.path.length) { const to = V.path[0] === "land" ? rest() : V.path[0], dx = to[0] - V.at[0], dy = to[1] - V.at[1], d = Math.hypot(dx, dy), n = FLY * dt; if (d <= n) { V.at = [...to]; V.path = V.path.slice(1); if (!V.path.length) landed(); } else V.at = [V.at[0] + dx / d * n, V.at[1] + dy / d * n]; } else if (!V.held) { const [x, y] = rest(); V.at = [x, V.at[1] + (y - V.at[1]) * Math.min(1, dt * 7)]; }
  const goal = target(); V.level += (goal - V.level) * Math.min(1, dt * 6); if (V.held || V.path.length) { V.still = 0; return; } V.still = Math.abs(goal - V.level) < 0.15 ? V.still + dt : 0;
  if (V.still < SETTLE_S) return; if (V.place === "scale" && V.m === null) { V.m = scale(massOf(V.matter, volume())); sound.beep(); note(); } if (V.place === "glass" && V.v === null && (V.press || !floats())) { V.v = Math.round(goal - POUR); sound.beep(); note(); }
}
function note() { if (V.m !== null && V.v !== null && !V.points.some((p) => p[0] === V.v)) { V.points = [...V.points, [V.v, V.m]]; ui.done(); } ui.refresh(); }
function story() {
  const r = rho(), liq = LIQUIDS[V.liquid]; if (V.held || V.path.length) return [`${name()} керні қолда`, "Таразыға қойсаң массасын, мензуркаға салсаң көлемін көрсетеді.", ""];
  if (V.place === "glass" && floats() && !V.press) return [`${name()} қалқиды`, `Тығыздығы сұйықтан аз (${liq.name.toLowerCase()}: ${g3(liq.rho)}), көлемінің ${plain(deep() * 100, 0)}%-ы ғана батты. Көлемін өлшеу үшін сыммен бас.`, BLUE];
  if (V.m !== null && V.v !== null) return [`${name()}: ${g3(density(V.m, V.v))}`, V.points.length > 1 ? "Үлкені де, кішісі де бір түзуге түсті: тығыздық дененің өлшеміне емес, затына байланысты." : `ρ = m : V = ${plain(V.m)} г : ${plain(V.v, 0)} см³. Енді ұзындығын өзгертіп, қайта өлше.`, GREEN];
  if (V.place === "glass" && V.v !== null) return [`Көлемі ${plain(V.v, 0)} см³`, `Сұйық ${POUR} мл-ден ${plain(POUR + V.v, 0)} мл-ге көтерілді. Батқан дене өз көлеміндей сұйық ығыстырады. Енді таразыға қой.`, BLUE];
  if (V.place === "scale" && V.m !== null) return [`Массасы ${plain(V.m)} г`, "Енді кернді мензуркаға салып, көлемін тап.", RUST]; if (V.place === "tray") return ["Керн – жерден бұрғылап алынған үлгі", "Оны қолыңмен ұстап, таразыға қой, сосын мензуркаға сал.", ""]; return ["Аспап тынышталып жатыр", "Бір сәт күт.", ""];
}
const names = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.name])), at = (place) => V.place === place;
const ui = createFree({
  id: "density", sound, auto, still: true, reset: () => { Object.assign(V, { matter: "iron", length: 3, liquid: "water", place: "tray", at: [...SPOTS.tray], path: [], held: false, points: [], level: POUR }); blank(); ui.F.old = []; },
  panel: [{ kind: "choice", id: "matter", label: "Заты", options: names(MATTER), get: () => V.matter, set: (matter) => change({ matter }) }, { kind: "range", id: "length", label: "Керн", min: 1, max: 5, step: 0.5, get: () => V.length, set: (length) => change({ length }), show: (v) => `${plain(v)} см` }, { kind: "choice", id: "liquid", label: "Сұйық", options: names(LIQUIDS), get: () => V.liquid, set: (liquid) => change({ liquid }) }, { kind: "push", id: "send", label: "Кернді қою", items: { toScale: ["Таразыға", () => send(at("scale") ? "tray" : "scale")], toGlass: ["Мензуркаға", () => send(at("glass") ? "tray" : "glass")], press: [() => (V.press ? "Сымды алу" : "Сыммен басу"), () => { if (inGlass() && floats()) { V.press = !V.press; V.still = 0; } }] } }],
  side: [{ kind: "plot", id: "chart", x: "V, см³", y: "m, г" }, { kind: "lens", id: "lens", label: "Мензурка шкаласы" }, { kind: "facts", items: { m: ["Массасы m", RUST], v: ["Көлемі V", "#2a86c4"], rho: ["Тығыздығы ρ = m : V"] } }],
  tips: [() => ({ el: ui.spot(V.at[0], V.at[1] + V.length * CM / 2, 0.3, 0.5), round: true, text: "Кернді ұстап, таразыға апарып қой, сосын мензуркаға сал." }), () => ({ el: byId("matter"), text: "Затын ауыстырсаң, графиктегі түзудің көлбеуі өзгереді." }), () => ({ el: byId("auto"), text: "Мұны бассаң, бүкіл тәжірибе өзі жүреді." })],
});
const unit = () => world.screen(1, 1)[0] - world.screen(0, 1)[0], hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"), down(x, y) { sound.start(); if (!world.hand(x, y)) return false; ui.hands(); Object.assign(V, { held: true, path: [], press: false, still: 0, grab: [x, y, ...V.at] }); return true; },
  drag(x, y) { const [x0, y0, ax, ay] = V.grab, k = unit(), ny = Math.max(0.13, ay - (y - y0) / k), nx = ax + (x - x0) / k, low = ny < GLASS.rim, was = Math.abs(V.at[0] - GLASS.x) < 0.02 && V.at[1] < GLASS.rim; V.at = low && was ? [GLASS.x, ny] : low && Math.abs(nx - GLASS.x) < REACH ? [nx, GLASS.rim + 0.02] : [Math.max(-3.4, Math.min(3, nx)), Math.min(3.2, ny)]; },
  up() { V.held = false; const x = V.at[0], place = Math.abs(x - GLASS.x) < REACH ? "glass" : Math.abs(x - SPOTS.scale[0]) < 0.95 ? "scale" : "tray", inside = place === "glass" && V.at[1] < GLASS.rim - 0.02; V.place = place; V.path = inside ? ["land"] : [[SPOTS[place][0], Math.max(V.at[1], place === "glass" ? GLASS.rim + 0.05 : V.at[1])], "land"]; ui.refresh(); },
};
/* Лупа: мензурканың сұйық деңгейіндегі шкаласы */
function zoom(cv) { const q = Math.min(2, devicePixelRatio), r = cv.getBoundingClientRect(), g = cv.getContext("2d"), w = r.width, h = r.height; if (!w) return; if (cv.width !== Math.round(w * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); } g.setTransform(q, 0, 0, q, 0, 0); g.fillStyle = "#eef4f7"; g.fillRect(0, 0, w, h); const k = h / 26, Y = (v) => h / 2 - (v - V.level) * k; g.fillStyle = { water: "#8ccbee", brine: "#79bcc3", oil: "#ecc35c" }[V.liquid]; g.fillRect(0, h / 2, w, h); g.fillStyle = "#103a56"; g.textBaseline = "middle"; g.font = `700 ${h * 0.12}px "Source Sans 3",sans-serif`; for (let v = Math.max(0, Math.ceil((V.level - 14) / 2) * 2); v < V.level + 14 && v <= FULL; v += 2) { const n = v % 10 ? 0.2 : 0.36; g.fillRect(w * 0.18, Y(v) - (v % 10 ? 0.8 : 1.4), w * n, v % 10 ? 1.6 : 2.8); if (v % 10 === 0) g.fillText(String(v), w * 0.6, Y(v)); } g.fillStyle = "#c4281a"; g.fillRect(0, h / 2 - 1.2, w, 2.4); }
function readings() {
  const { m, v } = V, line = V.points.length ? [{ dash: true, color: RUST, points: [[0, 0], [50, 50 * V.points[0][1] / V.points[0][0]]] }] : []; ui.say(...story()); ui.fact("m", m === null ? "–" : `${plain(m)}\u00a0г`, (m || 0) / 360); ui.fact("v", v === null ? "–" : `${plain(v, 0)}\u00a0см³`, (v || 0) / 40); ui.fact("rho", m === null || v === null ? "–" : g3(density(m, v)));
  ui.plots.chart({ runs: [...ui.F.old, ...line], xr: [0, 50], yr: [0, 400], dots: V.points.map(([x, y]) => ({ x, y, color: RUST, r: 6 })) }); zoom(ui.lenses.lens); const [x, y] = world.screen(GLASS.x, GLASS.base + V.level * ML, 0.4); ui.tag("lv", [x + unit() * 0.98, y], `${plain(V.level, 0)} мл`, BLUE);
}
ui.start({ font: ["700 18px Source Sans 3"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { move(ui.tick(dt)); const on = V.place === "scale" && !V.path.length && !V.held; Object.assign(world.W, { at: V.at, matter: V.matter, length: V.length, liquid: V.liquid, level: V.level, mass: on ? scale(massOf(V.matter, volume())) : 0, press: V.press }); world.tick(dt); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

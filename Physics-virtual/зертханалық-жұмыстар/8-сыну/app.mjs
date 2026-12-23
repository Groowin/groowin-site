import { FIBRE, MEDIA, RAD, bend, clamp, guide, limit, mirrored, seenAt, surfaceHit } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { ARM, BED, EYE, LEVEL, MID_Y, TANK, createWorld } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const RED = "#a82a14", BLUE = "#14598a", GREEN = "#0f5f4a", GOLD = "#7a4c00", INK = "#0c3a52", CM = 100, WATER = MEDIA.water.n, sound = createSound(), TINT = { water: "#38b4d6", glass: "#6fd3b8", diamond: "#a9b9ff" }, BENDS = [0, 1.1];
const S = { angle: 45, kind: "glass", fish: [-0.8, 0.95], wet: true, k: 0.35, launch: 12, hold: "", grab: 0 };
const unit = (v, u, n = 0) => `${plain(v, n)}\u00a0${u}`, deg = (v, n = 0) => `${plain(v, n)}°`, n = () => MEDIA[S.kind].n, under = () => ui.F.chapter === "total", out = () => (under() ? bend(S.angle, n(), 1) : bend(S.angle, 1, n())), index = () => (S.wet ? WATER : 1), picture = () => seenAt(S.fish, EYE, LEVEL, index());
let world, clock = 0, path = guide(12, 0.35), key = "";
const tell = {
  bend() { const b = out(); ui.law([["n", plain(n(), 2), BLUE], "=", { over: [["sin α", plain(Math.sin(S.angle * RAD), 2), RED]], under: [["sin β", plain(Math.sin(b * RAD), 2), GREEN]] }]); return S.angle < 2 ? ["Тік түскен сәуле сынбайды", "Ол бағытын өзгертпей өтеді.", BLUE] : ["Сәуле перпендикулярға жақындады", "Тығыз ортада жарық баяу жүреді, сондықтан бағыты өзгереді.", GREEN]; },
  total() { const lim = limit(n()), all = S.angle >= lim; ui.law([["sin α₀", plain(1 / n(), 2), INK], "=", { over: [["1", "", INK]], under: [["n", plain(n(), 2), BLUE]] }, "", ["α₀", deg(lim, 1), RED]]); return all ? ["Толық ішкі шағылу", "Жарық сыртқа мүлде шықпайды: шекара айнаға айналды.", GREEN] : S.angle > lim - 6 ? ["Сәуле бетті жанап шығып жатыр", "Бұрышты тағы сәл үлкейт.", GOLD] : ["Жарық тығыз ортадан ауаға шықты", "Ол перпендикулярдан алыстап сынады.", BLUE]; },
  depth() { const real = LEVEL - S.fish[1], seen = LEVEL - picture()[1]; ui.law([["тереңдігі", unit(real * CM, "см"), RED], S.wet ? ">" : "=", ["көрінетіні", unit(seen * CM, "см"), BLUE]]); return S.wet ? ["Балық шын орнынан жоғары көрінеді", "Сәуле су бетінде сынады, ал көз оны түзу жүрді деп қабылдайды.", GREEN] : ["Су жоқ: балық өз орнында көрінеді", "Сәуле түзу жүреді.", BLUE]; },
  fibre() { ui.law([["ең кіші бұрыш", deg(path.least), path.through ? GREEN : RED], path.through ? ">" : "<", ["α₀", deg(limit(FIBRE.n)), INK]]); return path.through ? [path.bounces ? `Жарық ${path.bounces} рет шағылып, ұшына жетті` : "Жарық талшықтың ұшына жетті", "Интернет пен эндоскоп осы талшықпен жұмыс істейді.", GREEN] : ["Жарық жолда сыртқа шығып кетті", "Талшық тым қатты иілді: бұрыш шекті бұрыштан кіші.", RED]; },
};
const kindKnob = (id) => ({ kind: "choice", id, label: "Орта", options: { water: "Су", glass: "Шыны", diamond: "Алмас" }, get: () => S.kind, set: (v) => { S.kind = v; } }), angleKnob = (id) => ({ kind: "range", id, label: "Түсу бұрышы", min: 0, max: 80, step: 1, jump: 5, get: () => S.angle, set: (v) => { S.angle = v; }, show: (v) => `${v}°` });
const chapters = [
  { id: "bend", name: "Сыну заңы", enter: () => world.show("bend"), controls: [angleKnob("angA"), kindKnob("kindA")],
    async auto(a) { const go = (to, sec) => a.glide(S.angle, to, sec, (v) => { S.angle = Math.round(v); }); S.angle = 0; await a.wait(3); await go(60, 4); await a.wait(3.5); for (const k of ["water", "diamond"]) { S.kind = k; sound.click(); ui.refresh(); await a.wait(4); } await go(25, 3); await a.wait(3); } },
  { id: "total", name: "Толық ішкі шағылу", enter: () => world.show("total"), controls: [angleKnob("angB"), kindKnob("kindB")],
    async auto(a) { const go = (to, sec) => a.glide(S.angle, to, sec, (v) => { S.angle = Math.round(v); }); await a.wait(3); await go(39, 3); await a.wait(3.5); await go(50, 3); await a.wait(4); S.kind = "water"; S.angle = 44; sound.click(); ui.refresh(); await a.wait(4); S.kind = "diamond"; S.angle = 30; sound.click(); ui.refresh(); await a.wait(4); } },
  { id: "depth", name: "Судағы балық", enter: () => world.show("depth"), controls: [{ kind: "choice", id: "fill", label: "Ыдыс", options: { wet: "Суы бар", dry: "Сусыз" }, get: () => (S.wet ? "wet" : "dry"), set: (v) => { S.wet = v === "wet"; sound.splash(); } }, { kind: "range", id: "deepc", label: "Балықтың тереңдігі", min: 20, max: 120, step: 1, jump: 10, get: () => Math.round((LEVEL - S.fish[1]) * CM), set: (v) => { S.fish = [S.fish[0], LEVEL - v / CM]; }, show: (v) => unit(v, "см") }],
    async auto(a) { const go = (x, y, sec) => { const f = S.fish; return a.glide(0, 1, sec, (v) => { S.fish = [f[0] + (x - f[0]) * v, f[1] + (y - f[1]) * v]; }); }; S.wet = false; ui.refresh(); await a.wait(4); S.wet = true; sound.splash(); ui.refresh(); await a.wait(5); await go(-0.8, 1.6, 3); await a.wait(3); await go(-1.3, 0.8, 4); await a.wait(4); await go(0.3, 0.8, 4); await a.wait(3); } },
  { id: "fibre", name: "Жарық талшығы", enter: () => world.show("fibre"), controls: [{ kind: "range", id: "curl", label: "Талшықтың иілуі", min: 0, max: 100, step: 1, jump: 10, get: () => Math.round(S.k / BENDS[1] * 100), set: (v) => { S.k = v / 100 * BENDS[1]; }, show: (v) => `${v} %` }, { kind: "range", id: "launch", label: "Сәуленің көлбеуі", min: 0, max: 20, step: 1, jump: 2, get: () => S.launch, set: (v) => { S.launch = v; }, show: (v) => `${v}°` }],
    async auto(a) { const go = (to, sec) => a.glide(S.k, to, sec, (v) => { S.k = v; }); S.k = 0; await a.wait(4); await go(0.55, 4); await a.wait(4); await go(1.1, 4); await a.wait(4.5); await go(0.4, 3); await a.wait(3); } },
];
const ui = createShow({
  id: "refraction", sound, chapters,
  reset(id) { Object.assign(S, { angle: id === "total" ? 25 : 45, kind: "glass", fish: [-0.8, 0.95], wet: true, k: 0.35, launch: 12, hold: "" }); },
  grab: () => { const torch = { el: ui.spot(...world.at.torch(), 0.36), round: true, text: "Қызғылт фонарьды ұстап, шеңбер бойымен жүргіз." }; return ({ bend: () => torch, total: () => torch, depth: () => ({ el: ui.spot(...world.at.fish(), 0.4), round: true, text: "Балықты ұстап, судың басқа жеріне апар." }), fibre: () => ({ el: ui.spot(...world.at.end(), 0.42), round: true, text: "Талшықтың ұшын ұстап, жоғары тартсаң – иіледі." }) })[ui.F.chapter](); },
});
const polar = (p) => (under() ? Math.atan2(-p[0], Math.max(0.05, MID_Y - p[1])) : Math.atan2(-p[0], Math.max(0.05, p[1] - MID_Y))) / RAD;
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); S.hold = what; const p = world.wall(x, y, 0); if (what === "torch") S.grab = polar(p) - S.angle; if (what === "fish") S.grab = [p[0] - S.fish[0], p[1] - S.fish[1]]; if (what === "end") S.grab = [p[1], S.k]; ui.refresh(); return true; },
  drag(x, y) { const h = S.hold, p = world.wall(x, y, 0); if (!p) return; if (h === "torch") S.angle = clamp(Math.round(polar(p) - S.grab), 0, 80); if (h === "fish") S.fish = [clamp(p[0] - S.grab[0], TANK[0] + 0.7, TANK[1] - 0.7), clamp(p[1] - S.grab[1], BED + 0.13, LEVEL - 0.2)]; if (h === "end") S.k = clamp(S.grab[1] + (p[1] - S.grab[0]) * 0.55, ...BENDS); ui.refresh(); },
  up() { S.hold = ""; ui.refresh(); },
};
function sync() {
  const now = `${S.launch}|${S.k.toFixed(4)}`; if (now !== key) { key = now; path = guide(S.launch, S.k); }
  Object.assign(world.W, { angle: S.angle, out: out(), back: under() ? mirrored(S.angle, n(), 1) : mirrored(S.angle, 1, n()), tint: TINT[S.kind], under: under(), fish: S.fish, seen: picture(), hit: surfaceHit(S.fish, EYE, LEVEL, index()), wet: S.wet, k: S.k, launch: S.launch, path });
}
function readings() {
  const t = ui.F.chapter, at = (...p) => world.screen(...p), [title, text, tone] = tell[t](); ui.say(title, text, tone);
  if (t === "bend" || t === "total") { const b = out(), u = under(), side = (x, up) => at(x * 1.72, MID_Y + (up ? 0.95 : -0.95), 0); ui.tag("aa", side(-1, !u), `α = ${deg(S.angle)}`, RED); ui.tag("bb", side(1, u), b === null ? "" : `β = ${deg(b)}`, GREEN); ui.tag("up", at(-1.62, MID_Y + 0.16, 0), "ауа", INK); ui.tag("dn", at(-1.62, MID_Y - 0.16, 0), MEDIA[S.kind].name.toLowerCase(), INK); }
  if (t === "depth") { const q = picture(); ui.tag("rf", at(S.fish[0] + 0.1, S.fish[1] - 0.27, 0.3), "шын балық", RED); ui.tag("sf", at(q[0] + 0.1, q[1] + 0.3, 0.3), S.wet ? "көрінетін балық" : "", BLUE); ui.tag("ec", at(EYE[0], EYE[1] + 0.36, 0), "көз", INK); }
  if (t === "fibre") ui.tag("lk", at(...world.at.end().slice(0, 2).map((v, i) => v + (i ? 0.55 : 0)), 0), path.through ? "жарық шықты" : "жарық келмеді", path.through ? GREEN : RED);
}
ui.start({ font: ["700 18px 'Rubik'"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const g = ui.tick(dt); sync(); world.tick(dt, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

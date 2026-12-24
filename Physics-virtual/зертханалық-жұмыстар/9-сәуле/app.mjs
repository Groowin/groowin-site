import { GASES, ROOM, STORE, WIEN, clamp, nearLine, parts, peak, power, quantum, rest, warm } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { REACH, SHADE, SLAB, onRule, onShade, onSlab, BAND, BAND_W, SHADE_W, SLAB_W, createWorld } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const RED = "#a82a14", BLUE = "#1f528c", GREEN = "#1c5a34", GOLD = "#7a4c00", INK = "#3a1d0c", sound = createSound(), STARS = { red: [3500, "Бетельгейзе"], sun: [5800, "Күн"], blue: [9900, "Сириус"] }, HOT = [3000, 12000], TINTS = [[430, "күлгін"], [490, "көк"], [570, "жасыл"], [590, "сары"], [625, "қызғылт сары"], [900, "қызыл"]];
const S = { inside: 0, T: ROOM, starT: 5800, nm: 620, phase: 0, gas: "hydrogen", mode: "out", mark: 600, hold: "", grab: 0 };
const unit = (v, u, n = 0) => `${plain(v, n)}\u00a0${u}`, tint = (nm) => TINTS.find(([l]) => nm < l)[1], star = () => Object.keys(STARS).find((k) => Math.abs(STARS[k][0] - S.starT) < 60) || "";
let world, clock = 0;
const tell = {
  heat() { const T = S.T; ui.law([["λ макс", unit(peak(T) / 1000, "мкм", 1), RED], "=", { over: [["b", "", INK]], under: [["T", unit(T, "К"), GOLD]] }, "", ["қуаты", unit(power(T), "кВт/м²", power(T) < 10 ? 1 : 0), BLUE]]); return T < 330 ? ["Темір суық", "Ол да сәуле шығарады, бірақ көзге көрінбейді.", BLUE] : T < 800 ? ["Темір ыстық, бірақ қараңғы", "Тек инфрақызыл сәуле шығады. Оны жылу камерасы көреді.", GOLD] : T < 1150 ? ["Темір қызыл болып жанады", "Енді сәуленің бір бөлігі көзге көрінеді.", RED] : ["Темір ақшыл сары болды", "Қызған сайын сәуле күшейіп, толқыны қысқарады.", GREEN]; },
  star() { const l = peak(S.starT), who = star(); ui.law([["λ макс", unit(l, "нм"), RED], "=", { over: [["b", "", INK]], under: [["T", unit(S.starT, "К"), GOLD]] }]); const where = l < 390 ? "ультракүлгін аймақта" : l > 730 ? "инфрақызыл аймақта" : "көрінетін аймақта"; return [who ? `${STARS[who][1]}: ${S.starT < 4500 ? "қызғылт" : S.starT < 7000 ? "ақ сарғыш" : "көгілдір ақ"}` : S.starT < 4500 ? "Салқын жұлдыз қызғылт" : S.starT < 7000 ? "Орташа жұлдыз ақ сарғыш" : "Ыстық жұлдыз көгілдір", `Ең күшті сәулесі ${where}.`, S.starT < 4500 ? RED : S.starT < 7000 ? GOLD : BLUE]; },
  quantum() { const e = quantum(S.nm), n = parts(S.nm); ui.law([["E", unit(e, "эВ", 2), RED], "=", ["hν", "", INK], "", [`${STORE} эВ`, `${n} порция`, BLUE], "+", ["қалдық", unit(rest(S.nm), "эВ", 2), GOLD]]); return S.phase >= n ? ["Қалған энергия бір порцияға жетпейді", "Сондықтан ол сәуле болып шыға алмайды.", GOLD] : [`${tint(S.nm)[0].toUpperCase()}${tint(S.nm).slice(1)} жарықтың порциясы ${e > 2.6 ? "үлкен" : e < 2.05 ? "кіші" : "орташа"}`, "Дене энергияны үздіксіз емес, порциямен – квантпен шығарады.", GREEN]; },
  lines() { const g = GASES[S.gas], hit = nearLine(S.gas, S.mark); ui.law([["λ", unit(hit || S.mark, "нм"), RED], "", ["hν", unit(quantum(hit || S.mark), "эВ", 2), BLUE]]); if (hit) return [`${g.name}: ${tint(hit)} сызық, ${hit} нм`, S.mode === "out" ? "Атом тек осындай белгілі порциялар шығарады." : "Газ дәл өзі шығаратын сызықты жұтады.", GREEN]; return S.mode === "out" ? [`${g.name} буының сызықтық спектрі`, "Әр элементтің сызықтары өзгеше, саусақ ізі сияқты.", GOLD] : ["Жұтылу спектрі: қара сызықтар", "Ақ жарық салқын газдан өтті. Күнде гелийді осылай тапқан.", GOLD]; },
};
const chapters = [
  { id: "heat", name: "Қызған темір", enter: () => world.show("heat"), controls: [{ kind: "range", id: "push", label: "Темірді пешке итеру", min: 0, max: 100, step: 1, jump: 25, get: () => Math.round(S.inside * 100), set: (v) => { S.inside = v / 100; }, show: (v) => (v > 60 ? "пеште" : v < 15 ? "сыртта" : `${v} %`) }],
    async auto(a) { const go = (to, sec) => a.glide(S.inside, to, sec, (v) => { S.inside = v; }); S.T = ROOM; S.inside = 0; await a.wait(3.5); await go(0.45, 2); await a.until(() => S.T > 640); await go(0.12, 1.5); await a.wait(5); await go(1, 2.5); await a.until(() => S.T > 1500); await a.wait(1.5); await go(0, 2.5); await a.wait(7); } },
  { id: "star", name: "Жұлдыздардың түсі", enter: () => world.show("star"), controls: [{ kind: "choice", id: "who", label: "Жұлдыз", options: { red: STARS.red[1], sun: STARS.sun[1], blue: STARS.blue[1] }, get: star, set: (v) => { S.starT = STARS[v][0]; } }, { kind: "range", id: "hot", label: "Бетінің температурасы", min: 30, max: 120, step: 1, jump: 10, get: () => Math.round(S.starT / 100), set: (v) => { S.starT = v * 100; }, show: (v) => unit(v * 100, "К") }],
    async auto(a) { const go = (to, sec) => a.glide(S.starT, to, sec, (v) => { S.starT = v; }); await a.wait(4.5); await go(3500, 4); await a.wait(5); await go(9900, 7); await a.wait(5); await go(5800, 4); await a.wait(2); } },
  { id: "quantum", name: "Энергия порциялары", enter: () => { S.phase = 0; world.show("quantum"); }, controls: [{ kind: "range", id: "shade", label: "Жарықтың толқын ұзындығы", min: 400, max: 700, step: 5, jump: 20, get: () => Math.round(S.nm), set: (v) => tune(v), show: (v) => unit(v, "нм") }, { kind: "push", id: "again2", items: { g1: ["Қайта жіберу", () => { S.phase = 0; sound.click(); }] } }],
    async auto(a) { for (const nm of [650, 530, 420]) { await a.glide(S.nm, nm, 1.5, tune); S.phase = 0; await a.until(() => S.phase >= parts(S.nm)); await a.wait(3); } } },
  { id: "lines", name: "Газдардың спектрі", enter: () => world.show("lines"), controls: [{ kind: "choice", id: "gas", label: "Түтіктегі газ", options: Object.fromEntries(Object.entries(GASES).map(([k, g]) => [k, g.name])), get: () => S.gas, set: (v) => { S.gas = v; } }, { kind: "choice", id: "mode", label: "Спектр", options: { out: "Шығару", take: "Жұтылу" }, get: () => S.mode, set: (v) => { S.mode = v; } }],
    async auto(a) { const go = (to, sec) => a.glide(S.mark, to, sec, (v) => { S.mark = v; }), put = (o) => { Object.assign(S, o); sound.click(); ui.refresh(); }; await a.wait(4); await go(656, 2); await a.wait(3.5); await go(486, 2.5); await a.wait(3); put({ mode: "take" }); await a.wait(4.5); put({ gas: "sodium", mode: "out" }); await go(589, 1.5); await a.wait(3.5); put({ gas: "helium", mark: 530 }); await a.wait(4); put({ gas: "mercury" }); await a.wait(3); } },
];
function tune(v) { if (Math.abs(v - S.nm) > 0.4) S.phase = 0; S.nm = v; }
const ui = createShow({
  id: "radiation", sound, chapters,
  reset() { Object.assign(S, { inside: 0, T: ROOM, starT: 5800, nm: 620, phase: 0, gas: "hydrogen", mode: "out", mark: 600, hold: "" }); },
  grab: () => ({ heat: () => ({ el: ui.spot(...world.at.rod(), 0.42), round: true, text: "Сары саптан ұстап, темірді пешке итер не шығар." }), star: () => ({ el: ui.spot(...world.at.peak(peak(S.starT)), 0.32), round: true, text: "Сары көрсеткішті сызғыш бойымен жылжыт: жұлдыздың түсі өзгереді." }), quantum: () => ({ el: ui.spot(...world.at.shade(S.nm), 0.3), round: true, text: "Сары көрсеткішті ұстап, жарықтың түсін таңда." }), lines: () => ({ el: ui.spot(...world.at.line(S.mark), 0.32), round: true, text: "Сары көрсеткішті ұстап, сызыққа апар: толқын ұзындығы шығады." }) })[ui.F.chapter](),
});
const DEPTH = { peak: 0.5, shade: 0.68, line: 0.05, rod: 0.05 };
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); S.hold = what; const p = world.wall(x, y, DEPTH[what])[0]; S.grab = p - { rod: S.inside * REACH, peak: onRule(peak(S.starT)), shade: onShade(S.nm), line: onSlab(S.mark) }[what]; ui.refresh(); return true; },
  drag(x, y) { const h = S.hold, p = world.wall(x, y, DEPTH[h] ?? 0); if (!p) return; const v = p[0] - S.grab, was = nearLine(S.gas, S.mark); if (h === "rod") S.inside = clamp(v / REACH, 0, 1); if (h === "peak") S.starT = clamp(WIEN / Math.max(200, BAND[0] + (v / BAND_W + 0.5) * (BAND[1] - BAND[0])), ...HOT); if (h === "shade") tune(clamp(SHADE[0] + (v / SHADE_W + 0.5) * (SHADE[1] - SHADE[0]), 400, 700)); if (h === "line") { S.mark = clamp(SHADE[0] + ((v - SLAB[0]) / SLAB_W + 0.5) * (SHADE[1] - SHADE[0]), 395, 705); const now = nearLine(S.gas, S.mark); if (now && now !== was) sound.match(); } ui.refresh(); },
  up() { if (S.hold === "line") S.mark = nearLine(S.gas, S.mark) || S.mark; S.hold = ""; ui.refresh(); },
};
function move(dt) {
  const t = ui.F.chapter; if (t === "heat") S.T = warm(S.T, clamp((S.inside - 0.15) / 0.6, 0, 1), dt);
  if (t === "quantum") { const n = parts(S.nm), was = Math.floor(S.phase); S.phase = Math.min(n, S.phase + dt / 0.95); if (Math.floor(S.phase) > was) sound.photon(S.nm); }
}
function sync() { Object.assign(world.W, { inside: S.inside, T: S.T, starT: S.starT, nm: S.nm, phase: S.phase, gas: S.gas, dark: S.mode === "take", mark: S.mark }); }
function readings() {
  const t = ui.F.chapter, at = (...p) => world.screen(...p), [title, text, tone] = tell[t](); ui.say(title, text, tone);
  if (t === "heat") { ui.tag("cm", at(-1.55, 2.98, -0.55), "жылу камерасы", INK); ui.tag("fr", at(1.75, 0.55, 0.8), "көмір оты, 1600 К", RED); }
  if (t === "star") { ui.tag("uv", at(onRule(265), 0.42, 0.5), "ультракүлгін", BLUE); ui.tag("vs", at(onRule(560), 0.42, 0.5), "көрінетін жарық", GREEN); ui.tag("ir", at(onRule(890), 0.42, 0.5), "инфрақызыл", RED); }
  if (t === "quantum") { const n = parts(S.nm); ui.tag("tk", at(-2.05, 2.78, 0), "энергия қоры, эВ", INK); ui.tag("nn", at(0.75, 1.52, 0), S.phase >= 1 ? `${Math.floor(S.phase)} квант × ${unit(quantum(S.nm), "эВ", 2)}` : "", RED); ui.tag("rs", at(-2.05, 0.6, 0.6), S.phase >= n ? `қалдық ${unit(rest(S.nm), "эВ", 2)}` : "", GOLD); }
  if (t === "lines") ui.tag("mk", at(onSlab(S.mark), SLAB[1] + 1.12, 0.05), unit(nearLine(S.gas, S.mark) || S.mark, "нм"), nearLine(S.gas, S.mark) ? GREEN : INK);
}
ui.start({ font: ["700 18px 'Bitter'"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const g = ui.tick(dt); move(g); sync(); world.tick(dt, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

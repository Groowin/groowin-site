import { TAU, C, active, capOf, capX, clamp, coilX, current, gapOf, heat, impedance, moment, resonant, shine } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { DIAL, DISC, LEVER, createWorld } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const RED = "#a8290f", BLUE = "#17489f", GREEN = "#1a5f46", GOLD = "#7b4600", INK = "#5a2a6e", sound = createSound(), LO = 10, HI = 200, SWEEP = 2.35;
const S = { slow: true, udc: 100, a: 0, drift: 0, ac: 0, dc: 0, src: "ac", f: 50, ib: [0, 0], ph: 0, kind: "r", angle: 0.6, go: true, heat: 0, token: 0, fr: 30, c: C, cur: 0, hit: false, hold: "", grab: 0 };
const unit = (v, u, n = 0) => `${plain(v, n)}\u00a0${u}`, turnOf = (f) => (Math.log(f / LO) / Math.log(HI / LO) * 2 - 1) * SWEEP, freqOf = (t) => Math.round(LO * (HI / LO) ** ((t / SWEEP + 1) / 2)), equal = () => Math.abs(S.udc - 220) < 6, tuned = () => Math.abs(coilX(S.fr) - capX(S.fr, S.c)) < 3, X = (k) => `X<sub>${k}</sub>`;
let world, clock = 0;
const tell = {
  rms() { ui.law([["U", unit(220, "В"), GREEN], "=", { over: [["U<sub>m</sub>", unit(311, "В"), RED]], under: [["√2", "1,41", GOLD]] }]); if (equal()) return ["Екі шам бірдей жанады", "Сондықтан розеткадағы ток «220 В» деп жазылады. Бұл – әсерлік мән.", GREEN]; return S.udc < 220 ? ["Оң жақ шам күңгірт", "Тұтқаны көтеріп, оны сол жақ шаммен теңестір.", GOLD] : ["Оң жақ шам жарығырақ", "Айнымалы ток 311 В-қа бір сәт қана жетеді. Тұтқаны түсір.", RED]; },
  react() { if (S.src === "dc") { ui.law(); return ["Конденсатор тұрақты токты өткізбейді", "Астарлар арасы үзік. Ал катушка тұрақты токқа жай сым сияқты.", RED]; } ui.law([[X("L"), unit(coilX(S.f), "Ом"), GOLD], "=", ["2πf", "", INK], "·", ["L", "0,1 Гн", BLUE]], [[X("C"), unit(capX(S.f), "Ом"), RED], "=", { over: [["1", "", INK]], under: [["2πf · C", "100 мкФ", BLUE]] }]); const d = coilX(S.f) - capX(S.f); return Math.abs(d) < 5 ? ["Екеуінің кедергісі бірдей", "Тұтқаны бұрап, жиілікті өзгерт.", GREEN] : d > 0 ? ["Жиілік жоғары: төменгі шам жарық", "Конденсатор жеңіл өткізеді, катушка тежейді.", BLUE] : ["Жиілік төмен: жоғарғы шам жарық", "Катушка жеңіл өткізеді, конденсатор тежейді.", GOLD]; },
  phase() { ui.law([["P", unit(Math.abs(active(S.kind)), "Вт"), RED], "=", ["U", "12 В", GOLD], "·", ["I", "1 А", BLUE], "·", ["cos φ", S.kind === "r" ? "1" : "0", GREEN]]); return { r: ["Ток пен кернеу бірге жүреді", "Энергия тек резисторға барады да, жылуға айналады.", GREEN], l: ["Катушкада ток кешігеді", "Көк тілше қызылдан ширек айналым қалады. Энергия барып, кері қайтады.", BLUE], c: ["Конденсаторда ток озады", "Көк тілше қызылдан ширек айналым озады. Энергия барып, кері қайтады.", GOLD] }[S.kind]; },
  reson() { const xl = coilX(S.fr), xc = capX(S.fr, S.c); ui.law([["I", unit(current(xl, xc), "А", 2), GREEN], "=", { over: [["U", "12 В", GOLD]], under: [["Z", unit(impedance(xl, xc), "Ом"), INK]] }], [["Z", "", INK], "=", ["√(R²", "", INK], "+", [`(${X("L")} − ${X("C")})²`, "", INK], [")", "", INK]]); return tuned() ? ["Резонанс: таразы теңелді", "Катушка мен конденсатор бірін-бірі жояды. Тек шамның кедергісі қалды.", GREEN] : xl > xc ? ["Катушка басым", "Жиілікті азайт немесе астарларды алшақтат.", GOLD] : ["Конденсатор басым", "Жиілікті арттыр немесе астарларды жақындат.", BLUE]; },
};
const speedOf = () => (S.slow ? 0.55 : 6);
const chapters = [
  { id: "rms", name: "Әсерлік мән", enter: () => world.show("rms"), controls: [{ kind: "choice", id: "look", label: "Көрініс", options: { slow: "Баяулатылған", real: "Шын" }, get: () => (S.slow ? "slow" : "real"), set: (v) => { S.slow = v === "slow"; } }, { kind: "range", id: "udc", label: "Тұрақты кернеу", min: 0, max: 320, step: 10, jump: 40, get: () => S.udc, set: (v) => { S.udc = v; }, show: (v) => `${v}\u00a0В` }],
    async auto(a) { Object.assign(S, { slow: true, udc: 100 }); ui.refresh(); await a.wait(6); S.slow = false; sound.click(); ui.refresh(); await a.wait(4); await a.glide(100, 310, 4, (v) => { S.udc = Math.round(v / 10) * 10; }); await a.wait(4); await a.glide(310, 220, 2.5, (v) => { S.udc = Math.round(v / 10) * 10; }); sound.match(); await a.wait(6); } },
  { id: "react", name: "Катушка мен конденсатор", enter: () => world.show("react"), controls: [{ kind: "choice", id: "src", label: "Ток көзі", options: { dc: "Тұрақты", ac: "Айнымалы" }, get: () => S.src, set: (v) => { S.src = v; } }, { kind: "range", id: "freq", label: "Жиілік", min: LO, max: HI, step: 5, jump: 30, when: () => S.src === "ac", get: () => S.f, set: (v) => { S.f = v; }, show: (v) => `${v}\u00a0Гц` }],
    async auto(a) { Object.assign(S, { src: "dc", f: 50 }); ui.refresh(); await a.wait(6); S.src = "ac"; sound.click(); ui.refresh(); await a.wait(5); await a.glide(50, 200, 4, (v) => { S.f = Math.round(v / 5) * 5; }); await a.wait(5); await a.glide(200, 10, 4, (v) => { S.f = Math.round(v / 5) * 5; }); await a.wait(5); } },
  { id: "phase", name: "Фаза және қуат", enter: () => world.show("phase"), controls: [{ kind: "choice", id: "part", label: "Тізбекте", options: { r: "Резистор", l: "Катушка", c: "Конденсатор" }, get: () => S.kind, set: (v) => { S.kind = v; } }, { kind: "push", id: "g1", items: { go: [() => (S.go ? "Тоқтату" : "Айналдыру"), () => { S.go = !S.go; }] } }],
    async auto(a) { S.go = true; for (const k of ["r", "l", "c"]) { S.kind = k; sound.click(); ui.refresh(); await a.wait(9); } } },
  { id: "reson", name: "Резонанс", enter: () => world.show("reson"), controls: [{ kind: "range", id: "tune", label: "Жиілік", min: 20, max: 120, step: 1, jump: 10, get: () => S.fr, set: (v) => { S.fr = v; }, show: (v) => `${v}\u00a0Гц` }, { kind: "range", id: "cap", label: "Сыйымдылық", min: 30, max: 300, step: 5, jump: 30, get: () => Math.round(S.c / 5) * 5, set: (v) => { S.c = v; }, show: (v) => `${v}\u00a0мкФ` }],
    async auto(a) { Object.assign(S, { fr: 20, c: C }); ui.refresh(); await a.wait(3); await a.glide(20, 50, 5, (v) => { S.fr = Math.round(v); }); await a.wait(5); await a.glide(50, 100, 3, (v) => { S.fr = Math.round(v); }); await a.wait(3); await a.glide(100, 80, 1.5, (v) => { S.fr = Math.round(v); }); await a.wait(1.5); await a.glide(100, 40, 3, (v) => { S.c = Math.round(v); }); await a.wait(5); } },
];
const ui = createShow({
  id: "alternating", sound, chapters,
  reset(id) { S.hold = ""; if (id === "rms") Object.assign(S, { slow: true, udc: 100 }); if (id === "react") Object.assign(S, { src: "ac", f: 50 }); if (id === "phase") Object.assign(S, { kind: "r", go: true, angle: 0.6, heat: 0 }); if (id === "reson") Object.assign(S, { fr: 30, c: C }); },
  grab: () => ({ rms: () => ({ el: ui.spot(...world.at.lever(), 0.35), round: true, text: "Тұтқаны ұстап, жоғары-төмен жылжыт." }), react: () => ({ el: ui.spot(...world.at.knob(), 0.5), round: true, text: "Тұтқаны ұстап бұра: жиілік өзгереді." }), phase: () => ({ el: ui.spot(...world.at.disc(), 0.9), round: true, text: "Тілшелерді ұстап, қолмен айналдыр." }), reson: () => ({ el: ui.spot(...world.at.plate(), 0.42), round: true, text: "Қызыл тұтқаны ұстап, астарды жылжыт." }) })[ui.F.chapter](),
});
const around = (p, at) => Math.atan2(p[1] - at[1], p[0] - at[0]), wrap = (d) => Math.atan2(Math.sin(d), Math.cos(d));
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); S.hold = what; const p = world.wall(x, y, 0.15); S.grab = { lever: () => p[1] - world.leverY(S.udc), knob: () => around(p, DIAL), disc: () => around(p, DISC), plate: () => p[0] - gapOf(S.c) }[what](); if (what === "knob") { S.src = "ac"; S.turn = turnOf(S.f); } ui.refresh(); return true; },
  drag(x, y) { const h = S.hold, p = world.wall(x, y, 0.15); if (!p) return; if (h === "lever") S.udc = Math.round(clamp((p[1] - S.grab - LEVER[0]) / (LEVER[1] - LEVER[0]), 0, 1) * 32) * 10; if (h === "knob") { const a = around(p, DIAL); S.turn = clamp(S.turn - wrap(a - S.grab), -SWEEP, SWEEP); S.grab = a; S.f = freqOf(S.turn); } if (h === "disc") { const a = around(p, DISC), d = wrap(a - S.grab); S.grab = a; S.angle += d; S.token += energy(d); } if (h === "plate") S.c = capOf(clamp(p[0] - S.grab, 0.055, 0.55)); ui.refresh(); },
  up() { S.hold = ""; ui.refresh(); },
};
const energy = (d) => moment(S.kind, S.angle).p * d * 0.32;
function move(dt) {
  if (!dt) return; const t = ui.F.chapter, near = (now, to, k) => now + (to - now) * Math.min(1, dt * k);
  if (t === "rms") { S.a += speedOf() * TAU * dt; S.ac = S.slow ? Math.sin(S.a) ** 2 * 1.3 : near(S.ac, 1, 9); S.dc = near(S.dc, clamp(heat(S.udc), 0, 1.9) ** 0.75, 9); S.drift -= S.udc / 220 * 0.42 * dt; }
  if (t === "react") { S.a += (0.5 + S.f / 70) * TAU * dt; const ac = S.src === "ac", to = ac ? [current(coilX(S.f), 0), current(0, capX(S.f))] : [1, 0]; S.ib = S.ib.map((v, i) => near(v, to[i], ac ? 8 : 4)); S.drift -= ac ? 0 : 0.42 * S.ib[0] * dt; }
  if (t === "phase") { if (S.go && S.hold !== "disc") { const d = 1.55 * dt; S.token += energy(d); S.angle += d; } S.heat = near(S.heat, S.kind === "r" ? 1 : 0, 1.6); }
  if (t === "reson") { S.a += (0.5 + S.fr / 60) * TAU * dt; S.cur = near(S.cur, current(coilX(S.fr), capX(S.fr, S.c)), 9); const hit = tuned(); if (hit && !S.hit && !ui.F.auto) sound.match(); S.hit = hit; }
}
const sway = (i, size = 0.16) => Math.sin(S.a) * size * Math.sqrt(clamp(i, 0, 1.2));
const sync = () => { const t = ui.F.chapter, ac = S.src === "ac"; Object.assign(world.W, { spin: S.a / 3, sway: sway(1, S.slow ? 0.2 : 0.09), drift: S.drift, ac: S.ac, dc: S.dc, udc: S.udc, faceU: `${S.udc} В`, turn: turnOf(S.f), faceF: ac ? `${S.f} Гц` : "= 12 В", glowB: S.ib.map(shine), kind: S.kind, angle: S.angle, heat: S.heat, power: S.token, c: S.c, xl: coilX(S.fr), xc: capX(S.fr, S.c), glow: shine(S.cur), faceI: unit(S.cur, "А", 2), faceG: `${S.fr} Гц`, swing: t === "reson" ? [sway(S.cur)] : ac ? S.ib.map((i) => sway(i)) : [S.drift, 0] }); };
function readings() {
  const t = ui.F.chapter, at = (...p) => world.screen(...p), [title, text, tone] = tell[t](); ui.say(title, text, tone);
  if (t === "rms") { ui.tag("ac", at(-0.62, 1.85, 0), "айнымалы ток", RED); ui.tag("dc", at(0.72, 1.85, 0), "тұрақты ток", GREEN); }
  if (t === "react") { ui.tag("xl", at(0, 2.05, 0.2), "катушка", GOLD); ui.tag("xc", at(0, 0.3, 0.2), "конденсатор", BLUE); }
  if (t === "phase") { ui.tag("u", at(1.95, 2.85, 0), "U", RED); ui.tag("i", at(2.35, 2.85, 0), "I", BLUE); ui.tag("p", at(-1.75, 2.32, 0), "орташа қуат", INK); }
  if (t === "reson") { const xl = coilX(S.fr), xc = capX(S.fr, S.c), i = S.cur; ui.tag("ul", at(-0.9, 3.12, 0.1), `катушкада ${unit(i * xl, "В")}`, GOLD); ui.tag("uc", at(1.1, 3.12, 0.1), `конденсаторда ${unit(i * xc, "В")}`, BLUE); ui.tag("wl", at(-0.98, 0.3, 0.6), unit(xl, "Ом"), GOLD); ui.tag("wc", at(0.98, 0.3, 0.6), unit(xc, "Ом"), BLUE); ui.tag("f0", at(-2.1, 0.42, 0.1), `резонанс ${unit(resonant(S.c), "Гц")}`, GREEN); }
}
ui.start({ font: ["700 18px 'Brygada 1918'"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const g = ui.tick(dt); move(g); sync(); world.tick(dt, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

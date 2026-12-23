import { DOPE, clamp, diode, gap, kiloohm, nearest, pairs, solar } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { CELL, SUN, TRAY, createWorld } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const RED = "#a5231a", BLUE = "#1c4a9e", GREEN = "#1b6638", GOLD = "#7a4300", sound = createSound(), MOST = 5, ORDER = [16, 10, 19, 4, 22, 13], ASIDE = [1.5, 0.95];
const S = { t: 20, light: false, tx: ASIDE[0], ty: ASIDE[1], kind: "P", at: [], hold: "", grab: [0, 0], mx: 0, my: 0, moved: false, forward: true, U: 2, turn: 0, sun: 60, cloudy: false };
let world, clock = 0;
const deg = (v) => `${plain(v, 0)}\u00a0°C`, volt = (v) => `${plain(v, 1)}\u00a0В`, press = () => (S.forward ? S.U : -S.U), mA = () => Math.max(0, diode(press()) * 1000), lit = (v, x = 0, y = 2) => { S.light = v; [S.tx, S.ty] = v ? [x, y] : ASIDE; sound.click(); };
const dope = (kind, i) => { if (kind !== S.kind) { S.kind = kind; S.at = []; } if (S.at.length >= MOST) return; const free = i ?? ORDER.find((n) => !S.at.includes(n)); S.at = [...S.at, free]; sound.atom(); ui.refresh(); }, flip = (v) => { if (S.forward !== v) { S.forward = v; sound.turn(); } S.turn = v ? 0 : Math.PI; ui.refresh(); };
const tell = {
  pairs() {
    ui.law(); if (S.light) return ["Жарық электрондарды босатып жатыр", "Әр босаған электронның орнында қызыл кемтік қалады. Кедергі азайды.", GREEN]; if (S.t > 60) return ["Кристалл қызды: кедергі азайды!", "Металда керісінше болатын. Мұнда бос электрон мен кемтік көбейді.", RED];
    return S.t < 10 ? ["Суық кристалл ток өткізбейді дерлік", "Электрондар байланыста тұр.", BLUE] : ["Таза кремнийде бос электрон өте аз", "Фонарьді ұстап, кристалға жақындат."];
  },
  dope() {
    ui.law(); const n = S.at.length, d = DOPE[S.kind]; if (!n) return ["Таза кремний", "Табақшадан бір атомды ұстап, торға апар."];
    return S.kind === "P" ? ["n-типті жартылай өткізгіш", `Фосфорда ${d.outer} сыртқы электрон бар. Төртеуі байланысқа кетті, біреуі бос қалды.`, BLUE] : ["p-типті жартылай өткізгіш", `Борда ${d.outer} сыртқы электрон бар. Бір байланысқа электрон жетпеді: ол – кемтік.`, RED];
  },
  diode() { ui.law(); if (!S.U) return ["Кернеу жоқ", "Шекарада тосқауыл қабат тұр, ток жүрмейді."]; if (!S.forward) return ["Кері бағыт: ток жоқ", "Кемтіктер мен электрондар шекарадан алыстады, тосқауыл кеңейді.", RED]; return mA() < 0.5 ? ["Кернеу әлі аз", "Тосқауылдан өту үшін шамамен 0,7 В керек.", GOLD] : ["Тура бағыт: шам жанды", "Кемтіктер мен электрондар шекарада кездеседі, диод ток өткізеді.", GREEN]; },
  sun() { ui.law(); const I = solar(S.sun, S.cloudy); if (S.cloudy) return ["Бұлт жарықты жапты", "Жарық аз болса, босайтын электрон да аз. Субұрқақ аласарды.", BLUE]; if (I < 2) return ["Күн көкжиекте", "Жарық қиғаш түседі, ток әлсіз.", GOLD]; return I > 7 ? ["Күн төбеде: ток ең үлкен", "Жарық p–n ауысуда электрондарды босатып, ток тудырады.", GREEN] : ["Күн батареясы субұрқақты іске қосты", "Күнді ұстап, аспанмен жылжытып көр.", GREEN]; },
};
const chapters = [
  { id: "pairs", name: "Электрон және кемтік", enter: () => world.show("pairs"), controls: [{ kind: "range", id: "warm", label: "Температура", min: 0, max: 100, step: 5, jump: 20, get: () => S.t, set: (v) => { S.t = v; }, show: deg }, { kind: "choice", id: "lamp", label: "Фонарь", options: { off: "Өшірулі", on: "Қосулы" }, get: () => (S.light ? "on" : "off"), set: (v) => lit(v === "on") }],
    async auto(a) { Object.assign(S, { t: 0 }); lit(false); ui.refresh(); await a.wait(3.5); await a.glide(0, 100, 4, (v) => { S.t = v; }); await a.wait(5); await a.glide(100, 20, 2, (v) => { S.t = v; }); await a.wait(2); lit(true, -1, 1.6); ui.refresh(); await a.wait(3); await a.glide(-1, 1, 3, (v) => { S.tx = v; }); await a.wait(3); lit(false); ui.refresh(); } },
  { id: "dope", name: "Қоспа: n-тип және p-тип", enter: () => world.show("dope"), controls: [{ kind: "push", id: "g1", items: { phos: ["Фосфор қосу", () => dope("P")], bor: ["Бор қосу", () => dope("B")] } }, { kind: "push", id: "g2", items: { pure: ["Кристалды тазарту", () => { S.at = []; }] } }],
    async auto(a) { S.at = []; ui.refresh(); await a.wait(3); dope("P"); await a.wait(6); dope("P"); await a.wait(0.8); dope("P"); await a.wait(4); S.at = []; await a.wait(1.5); dope("B"); await a.wait(6); dope("B"); await a.wait(0.8); dope("B"); await a.wait(4); } },
  { id: "diode", name: "p–n ауысу және диод", enter: () => world.show("diode"), controls: [{ kind: "choice", id: "way", label: "Батареяның қосылуы", options: { fore: "Тура", back: "Кері" }, get: () => (S.forward ? "fore" : "back"), set: (v) => flip(v === "fore") }, { kind: "range", id: "volts", label: "Кернеу", min: 0, max: 3, step: 0.1, jump: 0.5, get: () => S.U, set: (v) => { S.U = v; }, show: volt }],
    async auto(a) { S.U = 0; flip(true); await a.wait(4); await a.glide(0, 0.6, 2, (v) => { S.U = v; }); await a.wait(4); await a.glide(0.6, 3, 3, (v) => { S.U = v; }); await a.wait(6); flip(false); await a.wait(8); flip(true); await a.wait(5); } },
  { id: "sun", name: "Күн батареясы", enter: () => world.show("sun"), controls: [{ kind: "range", id: "height", label: "Күннің орны", min: 5, max: 175, step: 5, jump: 30, get: () => S.sun, set: (v) => { S.sun = v; }, show: (v) => (v < 80 ? `кешке, ${plain(v, 0)}°` : v > 100 ? `таңертең, ${plain(180 - v, 0)}°` : "түсте") }, { kind: "choice", id: "sky", label: "Аспан", options: { clear: "Ашық", grey: "Бұлтты" }, get: () => (S.cloudy ? "grey" : "clear"), set: (v) => { S.cloudy = v === "grey"; } }],
    async auto(a) { Object.assign(S, { sun: 172, cloudy: false }); ui.refresh(); await a.wait(4); await a.glide(172, 90, 8, (v) => { S.sun = v; }); await a.wait(5); S.cloudy = true; ui.refresh(); await a.wait(5); S.cloudy = false; ui.refresh(); await a.wait(2); await a.glide(90, 8, 7, (v) => { S.sun = v; }); await a.wait(4); } },
];
const ui = createShow({
  id: "semi", sound, chapters,
  reset(id) { S.hold = ""; if (id === "pairs") Object.assign(S, { t: 20, light: false, tx: ASIDE[0], ty: ASIDE[1] }); if (id === "dope") Object.assign(S, { kind: "P", at: [] }); if (id === "diode") Object.assign(S, { forward: true, turn: 0, U: 2 }); if (id === "sun") Object.assign(S, { sun: 60, cloudy: false }); },
  grab: () => ({ pairs: () => ({ el: ui.spot(...world.at.torch(), 0.4), round: true, text: "Фонарьді ұстап, кристалға апар." }), dope: () => ({ el: ui.spot(...world.at.atom(), 0.5), round: true, text: "Атомды ұстап, кристалл торына апар." }), diode: () => ({ el: ui.spot(...world.at.cell(), 0.75), round: true, text: "Батареяны ұстап, аударып қой: ток бағыты өзгереді." }), sun: () => ({ el: ui.spot(...world.at.sun(), 0.45), round: true, text: "Күнді ұстап, аспанмен жылжыт." }) })[ui.F.chapter](),
});
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); const [px, py] = world.wall(x, y); S.hold = what; S.moved = false; if (what === "torch") { S.grab = [px - S.tx, py - S.ty]; if (!S.light) { S.light = true; sound.click(); } } else S.grab = [px, py]; if (what.startsWith("atom")) { [S.mx, S.my] = [px, py]; } ui.refresh(); return true; },
  drag(x, y) {
    const [px, py] = world.wall(x, y), h = S.hold; if (Math.hypot(px - S.grab[0], py - S.grab[1]) > 0.08) S.moved = true; if (h === "torch") { S.tx = clamp(px - S.grab[0], -1.8, 1.8); S.ty = clamp(py - S.grab[1], 0.9, 2.8); } if (h.startsWith("atom")) [S.mx, S.my] = [px, py]; if (h === "battery") S.turn = clamp((S.forward ? 0 : Math.PI) + (S.forward ? 1 : -1) * Math.abs(px - S.grab[0]) * 2, 0, Math.PI);
    if (h === "sun") S.sun = clamp(Math.atan2(Math.max(0.01, py - SUN.y), px - SUN.x) * 180 / Math.PI, 5, 175); ui.refresh();
  },
  up() { const h = S.hold; S.hold = ""; if (h.startsWith("atom")) { const k = h.slice(4), near = nearest(S.mx, S.my, k === S.kind ? S.at : []); if (!S.moved) dope(k); else if (near.d < 0.5) dope(k, near.i); } if (h === "battery") flip(S.moved ? S.turn < Math.PI / 2 : !S.forward); ui.refresh(); },
};
const sync = () => { const doping = ui.F.chapter === "dope", t = doping ? 20 : S.t, light = !doping && S.light, U = press(); Object.assign(world.W, { t: S.t, light, tx: S.tx, ty: S.ty, pairs: doping && S.at.length ? 0 : pairs(t, light), R: kiloohm(t, light, doping ? S.at.length : 0), dope: { kind: S.kind, at: doping ? S.at : [] }, held: S.hold, mx: S.mx, my: S.my, turn: S.turn, gap: gap(U), flow: mA() / 22, mA: `${plain(mA(), 1)} мА`, sun: S.sun, cloudy: S.cloudy, I: solar(S.sun, S.cloudy) }); };
function readings() {
  const t = ui.F.chapter, at = (...p) => world.screen(...p), [title, text, tone] = tell[t](); ui.say(title, text, tone);
  if (t === "pairs" || t === "dope") { ui.tag("fe", at(-0.95, 3.28, 0), "бос электрон – көк", BLUE); ui.tag("ho", at(0.95, 3.28, 0), "кемтік – қызыл", RED); } if (t === "dope") { ui.tag("pp", at(TRAY.P[0], -0.02, 1.75), "фосфор", GOLD); ui.tag("bb", at(TRAY.B[0], -0.02, 1.75), "бор", GREEN); }
  if (t === "diode") { ui.tag("tp", at(-1.05, 2.78, 0), "p: кемтіктер", RED); ui.tag("tn", at(1.05, 2.78, 0), "n: электрондар", BLUE); ui.tag("ba", at(CELL[0], 0.0, CELL[2] + 0.4), S.forward ? "тура" : "кері", S.forward ? GREEN : RED); }
}
ui.start({ font: ["700 18px 'Google Sans'"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const g = ui.tick(dt); sync(); world.tick(dt, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

import { AGES, FAR, HUBBLE, SUN_LY, SUN_YEAR, clamp, galacticSpeed, observed, recession, shift } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { AGE_X, BALLOON, BALL_R, BANDS, MID, RAIL, RAIL_X, TRACK, WIDE, createWorld, lineX, mpcAt, trackX } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const RED = "#b02a12", BLUE = "#1f3fd1", GREEN = "#17633f", GOLD = "#7a5200", INK = "#141a33", sound = createSound(), TOP = 1.35, SIDE = 0.06, GROW = [1, 2.2], SCALE = 100;
const S = { tilt: 0.75, turn: 0.4, myr: 0, kind: "spiral", mpc: 100, grow: 1, seat: 0, u: 0, hold: "", last: [0, 0], grab: 0 };
const unit = (v, u, n = 0) => `${plain(v, n)}\u00a0${u}`, group = (v) => String(Math.round(v)).replace(/(\d)(?=(\d{3})+$)/g, "$1\u00a0"), ageStep = () => clamp(Math.round(S.u), 0, 5);
let world, clock = 0, goal = null, boomed = false;
const KINDS = { spiral: ["Спираль", "Спиральді галактика", "Жеңдерінде жас көгілдір жұлдыздар мен газ көп. Андромеда осындай."], barred: ["Торқосақты", "Торқосақты спираль", "Ортасынан жолақ өтеді, жеңдері соның ұшынан басталады. Біздің Галактика осындай."], elliptic: ["Эллипс", "Эллипстік галактика", "Газы аз, жаңа жұлдыз тумайды. Жұлдыздары кәрі, қызғылт."], irregular: ["Бұрыс", "Бұрыс галактика", "Белгілі пішіні жоқ. Магеллан бұлттары осындай."] };
const tell = {
  milky() { ui.law([["диаметрі", "100 мың жарық жылы", BLUE]], [["v", `${Math.round(galacticSpeed(SUN_LY, SUN_YEAR) / 10) * 10}\u00a0км/с`, RED], "", ["T", unit(SUN_YEAR, "млн жыл"), GOLD]]); const n = S.myr / SUN_YEAR; return n > 0.05 ? [n > 0.97 && n < 1.05 ? "Күн бір толық айналым жасады" : "Күн Галактика орталығын айналып барады", `${group(S.myr)}\u00a0млн жыл өтті. Соңғы айналым басталғанда Жерде динозаврлар жаңа пайда болған.`, GREEN] : S.tilt < 0.3 ? ["Қырынан: жұқа табақ", "Біз табақтың ішінде тұрмыз. Сондықтан ол аспанда жолақ – Құс жолы болып көрінеді.", BLUE] : ["Біздің Галактика – Құс жолы", "Онда 200 миллиардтай жұлдыз бар. Күн – соның біреуі, ол орталықта емес.", GREEN]; },
  kinds() { ui.law(); return [KINDS[S.kind][1], KINDS[S.kind][2], GREEN]; },
  away() { const v = recession(S.mpc); ui.law([["v", `${group(v)} км/с`, RED], "=", ["H", `${HUBBLE}`, INK], "·", ["d", unit(S.mpc, "Мпк"), BLUE]], [["z", plain(shift(S.mpc), 3), GOLD]]); return S.mpc < 30 ? ["Жақын галактика: сызықтар орнында", "Галактиканы ұстап, алысқа апар.", BLUE] : S.mpc < 260 ? ["Сызықтар қызылға ығысты", "Галактика бізден алыстап барады, жарық толқыны созылады.", GREEN] : ["Неғұрлым алыс – соғұрлым жылдам", "Қызыл сызық 656 нм орнына " + unit(observed(656.3, S.mpc), "нм") + " жерде тұр.", RED]; },
  balloon() { const [a, b] = world.mates().length ? world.mates().map(([, w]) => w * SCALE) : [0, 0]; ui.law([["сары", `${Math.round(a)} → ${Math.round(a * S.grow)}`, GOLD]], [["қызыл", `${Math.round(b)} → ${Math.round(b * S.grow)}`, RED]]); return S.grow < 1.05 ? ["Шардың беті – кеңістік", "Галактикалар оған жабысып тұр. Шарды үрлеп көр.", BLUE] : S.grow < 1.5 ? ["Бәрі бір-бірінен алыстап барады", "Галактика өзі ұшпайды, арадағы кеңістік созылады.", GREEN] : ["Алыс галактика көбірек алыстады", "Кез келген галактикадан қарасаң да солай. Ғаламның ортасы жоқ.", RED]; },
  bang() { const [name, time, heat, text] = AGES[ageStep()]; ui.law([["уақыт", time, BLUE]], [["температура", heat, RED]]); return [name, text, [RED, RED, GOLD, GOLD, BLUE, GREEN][ageStep()]]; },
};
const chapters = [
  { id: "milky", name: "Біздің Галактика", enter: () => { Object.assign(world.W, { kind: "barred" }); world.show("milky"); }, controls: [{ kind: "push", id: "face", items: { over: ["Үстінен", () => { goal = { tilt: TOP }; }], edge: ["Қырынан", () => { goal = { tilt: SIDE }; }] } }, { kind: "range", id: "cosmic", label: "Өткен уақыт", min: 0, max: 460, step: 10, jump: 20, get: () => Math.round(S.myr / 10) * 10, set: (v) => { S.myr = v; }, show: (v) => unit(v, "млн жыл") }],
    async auto(a) { const lean = (v, sec) => a.glide(S.tilt, v, sec, (x) => { S.tilt = x; }); goal = null; Object.assign(S, { tilt: 0.75, myr: 0 }); ui.refresh(); await a.wait(5); await lean(SIDE, 3); await a.wait(6); await lean(TOP, 3); await a.wait(1.5); await a.glide(0, SUN_YEAR, 8, (v) => { S.myr = v; }); await a.wait(5); } },
  { id: "kinds", name: "Галактика түрлері", enter: () => world.show("kinds"), controls: [{ kind: "choice", id: "shape", label: "Түрі", options: Object.fromEntries(Object.entries(KINDS).map(([k, [n]]) => [k, n])), get: () => S.kind, set: (v) => { S.kind = v; sound.chime(); } }],
    async auto(a) { goal = null; S.tilt = 0.9; for (const k of Object.keys(KINDS)) { S.kind = k; sound.chime(); ui.refresh(); await a.glide(S.turn, S.turn + 1.1, 7.5, (v) => { S.turn = v; }); } } },
  { id: "away", name: "Қызыл ығысу", enter: () => world.show("away"), controls: [{ kind: "range", id: "gap", label: "Галактикаға дейін", min: 0, max: FAR, step: 5, jump: 50, get: () => Math.round(S.mpc / 5) * 5, set: (v) => { S.mpc = v; }, show: (v) => unit(v, "Мпк") }],
    async auto(a) { const to = (v, sec) => a.glide(S.mpc, v, sec, (x) => { S.mpc = x; }); S.mpc = 0; ui.refresh(); await a.wait(5); await to(200, 5); await a.wait(5.5); await to(FAR, 5); await a.wait(6); } },
  { id: "balloon", name: "Ғаламның ұлғаюы", enter: () => { S.seat = world.frontSeat(S.seat); world.show("balloon"); }, controls: [{ kind: "range", id: "blow", label: "Кеңістіктің созылуы", min: 100, max: 220, step: 5, jump: 20, get: () => Math.round(S.grow * 20) * 5, set: (v) => { S.grow = v / 100; }, show: (v) => `${plain(v / 100, 1)} есе` }, { kind: "push", id: "move", items: { other: ["Басқа галактикаға көшу", () => { S.seat = world.frontSeat(S.seat); sound.chime(); }] } }],
    async auto(a) { const to = (v, sec) => a.glide(S.grow, v, sec, (x) => { S.grow = x; }); S.grow = 1; ui.refresh(); await a.wait(5); await to(2.2, 6); await a.wait(5); S.seat = world.frontSeat(S.seat); S.grow = 1; sound.chime(); ui.refresh(); await a.wait(3); await to(2.2, 5); await a.wait(4); } },
  { id: "bang", name: "Үлкен жарылыс", enter: () => world.show("bang"), controls: [{ kind: "range", id: "epoch", label: "Ғаламның жасы", min: 0, max: 50, step: 1, jump: 10, get: () => Math.round(S.u * 10), set: (v) => { S.u = v / 10; }, show: () => AGES[ageStep()][1] }],
    async auto(a) { S.u = 0; ui.refresh(); await a.wait(3.5); for (let i = 1; i < 6; i++) { await a.glide(S.u, i, 2, (v) => { S.u = v; }); await a.wait(3.6); } } },
];
const ui = createShow({
  id: "cosmos", sound, chapters,
  reset() { Object.assign(S, { tilt: 0.75, turn: 0.4, myr: 0, kind: "spiral", mpc: 100, grow: 1, u: 0, hold: "" }); goal = null; },
  grab: () => { const disc = () => ({ el: ui.spot(...MID, 0, 1), round: true, text: "Галактиканы ұстап, кез келген жағына бұр." }); return { milky: disc, kinds: disc, away: () => ({ el: ui.spot(trackX(S.mpc), TRACK[2], 0, 0.4), round: true, text: "Галактиканы ұстап, оңға – алысқа сүйре." }), balloon: () => ({ el: ui.spot(...BALLOON, -0.3, BALL_R * S.grow), round: true, text: "Шарды ұстап, сыртқа қарай соз: ол үрленеді." }), bang: () => ({ el: ui.spot(AGE_X(S.u), RAIL[0] + 0.07, RAIL[1], 0.2), round: true, text: "Шарикті ұстап, уақыт бойымен жылжыт." }) }[ui.F.chapter](); },
});
const reach = (x, y) => { const p = world.wall(x, y, -0.3); return Math.hypot(p[0] - BALLOON[0], p[1] - BALLOON[1]); };
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); S.hold = what; goal = null; S.last = [x, y]; if (what === "runner") S.grab = world.wall(x, y, 0)[0] - trackX(S.mpc); if (what === "balloon") S.grab = reach(x, y); if (what === "age") S.grab = world.wall(x, y, RAIL[1])[0] - AGE_X(S.u); return true; },
  drag(x, y) { const h = S.hold; if (!h) return; if (h === "galaxy") { S.turn += (x - S.last[0]) * 0.008; S.tilt = clamp(S.tilt + (y - S.last[1]) * 0.006, 0, Math.PI / 2); S.last = [x, y]; } if (h === "runner") S.mpc = clamp(mpcAt(world.wall(x, y, 0)[0] - S.grab), 0, FAR); if (h === "balloon") { const r = reach(x, y); S.grow = clamp(S.grow + (r - S.grab) / BALL_R, ...GROW); S.grab = r; } if (h === "age") S.u = clamp((world.wall(x, y, RAIL[1])[0] - S.grab + RAIL_X) / (2 * RAIL_X) * 5, 0, 5); ui.refresh(); },
  up() { S.hold = ""; ui.refresh(); },
};
function move(dt) {
  const t = ui.F.chapter;
  if (goal) { const d = goal.tilt - S.tilt, step = Math.min(Math.abs(d), dt * 0.9); S.tilt += Math.sign(d) * step; if (Math.abs(d) - step < 0.001) goal = null; }
  if (t === "kinds" && !S.hold && !ui.F.auto) S.turn += dt * 0.08;
  if (t === "bang" && S.u > 0.02 && S.u < 1) { if (!boomed) sound.boom(); boomed = true; } else if (S.u <= 0.02 || t !== "bang") boomed = false;
}
function sync() { Object.assign(world.W, { kind: ui.F.chapter === "milky" ? "barred" : S.kind, tilt: S.tilt, turn: S.turn, myr: ui.F.chapter === "milky" ? S.myr : 0, mpc: S.mpc, grow: S.grow, seat: S.seat, u: S.u }); }
function readings() {
  const t = ui.F.chapter, at = (...p) => world.screen(...p), [title, text, tone] = tell[t](); ui.say(title, text, tone);
  if (t === "milky") { const p = world.homeAt(); ui.tag("sn", at(p[0], p[1] + 0.2, p[2]), "Күн осында", GOLD); }
  if (t === "away") { ui.tag("us", at(TRACK[0], TRACK[2] + 0.42, 0), "біз", BLUE); ui.tag("lb", at(-WIDE / 2 + 0.55, BANDS[0] + 0.27, 0), "зертханада", INK); ui.tag("ob", at(-WIDE / 2 + 0.6, BANDS[1] - 0.27, 0), "галактикадан", INK); ui.tag("ha", at(lineX(656.3), BANDS[0] + 0.27, 0), "656 нм", RED); }
  if (t === "balloon") { world.mates().forEach(([k, w], i) => { const p = world.seatAt(k); const u = Math.hypot(p[0] - BALLOON[0], p[1] - BALLOON[1]) || 1; ui.tag(`m${i}`, at(p[0] + (p[0] - BALLOON[0]) / u * 0.34, p[1] + (p[1] - BALLOON[1]) / u * 0.22, p[2]), unit(w * SCALE * S.grow, "Мпк"), [GOLD, RED][i]); }); const h = world.seatAt(S.seat); ui.tag("hm", at(h[0], h[1] - 0.22, h[2]), "бақылаушы", BLUE); }
  if (t === "bang") ui.tag("ag", at(AGE_X(ageStep()), RAIL[0] + 0.36, RAIL[1]), AGES[ageStep()][1], RED);
}
ui.start({ font: ["700 18px 'Exo 2'"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const g = ui.tick(dt); move(g); sync(); world.tick(g, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

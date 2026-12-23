import { BEAT, H, PUSH_MAX, TAPE, accel, beats, clamp, endTime, makeRun, placeAt, speedAt, turnTime } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { TOP_X, ballAt, createWorld } from "./world.mjs";
import { byId } from "../ортақ/flow.mjs";
import { plain } from "../ортақ/free-plot.mjs";
import { createFree } from "../ортақ/free-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
/* run — жіберілген шардың қозғалысы, s — орны, swing — қолдың соңғы жылдамдығы (м/с) */
const TEAL = "#0c6a58", RUST = "#a8461a", V = { h: 0.05, s: 0, start: 0, run: null, t: 0, over: false, held: "", grab: [], swing: 0, seen: 0, noise: 0, last: 0 }, sound = createSound(), OLD_PACE = [], FLICK = 0.12, POINTS = 60;
let world, clock = 0; const cmText = (v) => `${plain(v * 100).replace(/,0$/, "")}\u00a0см`, ms2 = (v) => `${plain(v, 2)}\u00a0м/с²`, sec = (v) => `${plain(v, 2)}\u00a0с`;
const curve = (f, upTo) => (V.run ? Array.from({ length: POINTS + 1 }, (_, i) => [upTo * i / POINTS, f(V.run, upTo * i / POINTS)]) : []);
const keepRun = () => { if (!V.run || V.t < 0.4) return; const name = `h = ${cmText(V.run.h)}${V.run.v0 < 0 ? ", жоғары" : ""}`; ui.keep({ name, points: curve(placeAt, V.t) }); const i = OLD_PACE.findIndex((r) => r.name === name); if (i >= 0) OLD_PACE.splice(i, 1); OLD_PACE.push({ name, points: curve(speedAt, V.t) }); OLD_PACE.splice(0, OLD_PACE.length - 3); };
/* Шарды қайтадан бастапқы орнына қояды */
function ready(s = V.start) { keepRun(); Object.assign(V, { run: null, s, start: s, t: 0, over: false, seen: 0 }); }
function release(v0 = 0) { if (V.run) ready(); V.start = V.s; V.run = makeRun(V.s, v0, V.h); V.t = 0; V.over = false; V.seen = 0; ui.F.live = true; ui.F.paused = false; sound.lift(); }
const tilt = (h) => { ready(V.start); V.h = clamp(h, H.min, H.max); };
/* Авто: үш биіктік, сосын төменнен жоғары итеру */
async function auto(a) { for (const h of [0.05, 0.1, 0.2]) { ready(0); await a.glide(V.h, h, 0.9, (v) => { V.h = v; ui.refresh(); }); await a.wait(0.4); release(); ui.refresh(); await a.until(() => V.over); await a.wait(1.3); } ready(1.4); await a.glide(V.h, 0.08, 0.9, (v) => { V.h = v; ui.refresh(); }); await a.wait(0.4); release(-0.9); ui.refresh(); await a.until(() => V.over); await a.wait(1); }
function move(dt) {
  if (!V.run || V.over || !dt) return; V.t = Math.min(V.t + dt, endTime(V.run)); V.s = placeAt(V.run, V.t); const now = Math.abs(speedAt(V.run, V.t)), n = Math.floor(V.t / BEAT + 1e-6); if (n > V.seen) { V.seen = n; sound.tick(); } V.noise += dt; if (V.noise > 0.12 && now > 0.04) { V.noise = 0; sound.roll(now); } if (V.t >= endTime(V.run) - 1e-9) { V.over = true; sound.hit(); ui.done(); ui.refresh(); }
}
function story() {
  const a = accel(V.h); if (V.held === "end") return [`Науаның биіктігі ${cmText(V.h)}`, `Науа неғұрлым көлбеу болса, үдеу соғұрлым үлкен: a = ${ms2(a)}.`, TEAL]; if (V.held === "ball") return ["Шар қолыңда", "Жай ғана жібер немесе сілтеп жібер: жоғары не төмен итеруге болады.", ""];
  if (!V.run) return ["Шар жіберуге дайын", "Шарды ұстап, керек жеріне апарып жібер. Науаның сол жақ шетін көтеріп, көлбеуін өзгерт.", ""]; if (V.run.v0 < 0 && V.t < turnTime(V.run)) return ["Жоғары қарай баяулап барады", "Үдеу төмен қарай бағытталған, сондықтан жылдамдық кемиді. Жоғарғы нүктеде v = 0.", RUST];
  if (V.over) return [V.run.v0 ? `Үдеу бүкіл жолда бірдей: ${ms2(a)}` : `${plain(V.run.s0 ? (TAPE - V.run.s0) : TAPE, 2)} м жолды ${sec(V.t)}-та жүрді`, V.run.v0 ? "v(t) – түзу сызық: жоғары шыққанда да, төмен түскенде де көлбеуі өзгермейді." : `a = 2s : t² = ${ms2(a)}. Әр 0,5 с сайынғы жолдарының қатынасы 1 : 3 : 5 : 7.`, TEAL];
  return ["Теңүдемелі қозғалыс", `Жылдамдығы әр секунд сайын ${plain(a, 2)} м/с-қа артады. Сары шарлар – әр 0,5 с сайынғы орны.`, TEAL];
}
const ui = createFree({
  id: "accel", sound, auto, reset: () => { V.run = null; Object.assign(V, { h: 0.05, held: "" }); ready(0); OLD_PACE.length = 0; ui.F.old = []; },
  panel: [{ kind: "range", id: "height", label: "Науаның биіктігі h", min: H.min * 100, max: H.max * 100, step: 1, get: () => Math.round(V.h * 100), set: (v) => tilt(v / 100), show: () => cmText(V.h) }, { kind: "range", id: "from", label: "Бастапқы орны", min: 0, max: 150, step: 5, get: () => Math.round(V.start * 100), set: (v) => ready(v / 100), show: () => cmText(V.start) }, { kind: "push", id: "let-go", label: "Шар", items: { drop: ["Жіберу", () => { if (V.run) ready(); release(); }], push: ["Жоғары итеру", () => { ready(V.start < 0.5 ? 1.4 : V.start); release(-0.9); }], place: ["Орнына қою", () => ready()] } }],
  side: [{ kind: "plot", id: "way", x: "t, с", y: "Орны s, м" }, { kind: "plot", id: "rate", x: "t, с", y: "Жылдамдығы v, м/с" }, { kind: "facts", items: { a: ["Үдеуі a", TEAL], v: ["Жылдамдығы v", RUST], t: ["Уақыты t"] } }],
  tips: [() => { const [x, y] = ballAt(V.s, V.h); return { el: ui.spot(x, y, 0, 0.32), round: true, text: "Шарды ұстап апарып, жібер. Сілтесең, жылдамдықпен кетеді." }; }, () => ({ el: ui.spot(TOP_X + 0.2, 0.5 + V.h * 4.4, 0, 0.4), round: true, text: "Науаның шетін көтеріп-түсір." }), () => ({ el: byId("auto"), text: "Мұны бассаң, бүкіл тәжірибе өзі жүреді." })],
});
const scaleM = () => { const a = ballAt(0, V.h), b = ballAt(1, V.h), p = world.screen(...a), q = world.screen(...b); return q[0] - p[0]; }, hand = {
  hover: (x, y) => ({ ball: "pointer", end: "ns-resize" })[world.hand(x, y)] || "grab",
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); const s = V.s; if (what === "ball") { ready(s); V.grab = [x, s]; } else { ready(); V.grab = [y, V.h]; } Object.assign(V, { held: what, swing: 0, last: performance.now() }); return true; },
  drag(x, y) { if (V.held === "end") { const k = Math.abs(world.screen(0, 1)[1] - world.screen(0, 0)[1]) * 4.4; V.h = clamp(V.grab[1] - (y - V.grab[0]) / k, H.min, H.max); ui.refresh(); return; } const now = performance.now(), dt = Math.max(0.008, (now - V.last) / 1000), was = V.s; V.s = clamp(V.grab[1] + (x - V.grab[0]) / scaleM(), 0, 1.52); V.swing = V.swing * 0.5 + (V.s - was) / dt * 0.5; V.last = now; V.start = V.s; ui.refresh(); },
  up() { const what = V.held; V.held = ""; if (what === "ball") { const idle = performance.now() - V.last > 90, v0 = idle || Math.abs(V.swing) < FLICK ? 0 : clamp(V.swing, -PUSH_MAX, PUSH_MAX); release(v0); } ui.refresh(); },
};
function readings() {
  const a = accel(V.h), v = V.run ? speedAt(V.run, V.t) : 0; ui.say(...story()); ui.clock(sec(V.t)); ui.fact("a", ms2(a), a / accel(H.max)); ui.fact("v", `${plain(v, 2)}\u00a0м/с`, Math.abs(v) / 1.8); ui.fact("t", sec(V.t)); if (!ui.F.old.length) OLD_PACE.length = 0;
  const marks = V.run ? beats(V.run, V.t) : []; ui.plots.way({ runs: [...ui.F.old, { points: curve(placeAt, V.t), color: TEAL }], xr: [0, 5], yr: [0, TAPE], dots: marks.map((s, i) => ({ x: i * BEAT, y: s, r: 4.5, color: "#e08a1e" })) }); ui.plots.rate({ runs: [...OLD_PACE.map((r) => ({ points: r.points, ghost: true, name: "" })), { points: curve(speedAt, V.t), color: RUST }], xr: [0, 5], yr: [-1, 2], lines: [{ y: 0, text: "", color: "#a08d78" }] });
  const [x, y] = ballAt(V.s, V.h); ui.tag("v", world.screen(x + v / 2, y + 0.68, 0.1), V.run && Math.abs(v) > 0.03 ? `v = ${plain(v, 2)} м/с` : "", TEAL);
}
ui.start({ font: ["700 18px Lora"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { move(ui.tick(dt)); Object.assign(world.W, { s: V.s, h: V.h, t: V.t, v: V.run && !V.over ? speedAt(V.run, V.t) : 0, marks: V.run ? beats(V.run, V.t) : [] }); world.tick(dt); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

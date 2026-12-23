import { V_MAX, addSpeeds, clamp, gamma, newtonSpeed, shorten, trueSpeed } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { GOAL, K_MAX, PACE, POST_Y, RAIL_S, REST_X, SHIP_Y, START, WALL_C, createWorld, onLine } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const RED = "#b3204e", BLUE = "#2c3fae", GREEN = "#12633a", GOLD = "#7a4c00", INK = "#1e1a40", sound = createSound(), BALL = 0.3, L0 = 100, REST = 1.4;
const S = { v: 0.5, kind: "light", t: 0, pause: 0, landed: [false, false], clockT: 0, K: 0.2, hold: "", grab: 0 };
const unit = (v, u, n = 0) => `${plain(v, n)}\u00a0${u}`, share = (b, n = 2) => `${plain(b, n)}c`, root = () => ["√(1 – v²/c²)", plain(1 / gamma(S.v), 2), BLUE], near1 = (b) => (b > 0.995 ? plain(Math.floor(b * 1000) / 1000, 3) : plain(b, 2));
const pace = (i) => (S.kind === "light" ? 1 : i ? BALL : addSpeeds(BALL, S.v)), frontAt = (i) => Math.min(GOAL, START + pace(i) * PACE * S.t);
let world, clock = 0, ticks = [0, 0];
const tell = {
  light() { const v = S.v; if (S.kind === "light") { ui.law([["кемеден", "c", RED], "=", ["станциядан", "c", BLUE]]); return S.landed[0] ? ["Екі сәуле бір мезетте жетті!", "Кеменің жылдамдығы жарыққа қосылмайды.", GREEN] : ["Екі сәуле қатар ұшып барады", `Біреуі ${share(v)} жылдамдықпен ұшқан кемеден шықты.`, BLUE]; } ui.law([["u", share(pace(0)), RED], "=", { over: [["u′ + v", `${share(BALL, 1)} + ${share(v)}`, INK]], under: [["1 + u′v/c²", plain(1 + BALL * v, 2), BLUE]] }]); return v < 0.03 ? ["Кеме тұр: екі доп бірдей ұшады", "Кемені қозғалт та, айырмасын көр.", BLUE] : ["Кемеден атылған доп озып кетті", "Допқа кеменің жылдамдығы қосылды. Бірақ қосындысы c-ден аспайды.", GOLD]; },
  clock() { const g = gamma(S.v); ui.law([["t", unit(S.clockT, "с", 1), INK], "=", { over: [["t₀", unit(S.clockT / g, "с", 1), RED]], under: [root()] }]); return S.v < 0.03 ? ["Екі сағат бірдей жүреді", "Кеме тұр. Оны жылдамдатып көр.", BLUE] : g < 1.05 ? ["Айырмасы әзірге болмашы", "Ол жарыққа жақын жылдамдықта ғана байқалады.", GOLD] : ["Кемедегі сағат баяу жүреді", `Жарық қиғаш, ұзын жолмен жүреді. Сондықтан әр соғуы ${plain(g, 2)} есе ұзақ.`, GREEN]; },
  length() { ui.law([["L", unit(shorten(L0, S.v), "м"), RED], "=", ["L₀", unit(L0, "м"), INK], "·", root()]); return S.v < 0.03 ? ["Кеме тұр: ұзындығы 100 м", "Оны жылдамдатып көр.", BLUE] : S.v < 0.4 ? ["Қысқаруы әзірге болмашы", "Ол жарыққа жақын жылдамдықта ғана байқалады.", GOLD] : ["Кеме қысқарып көрінеді", "Тек қозғалыс бағытында қысқарады, ені өзгермейді. Ішіндегілер ештеңе сезбейді.", GREEN]; },
  limit() { const b = trueSpeed(S.K), n = newtonSpeed(S.K); ui.law([["E", `${plain(S.K, 1)}\u00a0mc²`, GOLD], "→", ["v", `${near1(b)}c`, RED]], [["Ньютонша", `${plain(n, 2)}c`, BLUE]]); return S.K < 0.03 ? ["Қозғалтқыш өшірулі", "Кемеге энергия бер.", INK] : n < 0.7 ? ["Екі кеме әзірге жақын ұшады", "Баяу қозғалыста Ньютон заңы дұрыс дерлік.", BLUE] : n < 1.001 ? ["Екі кеменің арасы алшақтап барады", "Жылдамдық артқан сайын Ньютон заңы дәл болмай қалады.", GOLD] : ["Жарықты қуып жете алмайсың", "Ньютонша кеме c-ден асып кетер еді. Шын кеме c-ге жақындай береді, бірақ жетпейді.", RED]; },
};
const restart = () => { S.t = 0; S.pause = 0; S.landed = [false, false]; }, setV = (v) => { S.v = clamp(v, 0, V_MAX); restart(); S.clockT = 0; world?.clearTrail(); };
const speedRange = (id) => ({ kind: "range", id, label: "Кеменің жылдамдығы", min: 0, max: 99, step: 1, jump: 5, get: () => Math.round(S.v * 100), set: (v) => setV(v / 100), show: (v) => share(v / 100) });
const chapters = [
  { id: "light", name: "Жарықтың жылдамдығы", enter: () => { restart(); world.show("light"); }, controls: [{ kind: "choice", id: "cargo", label: "Не жіберіледі?", options: { light: "Жарық", ball: "Доп" }, get: () => S.kind, set: (v) => { S.kind = v; restart(); } }, speedRange("va")],
    async auto(a) { const set = async (kind, v, sec) => { S.kind = kind; setV(v); sound.click(); ui.refresh(); await a.wait(sec); }; await set("ball", 0, 4.5); await set("ball", 0.6, 9); await set("light", 0.6, 9); await set("light", 0.9, 9); } },
  { id: "clock", name: "Уақыт баяулайды", enter: () => { setV(S.v); world.show("clock"); }, controls: [speedRange("vb")],
    async auto(a) { const set = async (v, sec) => { setV(v); sound.click(); ui.refresh(); await a.wait(sec); }; await set(0, 5); await set(0.6, 11); await set(0.9, 11); } },
  { id: "length", name: "Ұзындық қысқарады", enter: () => world.show("length"), controls: [speedRange("vc")],
    async auto(a) { const to = (v, sec) => a.glide(S.v, v, sec, setV); S.v = 0; ui.refresh(); await a.wait(3.5); await to(0.3, 3); await a.wait(3.5); await to(0.87, 5); await a.wait(5); await to(0.99, 3); await a.wait(4); await to(0, 3); } },
  { id: "limit", name: "Жарықты қуып жету", enter: () => world.show("limit"), controls: [{ kind: "range", id: "burn", label: "Берілген энергия", min: 0, max: 50, step: 1, jump: 5, get: () => Math.round(S.K * 10), set: (v) => { S.K = v / 10; }, show: (v) => `${plain(v / 10, 1)}\u00a0mc²` }],
    async auto(a) { const to = (v, sec) => a.glide(S.K, v, sec, (k) => { S.K = k; }); S.K = 0; ui.refresh(); await a.wait(3); await to(0.2, 3); await a.wait(4); await to(1, 4); await a.wait(5); await to(5, 6); await a.wait(5); } },
];
const ui = createShow({
  id: "einstein", sound, chapters,
  reset() { Object.assign(S, { v: 0.5, kind: "light", clockT: 0, K: 0.2, hold: "" }); restart(); },
  grab: () => (ui.F.chapter === "limit" ? { el: ui.spot(...world.at.fuel(S.K), 0.3), round: true, text: "Тұтқаны ұстап, кемеге энергия бер." } : { el: ui.spot(...world.at.speed(S.v), 0.3), round: true, text: { light: "Тұтқаны ұстап, кеменің жылдамдығын өзгерт.", clock: "Тұтқаны ұстап, кемені жылдамдат. Екі сағатты салыстыр.", length: "Тұтқаны ұстап, кемені жылдамдат. Сызғышқа қара." }[ui.F.chapter] }),
});
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); S.hold = what; S.grab = world.wall(x, y, RAIL_S[3])[0] - world.at[what](what === "fuel" ? S.K : S.v)[0]; ui.refresh(); return true; },
  drag(x, y) { const p = S.hold && world.wall(x, y, RAIL_S[3]); if (!p) return; const u = clamp((p[0] - S.grab - RAIL_S[0]) / 2 / RAIL_S[2] + 0.5, 0, 1); if (S.hold === "fuel") S.K = u * K_MAX; else setV(u); ui.refresh(); },
  up() { S.hold = ""; ui.refresh(); },
};
function move(dt) {
  const t = ui.F.chapter;
  if (t === "light") { if (S.t === 0 && dt > 0 && S.pause < 0.7) S.pause += dt; else if (!S.landed[0] || !S.landed[1]) { if (S.t === 0) sound.launch(S.kind === "light"); S.t += dt; S.pause = 0; [0, 1].forEach((i) => { if (!S.landed[i] && frontAt(i) >= GOAL) { S.landed[i] = true; sound.arrive(); } }); if (S.kind === "ball" && S.t > 6.5) S.landed = [true, true]; } else { S.pause += dt; if (S.pause > 2.6) restart(); } }
  if (t === "clock") { S.clockT += dt / REST; [S.clockT, S.clockT / gamma(S.v)].forEach((c, i) => { const n = Math.floor(c); if (n > ticks[i] && dt > 0) sound.tick(i); ticks[i] = n; }); }
  sound.engine(t === "limit" && S.K > 0.03 ? 0.01 + S.K * 0.003 : 0);
}
function sync() { Object.assign(world.W, { v: S.v, kind: S.kind, t: S.t, fronts: [frontAt(0), frontAt(1)], shipX: Math.min(3.4, START + S.v * PACE * S.t), clockT: S.clockT, K: S.K, b: trueSpeed(S.K), n: newtonSpeed(S.K) }); }
function readings() {
  const t = ui.F.chapter, at = (...p) => world.screen(...p), [title, text, tone] = tell[t](); ui.say(title, text, tone);
  if (t === "light") { ui.tag("sa", at(START + 0.25, SHIP_Y + 0.5, 0), "кеме", RED); ui.tag("sb", at(START + 0.25, POST_Y + 0.4, 0), "станция", BLUE); ui.tag("fin", at(GOAL, 3.0, 0), "мәре", GOLD); }
  if (t === "clock") ui.tag("cl", at(REST_X, 0.62, 0.3), "тыныш тұрған сағат", BLUE);
  if (t === "length") { ui.tag("tw", at(0, 3.12, 0), "тыныш тұрғандағы кеме", BLUE); ui.tag("nw", at(1.1, 1.92, 0), S.v < 0.03 ? "кеме тұр" : "ұшып барады", RED); }
  if (t === "limit") { ui.tag("cc", at(WALL_C, 3.14, 0), "жарық жылдамдығы c", RED); ui.tag("nt", at(onLine(0) - 0.05, 2.55, 0), "Ньютон бойынша", BLUE); ui.tag("re", at(onLine(0) - 0.05, 1.6, 0), "шын кеме", RED); }
}
ui.start({ font: ["700 18px 'Play'"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const g = ui.tick(dt); move(g); sync(); world.tick(g, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

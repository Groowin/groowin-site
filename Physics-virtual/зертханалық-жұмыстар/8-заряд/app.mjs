import { E0, RODS, clamp, electrons, field, force, push, rub, shared } from "./model.mjs";
import { createSound } from "./sound.mjs";
import { BALL_Y, BOARD, KNOB, METER, PAIR_X, REACH, ROD, SCALE, TOUCH, TWIN, createWorld } from "./world.mjs";
import { plain } from "../ортақ/plain.mjs";
import { createShow } from "../ортақ/show-ui.mjs";
import { orbit } from "../ортақ/lesson-ui.mjs";
const RED = "#ab2318", BLUE = "#164f9e", GREEN = "#1b6a48", PLUM = "#6d1a78", PAIRS = { one: [5, 0], unlike: [5, -5], like: [5, 5], big: [10, -5] }, FAR = 1.5, sound = createSound(), HOMES = () => [{ x: -0.13, y: 0, q: 5 }, { x: 0.13, y: 0, q: -5 }];
const S = { rod: "amber", cx: 0.2, q: 0, busy: 0, wand: "amber", wx: FAR, goal: null, sq: 0, ground: 0, qa: 20, qb: 20, r: 0.15, tx: [...TWIN], tq: [20, 0], met: false, spark: 0, meet: 0, pair: "unlike", poles: HOMES(), probe: [0, 0.12], hold: "", grab: 0 };
let world, clock = 0, hush = 0;
const nc = (v) => `${plain(v, Math.abs(v % 1) > 0.05 ? 1 : 0).replace("-", "−")}\u00a0нКл`, milli = (v) => `${plain(Math.abs(v) * 1000, Math.abs(v) < 1e-3 ? 2 : 1)}\u00a0мН`, cm = (v) => `${plain(v * 100, 0)}\u00a0см`, tint = (q) => q > 0.05 ? RED : q < -0.05 ? BLUE : "#5b4a3a", wandQ = () => 20 * RODS[S.wand].sign, near = () => push(wandQ(), S.wx);
const wipe = () => Object.assign(S, { q: 0, cx: 0.2, busy: 0 }), slide = (x) => { const d = Math.abs(x - S.cx), was = S.q; S.cx = x; S.q = rub(S.q, d); if (d > 0.01 && performance.now() - hush > 110) { hush = performance.now(); sound.rubbing(); } if (was < 5 && S.q >= 5) sound.hop(); };
const bring = (x) => { S.wx = clamp(x, 0, FAR); if (S.wx < 0.02) { const got = wandQ() * 0.75; if (Math.abs(S.sq - got) > 0.5) { S.sq = got; sound.zap(); ui.refresh(); } } }, drain = () => { S.ground = 1; S.sq = -near(); sound.ground(); ui.refresh(); }, meetNow = () => { if (S.met || S.tx[1] - S.tx[0] > 0.93) return; S.met = true; if (Math.abs(S.tq[0] - S.tq[1]) > 0.1) { S.spark = 1; sound.zap(); S.tq = shared(...S.tq); } ui.refresh(); }, setPair = (v) => { S.pair = v; S.poles = v === "one" ? [{ x: 0, y: 0, q: 5 }, { x: 0.13, y: 0, q: 0 }] : HOMES().map((p, i) => ({ ...p, q: PAIRS[v][i] })); };
const tell = {
  rub() {
    const { cloth } = RODS[S.rod], minus = RODS[S.rod].sign < 0; if (S.q < 1) return ["Таяқша зарядталмаған", `${minus ? "Жүнді" : "Жібекті"} ұстап, таяқшаның бойымен ары-бері үйкеле.`];
    if (S.q < 8) return ["Электрондар көшіп жатыр", minus ? "Жүннен кәріптасқа өтеді. Сондықтан кәріптас теріс, жүн оң зарядталады." : "Шыныдан жібекке өтеді. Сондықтан шыны оң, жібек теріс зарядталады.", BLUE];
    return ["Қағаз қиындылары таяқшаға ұшты", "Зарядталған дене жеңіл денелерді тартады.", GREEN];
  },
  scope() {
    const n = Math.abs(near()) > 3, q = Math.abs(S.sq) > 2; if (S.wx < 0.02) return ["Тиді: заряд электроскопқа өтті", "Жапырақтар аттас зарядталды, сондықтан бірін-бірі тебеді.", RED];
    if (n && q && Math.sign(S.sq) === -Math.sign(wandQ())) return ["Саусақ арқылы заряд ағып кетті", "Енді таяқшаны алыстатсаң, электроскоп қарама-қарсы зарядталып қалады.", PLUM];
    if (n && !q) return ["Таяқша тиген жоқ, бірақ жапырақ ашылды", "Электроскоптың ішінде заряд ығысты: жақын жағы қарама-қарсы, алыс жағы аттас.", BLUE];
    if (q) return ["Таяқша алыс, жапырақ ашық тұр", "Электроскопта заряд қалды.", GREEN];
    return ["Электроскоп зарядталмаған", "Зарядталған таяқшаны ұстап, шарға жақындат."];
  },
  law() {
    const f = force(S.qa, S.qb, S.r); ui.law([["F", milli(f), PLUM], "=", "k", { over: [["q₁", nc(S.qa), tint(S.qa)], "·", ["q₂", nc(S.qb), tint(S.qb)]], under: [["r²", `(${cm(S.r)})²`, "#5b4a3a"]] }]);
    if (!S.qa || !S.qb) return ["Бір шарда заряд жоқ", "Күш те жоқ."]; return f > 0 ? ["Аттас зарядтар тебіледі", "Шарды ұстап жылжыт: екі есе жақындасаң, күш төрт есе артады.", RED] : ["Әр аттас зарядтар тартылады", "Шарды ұстап жылжыт: екі есе жақындасаң, күш төрт есе артады.", BLUE];
  },
  share() {
    const [a, b] = S.tq; ui.law([["q₁", nc(a), tint(a)], "+", ["q₂", nc(b), tint(b)], "=", ["q", nc(a + b), PLUM]]);
    if (S.met) return ["Заряд екі шарға тең бөлінді", "Қосындысы өзгерген жоқ: заряд жоғалмайды.", GREEN]; return ["Екі бірдей металл шар", "Біреуін ұстап, екіншісіне тигіз."];
  },
  lines() {
    const [ex, ey] = field(S.poles, ...S.probe), e = Math.hypot(ex, ey); ui.law([["E", `${plain(e / 1000, 1)}\u00a0кН/Кл`, PLUM], "=", { over: [["F", `${plain(e / 1000, 1)}\u00a0мкН`, RED]], under: [["q", "1\u00a0нКл", GOLDEN]] }]);
    if (S.pair === "one") return ["Өріс зарядтан жан-жаққа тарайды", "Сары сынақ зарядын ұстап жүргіз: жақында күш үлкен."];
    if (S.pair === "like") return ["Аттас зарядтардың сызықтары ығысады", "Екеуінің дәл ортасында өріс жоқ: күштер теңеседі.", RED];
    return ["Сызықтар плюстен шығып, минусқа кіреді", "Сызық жиі жерде өріс күшті. Сары зарядты ұстап жүргіз.", BLUE];
  },
};
const GOLDEN = "#7d5200";
const chapters = [
  { id: "rub", name: "Үйкеліспен зарядтау", enter: () => world.show("rub"), controls: [{ kind: "choice", id: "rod", label: "Таяқша", options: { amber: "Кәріптас", glass: "Шыны" }, get: () => S.rod, set: (v) => { S.rod = v; wipe(); } }, { kind: "push", id: "g1", items: { rubs: ["Үйкелеу", () => { S.busy = 3; }], wipe: ["Зарядты алу", wipe] } }],
    async auto(a) { for (const r of ["amber", "glass"]) { S.rod = r; wipe(); ui.refresh(); await a.wait(2.5); let k = 0; await a.until((dt) => { k += dt; slide(0.2 + Math.sin(k * 3.4) * 1.1); return k > 5.5; }); await a.wait(5.5); } } },
  { id: "scope", name: "Электроскоп", enter: () => world.show("scope"), controls: [{ kind: "choice", id: "wand", label: "Таяқша", options: { amber: "Кәріптас (−)", glass: "Шыны (+)" }, get: () => S.wand, set: (v) => { S.wand = v; S.wx = FAR; } }, { kind: "push", id: "g2", items: { close: ["Жақындату", () => { S.goal = 0.28; }], touch: ["Тигізу", () => { S.goal = 0; }], away: ["Алыстату", () => { S.goal = FAR; }], drain: ["Саусақпен тигізу", drain] } }],
    async auto(a) { Object.assign(S, { wand: "amber", wx: FAR, sq: 0 }); ui.refresh(); await a.wait(2); await a.glide(FAR, 0.28, 2, bring); await a.wait(5); await a.glide(0.28, 0, 0.6, bring); await a.wait(4); await a.glide(0, FAR, 1.5, bring); await a.wait(4); drain(); await a.wait(2.5); await a.glide(FAR, 0.28, 1.5, bring); await a.wait(1); drain(); await a.wait(4); await a.glide(0.28, FAR, 1.5, bring); await a.wait(4); } },
  { id: "law", name: "Кулон заңы", enter: () => world.show("law"), controls: [{ kind: "range", id: "qa", label: "Сол жақ заряд q₁", min: -30, max: 30, step: 5, jump: 10, get: () => S.qa, set: (v) => { S.qa = v; }, show: nc }, { kind: "range", id: "qb", label: "Оң жақ заряд q₂", min: -30, max: 30, step: 5, jump: 10, get: () => S.qb, set: (v) => { S.qb = v; }, show: nc }, { kind: "range", id: "dist", label: "Ара қашықтық r", min: 0.06, max: 0.36, step: 0.01, jump: 0.05, get: () => S.r, set: (v) => { S.r = v; }, show: cm }],
    async auto(a) { Object.assign(S, { qa: 20, qb: 20, r: 0.2 }); ui.refresh(); await a.wait(4); await a.glide(0.2, 0.1, 3, (v) => { S.r = v; }); await a.wait(5); await a.glide(0.1, 0.34, 3, (v) => { S.r = v; }); await a.wait(3); S.qb = -20; ui.refresh(); await a.wait(2); await a.glide(0.34, 0.1, 3, (v) => { S.r = v; }); await a.wait(5); } },
  { id: "share", name: "Зарядтың сақталуы", enter: () => world.show("share"), controls: [{ kind: "range", id: "ta", label: "Сол шардың заряды", min: -20, max: 20, step: 2, jump: 10, get: () => S.tq[0], set: (v) => { S.tq = [v, S.tq[1]]; apart(); }, show: nc }, { kind: "range", id: "tb", label: "Оң шардың заряды", min: -20, max: 20, step: 2, jump: 10, get: () => S.tq[1], set: (v) => { S.tq = [S.tq[0], v]; apart(); }, show: nc }, { kind: "push", id: "g3", items: { meet: ["Тигізу", () => { S.meet = 1; }], apart: ["Ажырату", () => { S.meet = -1; }] } }],
    async auto(a) { for (const q of [[20, 0], [20, -12]]) { S.tq = q; apart(); ui.refresh(); await a.wait(3.5); S.meet = 1; await a.until(() => S.met); await a.wait(4); S.meet = -1; await a.until(() => !S.meet); await a.wait(3); } } },
  { id: "lines", name: "Электр өрісі", enter: () => world.show("lines"), controls: [{ kind: "choice", id: "pair", label: "Зарядтар", options: { one: "Жалғыз +", unlike: "+ және −", like: "+ және +", big: "2+ және −" }, get: () => S.pair, set: setPair }, { kind: "push", id: "g4", items: { back: ["Орнына қайтару", () => { setPair(S.pair); S.probe = [0, 0.12]; }] } }],
    async auto(a) { for (const p of ["one", "unlike", "like"]) { setPair(p); ui.refresh(); await a.wait(1.5); await a.glide(0, Math.PI * 2, 8, (k) => { S.probe = p === "like" ? [Math.sin(k) * 0.08, Math.sin(k * 2) * 0.14] : [Math.cos(k + 1.57) * 0.25, Math.sin(k + 1.57) * 0.13]; }); await a.wait(2.5); } } },
];
const apart = () => { S.met = false; if (S.tx[1] - S.tx[0] < 1.2) S.tx = [...TWIN]; };
const ui = createShow({
  id: "charge", sound, chapters,
  reset(id) { S.hold = ""; if (id === "rub") { S.rod = "amber"; wipe(); } if (id === "scope") Object.assign(S, { wand: "amber", wx: FAR, goal: null, sq: 0, ground: 0 }); if (id === "law") Object.assign(S, { qa: 20, qb: 20, r: 0.15 }); if (id === "share") Object.assign(S, { tq: [20, 0], tx: [...TWIN], met: false, meet: 0 }); if (id === "lines") { setPair("unlike"); S.probe = [0, 0.12]; } },
  grab: () => ({ rub: () => ({ el: ui.spot(...world.at.cloth(), 0.5), round: true, text: "Матаны ұстап, таяқша бойымен ары-бері үйкеле." }), scope: () => ({ el: ui.spot(...world.at.wand(), 0.45), round: true, text: "Таяқшаны ұстап, шарға жақындат." }), law: () => ({ el: ui.spot(...world.at.pair(), 0.4), round: true, text: "Шарды ұстап, оңға-солға жылжыт." }), share: () => ({ el: ui.spot(...world.at.twin(), 0.55), round: true, text: "Шарды ұстап, екіншісіне тигіз." }), lines: () => ({ el: ui.spot(...world.at.probe(), 0.3), round: true, text: "Сары сынақ зарядын ұстап, тақтада жүргіз. Үлкен зарядтар да жылжиды." }) })[ui.F.chapter](),
});
const hand = {
  hover: (x, y) => (world.hand(x, y) ? "pointer" : "grab"),
  down(x, y) { sound.start(); const what = world.hand(x, y); if (!what) return false; ui.hands(); const [px, py] = world.wall(x, y), i = Number(what.at(-1)); S.hold = what; Object.assign(S, { busy: 0, goal: null, meet: 0 }); S.grab = what === "cloth" ? [px - S.cx] : what === "wand" ? [px - S.wx] : what === "pair" ? [px - S.r * METER] : what === "probe" ? [px - S.probe[0] * SCALE, py - S.probe[1] * SCALE] : what.startsWith("twin") ? [px - S.tx[i]] : [px - S.poles[i].x * SCALE, py - S.poles[i].y * SCALE]; ui.refresh(); return true; },
  drag(x, y) {
    const [px, py] = world.wall(x, y), [a, b] = S.grab, h = S.hold, i = Number(h.at(-1)), spot = [clamp((px - a) / SCALE, -0.38, 0.38), clamp((py - b) / SCALE, -0.23, 0.23)];
    if (h === "cloth") slide(clamp(px - a, -1.25, 1.45));
    if (h === "wand") bring(px - a);
    if (h === "pair") S.r = clamp((px - a) / METER, 0.06, 0.36);
    if (h === "probe") S.probe = spot;
    if (h.startsWith("twin")) { const o = S.tx[1 - i], v = i ? Math.max(o + 0.92, Math.min(2, px - a)) : Math.min(o - 0.92, Math.max(-2, px - a)); S.tx = i ? [o, v] : [v, o]; if (S.tx[1] - S.tx[0] > 1.05) S.wide = true; meetNow(); }
    if (h.startsWith("pole")) S.poles = S.poles.map((p, n) => (n === i ? { ...p, x: spot[0], y: spot[1] } : p));
    ui.refresh();
  },
  up() { S.hold = ""; ui.refresh(); },
};
function move(dt) {
  if (!dt) return; const t = ui.F.chapter; S.ground = Math.max(0, S.ground - dt * 0.8); S.spark = Math.max(0, S.spark - dt * 1.8);
  if (t === "rub" && S.busy > 0) { S.busy = Math.max(0, S.busy - dt); slide(0.2 + Math.sin((3 - S.busy) * 5) * 1.1); if (!S.busy) ui.refresh(); }
  if (t === "scope" && S.goal !== null) { const d = S.goal - S.wx, n = Math.min(Math.abs(d), dt * 1.4); bring(S.wx + Math.sign(d) * n); if (Math.abs(d) < 1e-3) { S.goal = null; ui.refresh(); } }
  if (t === "share" && S.meet) { const gap = S.tx[1] - S.tx[0], want = S.meet > 0 ? 0.92 : 2.5, n = Math.min(Math.abs(want - gap), dt * 2.2) * Math.sign(want - gap) / 2; S.tx = [S.tx[0] - n, S.tx[1] + n]; meetNow(); if (Math.abs(want - gap) < 0.01) { S.meet = 0; ui.refresh(); } }
}
const pushAll = () => Object.assign(world.W, { rod: ui.F.chapter === "scope" ? S.wand : S.rod, cx: S.cx, q: S.q, sign: RODS[S.rod].sign, wx: S.wx, wq: wandQ(), sq: S.sq, near: near(), ground: S.ground, qa: S.qa, qb: S.qb, r: S.r, f: force(S.qa, S.qb, S.r), tx: S.tx, tq: S.tq, spark: S.spark, poles: S.poles, probe: S.probe });
function readings() {
  const t = ui.F.chapter, at = (...p) => world.screen(...p); if (t === "rub" || t === "scope") ui.law(); const [title, text, tone] = tell[t](); ui.say(title, text, tone);
  if (t === "rub") { const s = RODS[S.rod].sign, n = electrons(S.q) / 1e9; ui.tag("rq", at(-1.1, ROD[1] + 0.45, 0), S.q > 1 ? `таяқша ${nc(Math.round(S.q) * s)}` : RODS[S.rod].name.toLowerCase(), tint(S.q > 1 ? s : 0)); ui.tag("cq", at(S.cx, ROD[1] - 0.75, 0.3), S.q > 1 ? `${RODS[S.rod].cloth} ${nc(-Math.round(S.q) * s)}` : RODS[S.rod].cloth, tint(S.q > 1 ? -s : 0)); ui.tag("ne", at(-0.6, 0.35, 0.9), S.q > 1 ? `${plain(n, 0)} млрд электрон көшті` : "", BLUE); }
  if (t === "scope") ui.tag("sq", at(-1.45, 1.4, 0), Math.abs(S.sq) > 1 ? `заряд ${S.sq > 0 ? "оң" : "теріс"}` : "заряд жоқ", tint(Math.abs(S.sq) > 1 ? S.sq : 0));
  if (t === "law") { const x = PAIR_X + S.r * METER; ui.tag("fa", at(x, BALL_Y + 0.72, 0), S.qa && S.qb ? milli(force(S.qa, S.qb, S.r)) : "", PLUM); ui.tag("dr", at((PAIR_X + x) / 2, 0.85, 0.1), cm(S.r), "#5b4a3a"); }
  if (t === "share") S.tq.forEach((q, i) => ui.tag(`t${i}`, at(S.tx[i], 2.65, 0), nc(q), tint(q)));
  if (t === "lines") { const [ex, ey] = field(S.poles, ...S.probe); ui.tag("pe", at(BOARD[0] + S.probe[0] * SCALE, BOARD[1] + S.probe[1] * SCALE - 0.3, 0.2), `${plain(Math.hypot(ex, ey) / 1000, 1)} кН/Кл`, PLUM); }
}
ui.start({ font: ["700 18px 'PT Serif'"], create(canvas) { world = createWorld(canvas); orbit(canvas, world.stage, hand); return world; }, tick(dt) { const g = ui.tick(dt); move(g); pushAll(); world.tick(dt, g); clock += dt; if (clock > 0.04) { clock = 0; readings(); } } });

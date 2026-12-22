import { JARS, RULER, PLATE, SCREW, NEED, addBead, pushRow, rowEnd, looseness, averageSize, errorOfOne, fit, near } from "./model.mjs";
import { STEPS, TASKS, FREE, JAR_NAMES } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { createLens } from "./lens.mjs";
import { createWorld } from "./world.mjs";
import { byId, el, fmt, parseNumber, createWaiter, ignoreStopped, createReveal, createPacer, markDone } from "../ортақ/flow.mjs";
import { createNav } from "../ортақ/nav.mjs";

const HOME = RULER - 1, sound = createSound(), waiter = createWaiter(), reveal = createReveal(), log = new Map();
const S = { task: 0, ruler: "coarse", item: "plate", jar: "A", size: JARS.A, n: 10, xs: [], landed: 0, push: HOME, busy: false, L: 0, tries: 0, seen: [], free: false };
const endOf = () => (S.item === "plate" ? PLATE : S.item === "screw" ? SCREW.length : S.landed ? rowEnd(S.xs.slice(0, S.landed), S.size) : 0);
const view = () => ({ ...S, end: endOf() });
let world, lens, look = "", freeze = false;
const task = () => (S.free ? { type: "free" } : TASKS[S.task]), full = () => S.xs.length === S.n && S.landed === S.n;
const closed = () => full() && looseness(S.xs, S.size) < 0.05, canPush = () => full() && !S.busy && ["push", "free"].includes(task().type) && !freeze;

/* ── Үстел ── */
function clearRow() { world.clear(); world.lift(null); S.xs = []; S.landed = 0; S.push = HOME; world.pushTo(HOME); }
function lay({ ruler, item, jar, n }) { clearRow(); Object.assign(S, { ruler, item, n: n || S.n }); if (jar) setJar(jar); world.stage({ ruler, item }); lens.resize(); lens.show(item === "plate" ? PLATE : item === "screw" ? SCREW.length + 6 : 0); }
function setJar(name) { S.jar = name; S.size = JARS[name]; }
function drop() { const i = S.xs.length; S.xs = addBead(S.xs, S.size, S.n, Math.random); world.pour(S.jar, S.size / 20, () => world.slot(S.xs[i] ?? 0, S.size / 20), () => { S.landed++; sound.clink(); lens.show(endOf()); }); }
async function pour(name, gap = 95) {
  const id = waiter.next(); S.busy = true; clearRow(); setJar(name); world.lift(name); refresh();
  while (S.xs.length < S.n) { drop(); await waiter.pause(gap, id); }
  await waiter.until(full, id); world.lift(null); S.busy = false; focusLens(); refresh();
}
/* Итеру кезінде лупа тұтқаға ереді, қатар түйіскен соң — қатардың шетіне */
const focusLens = () => lens.show(full() && !closed() && ["push", "free"].includes(task().type) ? S.push : endOf());
function pushTo(mm) { const before = looseness(S.xs, S.size), p = Math.min(HOME, Math.max(mm, S.n * S.size)); S.push = p; S.xs = pushRow(S.xs, S.size, p); world.pushTo(p); if (looseness(S.xs, S.size) < before - 0.02) sound.roll(); focusLens(); if (closed() && before >= 0.05) rowClosed(); }
async function autoPush() { const id = waiter.next(); S.busy = true; refresh(); while (!closed()) { pushTo(S.push - 1.3); await waiter.pause(16, id); } S.busy = false; refresh(); }
function rowClosed() { sound.silver(); if (task().type === "push") solved("Қатар түйісті. Енді өлшеуге болады."); else refresh(); }

/* ── Тапсырма ── */
const body = byId("task"), note = byId("note"), hint = (t) => (typeof t.hint === "function" ? t.hint(S) : t.hint);
let nodes = {};
function say(kind, text) { note.className = `note ${kind}`; note.textContent = text || ""; if (text) reveal.show(byId("next").hidden ? note : byId("next")); }
function button(cls, text, act) { const b = el("button", cls, text); b.type = "button"; b.addEventListener("click", act); return b; }
const nav = createNav({ count: TASKS.length, now: () => (S.free ? TASKS.length : S.task), go: (i) => { sound.click(); if (i < TASKS.length) go(i); else free(); } });
/* Тапсырмалар өткізіліп келсе, қатарды сол жерге дейінгі күйіне қояды */
function catchUp(i, first) {
  const done = TASKS.slice(first, i), source = done.findLast((q) => q.scene), last = done.findLast((q) => q.type === "pour"), pressed = done.some((q) => q.type === "push" && done.indexOf(q) > done.indexOf(last)); if (TASKS[i].scene || !source) return;
  if (S.ruler !== source.scene.ruler || S.item !== source.scene.item) lay(source.scene);
  if (last && !(S.jar === last.scene.jar && S.n === last.scene.n && full())) { lay(last.scene); while (S.xs.length < S.n) { const k = S.xs.length; S.xs = addBead(S.xs, S.size, S.n, Math.random); world.pour(S.jar, S.size / 20, () => world.slot(S.xs[k] ?? 0, S.size / 20), () => { S.landed++; focusLens(); refresh(); }); } }
  if (pressed && looseness(S.xs, S.size) >= 0.05) { S.push = S.n * S.size; S.xs = pushRow(S.xs, S.size, S.push); world.pushTo(S.push); }
  if (done.some((q) => q.keep === "L")) { const right = Math.round(S.item === "screw" ? SCREW.length : rowEnd(S.xs, S.size)); if (Math.abs(S.L - right) > 1) S.L = right; }
}
function go(i) {
  waiter.next(); const t = TASKS[i], first = TASKS.findIndex((q) => q.step === t.step); Object.assign(S, { task: i, tries: 0, free: false, busy: false }); freeze = false;
  if (i === first || t.scene) { S.seen = []; lay(t.scene || TASKS.slice(0, i).findLast((q) => q.scene).scene); }
  if (t.type === "choice" && t.step === 3 && !t.scene && i === first) lay({ ruler: "fine", item: "row", jar: "A", n: 10 });
  catchUp(i, first); view3d(t.look); say("", ""); byId("next").hidden = true; byId("extra").replaceChildren(); draw(t); steps(); focusLens(); toTop();
}
function view3d(name) { if (name && name !== look) world.look(look = name); }
function draw(t) {
  nodes = {}; body.replaceChildren(el("h2", "", t.title), nodes.hint = el("p", "hint", hint(t)));
  if (t.type === "number") body.append(numberForm(t.label, t.unit, (v) => answer(t, v)));
  if (t.type === "choice") { const box = el("div", "pick"); t.options.forEach((o, i) => box.append(button("", o, (e) => choose(t, i, e.currentTarget)))); body.append(box); }
  if (t.type === "pour") body.append(nodes.pour = button("go", t.action, doPour)); if (t.type === "push") body.append(nodes.push = button("go", t.action, doPush));
  if (t.type === "tryjars" || t.type === "string") body.append(jarButtons());
  refresh();
}
function jarButtons() { const box = el("div", "jars"); nodes.jars = JAR_NAMES.map((n) => { const b = button("", n, () => jarTap(n)); b.setAttribute("aria-label", `${n} құтысы`); b.dataset.jar = n; box.append(b); return b; }); return box; }
function numberForm(label, unit, act) {
  const f = el("form", "ask"), i = el("input"), l = el("label", "", label), b = el("button", "go", "Тексеру"); i.id = "num"; l.htmlFor = "num"; i.inputMode = "decimal"; i.autocomplete = "off"; i.maxLength = 7;
  f.append(l, i, el("span", "u", unit), b); f.addEventListener("submit", (e) => { e.preventDefault(); const v = parseNumber(i.value); if (Number.isNaN(v)) { say("bad", "Сан жаз. Мысалы: 12,5"); return; } act(v); }); i.addEventListener("focus", () => document.body.classList.add("typing")); i.addEventListener("blur", () => setTimeout(() => document.body.classList.remove("typing"), 120)); nodes.input = i; nodes.check = b; return f;
}
function answer(t, v) {
  if (freeze) return; const r = t.check(v, view()); if (!r.ok) { S.tries++; sound.bad(); say("bad", r.bad); nodes.input.select(); return; }
  if (t.keep) S[t.keep] = v; if (t.save) remember(...t.save(v)); nodes.input.disabled = nodes.check.disabled = true; nodes.input.blur(); solved(r.good);
}
function choose(t, i, b) { if (freeze) return; if (i !== t.right) { sound.bad(); b.disabled = true; say("bad", t.bad); return; } b.classList.add("sel"); body.querySelectorAll(".pick button").forEach((q) => { q.disabled = true; }); solved(t.good); }
function solved(text) {
  const t = task(); freeze = true; sound.good(); const x = byId("extra"); x.replaceChildren();
  if (t.bars) { const d = el("dl", "bars"); t.bars.forEach(([n, e]) => { const bar = el("i"); bar.style.width = `${e / 0.5 * 100}%`; const dd = el("dd"); dd.append(bar, el("b", "", `± ${String(e).replace(".", ",")} мм`)); d.append(el("dt", "", `${n} моншақ`), dd); }); x.append(d); }
  if (t.law) { const l = el("div", "law"); l.append(el("p", "", t.law[0]), el("b", "", t.law[1])); x.append(l); }
  const last = S.task === TASKS.length - 1; byId("next").hidden = false; byId("next").textContent = last ? "Өзің зертте" : "Келесі"; say("good", text); refresh(); if (last) { markDone("measure"); sound.finale(); }
}
const doPour = () => { if (!S.busy && !freeze) pour(task().scene?.jar || S.jar).then(() => { if (task().type === "pour") solved(`${S.n} моншақ науада.`); }).catch(ignoreStopped); };
const doPush = () => { if (canPush()) autoPush().catch(ignoreStopped); };
function jarTap(n) {
  const t = task(); if (S.busy || freeze) return; sound.click();
  if (t.type === "pour") { if (n === t.scene.jar) doPour(); else say("bad", `Бізге ${t.scene.jar} құтысы керек.`); }
  if (t.type === "free") { setJar(n); clearRow(); S.L = 0; freeRow(); }
  if (t.type === "tryjars") pour(n).then(() => { if (!S.seen.includes(n)) S.seen = [...S.seen, n]; refresh(); if (S.seen.length === 3) solved("Үшеуі де шамамен 6–7 мм. Сызғыш 0,3 мм айырманы анық көрсетпейді."); }).catch(ignoreStopped);
  if (t.type === "string") string(n).catch(ignoreStopped);
}
async function string(n) {
  say("", ""); const t = task(); await pour(n, 40); const id = waiter.next(); S.busy = true; refresh(); while (!closed()) { pushTo(S.push - 3); await waiter.pause(16, id); }
  const result = fit(S.size); let hung = 0; world.string(result, () => { hung++; sound.clink(0.07); }, () => sound.clink(0.03)); S.xs = []; S.landed = 0; await waiter.until(() => hung === S.n, id);
  if (result === "right") { S.busy = false; world.W.light = 1; solved(t.good); return; }
  sound.bad(); say("bad", t.wrong[result]); await waiter.pause(1500, id); clearRow(); S.busy = false; refresh();
}
function refresh() {
  const t = task(); if (nodes.pour) nodes.pour.disabled = S.busy || freeze; if (nodes.push) nodes.push.disabled = !canPush() || closed();
  nodes.jars?.forEach((b) => { b.disabled = S.busy || freeze; b.classList.toggle("seen", t.type === "tryjars" && S.seen.includes(b.dataset.jar)); b.setAttribute("aria-pressed", String(b.dataset.jar === S.jar && (t.type === "free" || S.busy))); });
  nodes.count?.forEach((b) => { b.disabled = S.busy; b.setAttribute("aria-pressed", String(Number(b.dataset.n) === S.n)); }); if (nodes.freeAsk) nodes.freeAsk.hidden = !full();
}

/* ── Еркін зерттеу ── */
function free() {
  waiter.next(); Object.assign(S, { free: true, busy: false, task: TASKS.length - 1 }); freeze = false; world.W.light = 0; lay({ ruler: "fine", item: "row", jar: "C", n: 20 }); view3d("row"); say("", ""); byId("next").hidden = true; byId("extra").replaceChildren(); nodes = {};
  body.replaceChildren(el("h2", "", FREE.title), nodes.hint = el("p", "hint", FREE.hint)); const jars = jarButtons(), counts = el("div", "jars small"); nodes.count = [1, 5, 10, 20].map((n) => { const b = button("", String(n), () => { S.n = n; clearRow(); freeRow(); }); b.dataset.n = n; b.setAttribute("aria-label", `${n} моншақ`); counts.append(b); return b; });
  const acts = el("div", "acts"); acts.append(nodes.pour = button("go", "Төгу", doPour), nodes.push = button("go", "Итеру", doPush)); nodes.freeAsk = numberForm("L =", "мм", freeAnswer); body.append(jars, counts, acts, nodes.freeAsk); steps(); refresh(); toTop();
}
function freeRow() { say("", ""); if (nodes.input) nodes.input.value = ""; refresh(); }
function freeAnswer(v) { if (!near(v, endOf(), 0.5)) { sound.bad(); say("bad", "Лупадағы сары сызықты қайта оқы. Жауап миллиметрмен."); return; } sound.good(); const d = averageSize(v, S.n), e = errorOfOne(1, S.n); say("good", `d = ${fmt(v, v % 1 ? 1 : 0)} : ${S.n} = ${fmt(d, 2)} мм, қателігі ± ${String(e).replace(".", ",")} мм${closed() ? "." : ". Саңылау бар, d үлкен шықты."}`); if (closed()) remember(`${S.jar} моншағы, ${S.n} дана`, `${fmt(d, S.n > 5 ? 1 : 2)} мм`); }

/* ── Жазба мен кезеңдер ── */
function remember(k, v) { log.set(k, v); const d = byId("log"); d.replaceChildren(); for (const [a, b] of log) d.append(el("dt", "", a), el("dd", "", b)); }
function steps() { nav(); const cur = S.free ? STEPS.length : TASKS[S.task].step; byId("steps").querySelectorAll("button").forEach((b, i) => { b.classList.toggle("done", i < cur); if (i === cur) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); }); }
function toTop() { byId("card").scrollTop = 0; if (matchMedia("(max-width:860px)").matches) scrollTo({ top: 0, behavior: "smooth" }); }

/* ── Іске қосу ── */
function controls(canvas) {
  const points = new Map(); let mode = "", at = null, moved = 0, grab = 0, pinch = 0; const pos = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.addEventListener("pointerdown", (e) => { const p = pos(e); points.set(e.pointerId, p); canvas.setPointerCapture(e.pointerId); at = p; moved = 0; if (points.size === 2) { mode = "pinch"; pinch = 0; } else if (canPush() && world.onPusher(...p)) { mode = "push"; grab = S.push - world.mmAt(...p); } else mode = "turn"; });
  canvas.addEventListener("pointermove", (e) => {
    const p = pos(e); if (!points.has(e.pointerId)) { canvas.style.cursor = canPush() && world.onPusher(...p) ? "ew-resize" : !S.busy && !freeze && ["pour", "tryjars", "string", "free"].includes(task().type) && world.jarAt(...p) ? "pointer" : "grab"; return; } points.set(e.pointerId, p);
    if (mode === "pinch") { const [a, b] = [...points.values()]; if (!b) return; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) world.zoom(pinch / d); pinch = d; return; } moved += Math.hypot(p[0] - at[0], p[1] - at[1]);
    if (mode === "push" && canPush()) { const mm = world.mmAt(...p); if (mm !== null) pushTo(mm + grab); } else if (mode === "turn" && moved > 6) { world.rotate(p[0] - at[0], p[1] - at[1]); look = ""; } at = p;
  });
  const end = (e) => { if (mode === "turn" && moved <= 6 && e.type === "pointerup") { const j = world.jarAt(...pos(e)); if (j) jarTap(j); } points.delete(e.pointerId); if (!points.size) mode = ""; else if (mode === "pinch") mode = "turn"; at = [...points.values()][0] || at; }; canvas.addEventListener("pointerup", end); canvas.addEventListener("pointercancel", end);
  canvas.addEventListener("wheel", (e) => { e.preventDefault(); world.zoom(Math.exp(e.deltaY * 0.001)); look = ""; }, { passive: false });
  canvas.addEventListener("keydown", (e) => { const m = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key]; if (m) { world.rotate(...m); look = ""; e.preventDefault(); } if (e.key === "+" || e.key === "=") world.zoom(0.9); if (e.key === "-") world.zoom(1.1); });
}
async function boot() {
  if (window.parent !== window) document.documentElement.classList.add("framed");
  await Promise.race([document.fonts.load("600 40px Rubik", "0123456789ABC"), new Promise((r) => setTimeout(r, 1800))]).catch(() => { /* қаріп келмесе, жүйелік қаріппен сызылады */ });
  const canvas = byId("scene"); world = createWorld(canvas); lens = createLens(byId("lens"), view); lens.attach({ canPush, onPush: (d) => pushTo(S.push + d) });
  const size = () => { const r = byId("view").getBoundingClientRect(); if (r.width && r.height) world.resize(r.width, r.height); lens.resize(); byId("pan").hidden = !lens.scrolls; }; new ResizeObserver(size).observe(byId("view")); addEventListener("resize", size); size(); const pace = createPacer(world.renderer, size);
  STEPS.forEach((n, i) => { const li = el("li"); li.append(button("", n, () => { sound.click(); go(TASKS.findIndex((t) => t.step === i)); })); byId("steps").append(li); });
  byId("next").addEventListener("click", () => { sound.click(); if (S.task === TASKS.length - 1) free(); else go(S.task + 1); });
  byId("sound").addEventListener("click", (e) => { const on = sound.toggle(); e.currentTarget.setAttribute("aria-pressed", String(on)); e.currentTarget.setAttribute("aria-label", on ? "Дыбысты өшіру" : "Дыбысты қосу"); });
  byId("home").addEventListener("click", () => world.look(look = task().look || "table"));
  addEventListener("pointerdown", () => { sound.start(); reveal.press(); }, true); addEventListener("keydown", () => sound.start(), true); for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => reveal.release(), true);
  controls(canvas); go(0); byId("load").remove(); let last = performance.now();
  const frame = (now) => { const real = (now - last) / 1000; last = now; const dt = Math.min(0.05, real); world.update(dt); lens.tick(dt); waiter.tick(); pace(real); requestAnimationFrame(frame); }; requestAnimationFrame(frame);
}
boot().catch((e) => { byId("load").textContent = "3D көрініс ашылмады. Бетті жаңарт не басқа браузерден аш."; console.error(e); });

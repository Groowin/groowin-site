/* Сабақ қозғалтқышы: тапсырма, жауап тексеру, кезең, жазба. Мәтін мен 3D әр зертханада өз алдына. */
import { byId, el, parseNumber, createWaiter, createReveal, createPacer, markDone } from "./flow.mjs";
import { createNav } from "./nav.mjs";
/* Сан мен бірлігі екі жолға бөлінбейді */
const tie = (s) => s.replace(/(\d) (?=(?:г|кг|мл|мм|мН|кДж|Дж|кВт|Вт|м|км|см|см³|с|н|па|°)(?![а-яәіңғүұқөһ]))/gi, "$1\u00a0").replace(/(м|г|Н)\/(с|м|кг)/g, "$1/\u2060$2");
export function createLesson({ id, steps, tasks, state: S, sound, types = {}, onTask, onFree, onSolved }) {
  const waiter = createWaiter(), reveal = createReveal(), log = new Map(), body = byId("task"), note = byId("note"), next = byId("next"), extra = byId("extra"); let list = [], frozen = false;
  Object.assign(S, { task: 0, free: false, busy: false });
  const api = {
    S, waiter, body, get frozen() { return frozen; }, get task() { return S.free ? { type: "free" } : tasks[S.task]; }, get last() { return S.task === tasks.length - 1; },
    say(kind, text) { note.className = `note ${kind}`; note.textContent = tie(text || ""); if (text) reveal.show(next.hidden ? note : next); },
    button(cls, text, act) { const b = el("button", cls, text); b.type = "button"; b.addEventListener("click", act); return b; },
    refresh() { list.forEach((f) => f()); }, onRefresh(f) { list.push(f); f(); },
    lock(on) { S.busy = on; api.refresh(); },
    remember(k, v) { log.set(k, v); const d = byId("log"); d.replaceChildren(); for (const [a, b] of log) d.append(el("dt", "", a), el("dd", "", b)); },
    numberForm(label, unit, act) {
      const f = el("form", "ask"), i = el("input"), l = el("label"), b = el("button", "go", "Тексеру"); l.innerHTML = label; i.id = "num"; l.htmlFor = "num"; i.inputMode = "decimal"; i.autocomplete = "off"; i.maxLength = 8; f.append(l, i, el("span", "u", unit), b);
      f.addEventListener("submit", (e) => { e.preventDefault(); const v = parseNumber(i.value); if (Number.isNaN(v)) return api.say("bad", "Сан жаз. Мысалы: 12,5"); act(v, () => { i.disabled = b.disabled = true; i.blur(); }, () => i.select()); });
      i.addEventListener("focus", () => document.body.classList.add("typing")); i.addEventListener("blur", () => setTimeout(() => document.body.classList.remove("typing"), 120)); return f;
    },
    solved(text) {
      const t = api.task; frozen = true; sound.good(); extra.replaceChildren(); if (t.law) { const l = el("div", "law"), b = el("b"); b.innerHTML = t.law[1]; l.append(el("p", "", t.law[0]), b); if (t.law[2]) l.append(el("p", "", t.law[2])); extra.append(l); }
      if (t.save) { const got = t.save(S); (Array.isArray(got[0]) ? got : [got]).forEach(([k, v]) => api.remember(k, v)); } next.hidden = false; next.textContent = api.last ? "Өзің зертте" : "Келесі"; api.say("good", text); if (api.last) markDone(id); onSolved?.(t); api.refresh();
    },
    fail(text) { sound.bad(); api.say("bad", text); },
    go(i) {
      /* Алдыңғысы шешілмей келсе, кезеңнің басынан бастап көріністі қалпына келтіреді */
      const t = tasks[i], start = tasks.findIndex((q) => q.step === t.step), first = i === start, jump = !(frozen && i === S.task + 1); waiter.next(); Object.assign(S, { task: i, free: false, busy: false }); frozen = false; list = []; if (jump) for (let k = start; k < i; k++) onTask(tasks[k], k === start || Boolean(tasks[k].scene)); onTask(t, first || Boolean(t.scene)); show(t); mark(); toTop();
    },
    free() { waiter.next(); Object.assign(S, { free: true, busy: false }); frozen = false; list = []; clear(); onFree(api); mark(); toTop(); },
    head(title, hint) { body.replaceChildren(el("h2", "", tie(title))); if (hint) body.append(el("p", "hint", tie(hint))); },
  };
  const clear = () => { api.say("", ""); next.hidden = true; extra.replaceChildren(); };
  function show(t) { clear(); api.head(t.title, typeof t.hint === "function" ? t.hint(S) : t.hint); if (t.pic) { const p = el("div", "pic"); p.innerHTML = t.pic(S); body.append(p); } (types[t.type] || builtin[t.type])(t, api); }
  const builtin = {
    number: (t) => body.append(api.numberForm(t.label || "", t.unit, (v, done, again) => { if (frozen) return; const [ok, text] = t.check(v, S); if (!ok) { api.fail(text); again(); return; } if (t.keep) S[t.keep] = v; done(); api.solved(text); })),
    choice: (t) => { const box = el("div", "pick"); t.options.forEach((o, i) => box.append(api.button("", o, (e) => { if (frozen) return; const b = e.currentTarget; if (i !== t.right) { b.disabled = true; api.fail(t.bad); return; } b.classList.add("sel"); box.querySelectorAll("button").forEach((q) => { q.disabled = true; }); api.solved(t.good); }))); body.append(box); },
    /* rows: [атауы, дұрыс жауаптың нөмірі] */
    match: (t) => {
      const box = el("div", "match"), got = t.rows.map(() => -1), check = api.button("go", "Тексеру", () => { const bad = t.rows.filter(([, r], i) => { const wrong = got[i] !== r; box.children[i].classList.toggle("wrong", wrong); return wrong; }); if (bad.length) api.fail(t.bad); else { box.querySelectorAll("button").forEach((b) => { b.disabled = true; }); check.disabled = true; api.solved(t.good); } }); check.disabled = true;
      t.rows.forEach(([name], i) => { const r = el("div", "row"), o = el("div", "opts"); r.setAttribute("role", "group"); r.setAttribute("aria-label", name); t.options.forEach((x, k) => { const b = api.button("", x, () => { got[i] = k; sound.click(); r.classList.remove("wrong"); o.querySelectorAll("button").forEach((q, n) => q.setAttribute("aria-pressed", String(n === k))); check.disabled = got.includes(-1); }); b.setAttribute("aria-pressed", "false"); o.append(b); }); r.append(el("span", "", name), o); box.append(r); }); body.append(box, check);
    },
  };
  api.builtin = builtin;
  function mark() { const cur = S.free ? steps.length : tasks[S.task].step; byId("steps").querySelectorAll("button").forEach((b, i) => { b.classList.toggle("done", i < cur); if (i === cur) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); }); nav(); }
  function toTop() { byId("card").scrollTop = 0; if (matchMedia("(max-width:860px)").matches) scrollTo({ top: 0, behavior: "smooth" }); }
  const nav = createNav({ count: tasks.length, now: () => (S.free ? tasks.length : S.task), go: (i) => { sound.click(); if (i < tasks.length) api.go(i); else api.free(); } });
  steps.forEach((n, i) => { const li = el("li"); li.append(api.button("", n, () => { sound.click(); api.go(tasks.findIndex((t) => t.step === i)); })); byId("steps").append(li); });
  next.addEventListener("click", () => { sound.click(); if (api.last) api.free(); else api.go(S.task + 1); });
  byId("sound").addEventListener("click", (e) => { const on = sound.toggle(); e.currentTarget.setAttribute("aria-pressed", String(on)); e.currentTarget.setAttribute("aria-label", on ? "Дыбысты өшіру" : "Дыбысты қосу"); });
  addEventListener("pointerdown", () => { sound.start(); reveal.press(); }, true); addEventListener("keydown", () => sound.start(), true); for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => reveal.release(), true);
  return api;
}
/* hand: { down(x,y) → сүйретін зат не null, drag(x,y), tap(x,y), hover(x,y) → cursor } */
export function orbit(canvas, stage, hand = {}) {
  const points = new Map(); let mode = "", at = [0, 0], moved = 0, pinch = 0; const pos = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.addEventListener("pointerdown", (e) => { const p = pos(e); points.set(e.pointerId, p); canvas.setPointerCapture(e.pointerId); at = p; moved = 0; if (points.size === 2) { if (mode === "drag") hand.up?.(); mode = "pinch"; pinch = 0; } else mode = hand.down?.(...p) ? "drag" : "turn"; });
  canvas.addEventListener("pointermove", (e) => {
    const p = pos(e); if (!points.has(e.pointerId)) { canvas.style.cursor = hand.hover?.(...p) || "grab"; return; } points.set(e.pointerId, p); moved += Math.hypot(p[0] - at[0], p[1] - at[1]);
    if (mode === "pinch") { const [a, b] = [...points.values()]; if (!b) return; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) stage.zoom(pinch / d); pinch = d; return; }
    if (mode === "drag") hand.drag?.(...p); else if (mode === "turn" && moved > 6) stage.rotate(p[0] - at[0], p[1] - at[1]); at = p;
  });
  const end = (e) => { if (mode === "turn" && moved <= 6 && e.type === "pointerup") hand.tap?.(...pos(e)); if (mode === "drag") hand.up?.(); points.delete(e.pointerId); mode = points.size && mode === "pinch" ? "turn" : ""; at = [...points.values()][0] || at; }; canvas.addEventListener("pointerup", end); canvas.addEventListener("pointercancel", end);
  canvas.addEventListener("wheel", (e) => { e.preventDefault(); stage.zoom(Math.exp(e.deltaY * 0.001)); }, { passive: false });
  canvas.addEventListener("keydown", (e) => { const m = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key]; if (m) { stage.rotate(...m); e.preventDefault(); } if (e.key === "+" || e.key === "=") stage.zoom(0.9); if (e.key === "-") stage.zoom(1.1); });
}
/* create(canvas) → { stage, tick(dt), side?() }; font — 3D жазуларға керек қаріп */
export async function startLab({ font, create, home }) {
  if (window.parent !== window) document.documentElement.classList.add("framed");
  try {
    await Promise.race([Promise.all(font.map((f) => document.fonts.load(f, "0123АBСқғ"))), new Promise((r) => setTimeout(r, 1800))]).catch(() => { /* қаріп келмесе, жүйелік қаріппен сызылады */ });
    const canvas = byId("scene"), lab = await create(canvas), box = byId("view"), size = () => { const r = box.getBoundingClientRect(); if (r.width && r.height) lab.stage.resize(r.width, r.height, lab.side?.() || 0); lab.resize?.(); };
    new ResizeObserver(size).observe(box); addEventListener("resize", size); size(); const pace = createPacer(lab.stage.renderer, size); byId("home").addEventListener("click", () => home()); byId("load").remove(); let last = performance.now();
    const frame = (now) => { const real = (now - last) / 1000; last = now; lab.tick(Math.min(0.05, real)); pace(real); requestAnimationFrame(frame); }; requestAnimationFrame(frame);
  } catch (e) { byId("load").textContent = "3D көрініс ашылмады. Бетті жаңарт не басқа браузерден аш."; console.error(e); }
}

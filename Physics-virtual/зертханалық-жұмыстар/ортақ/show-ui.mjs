/* Көрсетілімді зертхана: сол жақта тақырыптың бөлімдері, оң жақта үлкен көрініс. График жоқ — оның орнына мәндері тірі өзгеретін формула. */
import { byId, el, ignoreStopped, Stopped } from "./flow.mjs";
import { createGuide } from "./guide.mjs";
import { createIntro } from "./intro.mjs";
import { startLab } from "./lesson-ui.mjs";
const SHOW_ICONS = { pause: "M8 5v14M16 5v14", play: "M8 5l11 7-11 7z", less: "M6 12h12", more: "M6 12h12M12 6v12" }, showIcon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SHOW_ICONS[k]}"/></svg>`;
/* o: { id, sound, chapters, reset(бөлім), speeds, speed, grab() → кеңес }
   chapter: { id, name, enter(), auto(a), controls }
   control: { kind: "choice", id, label, options: { кілт: жазу | [жазу, түсі] }, get, set } | { kind: "range", id, label, min, max, step, get, set, show } | { kind: "push", id, items: { id: [жазу не () → жазу, әрекет] } }; id бөлімдер арасында қайталанбайды; when: () => bool — тек сол кезде көрінеді */
export function createShow(o) {
  const F = { auto: false, live: true, paused: false, speed: o.speed ?? 1, chapter: o.chapters[0].id }, list = [], waits = [], bodies = {}; let turn = 0, lawWas = "", intro = null;
  const use = (node, type, act) => node.addEventListener(type, (e) => { o.sound.start(); act(e); }), knob = (text, act, cls = "") => { const b = el("button", cls, text); b.type = "button"; use(b, "click", act); return b; }, press = (b, on) => b.setAttribute("aria-pressed", String(on)), here = () => o.chapters.find((c) => c.id === F.chapter);
  const live = el("div", "live"), law = el("div", "law"); live.id = "live"; live.setAttribute("aria-live", "polite"); live.append(el("b"), el("span")); law.id = "law";
  const stopAuto = () => { turn += 1; F.auto = false; waits.splice(0).forEach((q) => q.no(new Stopped())); };
  /* token: "=" | [таңба, мәні, түсі] | { over: [...], under: [...] } */
  const token = (t) => { if (typeof t === "string") return `<span class="op">${t}</span>`; if (Array.isArray(t)) return `<span class="tk"${t[2] ? ` style="--c:${t[2]}"` : ""}><b>${t[0]}</b><i>${t[1] ?? ""}</i></span>`; return `<span class="fr"><span>${t.over.map(token).join("")}</span><span>${t.under.map(token).join("")}</span></span>`; };
  const api = {
    F, hands() { F.lead = false; if (F.auto) stopAuto(); F.paused = false; api.refresh(); }, refresh() { list.forEach((f) => f()); },
    say(title, text, tone = "") { for (const t of byId("tags").children) { if (t.stale) t.hidden = true; t.stale = true; } const [h, s] = live.children; if (h.textContent !== title) h.textContent = title; if (s.textContent !== text) s.textContent = text; live.style.setProperty("--tone", tone || "var(--strong)"); },
    law(...lines) { const html = lines.map((l) => `<p${l.length > 6 ? " class=\"many\"" : ""}>${l.map(token).join("")}</p>`).join(""); if (html !== lawWas) { lawWas = html; law.innerHTML = html; } law.hidden = !lines.length; },
    /* Көріністегі қысқа белгі: tag("k", [x, y], "F = 5 Н", түсі); мәтін бос болса, жасырылады */
    tag(id, at, text, tone = "") { let t = byId(`t-${id}`); if (!t) { t = el("span", "tag"); t.id = `t-${id}`; byId("tags").append(t); } t.hidden = !text; t.stale = false; if (!text) return; if (t.textContent !== text) t.textContent = text; if (text.length !== t.long) { t.long = text.length; t.half = t.offsetWidth / 2 + 6; } const edge = byId("tags").clientWidth, x = Math.min(edge - t.half, Math.max(t.half, at[0])); t.style.transform = `translate(${Math.round(x)}px,${Math.round(at[1])}px) translate(-50%,-50%)`; t.style.setProperty("--tone", tone || "#1a2430"); },
    open(id) { F.chapter = id; o.chapters.forEach((c) => { const on = c.id === id, b = bodies[c.id]; b.box.classList.toggle("on", on); b.head.setAttribute("aria-expanded", String(on)); b.body.hidden = !on; }); bodies[id].body.prepend(live, law); byId("tags").querySelectorAll(".tag").forEach((t) => { t.hidden = true; }); here().enter(); api.refresh(); if (matchMedia("(max-width:860px)").matches && scrollY > 40) bodies[id].box.scrollIntoView({ block: "start", behavior: "smooth" }); },
    /* Авто ашық тұрған бөлімді басынан аяғына дейін көрсетеді */
    startAuto() {
      stopAuto(); const id = turn, c = here(); o.reset(c.id); api.open(c.id); Object.assign(F, { auto: true, lead: true, paused: false }); const add = (test) => new Promise((ok, no) => { if (id !== turn) no(new Stopped()); else waits.push({ test, ok, no }); }), a = { until: add, wait: (sec) => { let left = sec; return add((dt) => (left -= dt) <= 0); }, glide: (x, y, sec, act) => { let at = 0; return add((dt) => { at = Math.min(1, at + dt / sec); act(x + (y - x) * at * at * (3 - 2 * at)); api.refresh(); return at >= 1; }); } };
      api.refresh(); c.auto(a).then(() => { if (id !== turn) return; F.auto = false; api.refresh(); }).catch(ignoreStopped);
    },
    /* Нақты dt → тәжірибе уақыты; «Авто» қадамдары да осында жүреді */
    tick(dt) { if (F.paused || intro?.shown) return 0; for (const q of [...waits]) if (q.test(dt)) { const i = waits.indexOf(q); if (i >= 0) waits.splice(i, 1)[0].ok(); } return dt * F.speed; },
  };
  /* ---- басқару ---- */
  const fresh = (id) => { if (byId(id) || taken.has(id)) throw new Error(`Беттегі id қайталанды: ${id}`); taken.add(id); return id; }, taken = new Set(["auto", "hand", "pause", "again", "speed", "live", "law"]);
  const act = (f) => { api.hands(); f(); api.refresh(); }, named = (label, body, cls) => { const s = el("div", `set ${cls}`), h = el("h3", "", label); s.append(h, body); return [s, h]; }, makers = {
    choice(c) { const box = el("div", "seg"); box.id = fresh(c.id); box.setAttribute("role", "group"); box.setAttribute("aria-label", c.label); for (const [k, v] of Object.entries(c.options)) { const [text, color] = [v].flat(), b = knob(text, () => act(() => c.set(k))); if (color) { const d = el("i"); d.style.background = color; b.prepend(d); } box.append(b); list.push(() => press(b, String(c.get()) === k)); } return named(c.label, box, "choice")[0]; },
    range(c) {
      const r = el("input"), row = el("div", "track"), out = el("output"); Object.assign(r, { type: "range", id: fresh(c.id), min: c.min, max: c.max, step: c.step }); r.setAttribute("aria-label", c.label); use(r, "input", () => { const v = Number(r.value); /* act() алдымен refresh() шақырып, r.value-ді ескі мәнге қайтарады */ act(() => c.set(v)); }); const nudge = (dir, icon, name) => { const b = knob("", () => act(() => c.set(Math.min(c.max, Math.max(c.min, Number((c.get() + dir * (c.jump || c.step)).toFixed(6))))))); b.innerHTML = showIcon(icon); b.setAttribute("aria-label", `${c.label}: ${name}`); return b; };
      row.append(nudge(-1, "less", "азайту"), r, nudge(1, "more", "көбейту")); const [s, h] = named(c.label, row, "slide"); h.append(" ", out); list.push(() => { r.value = c.get(); out.textContent = c.show(c.get()); r.style.setProperty("--p", `${(r.value - c.min) / (c.max - c.min) * 100}%`); r.setAttribute("aria-valuetext", out.textContent); }); return s;
    },
    push(c) { const box = el("div", "seg"), s = el("div", "set push"); box.id = fresh(c.id); for (const [k, [label, fire]] of Object.entries(c.items)) { const b = knob("", () => act(fire)); b.id = fresh(k); box.append(b); list.push(() => { const t = typeof label === "function" ? label() : label; if (b.textContent !== t) b.textContent = t; }); } s.append(box); return s; },
  };
  const visit = (id) => { stopAuto(); Object.assign(F, { paused: false, lead: false }); o.reset(id); api.open(id); };
  /* Келесі не алдыңғы бөлім (презентация пульті де). «Авто» көрсетіп тұрса, жаңа бөлім де өзі көрсетіледі */
  const step = (dir) => { const c = o.chapters[o.chapters.indexOf(here()) + dir], lead = F.lead; if (!c) return; o.sound.start(); visit(c.id); if (lead) api.startAuto(); };
  for (const c of o.chapters) { const box = el("section", "chap"), head = knob(c.name, () => { if (F.chapter !== c.id) { o.sound.click?.(); visit(c.id); } }, "chap-name"), body = el("div", "chap-body"); body.append(...c.controls.map((k) => { const node = makers[k.kind](k); if (k.when) list.push(() => { node.hidden = !k.when(); }); return node; })); box.dataset.id = c.id; box.append(head, body); byId("panel").append(box); bodies[c.id] = { box, head, body }; }
  /* ---- көрініс үстіндегі жолақ ---- */
  const mode = el("div", "seg"), auto = knob("Авто", () => api.startAuto()), hand = knob("Қолмен", () => { if (F.auto) api.hands(); }), stop = knob("", () => { F.paused = !F.paused; api.refresh(); }), again = knob("Басынан", () => { stopAuto(); F.paused = false; o.reset(F.chapter); api.open(F.chapter); }); auto.id = "auto"; hand.id = "hand"; stop.id = "pause"; again.id = "again"; mode.append(auto, hand); byId("bar").append(mode, stop); list.push(() => { press(auto, F.auto); press(hand, !F.auto); const name = F.paused ? "Жүргізу" : "Кідірту"; if (stop.title !== name) { stop.innerHTML = showIcon(F.paused ? "play" : "pause"); stop.title = name; stop.setAttribute("aria-label", name); } });
  if (o.speeds) { const s = el("select"); s.id = "speed"; s.setAttribute("aria-label", "Уақыт жылдамдығы"); for (const v of o.speeds) { const q = el("option", "", `×${String(v).replace(".", ",")}`); q.value = v; s.append(q); } s.addEventListener("change", () => { F.speed = Number(s.value); }); byId("bar").append(s); list.push(() => { s.value = F.speed; }); }
  const ahead = knob("Келесі бөлім", () => step(1)); ahead.id = "ahead"; list.push(() => { ahead.disabled = here() === o.chapters.at(-1); }); byId("bar").append(again, ahead);
  addEventListener("keydown", (e) => { const dir = { PageDown: 1, PageUp: -1 }[e.key]; if (dir && !intro?.shown) { e.preventDefault(); step(dir); } });
  use(byId("sound"), "click", () => { const ok = o.sound.toggle(); press(byId("sound"), ok); byId("sound").setAttribute("aria-label", ok ? "Дыбысты өшіру" : "Дыбысты қосу"); });
  api.start = ({ font, create, tick }) => startLab({ font, home: () => api.world.home(), create(canvas) { api.world = create(canvas); o.reset(F.chapter); api.open(F.chapter); const guide = createGuide([() => o.grab()]); intro = createIntro({ title: document.querySelector("h1").textContent, chapters: o.chapters, now: () => F.chapter, open: visit, auto: () => { o.sound.start(); api.startAuto(); }, hand: () => { o.sound.start(); api.hands(); guide.begin(); } }); return { stage: api.world.stage, tick }; } });
  /* Кеңес сақинасы 3D нүктені қоршайды: spot(x, y, z, радиусы) */
  api.spot = (x, y, z, r) => ({ getBoundingClientRect() { const b = byId("view").getBoundingClientRect(), [px, py] = api.world.screen(x, y, z), k = Math.abs(api.world.screen(x + r, y, z)[0] - px); return new DOMRect(b.left + px - k, b.top + py - k, k * 2, k * 2); } });
  return api;
}

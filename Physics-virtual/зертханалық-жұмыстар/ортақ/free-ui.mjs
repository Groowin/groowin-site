/* Еркін (тапсырмасыз) зертхананың басқаруы: «Авто / Қолмен», таңдаулар, жүгірткілер, уақыт, қысқа түсіндірме, өлшеулер. */
import { byId, el, ignoreStopped, Stopped } from "./flow.mjs";
import { createPlot } from "./free-plot.mjs";
import { createGuide } from "./guide.mjs";
import { createIntro } from "./intro.mjs";
import { startLab } from "./lesson-ui.mjs";
const FREE_ICONS = Object.fromEntries(Object.entries({ pause: "M8 5v14M16 5v14", play: "M8 5l11 7-11 7z", less: "M6 12h12", more: "M6 12h12M12 6v12" }).map(([k, d]) => [k, `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`])), KEPT_RUNS = 3;
/* o: { id, sound, panel, side, speeds, auto(a), reset(), tips }.
   panel: { kind: "choice", id, label, options, get, set } | { kind: "range", id, label, min, max, step, get, set, show } | { kind: "push", id, label, items: { id: [жазу, әрекет] } }; quiet — басқару «Авто»-ны тоқтатпайды, бірақ set өзі reset шақыра алады; when() жалған болса, жасырылады
   side: { kind: "plot", id, x, y, clock } | { kind: "facts", title, items: { id: [атауы, жолақ түсі] } } | { kind: "lens", id, label } */
export function createFree(o) {
  const F = { auto: false, live: false, paused: false, speed: o.speed ?? 1, run: 0, old: [] }, list = [], waits = [], plots = {}, lenses = {}; let turn = 0, intro = null;
  const page = el("section", "chap on"), sheet = el("div", "chap-body"), live = el("div", "live"); live.id = "live"; live.setAttribute("aria-live", "polite"); live.append(el("b"), el("span")); sheet.append(live); page.append(sheet); byId("panel").append(page);
  const use = (node, type, act) => node.addEventListener(type, (e) => { o.sound.start(); act(e); }), knob = (text, act) => { const b = el("button", "", text); b.type = "button"; use(b, "click", act); return b; }, group = (cls, label, body) => { const s = el("div", `set ${cls}`), h = el("h3", "", label); s.append(h, body); sheet.append(s); return h; }, press = (b, on) => b.setAttribute("aria-pressed", String(on));
  const stopAuto = () => { turn += 1; F.auto = false; waits.splice(0).forEach((q) => q.no(new Stopped())); }, api = {
    F, plots, lenses,
    /* Оқушы бір нәрсеге қол тигізсе, «Авто» тоқтап, басқару оған өтеді */
    hands() { if (F.auto) stopAuto(); F.live = true; F.paused = false; api.refresh(); },
    refresh() { list.forEach((f) => f()); }, onRefresh(f) { list.push(f); },
    clear() { stopAuto(); Object.assign(F, { live: false, paused: false, run: 0 }); }, pause(on = true) { F.paused = on; api.refresh(); }, go() { F.live = true; F.paused = false; api.refresh(); },
    /* Бұрынғы өлшеу графикте бозғылт болып қалады */
    keep(run) { F.old = [...F.old.filter((r) => r.name !== run.name), { ...run, ghost: true }].slice(-KEPT_RUNS); api.refresh(); },
    say(title, text, tone = "") { const [h, s] = live.children; if (h.textContent !== title) h.textContent = title; if (s.textContent !== text) s.textContent = text; live.style.setProperty("--tone", tone || "var(--strong)"); },
    fact(id, text, share) { const d = byId(`f-${id}`); if (d.textContent !== text) d.textContent = text; if (share !== undefined) d.nextElementSibling.style.setProperty("--v", Math.min(1, Math.max(0, share))); },
    /* Көріністегі қысқа белгі: tag("k", [x, y], "F = 5 Н", түсі); мәтін бос болса, жасырылады */
    tag(id, at, text, tone = "") { let t = byId(`t-${id}`); if (!t) { t = el("span", "tag"); t.id = `t-${id}`; byId("tags").append(t); } t.hidden = !text; if (!text) return; if (t.textContent !== text) t.textContent = text; if (t.textContent.length !== t.long) { t.long = t.textContent.length; t.half = t.offsetWidth / 2 + 6; } const edge = byId("tags").clientWidth, x = Math.min(edge - t.half, Math.max(t.half, at[0])); t.style.transform = `translate(${Math.round(x)}px,${Math.round(at[1])}px) translate(-50%,-50%)`; t.style.setProperty("--tone", tone || "var(--ink)"); },
    startAuto() { o.reset(); stopAuto(); const id = turn; Object.assign(F, { auto: true, live: true, paused: false }); const alive = () => { if (id !== turn) throw new Stopped(); }, a = {
      until: (test) => new Promise((ok, no) => { if (id !== turn) no(new Stopped()); else waits.push({ test: () => test(), ok, no }); }), wait: (sec) => { let left = sec; return new Promise((ok, no) => { if (id !== turn) no(new Stopped()); else waits.push({ test: (dt) => (left -= dt) <= 0, ok, no }); }); },
      glide: (from, to, sec, act) => { let at = 0; return new Promise((ok, no) => { if (id !== turn) no(new Stopped()); else waits.push({ test: (dt) => { at = Math.min(1, at + dt / sec); act(from + (to - from) * at * at * (3 - 2 * at)); return at >= 1; }, ok, no }); }); }, check: alive,
    }; api.refresh(); o.auto(a).then(() => { if (id !== turn) return; F.auto = false; api.refresh(); }).catch(ignoreStopped); },
    /* Нақты dt → тәжірибе уақыты; «Авто» қадамдары да осында жүреді */
    tick(dt) { if (F.paused || intro?.shown) return 0; for (const q of [...waits]) if (q.test(dt)) { const i = waits.indexOf(q); if (i >= 0) waits.splice(i, 1)[0].ok(); } if (!F.live) return 0; return dt * F.speed; },
  };
  /* ---- басқару жолағы ---- */
  const seg = () => el("div", "seg"), mode = seg(), auto = knob("Авто", () => api.startAuto()), hand = knob("Қолмен", () => { if (F.auto) api.hands(); }); auto.id = "auto"; hand.id = "hand"; mode.append(auto, hand); byId("bar").append(mode); list.push(() => { press(auto, F.auto); press(hand, !F.auto); });
  for (const c of o.panel) {
    for (const k of [c.id, ...Object.keys(c.kind === "push" ? c.items : {})]) if (byId(k)) throw new Error(`Беттегі id қайталанды: ${k}`);
    if (c.when) list.push(() => { byId(c.id).closest(".set").hidden = !c.when(); });
    const act = (v) => { if (!c.quiet) api.hands(); c.set(v); api.refresh(); };
    if (c.kind === "choice") { const box = seg(); box.id = c.id; const all = Object.entries(c.options).map(([k, label]) => [k, knob(label, () => act(k))]); box.append(...all.map((q) => q[1])); group("choice", c.label, box); list.push(() => all.forEach(([k, b]) => press(b, String(c.get()) === k))); }
    if (c.kind === "range") { const r = el("input"); Object.assign(r, { type: "range", id: c.id, min: c.min, max: c.max, step: c.step }); r.setAttribute("aria-label", c.label); use(r, "input", () => act(Number(r.value))); const out = el("output"), row = el("div", "track"), nudge = (dir, icon, name) => { const b = knob("", () => act(Math.min(c.max, Math.max(c.min, Number((Number(c.get()) + dir * Math.max(c.step, (c.max - c.min) / 20 - (c.max - c.min) / 20 % c.step)).toFixed(6)))))); b.innerHTML = FREE_ICONS[icon]; b.setAttribute("aria-label", `${c.label}: ${name}`); return b; }; row.append(nudge(-1, "less", "азайту"), r, nudge(1, "more", "көбейту")); group("slide", c.label, row).append(" ", out); list.push(() => { r.value = c.get(); r.style.setProperty("--p", `${(r.value - c.min) / (c.max - c.min) * 100}%`); out.textContent = c.show(c.get()); r.setAttribute("aria-valuetext", out.textContent); }); }
    if (c.kind === "push") { const box = seg(); box.id = c.id; for (const [k, [label, fire]] of Object.entries(c.items)) { const b = knob("", () => { if (!c.quiet) api.hands(); fire(); api.refresh(); }); b.id = k; box.append(b); list.push(() => { const t = typeof label === "function" ? label() : label; if (b.textContent !== t) b.textContent = t; }); } group("push", c.label, box); }
  }
  const stop = knob("", () => { if (!F.live) F.live = true; else F.paused = !F.paused; api.refresh(); }), again = knob("Басынан", () => { o.reset(); api.refresh(); }); stop.id = "pause"; again.id = "again"; list.push(() => { const halt = F.paused || !F.live, name = halt ? "Жүргізу" : "Кідірту"; stop.innerHTML = halt ? FREE_ICONS.play : FREE_ICONS.pause; stop.title = name; stop.setAttribute("aria-label", name); });
  if (!o.still) byId("bar").append(stop); if (o.speeds) { const s = el("select"); s.id = "speed"; s.setAttribute("aria-label", "Уақыт жылдамдығы"); for (const v of o.speeds) { const q = el("option", "", `×${String(v).replace(".", ",")}`); q.value = v; s.append(q); } s.addEventListener("change", () => { F.speed = Number(s.value); }); byId("bar").append(s); list.push(() => { s.value = F.speed; }); } const clock = el("output"); clock.id = "clock"; byId("bar").append(clock, again); api.clock = (t) => { if (clock.textContent !== t) clock.textContent = t; };
  /* ---- өлшеулер түсіндірменің астында, лупа көрініс бұрышында, график көрініс астында ---- */
  byId("data").hidden = !o.side.some((c) => c.kind === "plot");
  let first = true; for (const c of o.side) {
    if (c.kind === "plot") { const box = el("div", "graph"), cv = el("canvas"); cv.id = c.id; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", `График: ${c.y} пен ${c.x}`); box.append(cv); if (first) { first = false; const wipe = knob("Ескісін өшіру", () => { F.old = []; api.refresh(); }); wipe.id = "wipe"; box.append(wipe); list.push(() => { wipe.hidden = !F.old.length; }); } byId("data").append(box); plots[c.id] = createPlot(cv, c); continue; }
    if (c.kind === "lens") { const f = el("figure", c.wide ? "wide" : ""), cv = el("canvas"); cv.id = c.id; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", c.label); f.append(cv, el("figcaption", "", c.label)); byId("glass").append(f); lenses[c.id] = cv; }
    if (c.kind === "facts") { const box = el("div", "facts"), dl = el("dl"); if (c.title) box.append(el("h2", "", c.title)); for (const [k, [name, tone]] of Object.entries(c.items)) { const d = el("div"), dd = el("dd"), bar = el("i"); dd.id = `f-${k}`; if (tone) d.style.setProperty("--c", tone); else bar.hidden = true; d.append(el("dt", "", name), dd, bar); dl.append(d); } box.append(dl); live.after(box); }
  }
  use(byId("sound"), "click", () => { const ok = o.sound.toggle(); press(byId("sound"), ok); byId("sound").setAttribute("aria-label", ok ? "Дыбысты өшіру" : "Дыбысты қосу"); });
  /* world: { stage, home }, tick(dt) — кадр сайын */
  api.start = ({ font, create, tick }) => startLab({ font, home: () => api.world.home(), create(canvas) { api.world = create(canvas); o.reset(); api.refresh(); const guide = createGuide(o.tips.slice(0, 1)); intro = createIntro({ title: document.querySelector("h1").textContent, now: () => "", auto: () => { o.sound.start(); api.startAuto(); }, hand: () => { o.sound.start(); if (F.auto) api.hands(); guide.begin(); } }); return { stage: api.world.stage, tick }; } });
  /* Кеңес сақинасы 3D нүктені қоршайды: spot(x, y, z, радиусы) */
  api.spot = (x, y, z, r) => ({ getBoundingClientRect() { const b = byId("view").getBoundingClientRect(), [px, py] = api.world.screen(x, y, z), k = Math.abs(api.world.screen(x + r, y, z)[0] - px); return new DOMRect(b.left + px - k, b.top + py - k, k * 2, k * 2); } });
  return api;
}

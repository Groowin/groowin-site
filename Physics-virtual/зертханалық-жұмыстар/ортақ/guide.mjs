/* «Қайда басады?» нұсқауы: нені ұстау керегін сақинамен көрсетеді. Түсіндірмесі бар зертханада (free) begin() арқылы «Қолмен» басылғанда ғана шығады. «Енді көрсетпе» барлық зертханаға бірден сақталады. */
const GUIDE_KEY = "alaqan-guide", IDLE = 10000;
export const guideStore = { get off() { try { return localStorage.getItem(GUIDE_KEY) === "off"; } catch { return false; } }, stop() { guideStore.set(true); }, set(off) { try { if (off) localStorage.setItem(GUIDE_KEY, "off"); else localStorage.removeItem(GUIDE_KEY); } catch { /* жад жабық болса, осы бет жабылғанша ғана есте тұрады */ } } };
const CONTROL = "input,button,canvas,[role=slider]";
/* free — еркін зертхананың өз кеңестері: [() => ({ el, text, round, wide })]. Берілмесе, тапсырмалы зертхананың кеңестері шығады */
export function createGuide(free) {
  const $ = (id) => document.getElementById(id), make = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; if (tag === "button") e.type = "button"; return e; };
  const ring = make("div", "coach-ring"), card = make("div", "coach"), count = make("small", ""), text = make("p", ""), ok = make("button", "coach-ok", "Түсіндім"), never = make("button", "coach-no", "Енді көрсетпе"), row = make("div", "coach-row"); card.setAttribute("role", "status"); row.append(ok); if (!free) row.append(never); card.append(count, text, row); ring.hidden = card.hidden = true; document.body.append(ring, card);
  let tour = -1, single = false, off = guideStore.off, last = performance.now(), told = false, toldNext = false, began = false, pressed = false, timer = 0;
  const seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 4 && r.top < innerHeight - 4; }, inView = (e) => { const r = e.getBoundingClientRect(), v = $("view").getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return x > v.left && x < v.right && y > v.top && y < v.bottom; };
  /* Қазір неге қол тигізу керек: «Келесі» → тұтқа → тапсырмадағы батырма → көріністің өзі */
  function target() {
    const next = $("next"); if (next && !next.hidden) return { el: next, text: "Осыны бассаң, келесі тапсырма ашылады." };
    const grip = [...document.querySelectorAll(".grip:not([hidden]):not(.off)")].find(inView); if (grip) return { el: grip, round: true, text: grip.dataset.tip || "Осы шеңберді ұстап, сүйре." };
    const first = $("task").querySelector("input:not(:disabled),button:not(:disabled)"); if (first) { const pick = first.closest(".pick,.match"); if (first.tagName === "INPUT") return { el: first, text: "Жауабыңды осында жазып, «Тексеру» бас." }; return pick ? { el: pick, text: "Дұрыс деп ойлағаныңды бас." } : { el: first, text: "Осы батырманы бас." }; }
    const lone = [...document.querySelectorAll(".stage button:not(:disabled):not(.ic)")].find(seen); return lone ? { el: lone, text: "Осы батырманы бас." } : { el: $("view"), wide: true, text: "Тапсырмада айтылған затты көріністен ұстап, сүйре." };
  }
  const STOPS = free || [() => ({ el: $("task").querySelector("h2") || $("task"), upto: $("task").querySelector(".hint"), text: "Не істеу керегі осында жазылады." }), target, () => ({ el: $("view"), wide: true, text: "Бос жерді сүйресең, көрініс айналады. " + (matchMedia("(hover:hover)").matches ? "Тінтуірдің дөңгелегі жақындатады." : "Екі саусақ жақындатады.") })];
  const now = () => (single ? target() : STOPS[tour]?.()), open = () => !card.hidden;
  function place() {
    if (!open()) return; const t = now(); if (!t?.el) { close(); return; } if (text.textContent !== t.text) text.textContent = t.text;
    const a = t.el.getBoundingClientRect(), b = t.upto?.getBoundingClientRect(), r = b ? new DOMRect(a.left, a.top, a.width, b.bottom - a.top) : a, w = card.offsetWidth, h = card.offsetHeight, gap = 14, pad = t.round ? 0 : 6; ring.hidden = Boolean(t.wide) || !seen(t.el); Object.assign(ring.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px`, borderRadius: t.round ? "50%" : "16px" });
    const below = r.bottom + gap + h < innerHeight - 6, x = Math.min(innerWidth - w - 10, Math.max(10, r.left + r.width / 2 - w / 2)), y = t.wide ? (innerWidth > 860 ? r.bottom - h - 16 : r.bottom + 10) : below ? r.bottom + gap : r.top - h - gap; card.style.transform = `translate(${Math.round(x)}px,${Math.round(Math.min(innerHeight - h - 8, Math.max(8, y)))}px)`; card.dataset.side = t.wide ? "" : below ? "top" : "bottom"; card.style.setProperty("--tail", `${Math.min(w - 26, Math.max(26, r.left + r.width / 2 - x))}px`); requestAnimationFrame(place);
  }
  function show() { count.textContent = single ? "" : `${tour + 1} / ${STOPS.length}`; count.hidden = single || STOPS.length < 2; if (!open()) { card.hidden = false; place(); } }
  function close() { card.hidden = ring.hidden = true; clearTimeout(timer); }
  function advance() { close(); if (single) return; tour += 1; if (tour < STOPS.length) timer = setTimeout(show, 250); else tour = -1; }
  function begin() { close(); single = false; tour = 0; document.querySelector("#task h2")?.scrollIntoView({ block: "nearest" }); show(); }
  ok.addEventListener("click", advance); never.addEventListener("click", () => { off = true; tour = -1; guideStore.stop(); close(); });
  addEventListener("pointerdown", (e) => { last = performance.now(); pressed = true; if (!open() || card.contains(e.target)) return; if (single || e.target.closest(CONTROL)) { if (!single && tour === 0) tour = 1; const go = !single; close(); if (go && ++tour < STOPS.length) { clearTimeout(timer); timer = setTimeout(show, 2500); } else if (go) tour = -1; } }, true);
  for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => { last = performance.now(); pressed = false; }, true); addEventListener("keydown", (e) => { last = performance.now(); if (e.key === "Escape" && open()) { tour = -1; close(); } }, true);
  /* Түймесі: компьютерде жоғарыда, телефонда карточканың соңында */
  if (free) return { begin };
  const help = make("button", "ic coach-help"), help2 = make("button", "coach-help2", "Қайда басу керек?"); help.title = "Қайда басу керек?"; help.setAttribute("aria-label", "Қайда басу керек?"); help.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 9a3.6 3.6 0 1 1 5.2 3.2c-1.2.7-1.7 1.3-1.7 2.6M12 18.6v.1"/></svg>'; ($("home") || $("sound")).before(help); ($("log")?.closest(".log") || $("panel")).after(help2); for (const b of [help, help2]) b.addEventListener("click", begin);
  setInterval(() => {
    if ($("load")) { last = performance.now(); return; } if (off || open() || tour >= 0 || document.hidden) return; if (!began) { began = true; if (performance.now() - last > 700) begin(); else began = false; return; }
    if (free || pressed || told || performance.now() - last < IDLE) return; const t = target(); if (t.wide || document.activeElement?.tagName === "INPUT" || (t.el.id === "next" && toldNext)) return; if (!seen(t.el)) return; told = true; toldNext ||= t.el.id === "next"; single = true; show();
  }, 400);
  return { task() { last = performance.now(); told = false; if (single) close(); } };
}

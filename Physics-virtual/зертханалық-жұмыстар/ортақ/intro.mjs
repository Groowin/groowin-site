/* Кіргендегі түсіндірме: тақырыптың мәні, бөлімдері, «Авто» не «Қолмен» деген таңдау. «Енді көрсетпе» белгісі барлық зертханаға ортақ (GUIDE_KEY). Мәтінін build.mjs INTRO деген атпен қосады. */
import { byId, el } from "./flow.mjs";
import { guideStore } from "./guide.mjs";
/* o: { title, chapters: [{ id, name }] не жоқ, now(): ашық бөлім, open(id), auto(), hand() } */
export function createIntro(o) {
  const text = INTRO, box = el("dialog", "intro"), head = el("h2", "", o.title), list = el("ul", "intro-list"), foot = el("div", "intro-foot"), button = (cls, label, act) => { const b = el("button", cls, label); b.type = "button"; b.addEventListener("click", act); return b; };
  const rows = o.chapters ? o.chapters.map(({ id, name }) => [name, text.points[id], id]) : text.points, shut = () => box.close();
  for (const [name, line, id] of rows) { const li = el("li"), row = id ? button("", "", () => { shut(); o.open(id); }) : el("div"); row.append(el("b", "", name), el("span", "", line)); if (id) row.dataset.id = id; li.append(row); list.append(li); }
  const auto = button("intro-auto", "Авто көрсету", () => { shut(); o.auto(); }), hand = button("intro-hand", "Қолмен жасау", () => { shut(); o.hand(); }), tick = el("label", "intro-never"), check = el("input"); check.type = "checkbox"; tick.append(check, "Енді көрсетпе"); check.addEventListener("change", () => guideStore.set(check.checked));
  foot.append(auto, hand, tick); box.append(head, el("p", "intro-lead", text.lead), list, foot); box.setAttribute("aria-label", "Түсіндірме"); document.body.append(box);
  box.addEventListener("click", (e) => { if (e.target === box) shut(); });
  const api = { get shown() { return box.open; }, show() { check.checked = guideStore.off; for (const b of list.querySelectorAll("button")) b.setAttribute("aria-current", String(b.dataset.id === o.now())); if (!box.open) box.showModal(); auto.focus({ preventScroll: true }); } };
  const help = button("ic coach-help", "", api.show); help.title = "Түсіндірме"; help.setAttribute("aria-label", "Түсіндірме"); help.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 9a3.6 3.6 0 1 1 5.2 3.2c-1.2.7-1.7 1.3-1.7 2.6M12 18.6v.1"/></svg>'; byId("home").before(help);
  /* Проекторға: толық экран */
  if (document.fullscreenEnabled) { const wide = button("ic", "", () => { const job = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); job.catch(() => { wide.hidden = true; }); }); wide.id = "wide"; wide.title = "Толық экран"; wide.setAttribute("aria-label", "Толық экран"); wide.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'; byId("sound").after(wide); }
  if (!guideStore.off) api.show(); return api;
}

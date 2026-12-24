const $ = (id) => document.getElementById(id), make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const LABS = new Map(); let grade = 0, back = 0;
SECTIONS.forEach(([, , topics], s) => topics.forEach(([title, , labs, extra], t) => (labs || []).forEach(([name, file], k) => LABS.set(k === 0 && extra && extra.id ? extra.id : `t${s + 1}-${t + 1}-${k + 1}`, { file, name, spot: PLACES[extra?.id || "ohm"], title: k ? `${title}: ${name}` : title }))));
const idOf = (file) => [...LABS].find(([, l]) => l.file === file)[0];

const classes = (r) => make("span", "r", `${Object.keys(r).join(", ")}-сынып`);
function row([title, r, labs, extra = {}]) {
  const li = make("li", labs && labs.length ? "ready" : "soon"), t = make("span", "t", title);
  if (!labs || !labs.length) { li.append(t, make("span", "w", extra.where || "жақында")); return li; }
  const id = idOf(labs[0][1]), a = make("a", "open"); a.href = `#${id}`; a.append(t, classes(r)); a.insertAdjacentHTML("beforeend", ARROW); li.append(a);
  if (labs.length > 1) { const more = make("div", "more"); labs.slice(1).forEach(([name, file]) => { const l = make("a", "", name); l.href = `#${idOf(file)}`; more.append(l); }); li.append(more); }
  return li;
}
function draw() {
  const q = $("q").value.trim().toLocaleLowerCase("kk"), out = [];
  for (const [name, color, topics] of SECTIONS) {
    const hit = topics.filter(([title, r]) => (!grade || r[grade]) && (!q || `${name} ${title}`.toLocaleLowerCase("kk").includes(q))); if (!hit.length) continue;
    const s = make("section", "sec"), ul = make("ul"); s.style.setProperty("--c", color); ul.append(...hit.map(row)); s.append(make("h2", "", name), ul); out.push(s);
  }
  $("list").replaceChildren(...out); $("none").hidden = out.length > 0;
}
[0, 7, 8, 9, 10, 11].forEach((g) => { const b = make("button", "", g ? String(g) : "Бәрі"); b.type = "button"; b.setAttribute("aria-pressed", String(!g)); if (g) b.setAttribute("aria-label", `${g}-сынып`); b.onclick = () => { grade = g; [...$("grades").children].forEach((x) => x.setAttribute("aria-pressed", String(x === b))); draw(); }; $("grades").append(b); });
$("q").oninput = draw;

/* Картамен ашу: таңдау есте қалады; жүйеде қозғалыс азайтылса, өшірулі тұрады */
const memo = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* жадқа жазуға тыйым салынған */ } } };
$("fly").checked = memo.get("alaqan-fly") ? memo.get("alaqan-fly") === "1" : !matchMedia("(prefers-reduced-motion:reduce)").matches; $("fly").onchange = () => { memo.set("alaqan-fly", $("fly").checked ? "1" : "0"); if ($("fly").checked) FLIGHT.ready(); };

let shown = "";
/* Зертхана беті жүктелгенде орындалатын уәде қайтарады */
function show(lab) { $("viewer").hidden = false; $("home").hidden = true; $("vt").textContent = lab.title; const f = make("iframe"); f.title = lab.title; f.allow = "fullscreen; autoplay"; f.src = `./${encodeURIComponent(lab.file)}`; $("frame").replaceChildren(f); return new Promise((ok) => { f.onload = () => setTimeout(ok, 500); }); }
function route(id, fly) {
  const lab = LABS.get(id), open = Boolean(lab); if (open && shown === id) return;
  if (open && !shown) back = scrollY;
  shown = open ? id : ""; document.title = open ? lab.title : "PhysicsLab";
  if (open) { if (fly && $("fly").checked) FLIGHT.go(lab.spot, lab.name, () => show(lab)); else { FLIGHT.stop(); show(lab); } return; }
  FLIGHT.stop(); $("viewer").hidden = true; $("home").hidden = false; $("frame").replaceChildren(); draw(); scrollTo(0, back);
}
const fromHash = (e) => route(decodeURIComponent(location.hash.slice(1)), Boolean(e));
addEventListener("click", (e) => { const a = e.target.closest?.('a[href^="#"]'); if (!a || e.ctrlKey || e.metaKey) return; e.preventDefault(); const id = a.getAttribute("href").slice(1); route(id, true); location.hash = id; });
addEventListener("hashchange", fromHash); fromHash();
if ($("fly").checked) (window.requestIdleCallback || setTimeout)(() => FLIGHT.ready());
/* Зертхана ішіндегі «Тақырыптар» сілтемесі бұл бетті iframe ішінде ашса, сыртқы бет тізімге қайтады */
addEventListener("message", (e) => { if (e.data === "alaqan-home" && e.source === $("frame").firstChild?.contentWindow) $("back").click(); });
if (window.parent !== window) window.parent.postMessage("alaqan-home", "*");
/* Хабқа қайту батырмасы тек Groowin хабынан (не оның қосымшасынан) кіргенде шығады; тікелей ашқанда және сабақ режимінің ішінде көрінбейді */
const fromHub = () => { if (window.parent !== window) return false; if (/GroowinApp/.test(navigator.userAgent)) return true; if (new URLSearchParams(location.search).has("direct")) return false; try { const r = new URL(document.referrer); return r.origin === location.origin && r.pathname.startsWith("/Groowin-hub/"); } catch { return false; } };
if (fromHub()) document.querySelectorAll(".hub").forEach((a) => { a.hidden = false; });

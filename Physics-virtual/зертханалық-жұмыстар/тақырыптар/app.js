const $ = (id) => document.getElementById(id), make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const LABS = new Map(); let grade = 0, back = 0;
SECTIONS.forEach(([, , topics], s) => topics.forEach(([title, , labs, extra], t) => (labs || []).forEach(([name, file], k) => LABS.set(k === 0 && extra && extra.id ? extra.id : `${s + 1}-${t + 1}-${k + 1}`, { file, title: k ? `${title}: ${name}` : title }))));
const idOf = (file) => [...LABS].find(([, l]) => l.file === file)[0];
const refs = (r) => { const p = make("span", "r"); Object.entries(r).forEach(([g, [par, lab]], i) => { const one = make("span", "g"); one.append(make("i", "", `${g}-сынып`), ` §${par}${lab ? `, зерт. ${lab}` : ""}`); p.append(i ? "  " : "", one); }); return p; };
let done = []; try { done = JSON.parse(localStorage.getItem("alaqan-done") || "[]"); } catch { /* жад жабық */ }

function row([title, r, labs, extra = {}]) {
  const li = make("li", labs ? "ready" : "soon"), t = make("span", "t", title);
  if (!labs) { li.append(t, make("span", "w", "жақында"), refs(r)); return li; }
  const id = idOf(labs[0][1]), a = make("a", "open"); a.href = `#lab=${id}`; if (extra.fresh) t.append(make("span", "badge", done.includes(id) ? "Өттің" : "Жаңа")); a.append(t, refs(r)); a.insertAdjacentHTML("beforeend", ARROW); li.append(a);
  if (labs.length > 1) { const more = make("div", "more"); labs.slice(1).forEach(([name, file]) => { const l = make("a", "", name); l.href = `#lab=${idOf(file)}`; more.append(l); }); li.append(more); }
  return li;
}
function draw() {
  const q = $("q").value.trim().toLocaleLowerCase("kk"), only = $("only").checked, out = [];
  for (const [name, color, topics] of SECTIONS) {
    const hit = topics.filter(([title, r, labs]) => (!grade || r[grade]) && (!only || labs) && (!q || `${name} ${title}`.toLocaleLowerCase("kk").includes(q))); if (!hit.length) continue;
    const s = make("section", "sec"), ul = make("ul"); s.style.setProperty("--c", color); ul.append(...hit.map(row)); s.append(make("h2", "", name), ul); out.push(s);
  }
  $("list").replaceChildren(...out); $("none").hidden = out.length > 0;
}
[0, 7, 8, 9, 10, 11].forEach((g) => { const b = make("button", "", g ? String(g) : "Бәрі"); b.type = "button"; b.setAttribute("aria-pressed", String(!g)); if (g) b.setAttribute("aria-label", `${g}-сынып`); b.onclick = () => { grade = g; [...$("grades").children].forEach((x) => x.setAttribute("aria-pressed", String(x === b))); draw(); }; $("grades").append(b); });
$("q").oninput = $("only").onchange = draw;

function route() {
  const lab = LABS.get((location.hash.match(/^#lab=(.+)$/) || [])[1]), open = Boolean(lab);
  if (open && $("viewer").hidden) back = scrollY;
  $("viewer").hidden = !open; $("home").hidden = open; $("frame").replaceChildren(); document.title = open ? lab.title : "Алақандағы физика";
  if (open) { $("vt").textContent = lab.title; const f = make("iframe"); f.title = lab.title; f.allow = "fullscreen; autoplay"; f.src = `./${encodeURIComponent(lab.file)}`; $("frame").append(f); return; }
  try { done = JSON.parse(localStorage.getItem("alaqan-done") || "[]"); } catch { /* жад жабық */ } draw(); scrollTo(0, back);
}
$("back").onclick = (e) => { e.preventDefault(); history.pushState(null, "", location.pathname + location.search); route(); };
addEventListener("hashchange", route); addEventListener("popstate", route); route();

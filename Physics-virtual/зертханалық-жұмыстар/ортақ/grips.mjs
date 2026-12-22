import { el } from "./flow.mjs";
const GRIP_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 12V6.5a1.5 1.5 0 0 1 3 0V11V4.5a1.5 1.5 0 0 1 3 0V11V6a1.5 1.5 0 0 1 3 0v6V9a1.5 1.5 0 0 1 3 0v5.5c0 4-2.5 7-6.5 7-3 0-4.5-1.3-6-3.8L4.7 14a1.5 1.5 0 0 1 2.5-1.6z"/></svg>';
/* 3D заттың үстіндегі көрінбейтін тұтқалар: тінтуір, саусақ, пернетақта бір жолмен жүреді.
   defs: { id: { name, tip — нұсқау мәтіні, at() → [x, y], start() → бастапқы мән, move(from, dx, dy), nudge(dir, "x"|"y"), drop — Enter басқанша ұстап тұрады, up(), say() → мәтін } } */
export function createGrips(layer, defs, busy) {
  const used = new Set(), els = {}; let active = [], hold = null, keyed = "";
  const closest = (x, y) => { const box = layer.getBoundingClientRect(), far = (id) => { const [a, b] = defs[id].at(); return Math.hypot(a + box.left - x, b + box.top - y); }; return active.reduce((best, id) => (far(id) < far(best) ? id : best)); };
  const say = (id) => els[id].setAttribute("aria-valuetext", defs[id].say()), begin = (id) => { used.add(id); els[id].classList.remove("hint"); els[id].classList.add("held"); const from = defs[id].start(); say(id); return from; }, finish = (id) => { els[id].classList.remove("held"); defs[id].up(); say(id); };
  for (const [id, g] of Object.entries(defs)) {
    const b = el("div", "grip"); b.id = `grip-${id}`; b.tabIndex = 0; b.hidden = true; b.setAttribute("role", "slider"); b.setAttribute("aria-label", g.name); b.innerHTML = GRIP_ICON; if (g.tip) b.dataset.tip = g.tip; els[id] = b; layer.append(b);
    b.addEventListener("pointerdown", (e) => { if (busy() || hold) return; e.preventDefault(); const target = closest(e.clientX, e.clientY); els[target].focus({ preventScroll: true }); b.setPointerCapture(e.pointerId); hold = { pointer: e.pointerId, x: e.clientX, y: e.clientY, id: target, from: begin(target) }; });
    b.addEventListener("pointermove", (e) => { if (hold?.pointer !== e.pointerId) return; defs[hold.id].move(hold.from, e.clientX - hold.x, e.clientY - hold.y); say(hold.id); });
    for (const n of ["pointerup", "pointercancel"]) b.addEventListener(n, (e) => { if (hold?.pointer !== e.pointerId) return; const { id: last } = hold; hold = null; finish(last); });
    /* Көрсеткі жылжытады, Enter жібереді */
    b.addEventListener("keydown", (e) => { const dir = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (busy() || (!dir && e.key !== "Enter" && e.key !== " ")) return; e.preventDefault(); if (keyed !== id) { keyed = id; begin(id); } if (dir) g.nudge(dir, e.key === "ArrowUp" || e.key === "ArrowDown" ? "y" : "x"); if (!dir || !g.drop) { keyed = ""; finish(id); } else say(id); });
    b.addEventListener("blur", () => { if (keyed !== id) return; keyed = ""; finish(id); });
  }
  return {
    arm(list) { active = list; for (const [id, b] of Object.entries(els)) { b.hidden = !list.includes(id); b.classList.toggle("hint", !b.hidden && !used.has(id)); } },
    tick() { for (const id of active) { const [x, y] = defs[id].at(); els[id].style.transform = `translate(${x}px,${y}px)`; els[id].classList.toggle("off", busy()); } },
  };
}

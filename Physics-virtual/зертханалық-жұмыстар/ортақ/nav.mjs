import { createGuide } from "./guide.mjs";
/* Мұғалімге: тапсырмаларды слайд сияқты ауыстыру. PageUp / PageDown — презентация пультінің батырмалары. now() → 0…count, count — еркін бөлім */
export function createNav({ count, now, go }) {
  const box = document.createElement("div"), text = document.createElement("span"), turn = (d) => { const i = now() + d; if (i >= 0 && i <= count) go(i); }, arrow = (d, name, path) => { const b = document.createElement("button"); b.type = "button"; b.className = "ic"; b.title = name; b.setAttribute("aria-label", name); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`; b.addEventListener("click", () => turn(d)); return b; };
  const back = arrow(-1, "Алдыңғы тапсырма (Page Up)", "M15 5l-7 7 7 7"), ahead = arrow(1, "Келесі тапсырма (Page Down)", "M9 5l7 7-7 7"); box.className = "nav"; box.append(back, text, ahead); document.querySelector("header .place").after(box);
  addEventListener("keydown", (e) => { const d = { PageUp: -1, PageDown: 1 }[e.key]; if (!d || e.repeat) return; e.preventDefault(); turn(d); });
  const guide = createGuide(); return () => { guide.task(); const i = now(); text.textContent = i < count ? `${i + 1} / ${count}` : "Еркін"; back.disabled = i === 0; ahead.disabled = i >= count; };
}

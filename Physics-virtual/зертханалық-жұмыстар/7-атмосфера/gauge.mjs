export const AIRY = "#b63d06", BLUE = "#0a5ba8", NIGHT = "#262b5c";
/* «Не басым?» тақтасы: екі баған қатар тұрады. v: { title, a: [атауы, үлесі 0…1, мәні], b: [...], note } */
export function createDuel(box) {
  let last = ""; const bar = ([name, part, value], cls) => `<div class="bar ${cls}"><span class="tube"><i style="--p:${Math.round(Math.min(1, Math.max(0, part)) * 100)}%"></i></span><p>${name}</p><b>${value}</b></div>`;
  return (v) => { const id = JSON.stringify(v); if (id === last) return; last = id; if (!box.firstChild) box.innerHTML = '<h2></h2><div class="bars"></div><p class="verdict"></p>'; const [h, bars, note] = box.children; h.textContent = v.title; bars.innerHTML = bar(v.a, "air") + bar(v.b, "other"); note.textContent = v.note || ""; };
}

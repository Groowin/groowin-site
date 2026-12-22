import { comma } from "./model.mjs";
const whole = (p) => comma(Math.sign(p) * Math.round(Math.abs(p)), 0), dir = (p) => (Math.round(p) === 0 ? "" : p > 0 ? "оңға" : "солға");
/* Импульс бағандары: ортасы нөл, оңға — плюс, солға — минус. v: { rows: [{ name, p, color }], max, hide, trail } */
export function createBars(box) {
  let last = "";
  return (v) => {
    const id = JSON.stringify(v); if (id === last) return; last = id; const total = v.rows.reduce((s, r) => s + r.p, 0), rows = [...v.rows, { name: "Қосындысы", p: total, color: "#10142b", sum: true }];
    box.innerHTML = `<p class="axis"><span>Импульс, кг·м/с</span><span>← солға</span><span>оңға →</span><span></span></p>${rows.filter((r) => !r.sum || v.rows.length > 1).map((r) => { const w = Math.min(50, Math.abs(r.p) / v.max * 50); return `<div class="bar${r.sum ? " sum" : ""}"><span>${r.name}</span><div class="lane"><i style="width:${w.toFixed(1)}%;${r.p < 0 ? "right" : "left"}:50%;background:${r.color}"></i></div><b aria-label="${v.hide ? "белгісіз" : `${whole(r.p)} ${dir(r.p)}`}">${v.hide ? "?" : whole(r.p)}</b></div>`; }).join("")}${v.trail?.length ? `<p class="trail">Кеменің жылдамдығы: <b>${v.trail.map((n) => comma(n)).join(" → ")} м/с</b></p>` : ""}`;
  };
}

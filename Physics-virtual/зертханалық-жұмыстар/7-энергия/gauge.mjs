import { comma } from "./model.mjs";
export const SKY = "#1257b0", ROSE = "#c2106f", INKY = "#2a2540";
const TINT = { p: "#1b7fe0", k: "#e0218a", q: "#ff8a1f" };
/* Энергия бағандары. v: { p, k, q, max, total, hide: "p" | "k", rough } */
export function createTubes(box) {
  let last = ""; const text = (n) => `${comma(Math.round(n / 10) * 10, 0)} Дж`;
  return (v) => { const id = JSON.stringify(v); if (id === last) return; last = id; const rows = [["p", "Eₚ", v.p], ["k", "Eₖ", v.k], ...(v.rough ? [["q", "Q", v.q]] : [])]; box.innerHTML = `<div class="tubes">${rows.map(([key, name, e]) => `<div class="tube"><span>${name}</span><div class="glass"><i style="--p:${(e / v.max * 100).toFixed(1)}%;background:${TINT[key]}"></i></div><b>${v.hide === key ? "?" : text(e)}</b></div>`).join("")}</div><p class="sum"><span>Барлығы</span><b>${v.hide === "p" ? "?" : text(v.total)}</b></p>`; };
}

import { comma, heavier } from "./model.mjs";
const SIGN = { "-1": [">", "сол жақ басады"], 0: ["=", "тепе-теңдік"], 1: ["<", "оң жақ басады"] };
/* Тақта. Иіндік: { left, right: { name, f, l, m }, hide: [...] }; блок: { cells: [[атауы, мәні]], sum } */
export function createPlaque(box) {
  let last = "";
  return (v) => {
    const id = JSON.stringify(v); if (id === last) return; last = id;
    if (v.cells) { box.innerHTML = `<div class="cells">${v.cells.map(([k, s]) => `<p><span>${k}</span><b>${s}</b></p>`).join("")}</div><p class="sum">${v.sum}</p>`; return; }
    const q = (key, n, unit) => (v.hide.includes(key) ? "?" : `${comma(n)}\u00a0${unit}`), side = (s, k) => `<div class="side"><span>${s.name}</span><p>${q(`f${k}`, s.f, "Н")} · ${comma(s.l)}\u00a0м =</p><b>${q(`m${k}`, s.m, "Н·м")}</b></div>`, [sign, word] = SIGN[heavier(v.left.m, v.right.m)]; box.innerHTML = `${side(v.left, 1)}<div class="sign"><b>${sign}</b><span>${word}</span></div>${side(v.right, 2)}`;
  };
}

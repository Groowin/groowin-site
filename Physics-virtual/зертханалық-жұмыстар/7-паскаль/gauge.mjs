/* Түстер мен астыңғы тақта */
export const HAND = "#b3261e", LIFT = "#0b4f8a", OILY = "#7a4700", DEEP = "#10353d";
/* v: { left: [атауы, [[белгі, мән], ...]], mid: [үлкен, кіші], right: [...] , even: екі жақ тең бе } */
export function createScale(box) {
  let last = ""; const part = ([name, rows], cls) => `<div class="${cls}"><p>${name}</p><dl>${rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl></div>`;
  return (v) => { const id = JSON.stringify(v); if (id === last) return; last = id; box.innerHTML = v ? `${part(v.left, "side")}<div class="mid${v.even ? " even" : ""}"><b>${v.mid[0]}</b><span>${v.mid[1]}</span></div>${part(v.right, "side far")}` : ""; };
}

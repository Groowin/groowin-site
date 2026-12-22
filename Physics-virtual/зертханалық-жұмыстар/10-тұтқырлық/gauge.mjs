export const PLUM = "#5b2aa0", TEAL = "#00637a", RUST = "#a8380a", COCOA = "#3b2206";
/* Кәрез тақта: әр ұяшық бал сияқты толады. cells: [{ name, value, fill: 0…1, hot }] */
export function createComb(box) { let last = ""; return (cells) => { const id = JSON.stringify(cells); if (id === last) return; last = id; box.innerHTML = cells.map((c) => `<div class="cell${c.hot ? " hot" : ""}"><i style="width:${Math.round(Math.min(1, Math.max(0, c.fill || 0)) * 100)}%"></i><span>${c.name}</span><b>${c.value}</b></div>`).join(""); }; }

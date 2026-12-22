/* Дәптер жолағы: [[атауы, мәні, белсенді ме]] */
export function createStrip(box) { let last = ""; return (cells) => { const id = JSON.stringify(cells); if (id === last) return; last = id; box.style.setProperty("--n", cells.length); box.innerHTML = cells.map(([k, v, on]) => `<p${on ? ' class="on"' : ""}><span>${k}</span><b>${v}</b></p>`).join(""); }; }

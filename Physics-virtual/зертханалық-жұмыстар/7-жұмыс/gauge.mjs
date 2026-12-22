import { comma } from "./model.mjs";
export const RED = "#b3261e", BLUE = "#1d4fc4", GREEN = "#0f6b47", NIGHT = "#1c2340";
const X0 = 46, X1 = 236, Y0 = 172, Y1 = 24;
/* Күш пен жолдың графигі: боялған аудан — жұмыс. v: { f — жол бойындағы күш, full — толық күш, s, smax, fmax, a — жазу, neg } */
function area(v) {
  const base = v.neg ? (Y0 + Y1) / 2 : Y0, px = (s) => X0 + Math.min(1, s / v.smax) * (X1 - X0), high = (f) => f / v.fmax * (base - Y1) * 0.9, y = base - high(v.f), w = px(v.s) - X0, top = Math.min(y, base), h = Math.abs(base - y), color = v.f < 0 ? RED : GREEN;
  const dash = v.full && Math.abs(v.full - Math.abs(v.f)) > 1 ? `<path d="M${X0} ${base - high(v.full)}H${X1}" stroke="${BLUE}" stroke-width="2.5" stroke-dasharray="6 5"/><text x="${X1}" y="${base - high(v.full) - 7}" text-anchor="end" fill="${BLUE}">F = ${v.full} Н</text>` : "";
  const name = v.f ? `<text x="${X0 + 6}" y="${v.f < 0 ? y + 19 : y - 7}" fill="${color}">${comma(v.f, 0)} Н</text>` : "";
  return `<svg viewBox="0 0 250 212" role="img" aria-label="Күш пен жолдың графигі"><rect x="${X0}" y="${top}" width="${w}" height="${h}" fill="${color}" opacity=".32" stroke="none"/><path d="M${X0} ${y}H${X0 + w}" stroke="${color}" stroke-width="5"/>${dash}${name}<path d="M${X0} 14V${Y0 + 4}M${X0 - 4} ${base}H${X1 + 6}" stroke="${NIGHT}" stroke-width="2.5"/><text x="8" y="22" fill="${NIGHT}">F</text><text x="${X1 + 4}" y="${base + 20}" text-anchor="end" fill="${NIGHT}">s, м</text><text x="${Math.max(X0 + 12, Math.min(X1 - 72, px(v.s)))}" y="${base + 20}" text-anchor="middle" fill="${NIGHT}">${comma(v.s)}</text></svg>`;
}
/* Екі көтерудің қуаты: бағана биіктігі — ватт */
function bars(list) { const max = Math.max(150, ...list.map((b) => b.n)); return `<svg viewBox="0 0 250 212" role="img" aria-label="Қуаттарды салыстыру"><path d="M24 172H232" stroke="${NIGHT}" stroke-width="2.5"/>${list.map((b, i) => { const h = b.n / max * 118, x = 42 + i * 92; return `<rect x="${x}" y="${172 - h}" width="70" height="${h}" rx="5" fill="${i ? RED : BLUE}" stroke="none"/><text x="${x + 35}" y="${164 - h}" text-anchor="middle" fill="${NIGHT}">${b.n ? `${Math.round(b.n)} Вт` : "?"}</text><text x="${x + 35}" y="194" text-anchor="middle" fill="${NIGHT}">${b.name}</text>`; }).join("")}</svg>`; }
/* v: { area | bars, rows: [[атауы, мәні]] } */
export function createSheet(box) { let last = ""; return (v) => { const id = JSON.stringify(v); if (id === last) return; last = id; box.innerHTML = `${v.bars ? bars(v.bars) : area(v.area)}<dl>${v.rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>`; }; }

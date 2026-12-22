import { V_MAX } from "./model.mjs";
/* Көрініс үстіндегі бағыттауыштар және табло.
   view: { kind, x, y…} — app.mjs-тегі picture() */
const FORCE = "#ff9d2e", SPEED = "#43e0ff", RUB = "#ff6f91", NIGHT = "#0b1638", dec = (v, d = 1) => (Math.abs(v) < 0.05 ? "0" : v.toFixed(d).replace(".", ",").replace("-", "−")), word = (x, y, s, size, fill, anchor = "middle") => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="800" stroke="${NIGHT}" stroke-width="6" paint-order="stroke" stroke-linejoin="round">${s}</text>`;
function arrow(x, y, dx, color, w) { if (Math.abs(dx) < 4) return ""; const s = Math.sign(dx), head = Math.min(Math.abs(dx) * 0.7, w * 2.6), b = x + dx - s * head, k = head * 0.62, d = `M${x} ${y}H${b}`; return `<path d="${d}" stroke="${NIGHT}" stroke-width="${w + 5}" stroke-linecap="butt"/><path d="M${x + dx} ${y}L${b} ${y - k}V${y + k}z" fill="${color}" stroke="${NIGHT}" stroke-width="2.5"/><path d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="butt"/>`; }
export function createOverlay(box) {
  let w = 0, h = 0, last = ""; const measure = () => { w = box.clientWidth; h = box.clientHeight; last = ""; }; new ResizeObserver(measure).observe(box); measure();
  return (v, place) => {
    const [x0, y0] = place(0, 0), id = JSON.stringify([v, x0.toFixed(1), y0.toFixed(1), w, h]); if (id === last || !w) return; last = id; const m = place(1, 0)[0] - x0, small = w < 560, f = small ? 14 : 20, thick = small ? 6 : 9; let o = "";
    const tagged = (x, y, len, color, text) => { const [px, py] = place(x, y), dx = len * m; if (Math.abs(dx) < 4) return ""; const end = px + dx + Math.sign(dx) * 9, wide = Math.max(small ? 62 : 92, text.length * f * 0.58), out = Math.sign(dx) > 0 ? end + wide > w : end - wide < 0; return arrow(px, py, dx, color, thick) + (out ? word(px - Math.sign(dx) * 9, py + f * 0.36, text, f, color, dx > 0 ? "end" : "start") : word(end, py + f * 0.36, text, f, color, dx > 0 ? "start" : "end")); };
    for (const q of v.flags || []) { const [a, b] = place(q.x, 0), [, t] = place(q.x, q.away ? 1.95 : 1.25); o += `<path d="M${a} ${b}V${t}" stroke="${NIGHT}" stroke-width="6"/><path d="M${a} ${b}V${t}" stroke="#ffd94a" stroke-width="3"/>${word(q.away ? a - 6 : a, t - 8, q.text, f, "#ffd94a", q.away ? "end" : "middle")}`; }
    if (v.sled !== undefined) { const at = v.sled, top = v.tall ? 1.95 : 1.4; o += tagged(at, top, v.v * 0.3, SPEED, `v = ${dec(v.v)} м/с`); if (v.f) o += tagged(at, top - 0.4, v.f / 20 * 0.55, FORCE, `тарту күші ${dec(Math.abs(v.f), 0)} Н`); if (v.rub) o += tagged(at - 0.9, 0.16, -v.rub / 20 * 0.55, RUB, `үйкеліс ${v.rub} Н`); }
    if (v.far) { const s = `шеңберге ${dec(v.far, 0)} м`; o += word(w - 14, place(0, 0.75)[1], s, f, "#ffd94a", "end"); }
    if (v.pair) { const p = v.pair; if (p.f) o += tagged(p.a - 0.3, 1.15, -p.f / 120 * 1.1, FORCE, `${p.f} Н`) + tagged(p.b + 0.35, 1.15, p.f / 120 * 1.1, FORCE, `${p.f} Н`); if (p.go) o += tagged(p.a - 0.3, 1.5, -p.va * 0.42, SPEED, `${p.va} м/с`) + tagged(p.b + 0.35, 1.5, p.vb * 0.42, SPEED, `${p.vb} м/с`); for (const [x, y, s] of [[p.a, -0.42, p.names[0]], [p.b, -0.42, p.names[1]]]) { const [a, b] = place(x, y); o += word(a, b, s, f, "#fff"); } }
    box.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${o}</svg>`;
  };
}
/* Мұзайдын таблосы: сандар мен жылдамдық графигі */
export function createTablo(box) {
  const cells = [0, 1, 2].map(() => { const c = document.createElement("div"), a = document.createElement("span"), b = document.createElement("b"); c.className = "cell"; c.append(a, b); box.append(c); return { c, a, b }; }), plot = document.createElement("div"); plot.className = "plot"; box.append(plot); let last = "", key = "";
  return {
    numbers(list) { const id = JSON.stringify(list); if (id === last) return; last = id; cells.forEach(({ c, a, b }, i) => { c.hidden = !list[i]; if (!list[i]) return; const [name, value, cls] = list[i]; a.textContent = name; b.textContent = value; c.className = `cell ${cls}`; }); },
    graph(points, show) {
      plot.hidden = !show; const w = plot.clientWidth, h = plot.clientHeight, id = `${points.length}|${w}|${h}|${points.at(-1)?.[0]}`; if (!show || id === key || !w) return; key = id; const end = Math.max(6, points.at(-1)?.[0] || 0), from = end - 6, low = points.some((p) => p[1] < -0.05) ? -4 : 0, L = 34, X = (t) => L + (t - from) / 6 * (w - L - 40), Y = (v) => h - 20 - (v - low) / (V_MAX - low) * (h - 34); let o = `<path d="M${L} 8V${h - 20}M${L} ${Y(0)}H${w - 26}" stroke="#8fa8e6" stroke-width="2"/>`;
      for (const v of [3, 6, 9]) o += `<path d="M${L} ${Y(v)}H${w - 26}" stroke="#2b3f7a" stroke-width="1.5"/><text x="${L - 7}" y="${Y(v) + 5}" text-anchor="end">${v}</text>`; for (let t = Math.ceil(from); t <= end; t++) if (t) o += `<path d="M${X(t)} ${Y(0) - 3}v6" stroke="#8fa8e6" stroke-width="2"/><text x="${X(t)}" y="${h - 3}" text-anchor="middle">${t}</text>`;
      o += `<text x="${L + 7}" y="15">v, м/с</text><text x="${w - 2}" y="${h - 3}" text-anchor="end">t, с</text>`; const seen = points.filter((p) => p[0] >= from); for (let i = 1; i < seen.length; i++) { const [a, b] = [seen[i - 1], seen[i]]; o += `<path d="M${X(a[0]).toFixed(1)} ${Y(a[1]).toFixed(1)}L${X(b[0]).toFixed(1)} ${Y(b[1]).toFixed(1)}" stroke="${b[2] ? FORCE : SPEED}" stroke-width="4"/>`; } plot.innerHTML = `<svg width="${w}" height="${h}" aria-hidden="true">${o}</svg>`;
    },
  };
}

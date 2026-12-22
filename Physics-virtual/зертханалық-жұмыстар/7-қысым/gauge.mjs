import { grouped, perCell, pressure } from "./model.mjs";
/* Көріністегі жазулар және «із тақтасы»: 1 тор — 1 дм² */
export const PLUM = "#5a1846", RUST = "#b3400c";
const svgOf = (w, h, o) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${o}</svg>`;
const down = (x, y, n, t, color) => { const q = Math.min(n * 0.6, t * 2), e = n - q; return `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" d="M${-t / 2} 0V${e}H${-t}L0 ${n}L${t} ${e}H${t / 2}V0z" fill="${color}" stroke="#fff" stroke-width="3" paint-order="stroke" stroke-linejoin="round"/>`; };
/* v: { arrows: [{ x, y, n, name, color, thin }], tags: [{ x, y, s, color }] }; жебе төмен қарайды, n — ұзындығы, пиксель */
export function createLabels(box) {
  let w = 0, h = 0, last = ""; const measure = () => { w = box.clientWidth; h = box.clientHeight; last = ""; }; new ResizeObserver(measure).observe(box); measure();
  return (v) => {
    const id = JSON.stringify([v, w, h]); if (id === last || !w) return; last = id; const small = w < 480, f = small ? 14 : 19; let o = ""; const text = (x, y, s, color, anchor = "middle") => { const n = s.length * f * 0.54, l = anchor === "middle" ? n / 2 : 0, r = anchor === "middle" ? n / 2 : n, X = Math.min(w - 5 - r, Math.max(5 + l, x)); o += `<text x="${X.toFixed(1)}" y="${Math.min(h - 6, Math.max(f + 2, y)).toFixed(1)}" font-size="${f}" font-weight="700" fill="${color}" text-anchor="${anchor}" stroke="#fff" stroke-width="5.5" paint-order="stroke" stroke-linejoin="round">${s}</text>`; };
    for (const a of v.arrows) { o += down(a.x, a.y, a.n, a.thin ? (small ? 4 : 7) : small ? 8 : 12, a.color); if (a.name) { const n = a.name.length * f * 0.54, side = a.x + 14 + n < w - 5; text(side ? a.x + 14 : a.x - 14 - n, a.y + Math.min(a.n * 0.5, f * 1.2), a.name, a.color, "start"); } } for (const t of v.tags) text(t.x, t.y, t.s, t.color); box.innerHTML = svgOf(w, h, o);
  };
}
/* v: { cols, rows, area, force, ask, pa, title, limit } — ask: 1 торға түсетін күш әлі сұрақ; pa: паскаль көрсетіле ме */
export function createPrintBoard(box) {
  let w = 0, h = 0, last = ""; const measure = () => { w = box.clientWidth; h = box.clientHeight; last = ""; }; new ResizeObserver(measure).observe(box); measure();
  return (v) => {
    const id = JSON.stringify([v, w, h]); if (id === last || !w) return; last = id; const wide = w > h * 1.4, f = wide ? 15 : 18, pad = 12, top = wide ? pad : 44, gw = wide ? Math.min(w * 0.44, 190) - pad : w - pad * 2, gh = wide ? h - pad * 2 : Math.min(h - top - 150, w * 0.95); let o = "";
    const text = (x, y, s, { size = f, color = "#fff3df", bold = 500, anchor = "start" } = {}) => { o += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${size}" font-weight="${bold}" fill="${color}" text-anchor="${anchor}">${s}</text>`; };
    if (!wide) text(w / 2, 29, v.title || "Ізі, үстінен", { anchor: "middle", bold: 700, size: 18 });
    if (v.cols) { const c = Math.min(gw / Math.max(v.cols, 3), gh / Math.max(v.rows, 3), 62), x0 = pad + (gw - c * v.cols) / 2, y0 = top + (gh - c * v.rows) / 2, each = v.ask ? "?" : `${grouped(perCell(v.force, v.area))}`, size = Math.min(24, c * 0.46); for (let i = 0; i < v.cols; i++) for (let k = 0; k < v.rows; k++) { o += `<rect stroke="none" x="${(x0 + i * c + 1).toFixed(1)}" y="${(y0 + k * c + 1).toFixed(1)}" width="${(c - 2).toFixed(1)}" height="${(c - 2).toFixed(1)}" rx="3" fill="#ffb84d"/>`; if (c >= 26) text(x0 + (i + 0.5) * c, y0 + (k + 0.5) * c + size * 0.35, each, { size: each.length > 3 ? size * 0.78 : size, color: "#3b0f2d", bold: 700, anchor: "middle" }); } } else if (v.empty) { const side = Math.min(gw * 0.6, gh * 0.55, 96), r = Math.max(2.5, side * v.spot / 2), cx = pad + gw / 2; o += `<circle stroke="none" cx="${cx}" cy="${top + side / 2 + 4}" r="${r}" fill="#ffb84d"/>`; text(cx, top + side + (wide ? 22 : 36), v.empty, { anchor: "middle", color: "#ffd59a", bold: 700, size: wide ? 16 : 19 }); } else { const c = Math.min(gw / 3, gh / 3, 62), x0 = pad + (gw - c * 3) / 2, y0 = top + (gh - c * 2) / 2; for (let i = 0; i < 6; i++) o += `<rect x="${(x0 + (i % 3) * c + 2).toFixed(1)}" y="${(y0 + Math.floor(i / 3) * c + 2).toFixed(1)}" width="${(c - 4).toFixed(1)}" height="${(c - 4).toFixed(1)}" rx="3" stroke="#b98aa6" stroke-width="1.6" stroke-dasharray="5 4"/>`; }
    if (!v.force) { box.innerHTML = svgOf(w, h, o); return; }
    const rows = [["F", `${grouped(v.force)} Н`], ["S", v.small || `${v.area} тор`]]; if (!v.small) rows.push(["1 торға", v.ask ? "?" : `${grouped(perCell(v.force, v.area))} Н`]); if (v.pa) rows.push(["p", `${grouped(v.pa === true ? pressure(v.force, v.area) : v.pa)} Па`]); const lx = wide ? pad + gw + 16 : pad + 2, step = wide ? Math.min(25, (h - 12) / rows.length) : 29, y0 = wide ? (h - step * rows.length) / 2 + f : h - step * rows.length + 8;
    rows.forEach(([k, s], i) => { const hot = i === rows.length - 1; text(lx, y0 + i * step, k, { color: "#f0cfdf" }); text(w - pad - 2, y0 + i * step, s, { anchor: "end", bold: 700, color: hot ? "#ffc766" : "#fff" }); }); box.innerHTML = svgOf(w, h, o);
  };
}

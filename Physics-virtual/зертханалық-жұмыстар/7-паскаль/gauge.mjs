/* Көріністегі күш жебелері, өлшем сызықтары мен астыңғы тақта */
export const HAND = "#b3261e", LIFT = "#0b4f8a", OILY = "#7a4700", DEEP = "#10353d";
const picture = (w, h, o) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${o}</svg>`, fx = (v) => v.toFixed(1);
const bolt = (x, y, dx, dy, t, color) => { const n = Math.hypot(dx, dy); if (n < 4) return ""; const q = Math.min(n * 0.6, t * 2), e = n - q; return `<path transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(Math.atan2(dy, dx) * 180 / Math.PI)})" d="M0 ${-t / 2}H${fx(e)}V${-t}L${fx(n)} 0L${fx(e)} ${t}V${t / 2}H0z" fill="${color}" stroke="#fff" stroke-width="3" paint-order="stroke" stroke-linejoin="round"/>`; };
/* v: { arrows: [{ x, y, dx, dy, name, color, thin, at: [x, y] }], tags: [{ x, y, s, color, side }], spans: [{ x, y1, y2, s, color, left }], lines: [[x1, y1, x2, y2]] } */
export function createMarks(box) {
  let w = 0, h = 0, last = ""; const measure = () => { w = box.clientWidth; h = box.clientHeight; last = ""; }; new ResizeObserver(measure).observe(box); measure();
  return (v) => {
    const id = JSON.stringify([v, w, h]); if (id === last || !w) return; last = id; const small = w < 480, f = small ? 14 : 19; let o = "";
    const text = (x, y, s, color, anchor = "middle") => { const n = s.length * f * 0.52, l = anchor === "middle" ? n / 2 : anchor === "end" ? n : 0, X = Math.min(w - 5 - (n - l), Math.max(5 + l, x)); o += `<text x="${fx(X)}" y="${fx(Math.min(h - 6, Math.max(f + 2, y)))}" font-size="${f}" font-weight="700" fill="${color}" text-anchor="${anchor}" stroke="#fff" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${s}</text>`; };
    for (const [a, b, c, d] of v.lines || []) o += `<path d="M${a} ${b}L${c} ${d}" stroke="#fff" stroke-width="5"/><path d="M${a} ${b}L${c} ${d}" stroke="${DEEP}" stroke-width="2.5" stroke-dasharray="8 6"/>`;
    for (const s of v.spans || []) { const e = 7, p = `M${s.x - e} ${s.y1}H${s.x + e}M${s.x} ${s.y1}V${s.y2}M${s.x - e} ${s.y2}H${s.x + e}`; o += `<path d="${p}" stroke="#fff" stroke-width="7"/><path d="${p}" stroke="${s.color}" stroke-width="3"/>`; text(s.x + (s.left ? -11 : 11), (s.y1 + s.y2) / 2 + f * 0.35, s.s, s.color, s.left ? "end" : "start"); }
    for (const a of v.arrows || []) { o += bolt(a.x, a.y, a.dx, a.dy, a.thin ? (small ? 5 : 7) : small ? 8 : 12, a.color); if (a.name) text(...a.at, a.name, a.color, a.side || "start"); } for (const t of v.tags || []) text(t.x, t.y, t.s, t.color, t.side); box.innerHTML = picture(w, h, o);
  };
}
/* v: { left: [атауы, [[белгі, мән], ...]], mid: [үлкен, кіші], right: [...] , even: екі жақ тең бе } */
export function createScale(box) {
  let last = ""; const part = ([name, rows], cls) => `<div class="${cls}"><p>${name}</p><dl>${rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl></div>`;
  return (v) => { const id = JSON.stringify(v); if (id === last) return; last = id; box.innerHTML = v ? `${part(v.left, "side")}<div class="mid${v.even ? " even" : ""}"><b>${v.mid[0]}</b><span>${v.mid[1]}</span></div>${part(v.right, "side far")}` : ""; };
}

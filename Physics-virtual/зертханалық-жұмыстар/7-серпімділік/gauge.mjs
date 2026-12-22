/* Көрініс үстіндегі күштер мен ұзару, оң жақтағы F–Δx графигі */
const TENSION = "#c4261d", LOAD = "#17603f", BROWN = "#5b3a1c", SNOW = "#fffdf6", nice = (v, d = 1) => v.toFixed(d).replace(".", ",").replace(/,0$/, "").replace("-", "−");
export function createMarks(box) {
  let w = 0, h = 0, last = ""; const measure = () => { w = box.clientWidth; h = box.clientHeight; last = ""; }; new ResizeObserver(measure).observe(box); measure();
  return (v, place) => {
    const a = place(0, 0), b = place(1, 1), id = JSON.stringify([v, a.map(Math.round), b.map(Math.round), w, h]); if (id === last || !w) return; last = id; const m = b[0] - a[0], small = w < 430, f = small ? 14 : 20, thick = small ? 5 : 8; let o = "";
    const word = (x, y, s, color, anchor = "start") => { o += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${f}" fill="${color}" text-anchor="${anchor}" stroke="${SNOW}" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${s}</text>`; };
    const arrow = (x, y, n, color) => { const len = Math.abs(n), dir = Math.sign(n); if (len < 4) return; const head = Math.min(len * 0.7, thick * 2.3), e = y + n, q = e - dir * head; o += `<path d="M${x} ${y}V${q}" stroke="${SNOW}" stroke-width="${thick + 5}" stroke-linecap="butt"/><path d="M${x} ${e}L${x - head * 0.62} ${q}H${x + head * 0.62}z" fill="${color}" stroke="${SNOW}" stroke-width="2.5"/><path d="M${x} ${y}V${q}" stroke="${color}" stroke-width="${thick}" stroke-linecap="butt"/>`; };
    for (const s of v.springs) { const [x, y] = place(s.x, s.y - 0.02), len = Math.sign(s.f) * Math.min(1.5, Math.abs(s.f) * 0.034) * m; if (v.hide || Math.abs(s.f) < 0.5) continue; const [, low] = place(s.x, s.y - 0.3), up = s.f > 0; arrow(x, up ? y : low, -len, TENSION); if (s.pull) arrow(x, up ? low : y, Math.sign(s.f) * Math.min(1.5, Math.abs(s.pull) * 0.034) * m, LOAD); const side = s.side * (small ? 0.3 : 0.36) * m, t = `${nice(Math.abs(s.f), 0)} Н`, anchor = s.side < 0 ? "end" : "start"; word(x + side, (up ? y - Math.min(Math.abs(len), 60) / 2 : low + 28), small || v.springs.length > 1 ? t : `F<tspan font-size="14" dy="5">серп</tspan><tspan dy="-5"> = ${t}</tspan>`, TENSION, anchor); }
    if (v.dx) { const [x, y0] = place(1.32, v.dx.zero, v.dx.z), [, y1] = place(1.32, v.dx.y, v.dx.z), n = y1 - y0; if (Math.abs(n) > 6) { const d = Math.sign(n) * Math.min(9, Math.abs(n) / 3); o += `<path d="M${x - 9} ${y0}h18M${x - 9} ${y1}h18M${x} ${y0}V${y1}M${x - 5} ${y0 + d}L${x} ${y0}L${x + 5} ${y0 + d}M${x - 5} ${y1 - d}L${x} ${y1}L${x + 5} ${y1 - d}" stroke="${SNOW}" stroke-width="7"/><path d="M${x - 9} ${y0}h18M${x - 9} ${y1}h18M${x} ${y0}V${y1}M${x - 5} ${y0 + d}L${x} ${y0}L${x + 5} ${y0 + d}M${x - 5} ${y1 - d}L${x} ${y1}L${x + 5} ${y1 - d}" stroke="${BROWN}" stroke-width="2.5"/>`; word(x + 16, (y0 + y1) / 2 + f * 0.36, `${small ? "" : "Δx = "}${nice(v.dx.cm, 0)} см`, BROWN); } }
    for (const q of v.marks) { const [x, y] = place(0.36, q.y, v.z), [x2] = place(q.text ? 0.9 : 0.62, q.y, v.z), [tx] = place(1.18, q.y, v.z); o += `<path d="M${x} ${y}H${x2}" stroke="${q.live ? TENSION : BROWN}" stroke-width="${q.text ? 3.5 : 2}"/>`; if (q.text) word(tx + (q.live ? (small ? 36 : 40) : 0), y + f * 0.36, q.text, q.live ? TENSION : BROWN); }
    box.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${o}</svg>`;
  };
}
export function createChart(box) {
  let w = 0, h = 0, last = "", v = { mx: 25, mf: 60, sx: 5, sf: 10 }, inset = [40, 34, 14, 30]; const measure = () => { w = box.clientWidth; h = box.clientHeight; last = ""; const s = w < 230; inset = s ? [28, 27, 10, 24] : [46, 44, 16, 40]; }; new ResizeObserver(measure).observe(box); measure();
  const unitX = () => (w - inset[0] - inset[2]) / v.mx, unitF = () => (h - inset[1] - inset[3]) / v.mf, map = (x, f) => [inset[0] + x * unitX(), h - inset[3] - f * unitF()];
  return {
    map, unitF,
    draw(next) {
      v = next; const id = JSON.stringify([v, w, h]); if (id === last || w < 40) return; last = id; const s = w < 230, f = s ? 12 : 16, [x0, y0] = map(0, 0), [x1, y1] = map(v.mx, v.mf); let o = "";
      const skip = s && v.mx / v.sx > 5 ? 2 : 1, skipF = s && v.mf / v.sf > 5 ? 2 : 1; for (let i = 0; i <= v.mx / v.sx; i++) { const [x] = map(i * v.sx, 0); o += `<path d="M${x} ${y0}V${y1}" stroke="#d9c6a0" stroke-width="1.2"/>`; if (i && i % skip === 0) o += `<text x="${x}" y="${y0 + f + 3}" text-anchor="middle" font-size="${f}">${i * v.sx}</text>`; }
      for (let i = 0; i <= v.mf / v.sf; i++) { const [, y] = map(0, i * v.sf); o += `<path d="M${x0} ${y}H${x1}" stroke="#d9c6a0" stroke-width="1.2"/>`; if (i % skipF === 0) o += `<text x="${x0 - 6}" y="${y + f * 0.36}" text-anchor="end" font-size="${f}">${i * v.sf}</text>`; }
      o += `<path d="M${x0} ${y1 - 8}V${y0}H${x1 + 6}" stroke="#2a2118" stroke-width="2.5"/><text x="${x0 - 4}" y="${y1 - (s ? 9 : 16)}" font-size="${f + 2}" fill="#c4261d">F, Н</text><text x="${x1 + 4}" y="${y0 - 7}" text-anchor="end" font-size="${f + 2}" fill="#5b3a1c" stroke="#f4e4c1" stroke-width="5" paint-order="stroke">Δx, см</text>`;
      const path = (list) => list.map(([x, q], i) => `${i ? "L" : "M"}${map(x, q).map((n) => n.toFixed(1)).join(" ")}`).join("");
      for (const l of v.lines || []) { const top = Math.min(v.mx, v.mf / l.k * 100, l.to || 999); o += `<path d="${path([[0, 0], [top, l.k * top / 100]])}" stroke="${l.color}" stroke-width="3"/>`; if (l.name) { const at = Math.min(top, v.mx) * 0.8, [x, y] = map(at, l.k * at / 100); o += `<text x="${x + (l.k > 150 ? 8 : 0)}" y="${y + (l.k > 150 ? 14 : -10)}" text-anchor="${l.k > 150 ? "start" : "end"}" font-size="${f}" fill="${l.color}" stroke="#f4e4c1" stroke-width="4" paint-order="stroke">${l.name}</text>`; } }
      if (v.trail?.length > 1) o += `<path d="${path(v.trail)}" stroke="#c4261d" stroke-width="3.5"/>`; if (v.back) o += `<path d="${path(v.back)}" stroke="#2c6fb3" stroke-width="3" stroke-dasharray="7 6"/>`;
      if (v.guess) { const [a, b] = map(...v.guess); o += `<path d="M${x0} ${y0}L${a} ${b}" stroke="#17603f" stroke-width="4"/>`; } for (const q of v.pts || []) { const [x, y] = map(...q); o += `<circle cx="${x}" cy="${y}" r="${s ? 5 : 7}" fill="#c4261d" stroke="#fffdf6" stroke-width="2"/>`; }
      if (v.now) { const [x, y] = map(...v.now); o += `<path d="M${x} ${y0}V${y}H${x0}" stroke="#2a2118" stroke-width="1.5" stroke-dasharray="4 4"/><circle cx="${x}" cy="${y}" r="${s ? 4 : 6}" fill="#ffd44d" stroke="#2a2118" stroke-width="2"/>`; }
      box.innerHTML = `<svg width="${w}" height="${h}" aria-hidden="true">${o}</svg>`;
    },
  };
}

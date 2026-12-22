import { LENGTH, TIME_MAX, corners, beats, duration, pathAt } from "./model.mjs";
/* Жол–уақыт графигі. Жол осі 3D көріністегі кабина биіктігімен бір деңгейде: пунктир екеуін қосады.
   view: { ride, t, shown — сызық салына ма, marks, others: [{ ride, name, color }], target, points } */
const TAU = 20, S_STEP = 40, RED = "#c81a3d", INK = "#1d3a30", SOFT = "#4c6459";
const text = (x, y, s, size, fill = INK, anchor = "middle") => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="700">${s}</text>`;
const poly = (list, color, width, dash = "") => `<polyline points="${list.map((p) => p.map((v) => v.toFixed(1)).join()).join(" ")}" stroke="${color}" stroke-width="${width}"${dash && ` stroke-dasharray="${dash}"`}/>`;
export function createGraph(box, stageBox, viewBox) {
  let w = 0, h = 0, left = 0, last = "", X, Y, inverse; const measure = () => { w = stageBox.clientWidth; h = viewBox.clientHeight; left = viewBox.clientWidth; last = ""; }; new ResizeObserver(measure).observe(stageBox); new ResizeObserver(measure).observe(viewBox); measure();
  return {
    toPath: (y) => inverse?.(y) ?? 0, timeAt: (x) => (X ? (x - X(0)) / (X(1) - X(0)) : 0),
    draw(v, onScreen) {
      const [cx, cy] = onScreen(pathAt(v.ride, v.t)), y0 = onScreen(0)[1], y1 = onScreen(LENGTH)[1], small = w - left < 300, size = small ? 12 : 16, id = JSON.stringify([v, y0.toFixed(1), y1.toFixed(1), cx.toFixed(1), w, h]); if (id === last || !w) return; last = id;
      const xa = left + (small ? 32 : 52), xb = w - (small ? 12 : 28); X = (t) => xa + (xb - xa) * t / TIME_MAX; Y = (s) => y0 + (y1 - y0) * s / LENGTH; inverse = (y) => (y - y0) / (y1 - y0) * LENGTH; const P = ([t, s]) => [X(t), Y(s)]; let o = `<rect x="${left}" y="0" width="${w - left}" height="${h}" fill="#fffdf4"/>`;
      for (let t = 0; t <= TIME_MAX; t += 10) o += `<line x1="${X(t)}" x2="${X(t)}" y1="${y0}" y2="${y1 - 8}" stroke="${t % TAU ? "#edf1dd" : "#d3dfc4"}" stroke-width="1.5"/>`; for (let s = 0; s <= LENGTH; s += S_STEP / 2) o += `<line x1="${xa}" x2="${xb + 6}" y1="${Y(s)}" y2="${Y(s)}" stroke="${s % S_STEP ? "#edf1dd" : "#d3dfc4"}" stroke-width="1.5"/>`;
      o += `<path d="M${xa} ${y1 - 20}V${y0}H${xb + 10}" stroke="${INK}" stroke-width="2.5"/>`; for (let t = 0; t <= TIME_MAX; t += TAU) o += text(X(t), y0 + size + 6, t, size); for (let s = S_STEP; s <= LENGTH; s += S_STEP) o += text(xa - 6, Y(s) + size * 0.35, s, size, INK, "end"); o += text(xa + 8, y1 - (small ? 12 : 14), "s, м", size, SOFT, "start") + text(xb + (small ? 6 : 12), y0 - 8, "t, с", size, SOFT, "end");
      if (v.target) o += poly(corners(v.target).map(P), "#8aa595", small ? 8 : 11); for (const q of v.others || []) { const [ex, ey] = P([duration(q.ride), pathAt(q.ride, duration(q.ride))]), r = small ? 10 : 13; o += poly(corners(q.ride).map(P), q.color, 4); if (q.name) o += `<circle cx="${ex}" cy="${ey}" r="${r}" fill="${q.color}" stroke="#fff" stroke-width="2"/>` + text(ex, ey + size * 0.36, q.name, size, "#fff"); }
      if (v.shown) o += poly(corners(v.ride, v.t).map(P), RED, small ? 4 : 5); if (v.marks) for (const b of beats(v.ride, v.t)) { const [x, y] = P(b); o += `<circle cx="${x}" cy="${y}" r="${small ? 4 : 6}" fill="${RED}"/>`; }
      if (v.points) v.points.forEach((s, i) => { const [x, y] = P([v.times[i], s]); o += `<line x1="${x}" x2="${x}" y1="${y0}" y2="${y}" stroke="#1c6b4a" stroke-width="2" stroke-dasharray="3 6"/><circle cx="${x}" cy="${y}" r="${small ? 8 : 11}" fill="#1c6b4a" stroke="#fff" stroke-width="3"/>`; });
      if (v.shown || v.marks) { const [px, py] = P([v.t, pathAt(v.ride, v.t)]); o += `<path d="M${cx + (small ? 14 : 34)} ${cy}H${left - 4}M${xa + 4} ${py}H${px}" stroke="${RED}" stroke-width="2.5" stroke-dasharray="2 7"/><circle cx="${px}" cy="${py}" r="${small ? 6 : 9}" fill="${RED}" stroke="#fff" stroke-width="3"/>`; }
      box.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${o}</svg>`;
    },
  };
}

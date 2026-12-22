import { FIELD, at, peak, seconds } from "./model.mjs";
/* 3D көріністің үстіне сызылатын өлшемдер: ось, ұшу жолы, әр секундтың белгісі, жылдамдық бағыттауыштары.
   view: { shot, t, fired, pull, held, x — алға аралықтар, y — төмен аралықтар, v — жылдамдықтар, range — қашықтық, secret, wall } */
const INK = "#14343b", RED = "#b32415", SEA = "#075a72", HALO = 'stroke="#fff8e4" stroke-width="5" paint-order="stroke" stroke-linejoin="round"', num = (v) => (Math.round(v * 10) / 10).toString().replace(".", ",").replace("-", "−"), word = (x, y, s, size, fill, anchor = "middle") => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="800" ${HALO}>${s}</text>`;
function arrow(x, y, dx, dy, color, w) { const len = Math.hypot(dx, dy); if (len < 3) return ""; const ux = dx / len, uy = dy / len, head = Math.min(len * 0.7, w * 2.8), bx = x + dx - ux * head, by = y + dy - uy * head, k = head * 0.6, d = `M${x} ${y}L${bx} ${by}`, tip = `M${x + dx} ${y + dy}L${bx - uy * k} ${by + ux * k}L${bx + uy * k} ${by - ux * k}z`; return `<path d="${d}" stroke="#fff8e4" stroke-width="${w + 4}"/><path d="${tip}" fill="${color}" stroke="#fff8e4" stroke-width="2"/><path d="${d}" stroke="${color}" stroke-width="${w}"/>`; }
export function createOverlay(box) {
  let w = 0, h = 0, last = ""; const measure = () => { w = box.clientWidth; h = box.clientHeight; last = ""; }; new ResizeObserver(measure).observe(box); measure();
  return (v, place) => {
    const [x0, y0] = place(0, 0), [x1] = place(FIELD, 0), id = JSON.stringify([v, x0.toFixed(1), y0.toFixed(1), x1.toFixed(1), w, h]); if (id === last || !w) return; last = id; const small = w < 560, f = small ? 12 : 17, m = (x1 - x0) / FIELD, base = Math.min(h - (small ? 18 : 28), y0 + (small ? 15 : 34)), s = v.shot, marks = v.fired ? seconds(s, v.t) : [], P = (q) => place(q.x, q.y); let o = `<path d="M${x0} ${base}H${x1 + 10}" stroke="${INK}" stroke-width="3"/>`;
    for (let x = 0; x <= FIELD; x += 10) { const [a] = place(x, 0); o += `<path d="M${a} ${base - 5}v10" stroke="${INK}" stroke-width="2.5"/>`; if (!small || x % 20 === 0) o += word(a, base + (small ? 16 : 22), x === FIELD ? `${x} м` : x, f - 1, INK); }
    if (v.fired) {
      const path = []; for (let t = 0; t < v.t; t += 0.04) path.push(P(at(s, t))); path.push(P(at(s, v.t))); const d = path.map((p) => p.map((q) => q.toFixed(1)).join()).join(" "); o += `<polyline points="${d}" stroke="#fff8e4" stroke-width="${small ? 5 : 7}"/><polyline points="${d}" stroke="${INK}" stroke-width="${small ? 2 : 3}" stroke-dasharray="1 ${small ? 6 : 9}"/>`;
      marks.forEach((q, i) => {
        const [a, b] = P(q), before = marks[i - 1]; if (v.x) { o += `<path d="M${a} ${b}V${base}" stroke="${SEA}" stroke-width="2" stroke-dasharray="4 5"/>`; if (before) { const [c] = P(before); o += word((a + c) / 2, base - 7, `${num(q.x - before.x)}${small ? "" : " м"}`, f, SEA); } }
        if (v.y && before) { const [, c] = P(before), xx = x0 - (small ? 7 : 12); o += `<path d="M${a} ${b}H${xx}" stroke="${RED}" stroke-width="2" stroke-dasharray="4 5"/><path d="M${xx + 5} ${c + 2}h-5V${b - 2}h5" stroke="${RED}" stroke-width="3"/>${word(xx - 6, (b + c) / 2 + f * 0.35, `${num(Math.abs(q.y - before.y))}${small ? "" : " м"}`, f, RED, "end")}`; }
        const landed = q.t > 0 && q.y < 0.01; if (v.v && !landed) { const k = m * 0.42; o += arrow(a, b, q.vx * k, 0, SEA, small ? 3 : 5) + arrow(a, b, 0, -q.vy * k, RED, small ? 3 : 5); if (!small) o += word(a + q.vx * k + 8, b + 6, num(q.vx), f, SEA, "start") + (Math.abs(q.vy) > 0.1 ? word(a - 9, b - q.vy * k * 0.7 + 6, num(Math.abs(q.vy)), f, RED, "end") : ""); }
        o += `<circle cx="${a}" cy="${b}" r="${small ? 4 : 7}" fill="${RED}" stroke="#fff8e4" stroke-width="2.5"/>`; if (q.t && !v.secret) o += `${word(a + (v.v ? -10 : 0), b - (small ? 9 : 14) + (v.v && q.vy > 0 ? 34 : 0), small ? q.t : `${q.t} с`, f, INK, v.v ? "end" : "middle")}`;
      });
      if (v.range && v.done) { const [a] = place(at(s, v.t).x, 0); o += `<path d="M${x0} ${base}H${a}" stroke="${RED}" stroke-width="6"/>${word((x0 + a) / 2, base - 10, `${num(at(s, v.t).x)} м`, f + 4, RED)}`; }
    }
    if (v.wall) { const [a, b] = place(v.wall.x, v.wall.h); o += word(a, b - 14, `${v.wall.h} м`, f, INK); }
    if (v.h === 0 && v.top && v.fired) { const [a, b] = place(at(s, s.vy / 10).x, peak(s)); if (v.t >= s.vy / 10) o += word(a, b - (small ? 20 : 34), `${num(peak(s))} м`, f + 2, RED); }
    if (v.held) { const [a, b] = place(0, s.h), { vx, vy } = v.pull, k = m * 0.75, gap = small ? 9 : 14; if (vx && vy) o += arrow(a, b, vx * k, -vy * k, INK, small ? 4 : 6); o += arrow(a, b, vx * k, 0, SEA, small ? 3 : 5) + arrow(a, b, 0, -vy * k, RED, small ? 3 : 5); if (vx) o += word(a + vx * k + gap, b + 7, `${vx} м/с`, f + 3, SEA, "start"); if (vy) o += word(a - 8, b - vy * k - 4, `${vy} м/с`, f + 3, RED, small ? "start" : "end"); }
    box.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${o}</svg>`;
  };
}

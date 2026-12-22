import { TAPE, seconds } from "./model.mjs";
/* Науаның сызбасы: таспа, әр секундтағы белгі, аралықтар не жылдамдық бағыттауыштары. Таспа 3D науамен тұстас.
   view: { run, t, place, show: "gaps"|"speed"|"", hide — жасырылатын аралық, accel — үдеу бағыты, stopper } */
const INK = "#1b2f6b", CORAL = "#c43d17", TEAL = "#0b7572", ARROW = 0.33, num = (v, d) => v.toFixed(d).replace(".", ",").replace("-", "−");
const word = (x, y, s, size, fill, anchor = "middle") => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="800">${s}</text>`;
function arrow(x, y, dx, color, w) { const k = Math.sign(dx), head = Math.min(Math.abs(dx), w * 2.6); return Math.abs(dx) < 2 ? "" : `<path d="M${x} ${y}H${x + dx - k * head * 0.8}" stroke="${color}" stroke-width="${w}"/><path d="M${x + dx} ${y}l${-k * head} ${-head * 0.72}v${head * 1.44}z" fill="${color}" stroke="none"/>`; }
export function createStrip(box) {
  let w = 0, h = 0, last = ""; const measure = () => { w = box.clientWidth; h = box.clientHeight; last = ""; }; new ResizeObserver(measure).observe(box); measure();
  return (v, x0, x1) => {
    const id = JSON.stringify([v, x0.toFixed(1), x1.toFixed(1)]); if (id === last || !w) return; last = id; const small = w < 560, f = small ? 13 : 18, X = (s) => x0 + (x1 - x0) * s / TAPE, y = Math.round(h * (v.show === "speed" ? 0.42 : 0.52)), scale = v.run.h > 0.1 ? ARROW / 2 : ARROW, marks = v.t > 0 ? seconds(v.run, v.t) : [], up = v.run.v0 < 0; let o = "";
    o += `<rect x="${X(0)}" y="${y}" width="${X(TAPE) - X(0)}" height="${small ? 25 : 36}" fill="#fff" stroke="${INK}" stroke-width="2"/>`; for (let i = 0; i <= 16; i++) { o += `<path d="M${X(i / 10)} ${y}v${i % 2 ? 6 : 11}" stroke="${INK}" stroke-width="2"/>`; if (i % (small ? 4 : 2) === 0) o += word(X(i / 10), y + (small ? 22 : 30), i ? num(i / 10, 1) : "0", f - 2, INK, i === 16 ? "end" : i ? "middle" : "start"); } o += word(X(TAPE) + 8, y + (small ? 19 : 26), "м", f, INK, "start");
    if (v.stopper && !(marks.length && Math.abs(marks.at(-1)[1] - v.run.stop) < 0.03)) o += `<rect x="${X(v.run.stop)}" y="${y - 24}" width="${small ? 7 : 12}" height="24" rx="2" fill="${TEAL}"/>`;
    marks.forEach(([t, s, speed], i) => {
      o += `<path d="M${X(s)} ${y}v-14" stroke="${CORAL}" stroke-width="2.5"/><circle cx="${X(s)}" cy="${y}" r="${small ? 4.5 : 6}" fill="${CORAL}" stroke="#fff" stroke-width="2"/>`; if (!small || t || up) o += word(X(s) + (t || up ? 0 : -4), y - 19, small ? t : `${t} с`, f - 2, CORAL);
      if (v.show === "gaps" && i) { const a = X(marks[i - 1][1]), b = X(s), yy = y - (small ? 36 : 50); o += `<path d="M${a + 2} ${yy + 7}v-7H${b - 2}v7" stroke="${INK}" stroke-width="2"/>${word((a + b) / 2, yy - 6, v.hide === i ? "?" : Math.round(Math.abs(s - marks[i - 1][1]) * 100) + (small ? "" : " см"), f, INK)}`; }
      if (v.show === "speed") { const yy = y + (small ? 38 : 56), dx = Math.abs(speed) < 1e-6 ? 0 : speed * scale / TAPE * (x1 - x0); o += arrow(X(s), yy, dx, TEAL, small ? 4 : 6) + word(X(s) + (dx ? dx / 2 : up ? -8 : 0), yy + (small ? 17 : 26), num(Math.abs(speed), 1), f, TEAL, !dx && up ? "end" : "middle"); }
    });
    if (small && marks.length) o += word(6, y - 18, "с", f - 2, CORAL, "start") + (v.show === "gaps" ? word(6, y - 42, "см", f, INK, "start") : ""); if (v.show === "speed" && marks.length) o += word(small ? 4 : 14, y + (small ? 55 : 62), small ? "v" : "v, м/с", f, TEAL, "start");
    if (v.accel && marks.length) { const yy = y - (small ? 40 : 52), a = X(0.62), dx = (x1 - x0) * 0.2; o += arrow(a, yy, dx, CORAL, small ? 5 : 7) + word(a - 10, yy + 6, "a", f + 4, CORAL, "end"); }
    const at = X(v.place); o += `<path d="M${at} ${y - 1}l-8 -13h16z" fill="${INK}" stroke="#fff" stroke-width="1.5"/>`; box.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${o}</svg>`;
  };
}

/* Сурет пен тірі код бірге қолданатын бөлік: проекция, аспап шкаласы, кілт тұтқасы */
export const LAY = {
  supply: { x: 0, y: 26, w: 124, d: 62, h: 106 }, amps: { x: 166, y: 34, w: 146, d: 46, h: 124 }, volts: { x: 352, y: 34, w: 146, d: 46, h: 124 },
  key: { x: 44, y: 236, w: 112, d: 44, h: 9 }, stand: { x: 374, y: 214, w: 156, d: 44, h: 12 }, tray: { x: 544, y: 20, w: 108, d: 270, h: 9 },
};
export const RESISTORS = [{ id: "r1", ohm: 5, turns: 9 }, { id: "r2", ohm: 10, turns: 17 }, { id: "r3", ohm: 20, turns: 30 }, { id: "rx", ohm: null, turns: 0 }];
export const HOME = RESISTORS.map((_, i) => [LAY.tray.x + 54, LAY.tray.y + 30 + i * 68, 26]);
export const SOCKET = [LAY.stand.x + 78, LAY.stand.y + 22, 36];
export const LEVER = { hinge: [134, 258, 22], length: 62, open: 0.82 };
const L = LAY, foot = 16;
export const POSTS = {
  "S+": [L.supply.x + 30, L.supply.y + L.supply.d + 11, foot + 15], "S-": [L.supply.x + 94, L.supply.y + L.supply.d + 11, foot + 15],
  "A+": [L.amps.x + 34, L.amps.y + L.amps.d + 11, foot + 15], "A-": [L.amps.x + 112, L.amps.y + L.amps.d + 11, foot + 15],
  "V+": [L.volts.x + 34, L.volts.y + L.volts.d + 11, foot + 15], "V-": [L.volts.x + 112, L.volts.y + L.volts.d + 11, foot + 15],
  "K1": [L.key.x + 12, L.key.y + 22, 24], "K2": [L.key.x + 100, L.key.y + 22, 24],
  "R1": [L.stand.x + 13, L.stand.y + 22, 27], "R2": [L.stand.x + 143, L.stand.y + 22, 27],
};
export function project([x, y, z], P) {
  const a = P.azimuth * Math.PI / 180, e = P.elevation * Math.PI / 180, k = P.scale * Math.sqrt(1.6);
  return [P.origin[0] + (x * Math.sin(a) - y * Math.cos(a)) * k, P.origin[1] + ((x * Math.cos(a) + y * Math.sin(a)) * Math.sin(e) - z * Math.cos(e)) * k];
}
export const METERS = { A: { max: 1.5, major: 0.3, mid: 0.1, fine: 0.05, digits: 1 }, V: { max: 6, major: 1, mid: 0.5, fine: 0.1, digits: 0 } };
export const SWEEP = 52;
export const needleAngle = (kind, value) => -SWEEP + 2 * SWEEP * value / METERS[kind].max;
export const kz = (v, n) => v.toFixed(n).replace(".", ",").replace("-", "−");

/* Тілді аспаптың беті, 130 × 78 бірлік */
export function dialFace(kind, { fine = true } = {}) {
  const m = METERS[kind], cx = 65, cy = 72, r = 53, out = [];
  const at = (v, rad) => { const t = needleAngle(kind, v) * Math.PI / 180; return [cx + Math.sin(t) * rad, cy - Math.cos(t) * rad].map((n) => n.toFixed(2)); };
  out.push(`<rect class="dial-card" width="130" height="78" rx="3"/>`);
  const [x0, y0] = at(0, r), [x1, y1] = at(m.max, r);
  out.push(`<path class="dial-arc" d="M${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}"/>`);
  const step = fine ? m.fine : m.mid, n = Math.round(m.max / step);
  for (let i = 0; i <= n; i++) {
    const v = i * step, is = (q) => Math.abs(v / q - Math.round(v / q)) < 1e-6, big = is(m.major), mid = is(m.mid);
    const [a, b] = at(v, r), [c, d] = at(v, r - (big ? 7.5 : mid ? 5 : 3));
    out.push(`<path class="dial-tick${big ? " big" : ""}" d="M${a} ${b}L${c} ${d}"/>`);
    if (big) { const [tx, ty] = at(v, r + 6.4); out.push(`<text class="dial-num" x="${tx}" y="${(+ty + 2.6).toFixed(2)}">${kz(v, v ? m.digits : 0)}</text>`); }
  }
  out.push(`<text class="dial-letter" x="${cx}" y="54">${kind}</text>`);
  out.push(`<g data-needle="${kind}" transform="rotate(${-SWEEP} ${cx} ${cy})"><path class="dial-needle" d="M${cx - 1.1} ${cy + 4}L${cx - 0.35} ${cy - r + 1.5}L${cx + 0.35} ${cy - r + 1.5}L${cx + 1.1} ${cy + 4}Z"/></g>`);
  out.push(`<path class="dial-hub" d="M${cx - 15} 78a15 11 0 0 1 30 0Z"/>`);
  return out.join("");
}

export function leverSvg(angle, P) {
  const [hx, y, hz] = LEVER.hinge, c = Math.cos(angle), s = Math.sin(angle);
  const bar = (from, to, half, thick, cls) => {
    const pt = (u, v, w) => project([hx - c * u - s * v, y + w, hz + s * u + c * v], P).map((n) => n.toFixed(1)).join(" ");
    const face = (q, k) => `<path class="${cls} ${k}" d="M${q.join("L")}Z"/>`;
    return face([pt(from, thick, -half), pt(to, thick, -half), pt(to, thick, half), pt(from, thick, half)], "t")
      + face([pt(from, 0, half), pt(to, 0, half), pt(to, thick, half), pt(from, thick, half)], "f")
      + face([pt(from, 0, -half), pt(from, 0, half), pt(from, thick, half), pt(from, thick, -half)], "e");
  };
  return bar(-3, LEVER.length * 0.78, 3, 3.2, "lv-metal") + bar(LEVER.length * 0.72, LEVER.length * 1.2, 5.5, 7.5, "lv-grip");
}

/* Ампер күші, Лоренц күші, электрқозғалтқыш */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* F = BIℓ; B – Тл, I – А, ℓ – м */
export const ampere = (B, I, l) => B * I * l;
export const B0 = 0.1, ROD = 0.1, WEIGHT = 0.13;
/* Магнит саңылауының ішінде өріс біртекті, шетінде тез әлсірейді; d – саңылау ортасынан қашықтық */
export const inGap = (d) => 1 / (1 + (Math.abs(d) / 1.15) ** 8);
/* Ілулі өткізгіш: ауырлық пен Ампер күші, өшетін тербеліс. s = { a, w } */
export function swing(s, push, dt) { let { a, w } = s; const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let i = 0; i < n; i++) { w += (18 * (push / WEIGHT * Math.cos(a) - Math.sin(a)) - 5 * w) * h; a = clamp(a + w * h, -1.2, 1.2); } return { a, w }; }
/* Лоренц күші: r = mv/(|q|B) */
export const PARTICLE = { e: { q: -1, m: 9.11e-31, name: "Электрон" }, pos: { q: 1, m: 9.11e-31, name: "Позитрон" }, p: { q: 1, m: 1.673e-27, name: "Протон" } };
export const radiusCm = (kind, v6, mT) => (mT ? PARTICLE[kind].m * v6 * 1e6 / (1.602e-19 * Math.abs(mT) * 1e-3) * 100 : Infinity);
/* Өріс аймағындағы жол. mT > 0 – өріс бізге қарай; оң заряд сағат тілімен бұрылады */
export function path(kind, v6, mT, y0, box, cmPerUnit, step = 0.05) { const r = radiusCm(kind, v6, mT) / cmPerUnit, turn = Number.isFinite(r) ? -PARTICLE[kind].q * Math.sign(mT) / r : 0, list = [[box.x0, y0]]; let x = box.x0, y = y0, a = 0; for (let i = 0; i < 420; i++) { const mid = a + turn * step / 2; x += Math.cos(mid) * step; y += Math.sin(mid) * step; a += turn * step; list.push([x, y]); if (x < box.x0 || x > box.x1 || y < box.y0 || y > box.y1 || Math.abs(a) > Math.PI * 2) break; } return list; }
/* Қозғалтқыш: f – раманың бұрышы, w – бұрыштық жылдамдық. Коллектор бар болса, ток әр жарты айналымда ауысады */
export const torque = (f, I, collector) => I * (collector ? Math.abs(Math.cos(f)) : Math.cos(f));
export function spin(s, I, collector, dt) { let { f, w } = s; const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let i = 0; i < n; i++) { w += (torque(f, I, collector) * 5 - (collector ? 0.9 : 1.3) * w) * h; if (Math.abs(I) < 1e-6 && Math.abs(w) < 0.02) w = 0; f += w * h; } return { f, w }; }

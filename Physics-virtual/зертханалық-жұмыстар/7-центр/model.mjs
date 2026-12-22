/* Массалар центрі мен тепе-теңдік. Сахнада 1 бірлік = 10 см; бұрыш — радиан */
const K = 0.198, LON = 0.67, MID = [67, 48];
const point2 = ([lon, lat]) => [(lon - MID[0]) * LON * K, (lat - MID[1]) * K];
/* Қазақстан пішінді тақтайша: шекараның жуық сұлбасы */
export const PLATE = [[46.6, 48.5], [47.1, 50.2], [48.8, 50], [50.7, 51.7], [53.5, 51.4], [55.7, 50.6], [58.5, 51.1], [61.5, 50.8], [60.2, 51.9], [61, 53.9], [65, 54.4], [68.2, 55], [71, 55.3], [71.2, 54.2], [73.6, 54], [76.6, 54.2], [76.9, 53.3], [80, 50.8], [83.4, 51], [87.3, 49.1], [85.5, 48.2], [85.7, 47.2], [83, 47.2], [82.3, 45.4], [80, 45], [80.7, 43.1], [80.2, 42.1], [75.8, 42.9], [73.5, 43], [71, 42.3], [69, 41.3], [66.5, 41.9], [66, 43], [64, 43.6], [61.1, 44.3], [58.5, 45.5], [56, 45], [56, 41.3], [54, 42.3], [52.5, 41.7], [52.5, 42.7], [50.9, 44.3], [51, 45.2], [53, 45.3], [53, 46.8], [51, 47], [49.2, 46.4]].map(point2);
export const HOLES = [[48.3, 49.1], [68.6, 54.2], [79.3, 43.4]].map(point2);
/* Бірқалыпты жазық фигураның массалар центрі */
export function centroid(p) { let a = 0, x = 0, y = 0; p.forEach(([x1, y1], i) => { const [x2, y2] = p[(i + 1) % p.length], c = x1 * y2 - x2 * y1; a += c; x += (x1 + x2) * c; y += (y1 + y2) * c; }); return [x / (3 * a), y / (3 * a)]; }
export const CENTER = centroid(PLATE);
export const turned = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
/* Осы тесіктен ілгенде центр дәл астында болатын бұрыш */
export const hangAngle = (hole) => -Math.PI / 2 - Math.atan2(CENTER[1] - hole[1], CENTER[0] - hole[0]);
export const nearest = (from, to) => to + Math.round((from - to) / (2 * Math.PI)) * 2 * Math.PI;
const SUB = 1 / 240, spin = (s, dt, pull) => { let { a, w } = s; const n = Math.max(1, Math.round(dt / SUB)), d = dt / n; for (let i = 0; i < n; i++) { w += pull(a, w) * d; a += w * d; } return { a, w }; };
export const swing = (s, goal, dt) => spin(s, dt, (a, w) => -14 * Math.sin(a - goal) - 2.4 * w);
/* Гантель: ауыр m1 сол жақта, жеңіл m2 оң жақта, арасы len; центр сол шардан қанша */
export const HEAVY = 3, LIGHT = 1, LENGTH = 4;
/* Тірек центрде болмаса, шар үстелге тигенше қисаяды: оң бұрыш — ауыр жағы төмен */
export function barTip(support, high) { const c = centerFrom(HEAVY, LIGHT, LENGTH); if (Math.abs(support - c) < 1e-6) return 0; return support > c ? Math.asin(Math.min(1, (high - 0.58) / support)) : -Math.asin(Math.min(1, (high - 0.4) / (LENGTH - support))); }
export const centerFrom = (m1, m2, len) => m2 * len / (m1 + m2);
/* Шар: bowl — ойыс, dome — дөңес, flat — жазық. Шеті ±EDGE */
export const EDGE = 0.85, BEND = 0.42, SURFACES = ["bowl", "dome", "flat"];
export const surface = (kind, x) => (kind === "bowl" ? BEND * x * x : kind === "dome" ? -BEND * x * x : 0);
export function ballStep(s, kind, dt) { let { x, v } = s; const n = Math.max(1, Math.round(dt / SUB)), d = dt / n, sign = { bowl: -1, dome: 1, flat: 0 }[kind]; for (let i = 0; i < n; i++) { v += (sign * 9 * x - (kind === "bowl" ? 1.6 : kind === "flat" ? 1.8 : 0.4) * v) * d; x += v * d; if (Math.abs(x) > EDGE) { x = Math.sign(x) * EDGE; v = 0; } } return { x, v }; }
/* Аунақ: түбі радиусы ROUND жарты шар. Центр шардың ортасынан төмен болса, тұрады */
export const ROUND = 1, FALLEN = 1.74, LEAN = 1.15, BODY_H = 1.25, BODY_M = 0.35, WEIGHT_M = 0.65;
export const rolyCenter = (h) => BODY_M * BODY_H + WEIGHT_M * h;
export function rolyStep(s, h, dt) { const c = rolyCenter(h), n = spin(s, dt, (a, w) => -22 * (ROUND - c) * Math.sin(a) - 2 * w); return Math.abs(n.a) >= FALLEN ? { a: Math.sign(n.a) * FALLEN, w: 0 } : n; }
/* Көлік: табан ені base, центр биіктігі h. Осы бұрыштан асса, аударылады */
export const BASE = 1.5, LOW = 0.8, TALL = 1.6;
export const tipAngle = (h, base = BASE) => Math.atan(base / 2 / h);
export const degrees = (a) => a * 180 / Math.PI;
export const comma = (v, n = 1) => String(Math.round(v * 10 ** n) / 10 ** n).replace(".", ",").replace("-", "−");
export const isNear = (v, r, e = 0.005) => Math.abs(v - r) <= Math.abs(r) * e;

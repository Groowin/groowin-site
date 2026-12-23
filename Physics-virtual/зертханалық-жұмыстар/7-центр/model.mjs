/* Массалар центрі мен тепе-теңдік. Бұрыш — радиан, ұзындық — м; тақтайшалардың өлшемі шартты */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* Қазақстан пішінді тақтайша: шекараның жуық сұлбасы */
const K = 0.198, LON = 0.67, MID = [67, 48];
const point2 = ([lon, lat]) => [(lon - MID[0]) * LON * K, (lat - MID[1]) * K];
const COUNTRY = [[46.6, 48.5], [47.1, 50.2], [48.8, 50], [50.7, 51.7], [53.5, 51.4], [55.7, 50.6], [58.5, 51.1], [61.5, 50.8], [60.2, 51.9], [61, 53.9], [65, 54.4], [68.2, 55], [71, 55.3], [71.2, 54.2], [73.6, 54], [76.6, 54.2], [76.9, 53.3], [80, 50.8], [83.4, 51], [87.3, 49.1], [85.5, 48.2], [85.7, 47.2], [83, 47.2], [82.3, 45.4], [80, 45], [80.7, 43.1], [80.2, 42.1], [75.8, 42.9], [73.5, 43], [71, 42.3], [69, 41.3], [66.5, 41.9], [66, 43], [64, 43.6], [61.1, 44.3], [58.5, 45.5], [56, 45], [56, 41.3], [54, 42.3], [52.5, 41.7], [52.5, 42.7], [50.9, 44.3], [51, 45.2], [53, 45.3], [53, 46.8], [51, 47], [49.2, 46.4]].map(point2);
const COUNTRY_HOLES = [[48.3, 49.1], [68.6, 54.2], [79.3, 43.4]].map(point2);
/* Жарты сақина: массалар центрі дененің сыртында */
const ARC = 18, OUTER = 2, INNER = 1.35, bow = (r, i) => [Math.cos(Math.PI * i / ARC) * r, Math.sin(Math.PI * i / ARC) * r - 1], steps2 = Array.from({ length: ARC + 1 }, (_, i) => i);
export const SHAPES = { country: { outline: COUNTRY, holes: COUNTRY_HOLES }, triangle: { outline: [[-2.1, -1.2], [2.3, -1.2], [-0.9, 1.7]], holes: [[-0.87, 1.42], [-1.82, -1.04], [1.88, -1.04]] }, arch: { outline: [...steps2.map((i) => bow(OUTER, i)), ...steps2.map((i) => bow(INNER, ARC - i))], holes: [[0, 0.68], [-1.67, -0.8], [1.18, 0.18]] } };
/* Бірқалыпты жазық фигураның массалар центрі */
export function centroid(p) { let a = 0, x = 0, y = 0; p.forEach(([x1, y1], i) => { const [x2, y2] = p[(i + 1) % p.length], c = x1 * y2 - x2 * y1; a += c; x += (x1 + x2) * c; y += (y1 + y2) * c; }); return [x / (3 * a), y / (3 * a)]; }
export const CENTERS = Object.fromEntries(Object.entries(SHAPES).map(([k, s]) => [k, centroid(s.outline)]));
export function inside([x, y], p) { let on = false; p.forEach(([x1, y1], i) => { const [x2, y2] = p[(i + 1) % p.length]; if (y1 > y !== y2 > y && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) on = !on; }); return on; }
export const turned = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
/* Осы тесіктен ілгенде центр дәл астында болатын бұрыш */
export const hangAngle = (hole, center) => -Math.PI / 2 - Math.atan2(center[1] - hole[1], center[0] - hole[0]);
export const nearest = (from, to) => to + Math.round((from - to) / (2 * Math.PI)) * 2 * Math.PI;
const SUB = 1 / 240;
export function swing({ a, w }, goal, dt) { const n = Math.max(1, Math.round(dt / SUB)), d = dt / n; for (let i = 0; i < n; i++) { w += (-14 * Math.sin(a - goal) - 2.4 * w) * d; a += w * d; } return { a, w }; }
/* Екі шар, арасы len: центрдің сол шардан қашықтығы */
export const centerFrom = (m1, m2, len) => m2 * len / (m1 + m2);
/* Шар: bowl — ойыс, dome — дөңес, flat — жазық. Шеті ±EDGE, м */
export const EDGE = 0.85, BEND = 0.42;
export const surface = (kind, x) => (kind === "bowl" ? BEND * x * x : kind === "dome" ? BEND * (EDGE * EDGE - x * x) : 0);
export function ballStep(s, kind, dt) { let { x, v } = s; const n = Math.max(1, Math.round(dt / SUB)), d = dt / n, sign = { bowl: -1, dome: 1, flat: 0 }[kind]; for (let i = 0; i < n; i++) { v += (sign * 9 * x - (kind === "bowl" ? 1.6 : kind === "flat" ? 1.8 : 0.4) * v) * d; x += v * d; if (Math.abs(x) > EDGE) { x = Math.sign(x) * EDGE; v = 0; } } return { x, v }; }
/* Табан ені base, центр биіктігі h: осы бұрыштан асса, дене аударылады */
export const tipAngle = (base, h) => Math.atan(base / 2 / h);
export const degrees = (a) => a * 180 / Math.PI;
export const radians = (a) => a * Math.PI / 180;

/* Резерфорд тәжірибесі, атом құрылысы. Ұзындық – фм, энергия – МэВ */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), KE2 = 1.44, MEV_FM = 160.2, toRad = Math.PI / 180;
export const NUCLEI = { gold: { name: "Алтын", Z: 79 }, aluminium: { name: "Алюминий", Z: 13 } };
/* Дәл қарсы ұшқан α-бөлшек тоқтайтын қашықтық */
export const headOn = (Z, E) => 2 * Z * KE2 / E, bend = (b, Z, E) => (Math.abs(b) < 1e-9 ? 180 : 2 * Math.atan(headOn(Z, E) / 2 / Math.abs(b)) / toRad), closest = (b, Z, E) => { const d = headOn(Z, E); return d / 2 + Math.sqrt(d * d / 4 + b * b); }, push = (r, Z) => 2 * Z * KE2 / r ** 2 * MEV_FM;
/* α-бөлшектің жолы: [x, y] тізімі, қадамдары уақыт бойынша бірдей; ядро (0, 0). Алыстан келеді, reach-тен бастап жазылады */
export function flight(b, Z, E, reach = 190, steps = 220) {
  const k = headOn(Z, E) / 2; let q = [-9000, b, Math.sqrt(1 - 2 * k / 9000), 0];
  const kick = ([x, y, vx, vy], h) => { const r3 = Math.max(1, Math.hypot(x, y) ** 3); return [x, y, vx + k * x / r3 * h, vy + k * y / r3 * h]; }, step = (s, h) => { const [x, y, vx, vy] = kick(s, h / 2); return kick([x + vx * h, y + vy * h, vx, vy], h / 2); };
  while (Math.hypot(q[0], q[1]) > reach) q = step(q, Math.min(20, 0.02 * (Math.hypot(q[0], q[1]) - reach) + 0.5));
  const list = [[q[0], q[1]]], h = reach * 2.4 / steps / 12; for (let i = 0; i < steps * 2; i++) { for (let j = 0; j < 12; j++) q = step(q, h); list.push([q[0], q[1]]); if (Math.hypot(q[0], q[1]) > reach) break; }
  return list;
}
/* Экрандағы жарқылдар саны (1 минутта): N ~ Z² / sin⁴(φ/2) */
export const flashes = (deg, Z) => Math.round(29 * (Z / 79) ** 2 / Math.sin(Math.max(4, deg) * toRad / 2) ** 4);
/* Атомның өлшемі: алтын атомы 1,35·10⁻¹⁰ м, ядросы 7·10⁻¹⁵ м */
export const ATOM_R = 1.35e-10, CORE_R = 7e-15, RATIO = ATOM_R / CORE_R;
export const ELEMENTS = ["", "Сутек", "Гелий", "Литий", "Бериллий", "Бор", "Көміртек", "Азот", "Оттек", "Фтор", "Неон"], SIGNS = ["", "H", "He", "Li", "Be", "B", "C", "N", "O", "F", "Ne"], STABLE = [[], [0, 1], [1, 2], [3, 4], [5], [5, 6], [6, 7], [7, 8], [8, 9, 10], [10], [10, 11, 12]], LIMIT = { p: 10, n: 12, e: 10 };
export const steady = (p, n) => p > 0 && STABLE[p].includes(n), shells = (e) => [Math.min(2, e), Math.max(0, e - 2)];

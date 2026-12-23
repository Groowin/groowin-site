/* Магнит өрісі. Магнит екі полюстен тұрады: N (+1) және S (−1); a – N полюсі қарайтын бағыт */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const HALF = 0.62;
export const poles = (m) => [1, -1].map((q) => ({ q: q * (m.k ?? 1), x: m.x + Math.cos(m.a) * (m.half ?? HALF) * q, y: m.y + Math.sin(m.a) * (m.half ?? HALF) * q }));
export function field(list, x, y) { let bx = 0, by = 0; for (const p of list) { const dx = x - p.x, dy = y - p.y, r2 = dx * dx + dy * dy + 0.006, k = p.q / (r2 * Math.sqrt(r2)); bx += dx * k; by += dy * k; } return [bx, by]; }
/* Бірінші магнитке екіншісі әсер ететін күш: полюстердің жұптап әсерлесуі */
export function force(a, b) { let fx = 0, fy = 0; const other = poles(b); for (const p of poles(a)) { const [x, y] = field(other, p.x, p.y); fx += p.q * x; fy += p.q * y; } return [fx, fy]; }
/* N полюстен басталатын өріс сызығы */
export function trace(list, x, y, stop, { step = 0.07, max = 130 } = {}) { const path = [[x, y]]; for (let i = 0; i < max; i++) { const [bx, by] = field(list, x, y), b = Math.hypot(bx, by); if (b < 1e-6) break; x += bx / b * step; y += by / b * step; path.push([x, y]); if (stop(x, y)) break; } return path; }
/* Түзу ток: B = μ₀I/(2πr). I – А, r – см, B – мкТл */
export const EARTH = 20, wireField = (I, cm) => 20 * I / cm;
/* Жазық тақтадағы компас: сымның өрісі мен Жер өрісінің қосындысы; z тереңге теріс, солтүстік – тереңде. Ток жоғары болса, өріс жоғарыдан қарағанда сағат тіліне қарсы */
export function around(I, x, z, unit = 10) { const r = Math.max(0.12, Math.hypot(x, z)), b = wireField(I, r * unit); return [b * z / r, -b * x / r - EARTH]; }
/* Электрмагнит неше темір бөлігін көтереді */
export const PIECES = 14, lift = (amp, turns, core) => Math.min(PIECES, Math.floor(amp * turns / (core ? 70 : 3500) + 1e-9));

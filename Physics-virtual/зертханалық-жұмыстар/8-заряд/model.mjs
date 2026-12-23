/* Электр заряды, Кулон заңы, электр өрісі. Заряд – нКл, қашықтық – м */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), K_E = 9e9, E0 = 1.6e-19;
/* 1. Үйкеліс: таяқша мен мата қарама-қарсы таңбалы, шамасы тең заряд алады */
export const RODS = { amber: { name: "Кәріптас", cloth: "жүн", sign: -1 }, glass: { name: "Шыны", cloth: "жібек", sign: 1 } }, Q_FULL = 20, rub = (q, path) => q + (Q_FULL - q) * (1 - Math.exp(-path / 2.6)), electrons = (nC) => Math.abs(nC) * 1e-9 / E0;
/* 2. Электроскоп: жапырақтың ашылу бұрышы заряд шамасына байланысты. Таяқша жақындағанда заряд ығысады, тигенде өтеді */
export const leafAngle = (q) => 0.95 * (1 - Math.exp(-Math.abs(q) / 9)), push = (rodQ, gap) => rodQ * 0.75 / (1 + (gap / 0.35) ** 2);
/* 3. Кулон заңы */
export const force = (a, b, r) => K_E * a * b * 1e-18 / (r * r);
/* 4. Бірдей екі шар тиіскенде заряды тең бөлінеді */
export const shared = (a, b) => [(a + b) / 2, (a + b) / 2];
/* 5. Өріс: charges = [{x, y, q}], нүктедегі кернеулік, Н/Кл */
export function field(charges, x, y) { let ex = 0, ey = 0; for (const c of charges) { const dx = x - c.x, dy = y - c.y, r2 = Math.max(1e-4, dx * dx + dy * dy), e = K_E * c.q * 1e-9 / r2 / Math.sqrt(r2); ex += e * dx; ey += e * dy; } return [ex, ey]; }
export function streamline(charges, x, y, dir, { step = 0.006, count = 260, stop = 0.02, box = [0.4, 0.26] } = {}) {
  const pts = [[x, y]]; for (let i = 0; i < count; i++) { const [a, b] = field(charges, x, y), n = Math.hypot(a, b); if (n < 1) break; const mx = x + a / n * dir * step / 2, my = y + b / n * dir * step / 2, [c, d] = field(charges, mx, my), m = Math.hypot(c, d) || 1; x += c / m * dir * step; y += d / m * dir * step; pts.push([x, y]); if (Math.abs(x) > box[0] || Math.abs(y) > box[1] || charges.some((q) => Math.sign(q.q) !== dir && Math.hypot(q.x - x, q.y - y) < stop)) break; } return pts;
}

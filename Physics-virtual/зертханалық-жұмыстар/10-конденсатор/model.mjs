/* Өткізгіш, диэлектрик, конденсатор */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), EPS0 = 8.85e-12;
export const SAMPLES = { copper: { name: "Мыс", eps: Infinity }, glass: { name: "Шыны", eps: 7 }, wax: { name: "Балауыз", eps: 2 } };
export const innerField = (E, eps) => E / eps;
/* Сыйымдылық, пФ: S – см², d – мм, share – саңылаудың диэлектрик толтырған бөлігі */
export const FILLS = { paper: { name: "Қағаз", eps: 2.5 }, glass: { name: "Шыны", eps: 7 } };
export const capacity = (S, d, eps = 1, share = 0) => EPS0 * S * 1e-4 / (d * 1e-3) * (1 + (eps - 1) * share) * 1e12;
/* Энергия, Дж: C – мкФ, U – В */
export const energy = (C, U) => C * 1e-6 * U * U / 2;
/* RC: бір қадамдағы кернеу */
export const relax = (U, goal, dt, tau) => goal + (U - goal) * Math.exp(-dt / tau);
/* Жалғау: мкФ, В, мкКл */
export function joinCaps(mode, a, b, U) { if (mode === "side") return { C: a + b, U1: U, U2: U, q1: a * U, q2: b * U }; const C = a * b / (a + b), q = C * U; return { C, U1: q / a, U2: q / b, q1: q, q2: q }; }
/* Айнымалы конденсатор: бұрыш 0…π, пФ; контурдың жиілігі, кГц */
export const COIL = 200e-6, tuned = (turn) => 50 + 430 * clamp(turn / Math.PI, 0, 1), station = (C) => 1 / (2 * Math.PI * Math.sqrt(COIL * C * 1e-12)) / 1000, turnFor = (kHz) => ((1 / ((2 * Math.PI * kHz * 1000) ** 2 * COIL)) * 1e12 - 50) / 430 * Math.PI;
export const WAVES = [{ f: 600, name: "Күй" }, { f: 850, name: "Вальс" }, { f: 1200, name: "Марш" }], heard = (f) => { const w = WAVES.map((s, i) => ({ i, k: clamp(1 - Math.abs(f - s.f) / (s.f * 0.035), 0, 1) })).sort((a, b) => b.k - a.k)[0]; return w.k > 0 ? w : null; };

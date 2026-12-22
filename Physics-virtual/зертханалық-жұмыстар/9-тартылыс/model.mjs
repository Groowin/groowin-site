/* Ауырлық күші, салмақ, тартылыс. Жерде g ≈ 10 Н/кг деп аламыз. */
export const G = 10, MAN = 60, LIFT_TOP = 5.4, LIFT_LOW = 0.45, SAT = 900, ORBIT_R = 1.08, V1 = 7.9, V_TOP = 12;
export const PLANETS = { earth: { name: "Жер", g: 10 }, moon: { name: "Ай", g: 1.6 }, mars: { name: "Марс", g: 3.7 }, jupiter: { name: "Юпитер", g: 24 } };
export const gravity = (m, g = G) => m * g;
/* Таразы көрсетуі: a — лифт үдеуі, жоғары қарай оң */
export const scaleForce = (m, a, g = G) => Math.max(0, m * (g + a));
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), STIFF = 16, DAMP = 8;
/* Кабина қолға серіппедей ілеседі; үдеуі −10…+10 м/с² */
export function follow({ y, v }, to, dt) { const a = clamp(STIFF * (to - y) - DAMP * v, -G, G); return { y: y + v * dt + a * dt * dt / 2, v: v + a * dt, a }; }
export function fall({ y, v }, dt) { const n = { y: y + v * dt - G * dt * dt / 2, v: v - G * dt, a: -G }; return n.y > LIFT_LOW ? n : { y: LIFT_LOW, v: 0, a: 0 }; }
/* Тартылыс күші: n — Жер центрінен қашықтық, Жер радиусымен */
export const pullAt = (n, f0 = SAT) => f0 / (n * n);
/* Ньютон зеңбірегі: қашықтық — Жер радиусы, жылдамдық — км/с; таудан дәл 7,9 км/с шеңбер береді */
const MU = V1 * V1 * ORBIT_R;
export function fly(b, dt) { const n = 4; let { x, y, vx, vy } = b; for (let i = 0; i < n; i++) { const h = dt / n, k = () => -MU / Math.hypot(x, y) ** 3; vx += k() * x * h / 2; vy += k() * y * h / 2; x += vx * h; y += vy * h; vx += k() * x * h / 2; vy += k() * y * h / 2; } return { x, y, vx, vy }; }
export const launch = (v) => ({ x: 0, y: ORBIT_R, vx: v, vy: 0 });
/* Нәтиже: "hit" — жерге түсті, "orbit" — айналып шықты, "away" — кетіп қалды */
export function outcome(v) { const e = v * v / 2 - MU / ORBIT_R; if (e >= 0) return "away"; const a = -MU / (2 * e), other = 2 * a - ORBIT_R; return other < 1 ? "hit" : "orbit"; }
export const near = (v, target, gap = 1e-6) => Math.abs(v - target) <= gap;

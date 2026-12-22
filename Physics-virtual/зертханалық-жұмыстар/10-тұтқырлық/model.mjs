/* Тұтқыр сұйықта түскен болат шар. Ұзындық — м, η — Па·с, тығыздық — кг/м³ */
export const G = 10, STEEL = 7800, DEEP = 0.3, MARKS = [0.06, 0.26], WARM = 40, COLD = 20, HONEY_ETA = 10.24;
export const LIQUIDS = { water: { name: "Су", rho: 1000, eta: 0.001, form: 0.44 }, glycerin: { name: "Глицерин", rho: 1260, eta: 1, form: 0.44 }, honey: { name: "Бал", rho: 1400, eta: HONEY_ETA, form: 0 } };
/* Бал жылыған сайын сұйылады: 40 °C-та 20 °C-тағыдан 8 есе */
export const honeyEta = (t) => HONEY_ETA * Math.pow(8, -(t - COLD) / 20);
const volume = (r) => 4 / 3 * Math.PI * r ** 3;
export const weight = (r) => STEEL * G * volume(r);
export const buoyancy = (r, rho) => rho * G * volume(r);
/* Стокс күші; су мен глицеринде құйынның кедергісі де қосылады */
export const drag = (r, v, q) => 6 * Math.PI * q.eta * r * v + q.form * q.rho * Math.PI * r * r * v * v / 2;
/* Тұрақты жылдамдық: ауырлық = Архимед + кедергі */
export function steadySpeed(r, q) { const a = q.form * q.rho * Math.PI * r * r / 2, b = 6 * Math.PI * q.eta * r, c = weight(r) - buoyancy(r, q.rho); return a ? (Math.sqrt(b * b + 4 * a * c) - b) / (2 * a) : c / b; }
/* Бір қадам: теңдеудің дәл жақындауы арқылы, сондықтан қою балда да орнықты */
export function sink(ball, r, q, dt) { const end = steadySpeed(r, q), hold = STEEL * volume(r) * end / (weight(r) - buoyancy(r, q.rho)), v = end + (ball.v - end) * Math.exp(-dt / hold), y = Math.min(DEEP, ball.y + (ball.v + v) / 2 * dt); return { y, v: y >= DEEP ? 0 : v }; }
/* Қасық: қол серіппедей тартады, сұйық F = k·v күшімен кедергі жасайды */
export const SPOON = { pull: 6, water: 0.06, honey: 4 };
export function stir(x, hand, k, dt) { const next = hand + (x - hand) * Math.exp(-SPOON.pull / k * dt), v = dt ? (next - x) / dt : 0; return { x: next, force: Math.abs(k * v) }; }
export const comma = (v, n = 1) => String(Math.round(v * 10 ** n) / 10 ** n).replace(".", ",");
export const milli = (f) => Math.round(f * 1000);
export const isNear = (v, r, e = 0.005) => Math.abs(v - r) <= Math.abs(r) * e;

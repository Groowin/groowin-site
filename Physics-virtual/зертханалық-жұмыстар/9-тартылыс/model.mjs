/* Ауырлық күші, салмақ, бүкіләлемдік тартылыс, ғарыштық жылдамдық. g — м/с², radius — км, mass — 10²⁴ кг */
export const PLANETS = { earth: { name: "Жер", g: 9.8, radius: 6371, mass: 5.97, color: "#3f86c9" }, moon: { name: "Ай", g: 1.6, radius: 1737, mass: 0.073, color: "#b9b9b6" }, mars: { name: "Марс", g: 3.7, radius: 3390, mass: 0.64, color: "#c8633a" }, jupiter: { name: "Юпитер", g: 24.8, radius: 69911, mass: 1898, color: "#d6a673" } };
export const TOP = 20, RUN = { v: 5, a: 2.5 }, BRAKE = 6, FAR = 5, LAUNCH = 1.02;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const gravity = (m, g) => m * g;
/* Салмақ: a — тіректің үдеуі, жоғары қарай оң */
export const weight = (m, g, a) => Math.max(0, m * (g + a));
/* ---- лифт: { y, v, a, mode }, mode: "" | "up" | "down" | "cut" ---- */
export function ride(s, dt, g) {
  const land = (y) => ({ y, v: 0, a: 0, mode: "" });
  if (s.mode === "cut") { const a = s.y > BRAKE || s.v >= 0 ? -g : s.v * s.v / (2 * Math.max(0.05, s.y)), v = s.v + a * dt, y = s.y + (s.v + v) / 2 * dt; return y <= 0.05 || (a > 0 && v >= 0) ? land(Math.max(0, Math.min(y, 0.05))) : { y, v, a, mode: "cut" }; }
  if (!s.mode) return { ...s, v: 0, a: 0 }; const dir = s.mode === "up" ? 1 : -1, left = dir > 0 ? TOP - s.y : s.y, fast = s.v * dir; if (left < 0.002 && Math.abs(fast) < 0.2) return land(dir > 0 ? TOP : 0);
  const stop = fast > 0 && left <= fast * fast / (2 * RUN.a) + fast * dt, to = stop ? Math.max(0.05, fast - fast * fast / (2 * Math.max(0.01, left)) * dt) : Math.min(RUN.v, fast + RUN.a * dt), y = s.y + dir * (fast + to) / 2 * dt; return y >= TOP || y <= 0 ? land(clamp(y, 0, TOP)) : { y, v: to * dir, a: dir * (to - fast) / dt, mode: s.mode };
}
/* Кабина қолға ілеседі; үдеуі ±9,8 м/с²-тан аспайды */
export function follow({ y, v }, to, dt) { const a = clamp(30 * (to - y) - 11 * v, -9.8, 9.8), next = clamp(y + v * dt + a * dt * dt / 2, 0, TOP); return { y: next, v: next === 0 || next === TOP ? 0 : v + a * dt, a, mode: "" }; }
/* ---- тартылыс заңы: n — қашықтық, планета радиусымен ---- */
export const pullAt = (m, g, n) => m * g / (n * n);
/* ---- ғарыштық жылдамдық: ұзындық — планета радиусы, жылдамдық — v₁ ---- */
export const firstSpeed = (p) => Math.sqrt(p.g * p.radius * 1000) / 1000;
export const secondSpeed = (p) => firstSpeed(p) * Math.SQRT2;
export const launch = (v) => ({ x: 0, y: LAUNCH, vx: v, vy: 0 });
export function fly(b, dt) { const n = 6; let { x, y, vx, vy } = b; for (let i = 0; i < n; i++) { const h = dt / n, kick = () => { const k = -1 / Math.hypot(x, y) ** 3; vx += k * x * h / 2; vy += k * y * h / 2; }; kick(); x += vx * h; y += vy * h; kick(); } return { x, y, vx, vy }; }
const axis = (v) => 1 / (2 / LAUNCH - v * v);
export const outcome = (v) => { const a = axis(v); return a < 0 ? "away" : 2 * a - LAUNCH < 1 ? "hit" : "orbit"; };
/* Орбитаның ең алыс нүктесі мен периоды (минутпен) */
export const farthest = (v) => (axis(v) < 0 ? Infinity : Math.max(LAUNCH, 2 * axis(v) - LAUNCH));
export const lap = (v, p) => 2 * Math.PI * axis(v) ** 1.5 * Math.sqrt(p.radius * 1000 / p.g) / 60;

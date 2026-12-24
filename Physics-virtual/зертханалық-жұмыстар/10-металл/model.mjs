/* Металдағы ток, кедергінің температураға тәуелділігі, асқынөткізгіштік */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ROOM = 20;
export const METALS = { copper: { name: "Мыс", alpha: 0.0043 }, constantan: { name: "Константан", alpha: 0.00002 } };
/* R = R₀(1 + αt), R₀ – 0 °C-тағы кедергі, t – °C */
export const resist = (R0, alpha, t) => R0 * (1 + alpha * t), relax = (v, goal, dt, tau) => goal + (v - goal) * Math.exp(-dt / tau);
/* Толмен–Стюарт: барабан кенет тоқтағанда электрондар инерциямен біраз жүреді; ток электрон қозғалысына қарсы */
export const DRAG = 0.55, inertia = (w, dt) => relax(w, 0, dt, DRAG), kick = (slip) => -slip;
/* Асқынөткізгіш керамика: К, Ом */
export const TC = 92, NITROGEN = 77, WARM = 293, ceramic = (T) => (T <= TC ? 0 : 0.004 + 0.00006 * (T - TC)), floats = (T) => T <= TC;
export const cool = (T, bath, dt) => (bath > 0 ? relax(T, NITROGEN - 1, dt, 2.2) : relax(T, WARM, dt, 28));

/* Мұздағы шана: x — жолы, v — жылдамдығы, f — арқанның тарту күші. Мұздың үйкелісі ескерілмейді, қардікі 1 Н/кг. */
export const SLED = 20, PLATE = 10, M_MAX = 80, F_MAX = 60, V_MAX = 15, GROUND = { ice: { name: "Мұз", rub: 0 }, snow: { name: "Қар", rub: 1 } };
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* Әрекет ететін үйкеліс күші: тұрған шанада тарту күшінен аспайды */
export const drag = (v, f, m, rub) => (Math.abs(v) > 1e-9 ? rub * m : Math.min(rub * m, f));
export const accel = (v, f, m, rub) => (f - drag(v, f, m, rub)) / m;
/* dt қадамы. Үйкеліс тоқтатады, бірақ кері айдамайды */
export function step({ x, v }, dt, f, m, rub = 0) { const a = accel(v, f, m, rub), next = v + a * dt; if (next < 0) { const t = -v / a; return step({ x: x + v * t / 2, v: 0 }, dt - t, f, m, rub); } if (next > V_MAX) return { x: x + V_MAX * dt, v: V_MAX }; return { x: x + v * dt + a * dt * dt / 2, v: next }; }

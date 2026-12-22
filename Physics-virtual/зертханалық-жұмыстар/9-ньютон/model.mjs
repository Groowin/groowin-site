/* Мұздағы шана: оқушының қолы — күштің өзі. Мұздың үйкелісі ескерілмейді, қардікі 1 Н/кг. */
export const SLED = 20, BOX = 20, F_STEP = 20, F_MAX = 60, V_MAX = 9, REACH = 1.5, STRETCH = 0.42, SHOVE = 4;
export const GROUND = { sand: 4, snow: 1, ice: 0 };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* Арқан ұшының шанадан қашықтығы → күш (20 Н-нан қадам); both — артқа да тартуға болады */
export const rope = (x, both) => { const n = Math.round((Math.abs(x) - REACH) / STRETCH), f = clamp(n, 0, F_MAX / F_STEP) * F_STEP; return x < 0 ? (both ? -f || 0 : 0) : f; };
export const handAt = (f) => (f < 0 ? -1 : 1) * (REACH + Math.abs(f) / F_STEP * STRETCH);
export const accel = (f, m) => f / m;
/* Тұрақты күшпен dt қадам. Үйкеліс тоқтатады, бірақ кері айдамайды. */
export function step({ x, v }, dt, f, m, ground = 0) {
  const rub = ground * m, dir = v ? Math.sign(v) : Math.sign(f), net = f - dir * rub; if (!v && Math.abs(f) <= rub) return { x, v: 0 };
  const a = net / m, next = v + a * dt; if (v && next * v < 0) { const t = -v / a; return step({ x: x + v * t / 2, v: 0 }, dt - t, f, m, ground); } if (Math.abs(next) > V_MAX) return { x: x + v * dt, v: Math.sign(next) * V_MAX }; return { x: x + v * dt + a * dt * dt / 2, v: next };
}
/* Шана үстіндегі қорап: үйкеліс оны тек баяу ілестіреді */
export const CLING = 3, SLIP = 0.8;
export const ride = (b, sledV, dt) => { const v = b.v + clamp(sledV - b.v, -CLING * dt, CLING * dt); return { x: b.x + v * dt, v }; };
/* Екі конькиші: бірдей күш, жылдамдық массаға кері */
export const partner = (m1, v1, v2) => m1 * v1 / v2;
export const near = (v, target, gap = 1e-6) => Math.abs(v - target) <= gap;

/* Балқу және қатаю: зат алған жылу (Дж) бойынша температура мен еріген бөлік. SI, температура °C */
export const OVEN = 1000, ROOM = 20, MASS = 0.2;
/* solid, liquid — меншікті жылу сыйымдылық, fuse — меншікті балқу жылуы, dense — тығыздық, кг/дм³ */
export const MATTER = {
  ice: { from: -20, melt: 0, solid: 2100, liquid: 4200, fuse: 340000, dense: 0.9 },
  tin: { from: ROOM, melt: 232, solid: 230, liquid: 250, fuse: 59000, dense: 7.3 },
  aluminium: { from: ROOM, melt: 660, solid: 920, liquid: 1080, fuse: 390000, dense: 2.7 },
  iron: { from: ROOM, melt: 1535, solid: 460, liquid: 820, fuse: 270000, dense: 7.8 },
};
/* Балқуға дейінгі жылу және балқытатын жылу */
export const warmUp = (k, m = MASS) => MATTER[k].solid * m * (MATTER[k].melt - MATTER[k].from);
export const fusion = (k, m = MASS) => MATTER[k].fuse * m;
/* q — бастапқы күйден бері алынған жылу; t — температура, part — еріген бөлігі 0…1 */
export function stateAt(k, q, m = MASS) {
  const s = MATTER[k], a = warmUp(k, m), b = fusion(k, m);
  if (q <= a) return { t: s.from + q / (s.solid * m), part: 0 };
  if (q <= a + b) return { t: s.melt, part: (q - a) / b };
  return { t: s.melt + (q - a - b) / (s.liquid * m), part: 1 };
}
export function heatAt(k, t, m = MASS) { const s = MATTER[k]; return t <= s.melt ? s.solid * m * (t - s.from) : warmUp(k, m) + fusion(k, m) + s.liquid * m * (t - s.melt); }
/* Ауада суу: бөлмемен температура айырмасына пропорционал. h — Вт/°C */
export const cooled = (k, q, dt, h) => Math.max(0, q - h * (stateAt(k, q).t - ROOM) * dt);
export const comma = (v, n = 1) => String(Math.round(v * 10 ** n) / 10 ** n).replace(".", ",").replace("-", "−");
export const isNear = (v, r, e = 0.005) => Math.abs(v - r) <= Math.abs(r) * e;

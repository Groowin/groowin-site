/* Жылу мөлшері: Q = c·m·Δt, отын: Q = q·m. SI бірліктері, температура °C */
export const START = 20, BOIL = 100, POWER = 2000, C = { water: 4200, oil: 2000 }, METALS = { aluminium: 920, iron: 460, copper: 380 };
export const heatFor = (c, m, dt) => c * m * dt;
/* Екі пеш бірдей қуат береді; судың температурасы 100 °C-тан аспайды */
export const heated = (t, c, m, sec, top = BOIL) => Math.min(top, t + POWER * sec / (c * m));
/* Калориметр: 200 г су мен 100 °C-қа қызған 260 г темір */
export const CUP_WATER = 0.2, PIECE = 0.26;
export const settled = (c) => (C.water * CUP_WATER * START + c * PIECE * BOIL) / (C.water * CUP_WATER + c * PIECE);
/* k — жылу алмасу жылдамдығы, 1/с */
export function share([metal, water], c, dt, k = 0.9) { const a = c * PIECE, b = C.water * CUP_WATER, end = (a * metal + b * water) / (a + b), f = Math.exp(-k * dt); return [end + (metal - end) * f, end + (water - end) * f]; }
export const specific = (q, m, dt) => q / (m * dt);
/* Отын: меншікті жану жылуы, Дж/кг. Қазанға жылудың 15 %-ы жетеді */
export const FUELS = { wood: 1e7, peat: 1.4e7, coal: 2.7e7 }, PORTION = 0.1, KETTLE = 2, USEFUL = 0.15;
export const burnt = (q, m = PORTION) => q * m;
export const kettleEnd = (q) => Math.min(BOIL, START + burnt(q) * USEFUL / (C.water * KETTLE));
/* Су деңгейі: 1 кг = 1000 см³, радиусы r (дм) ыдыста (дм) */
export const level = (kg, r) => kg / (Math.PI * r * r);
export const comma = (v, n = 1) => String(Math.round(v * 10 ** n) / 10 ** n).replace(".", ",").replace("-", "−");
export const isNear = (v, r, e = 0.005) => Math.abs(v - r) <= Math.abs(r) * e;

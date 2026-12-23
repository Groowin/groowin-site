/* Жылу мөлшері: Q = c·m·Δt, жылу балансы, отын Q = q·m, ПӘК. SI бірліктері, температура °C */
export const START = 20, BOIL = 100, SPEED = 12, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const STUFF = { water: { c: 4200, dense: 1 }, milk: { c: 3900, dense: 1.03 }, oil: { c: 1900, dense: 0.92 } }, METALS = { aluminium: { c: 920, dense: 2.7 }, iron: { c: 460, dense: 7.8 }, copper: { c: 390, dense: 8.9 } };
export const heatFor = (c, m, dt) => c * m * dt;
export const warmer = (t, c, m, power, sec) => t + power * sec / (c * m);
/* Калориметр: 200 г су мен 260 г металл. Жылу екеуінің арасында ғана алмасады */
export const CUP_WATER = 0.2, PIECE = 0.26;
export function share([metal, water], c, dt, k = 0.9) { const a = c * PIECE, b = STUFF.water.c * CUP_WATER, end = (a * metal + b * water) / (a + b), f = Math.exp(-k * dt); return [end + (metal - end) * f, end + (water - end) * f]; }
/* Металл берген жылу суға кетті: c = c_су·m_су·Δt_су / (m·Δt) */
export const measured = (from, waterFrom, now) => (from - now < 1 ? 0 : STUFF.water.c * CUP_WATER * (now - waterFrom) / (PIECE * (from - now)));
export const near = (t, around, dt, k) => around + (t - around) * Math.exp(-k * dt);
/* Отын: меншікті жану жылуы, Дж/кг. Ашық отта жылудың 15 %-ы ғана қазанға жетеді */
export const FUELS = { wood: 1e7, peat: 1.4e7, coal: 2.7e7 }, KETTLE = 5, OPEN_FIRE = 0.15, BURN_TIME = 9;
export const burnt = (q, m) => q * m;
/* Газ плитасы: q = 44 МДж/кг. Жел мен бу жылудың көбін алып кетеді */
export const GAS = 4.4e7, POT = 1, useful = (screen, lid) => 0.18 + (screen ? 0.17 : 0) + (lid ? 0.1 : 0);
export const rise = (heat, c, m) => heat / (c * m);

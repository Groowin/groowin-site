/* Булану, қайнау, ылғалдылық. Қысым кПа, температура °C, тығыздық г/м³ */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* Қаныққан су буының қысымы (Антуан теңдеуі) және кері есебі: берілген қысымда қандай температурада қайнайды не шық түседі */
const A = 8.07131, B = 1730.63, C = 233.426, MMHG = 0.133322;
export const satP = (t) => MMHG * 10 ** (A - B / (C + t));
export const satT = (p) => B / (A - Math.log10(p / MMHG)) - C;
export const satRho = (t) => satP(t) * 1e6 / (461.5 * (t + 273.15));
export const PLACES = { sea: 101.3, peak: 42, pot: 200 };
/* Булану: 1 с ішінде бір шаршы метрден кететін масса, г. Су бетіне жақын ауаның ылғалдылығы 50 % */
export const LIQUIDS = { water: { rate: 1, L: 2.3e6 }, spirit: { rate: 5, L: 0.9e6 }, oil: { rate: 0, L: 0 }, ether: { rate: 0, L: 0.4e6 } };
export const AREA = { wide: 0.0177, narrow: 0.0044 }, SPEED = 360, START_G = 100;
export const loss = (kind, t, wind, area) => LIQUIDS[kind].rate * (0.0887 + 0.0782 * wind) * Math.max(0, satP(t) - satP(20) / 2) * area * 1000 / 2400;
/* Қыздыру: қайнау нүктесіне жеткенде температура тоқтайды */
export const HEAT_RATE = 8;
export const warmTo = (t, p, on, dt) => { const top = satT(p); if (t > top) return Math.max(top, t - 30 * dt); return on ? Math.min(top, t + HEAT_RATE * dt) : t + (20 - t) * (1 - Math.exp(-0.03 * dt)); };
/* Айдау: берілген жылудың бәрі булануға кетеді, конденсацияда дәл сондай жылу салқын суға өтеді */
export const FLOW = 20000, BATH = 2, vapour = (kind, q) => q / LIQUIDS[kind].L, bathWarm = (q) => q / (4200 * BATH);
/* Монша: сіңетін бу қаныққан мәннен аспайды, артығы тұманға айналады */
export const LADLE = 8;
export const humidity = (rho, t) => clamp(rho / satRho(t), 0, 1), fog = (rho, t) => Math.max(0, rho - satRho(t));
/* Психрометр: ылғал термометр көрсетуі */
export function wetBulb(t, phi) { const e = satP(t) * phi; let a = -20, b = t; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (satP(m) - 0.0671 * (t - m) > e) b = m; else a = m; } return (a + b) / 2; }
export const ROOM = 22, dewPoint = (phi, t = ROOM) => satT(satP(t) * phi);
export const chill = (t, ice, dt) => (ice > 0 ? { t: Math.max(1, t - 1.6 * dt), ice: Math.max(0, ice - 1.6 * dt) } : { t: t + (ROOM - t) * (1 - Math.exp(-0.02 * dt)), ice: 0 });

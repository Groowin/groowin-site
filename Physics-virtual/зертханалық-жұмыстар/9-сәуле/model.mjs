/* Жылулық сәулелену, Планк гипотезасы, спектрлер */
import { cieRgb } from "../ортақ/spectrum.mjs";
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), H = 6.626e-34, LIGHT = 2.998e8, KB = 1.381e-23, EV = 1.602e-19, SIGMA = 5.67e-8, WIEN = 2.898e6;
/* λmax – нм, қуат – кВт/м² */
export const peak = (T) => WIEN / T, power = (T) => SIGMA * T ** 4 / 1000;
const planck = (nm, T) => (560 / nm) ** 5 / (Math.exp(H * LIGHT / (nm * 1e-9 * KB * T)) - 1);
/* Қызған дененің түсі: сызықтық RGB, ең жарық құраушысы 1 */
export const heatTone = (T) => { const c = [0, 0, 0]; for (let l = 390; l <= 740; l += 10) { const p = planck(l, T), q = cieRgb(l); for (let i = 0; i < 3; i++) c[i] += q[i] * p; } const top = Math.max(...c, 1e-300); return c.map((v) => Math.max(0, v / top)); };
/* Көзге көріну дәрежесі: 750 К-ге дейін қараңғы, 1500 К-де толық жарық */
export const shine = (T) => clamp((T - 750) / 750, 0, 1) ** 1.3;
/* Темірдің температурасы пеш пен ауаның арасында жылжиды; қызғанда сәулеленіп тез салқындайды */
export const ROOM = 300, FIRE = 1600, warm = (T, inside, dt) => clamp(T + ((FIRE - T) * inside * 0.55 - (1 - inside) * ((T - ROOM) * 0.045 + 26 * ((T / 1000) ** 4 - (ROOM / 1000) ** 4))) * dt, ROOM, FIRE);
/* Квант: E = hν = hc/λ, эВ */
export const quantum = (nm) => H * LIGHT / (nm * 1e-9) / EV, STORE = 12, parts = (nm) => Math.floor(STORE / quantum(nm) + 1e-9), rest = (nm) => STORE - parts(nm) * quantum(nm);
/* Газдардың негізгі сызықтары, нм (көрінетін аймақ) */
export const GASES = { hydrogen: { name: "Сутек", lines: [656, 486, 434, 410], glow: [1, 0.35, 0.55] }, helium: { name: "Гелий", lines: [668, 588, 502, 492, 471, 447], glow: [1, 0.72, 0.5] }, sodium: { name: "Натрий", lines: [589], glow: [1, 0.6, 0.05] }, mercury: { name: "Сынап", lines: [579, 577, 546, 436, 405], glow: [0.55, 0.8, 1] } };
export const nearLine = (gas, nm, reach = 5) => GASES[gas].lines.reduce((best, l) => (Math.abs(l - nm) <= reach && (best === null || Math.abs(l - nm) < Math.abs(best - nm)) ? l : best), null);

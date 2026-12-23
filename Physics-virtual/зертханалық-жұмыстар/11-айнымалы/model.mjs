/* Айнымалы ток тізбегі */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2;
/* Желі: амплитудасы 311 В, әсерлік мәні 220 В */
export const U_MAX = 311, effective = (max) => max / Math.SQRT2, heat = (u, full = 220) => (u / full) ** 2;
/* Лабораториялық көз: 12 В; шам 12 Ом, катушка 0,1 Гн, конденсатор 100 мкФ */
export const U = 12, R = 12, L = 0.1, C = 100;
export const coilX = (f, l = L) => TAU * f * l, capX = (f, c = C) => (f > 0 ? 1e6 / (TAU * f * c) : Infinity);
export const impedance = (xl, xc, r = R) => Math.hypot(r, xl - xc), current = (xl, xc, r = R) => (Number.isFinite(xc) ? U / impedance(xl, xc, r) : 0);
export const resonant = (c = C, l = L) => 1 / (TAU * Math.sqrt(l * c * 1e-6));
/* Ток кернеуден қаншаға озады, рад */
export const LEAD = { r: 0, l: -Math.PI / 2, c: Math.PI / 2 };
export const moment = (kind, a) => { const u = Math.sin(a), i = Math.sin(a + LEAD[kind]); return { u, i, p: u * i }; }, active = (kind) => U * U / R * Math.cos(LEAD[kind]);
/* Шамның көзге көрінетін жарықтығы, 0…1 */
export const shine = (i) => clamp(Math.abs(i), 0, 1.35) ** 1.5;
/* Ауа саңылауы сыйымдылыққа кері пропорционал */
export const GAP = 16.5, gapOf = (c) => GAP / c, capOf = (gap) => clamp(GAP / gap, 30, 300);

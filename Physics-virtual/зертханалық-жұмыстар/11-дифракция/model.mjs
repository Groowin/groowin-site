/* Дифракция, дифракциялық тор, поляризация */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), RAD = Math.PI / 180, LASER = { red: 650, green: 530, violet: 420 };
/* Бір саңылау: a – мм, L – м, λ – нм, x – мм */
export const sinc2 = (u) => (Math.abs(u) < 1e-6 ? 1 : (Math.sin(Math.PI * u) / (Math.PI * u)) ** 2), slit = (x, nm, a, L) => sinc2(x * a / (nm * L / 1000)), middle = (nm, a, L) => 2 * nm * L / a / 1000;
/* Тор: 1 мм-дегі штрих саны lines → d = 1/lines; d·sin φ = kλ; жоқ болса null */
export const period = (lines) => 1000 / lines, order = (k, nm, lines) => { const s = k * nm * lines / 1e6; return Math.abs(s) >= 1 ? null : Math.asin(s) / RAD; }, highest = (nm, lines) => Math.floor(1e6 / (nm * lines) - 1e-9);
/* Малюс: табиғи жарық бірінші пластинадан кейін екі есе әлсірейді */
export const malus = (deg) => Math.cos(deg * RAD) ** 2, chain = (angles) => angles.slice(1).reduce((v, a, i) => v * malus(a - angles[i]), 0.5);
/* Шағылу: су беті, n = 1,33; Rs, Rp – көлденең және тік құраушылар */
export const WATER_N = 1.33, brewster = Math.atan(WATER_N) / RAD, mirror = (deg) => { const a = deg * RAD, b = Math.asin(Math.sin(a) / WATER_N), c = Math.cos(a), k = Math.cos(b); return { s: ((c - WATER_N * k) / (c + WATER_N * k)) ** 2, p: ((WATER_N * c - k) / (WATER_N * c + k)) ** 2 }; };
/* Көзілдіріктен өтетін жылт: осі тік болғанда (0°) тек p, көлденең болса (90°) тек s */
export const glare = (deg, axis) => { const r = mirror(deg); return 0.5 * (r.s * Math.sin(axis * RAD) ** 2 + r.p * Math.cos(axis * RAD) ** 2); };

/* Беттік керілу, капиллярлық. SI бірліктері */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), G = 9.8;
/* s – беттік керілу, Н/м; rho – тығыздық; wet – жұғу бұрышының косинусы */
export const FLUIDS = { water: { s: 0.073, rho: 1000, wet: 1 }, soap: { s: 0.025, rho: 1000, wet: 1 }, spirit: { s: 0.022, rho: 790, wet: 1 }, mercury: { s: 0.48, rho: 13600, wet: -0.77 } };
/* 1. Қыстырғыш: сымының ұзындығы 10 см, бет оны екі жағынан ұстайды */
export const WIRE = 0.1, hold = (kind) => 2 * FLUIDS[kind].s * WIRE, floats = (kind, grams) => grams / 1000 * G <= hold(kind);
/* 2. Жақтаудағы сабын қабығы: екі беті бар */
export const film = (width) => 2 * FLUIDS.soap.s * width, FILM_MAX = 0.085;
/* 3. Тамшы: мойнын ұстап тұрған күш 2πrσ оның салмағына жеткенде үзіледі */
export const dropMass = (kind, r) => 2 * Math.PI * r * FLUIDS[kind].s / G, dropR = (kind, m) => Math.cbrt(3 * m / (4 * Math.PI * FLUIDS[kind].rho));
/* 4. Капилляр: h = 2σcosθ/(ρgr) */
export const rise = (kind, r) => 2 * FLUIDS[kind].s * FLUIDS[kind].wet / (FLUIDS[kind].rho * G * r);
/* 5. Екі көпіршік: артық қысым 4σ/r, ауа қысымы жоғарыдан төменге ағады */
export const extra = (r) => 4 * FLUIDS.soap.s / r, LEAST = 0.006, ball = (r) => 4 / 3 * Math.PI * r ** 3;
export function trade(a, b, open, dt) {
  if (!open || Math.abs(a - b) < 1e-6 || Math.min(a, b) <= LEAST) return [a, b];
  const flow = 1.1e-6 * (extra(a) - extra(b)) * open * dt, sum = ball(a) + ball(b), va = clamp(ball(a) - flow, ball(LEAST), sum - ball(LEAST)), back = (v) => Math.cbrt(3 * v / (4 * Math.PI)); return [back(va), back(sum - va)];
}

/* Архимед күшінің есебі. Ұзындық — дм, көлем — дм³ (1 дм³ = 1000 см³), масса — кг, күш — Н. */
export const G = 9.8;
/* Тығыздықтар: 7-сынып оқулығындағы кестелер, кг/дм³ */
export const LIQUID = { water: 1, glycerin: 1.26 };
export const DENSITY = { concrete: 2.3, steel: 7.8, granite: 2.6, birch: 0.7, ice: 0.9 };
export const SHIP = { mass: 2, area: 10, line: 0.8, height: 0.95, cargo: 1 };

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const weight = (mass) => mass * G;
/* y — дененің ортасы, су беті y = 0 */
export const sunkShare = (y, height) => clamp((height / 2 - y) / height, 0, 1);
export const lift = (rho, volume) => rho * G * volume;
export const hangingForce = (mass, rho, sunkVolume) => Math.max(0, weight(mass) - lift(rho, sunkVolume));
export const verdict = (mass, volume, rho) => { const d = mass - rho * volume; return Math.abs(d) < 1e-6 ? "hover" : d > 0 ? "sink" : "rise"; };
export const draft = (mass, area, rho) => mass / (rho * area);
export function shipState(count, rho = LIQUID.water, s = SHIP) {
  const mass = s.mass + count * s.cargo, d = draft(mass, s.area, rho);
  return { mass, draft: d, state: d > s.height ? "sunk" : d > s.line + 1e-9 ? "over" : Math.abs(d - s.line) < 1e-9 ? "full" : "light" };
}
/* Босатылған дененің бір уақыт адымы (қосылған масса мен су кедергісі ескерілген) */
export function moveBody({ y, v }, { mass, volume, height, rho, floor }, dt) {
  const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
  for (let i = 0; i < n; i++) {
    const share = sunkShare(y, height), force = lift(rho, volume * share) - weight(mass) - share * rho * (2.2 * v * Math.abs(v) + 2.4 * v) * 2;
    v += force / (mass + 0.5 * rho * volume * share) * h; y += v * h;
    if (y < floor + height / 2) { y = floor + height / 2; v = v < -0.8 ? -v * 0.15 : 0; }
  }
  return { y, v };
}
export const near = (value, target, tolerance) => Number.isFinite(value) && Math.abs(value - target) <= tolerance + 1e-9;

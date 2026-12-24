/* Архимед күші. Тығыздық — кг/дм³, көлем — дм³, масса — кг, күш — Н, ұзындық — дм */
export const G = 9.8, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const LIQUIDS = { kerosene: { name: "Керосин", rho: 0.8, color: "#d9c47a", opacity: 0.4 }, water: { name: "Су", rho: 1, color: "#3f9fc4", opacity: 0.42 }, glycerin: { name: "Глицерин", rho: 1.26, color: "#a9c7b4", opacity: 0.5 } };
export const BODIES = { wood: { name: "Ағаш", rho: 0.7 }, ice: { name: "Мұз", rho: 0.9 }, steel: { name: "Болат", rho: 7.8 }, ball: { name: "Қуыс шар", rho: 1 } };
export const METAL = 2.7, TALL = 1;
export const lift = (rho, volume) => rho * G * volume;
/* depth — цилиндр түбінің су бетінен тереңдігі, дм; цилиндр биіктігі 1 дм */
export const sunkVolume = (volume, depth) => volume * clamp(depth / TALL, 0, 1);
export const sunkShare = (y, height) => clamp((height / 2 - y) / height, 0, 1);
export const verdict = (mass, volume, rho) => { const d = mass / volume - rho; return Math.abs(d) < 0.005 ? "hover" : d > 0 ? "sink" : "rise"; };
/* Босатылған дене: y — ортасы, су беті y = 0. Қосылған масса мен су кедергісі ескерілген */
export function moveBody({ y, v }, { mass, volume, height, rho, floor }, dt) {
  const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
  for (let i = 0; i < n; i++) { const share = sunkShare(y, height), force = lift(rho, volume * share) - mass * G - share * rho * (2.2 * v * Math.abs(v) + 2.4 * v) * 2; v += force / (mass + 0.5 * rho * volume * share) * h; y += v * h; if (y < floor + height / 2) { y = floor + height / 2; v = v < -0.8 ? -v * 0.15 : 0; } }
  return { y, v };
}
/* Кеме: масса — мың тонна, ауданы 1000 м², шөгуі — м */
export const SHIP = { mass: 2, line: 8, side: 9.5, max: 8 }, SEAS = { sea: { name: "Теңіз суы", rho: 1.03 }, river: { name: "Өзен суы", rho: 1 } };
export const draft = (cargo, rho) => (SHIP.mass + cargo) / rho;
export const shipState = (cargo, rho) => { const d = draft(cargo, rho); return d > SHIP.side ? "sunk" : d > SHIP.line + 0.01 ? "over" : "safe"; };
/* Әуе шары: көлемі 2000 м³, сырты 20 °C ауа */
export const BALLOON = { volume: 2000, shell: 300, air: 1.2, top: 60 };
export const hotDensity = (t) => BALLOON.air * 293 / (273 + t);
export const balloonMass = (t, cargo) => BALLOON.shell + cargo + hotDensity(t) * BALLOON.volume;
export const balloonLift = () => BALLOON.air * G * BALLOON.volume;
export function soar({ y, v }, t, cargo, dt) { const m = balloonMass(t, cargo), a = (balloonLift() - m * G) / m, next = clamp(v + (a - v * 0.12) * dt, -8, 8), to = clamp(y + next * dt, 0, BALLOON.top); return { y: to, v: to <= 0 || to >= BALLOON.top ? 0 : next }; }

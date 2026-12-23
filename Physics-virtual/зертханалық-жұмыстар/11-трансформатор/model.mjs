/* Трансформатор және электр энергиясын тасымалдау */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2;
/* U₂ = U₁·N₂/N₁. Көз тұрақты болса, ағын өзгермейді, кернеу жоқ */
export const U1 = 220, N1 = 400, second = (n2, ac = true) => (ac ? U1 * n2 / N1 : 0);
/* Екінші тәжірибе: N₁ = 500, I₁ = 4 А. Өзекше ашылса, ағынның аз бөлігі ғана жетеді */
export const BASE = 500, I1 = 4, COILS = { thick: { n: 5, name: "5 орам" }, thin: { n: 12500, name: "12 500 орам" } };
export const link = (gap) => Math.exp(-6 * gap), output = (kind) => { const k = COILS[kind].n / BASE; return { u: U1 * k, i: I1 / k }; };
export const ironHeat = (h, power, dt) => clamp(h + (power * 0.34 - h * 0.12) * dt, 0, 1);
/* Құйынды ток: бірдей өзекшені n қабатқа бөлсе, шығын n² есе азаяды */
export const ROOM = 20, eddy = (n) => 1 / n ** 2, warm = (T, n, on, dt) => { const to = ROOM + (on ? 130 * eddy(n) : 0); return to + (T - to) * Math.exp(-dt / 5); }, melt = (mass, T, dt) => clamp(mass - Math.max(0, T - ROOM + 2) * 0.0019 * dt, 0, 1);
/* Тасымалдау: 100 МВт, сымның кедергісі 0,05 Ом/км */
export const POWER = 100, OHM_KM = 0.05, line = (kv, km) => { const i = POWER * 1000 / kv, r = OHM_KM * km, loss = Math.min(POWER, i * i * r / 1e6); return { i, r, loss, share: 1 - loss / POWER }; };

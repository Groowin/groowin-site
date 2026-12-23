/* Фотоэффект, фотондар */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), HC = 1239.84, MASS_EV = 511e3, C = 2.998e8;
/* Шығу жұмысы, эВ */
export const METALS = { cesium: { name: "Цезий", work: 2.1 }, zinc: { name: "Мырыш", work: 4.3 }, platinum: { name: "Платина", work: 5.6 } };
export const photon = (nm) => HC / nm, border = (metal) => HC / METALS[metal].work, kinetic = (nm, metal) => photon(nm) - METALS[metal].work;
/* Электронның жылдамдығы, км/с */
export const speed = (ev) => (ev <= 0 ? 0 : C * Math.sqrt(2 * ev / MASS_EV) / 1000);
/* Электроскоп: q – заряд (-1…1). Ультракүлгін теріс зарядталған мырыштан электрон шығарады */
export const leak = (q, nm, on, dt) => (on && q < 0 && kinetic(nm, "zinc") > 0 ? Math.min(0, q + 0.22 * dt) : q);
/* Вакуум түтігі: U > 0 – үдететін, U < 0 – тежейтін; I – мкА, light 0…1 */
export const STOP = (nm, metal) => Math.max(0, kinetic(nm, metal)), current = (nm, metal, light, U) => { const K = kinetic(nm, metal); if (K <= 0 || light <= 0) return 0; const share = U >= 0 ? 0.55 + 0.45 * Math.min(1, U / 3) : 0.55 * Math.max(0, 1 + U / K) ** 1.5; return 20 * light * share; };
/* Күн панелі: кремнийдің тыйым салынған аймағы 1,12 эВ */
export const GAP = 1.12, pairs = (nm) => photon(nm) > GAP;
/* Комптон шашырауы: λ, Δλ – пм */
export const COMPTON = 2.426, shift = (deg) => COMPTON * (1 - Math.cos(deg * Math.PI / 180)), scatter = (pm, deg) => { const out = pm + shift(deg), e0 = 1239.84 / pm, e1 = 1239.84 / out, a = deg * Math.PI / 180, p0 = e0, p1 = e1; return { pm: out, e0, e1, kick: e0 - e1, angle: -Math.atan2(p1 * Math.sin(a), p0 - p1 * Math.cos(a)) * 180 / Math.PI }; };

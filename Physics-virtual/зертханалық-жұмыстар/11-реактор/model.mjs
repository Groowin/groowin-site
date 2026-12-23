/* Байланыс энергиясы, бөліну, тізбекті реакция, синтез. Масса – м.а.б., энергия – МэВ */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), MP = 1.007276, MN = 1.008665, ME = 0.00054858, MEV = 931.494;
/* Атом массалары, м.а.б.; ядро массасы – электрондарсыз */
export const NUCLEI = { helium: ["гелий-4", "He", 2, 4, 4.002602], iron: ["темір-56", "Fe", 26, 56, 55.934936], uranium: ["уран-235", "U", 92, 235, 235.04393] };
export const nucleusMass = (k) => { const [, , Z, , m] = NUCLEI[k]; return m - Z * ME; }, partsMass = (k) => { const [, , Z, A] = NUCLEI[k]; return Z * MP + (A - Z) * MN; }, defect = (k) => partsMass(k) - nucleusMass(k), binding = (k) => defect(k) * MEV, perNucleon = (k) => binding(k) / NUCLEI[k][3];
/* Бөліну: n + U-235 → Ba-141 + Kr-92 + 3n */
export const SPLIT = { fuel: [92, 235], big: [56, 141], small: [36, 92], free: 3, energy: 200 };
/* Реактор: таяқша тереңдігі 0–1; k > 1 болса қуат өседі */
export const factor = (depth) => 1.05 - 0.1 * depth, P_MIN = 0.02, nextPower = (p, k, dt) => Math.max(P_MIN, p * Math.exp((k - 1) * 9 * dt));
/* Синтез: температура – млн °C */
export const FUSION = 17.6, fuseChance = (T) => { const u = clamp((T - 40) / 90, 0, 1); return u * u * (3 - 2 * u); };

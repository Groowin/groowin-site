/* Рентген сәулелері */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), HC = 1239.84, turnRad = Math.PI / 180;
/* Түтік: U – кВ; тежелу сәулесінің ең қысқа толқыны, пм */
export const shortest = (kV) => HC / kV, output = (kV, heat) => heat * (kV / 120) ** 2;
/* Жарты қабат, мм: сәуле екі есе азаятын қалыңдық (фотон энергиясы 30, 60, 100 кэВ) */
export const SOFTNESS = { soft: 30, medium: 60, hard: 100 };
export const HALF = { water: { name: "Су, дене", soft: 18, medium: 34, hard: 41 }, aluminium: { name: "Алюминий", soft: 2.3, medium: 9.2, hard: 15 }, iron: { name: "Темір", soft: 0.108, medium: 0.73, hard: 2.4 }, lead: { name: "Қорғасын", soft: 0.02, medium: 0.12, hard: 0.11 } };
export const passed = (mat, mm, energy = "medium") => 2 ** (-Math.max(0, mm) / HALF[mat][energy]);
/* Вульф–Брэгг: 2d sin θ = kλ; пм */
export const CRYSTALS = { salt: { name: "Ас тұзы", d: 282 }, sylvite: { name: "Калий хлориді", d: 315 } }, LINES = { copper: { name: "Мыс, 154 пм", l: 154 }, moly: { name: "Молибден, 71 пм", l: 71 } }, SWING = [5, 45];
export const braggs = (d, l) => Array.from({ length: 9 }, (_, i) => (i + 1) * l / 2 / d).filter((s) => s < 1).map((s) => Math.asin(s) / turnRad).filter((a) => a >= SWING[0] && a <= SWING[1]);
export const bragg = (deg, d, l) => Math.min(1, braggs(d, l).reduce((sum, a, i) => sum + Math.exp(-(((deg - a) / 0.7) ** 2)) / (1 + 0.35 * i), 0)), order = (deg, d, l) => { const list = braggs(d, l), i = list.findIndex((a) => Math.abs(a - deg) < 0.8); return i < 0 ? 0 : i + 1; };

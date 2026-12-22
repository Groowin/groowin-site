/* Қысым: күш — Н, аудан — дм² (1 дм² = 0,01 м²), қысым — Па */
export const BLOCK = 180, POSES = [[3, 1, 2], [3, 2, 1], [2, 3, 1]], NEST = { load: 1200, deep: 6, safe: 2000 };
export const BEASTS = { camel: { name: "Түйе", force: 6000, cells: 20 }, horse: { name: "Жылқы", force: 5000, cells: 5 } };
export const pressure = (force, cells) => force * 100 / cells;
export const perCell = (force, cells) => force / cells;
/* Іздің тереңдігі, см: қысым артқан сайын тереңдейді, бірақ құм нығыздалғандықтан баяулай береді */
export const sinkDepth = (p) => 1.4 * Math.sqrt(p / 1000);
export const footArea = ([w, , d]) => w * d;
/* Қазық: күш Н, ауданы см²; тақыр 2 МПа-дан бастап ойылады */
export const PEG = { flat: 20, sharp: 0.1, push: 200, clay: 2e6 };
export const pegPressure = (force, cm2) => force * 10000 / cm2;
export const nestHolds = (length) => pressure(NEST.load, length * NEST.deep) <= NEST.safe;
export const closeTo = (a, b, d = 1e-6) => Math.abs(a - b) <= d;
/* Құм бетінің биіктігі: басылған жері төмен, шеті сәл көтеріңкі. print: { x, z, w, d } не { x, z, r }; cone — үшкір қазықтың көлбеуі; sink — бірлікпен */
export function sandHeight(x, z, prints) {
  let low = 0, rim = 0; for (const p of prints) { if (!p.sink) continue; if (p.cone) { const far = Math.hypot(x - p.x, z - p.z); if (far < p.r) low = Math.max(low, p.sink - far * p.cone); else if (far < p.r + 0.35) rim = Math.max(rim, Math.sin((far - p.r) / 0.35 * Math.PI) * Math.min(0.09, p.sink * 0.1)); continue; } const out = p.r ? Math.hypot(x - p.x, z - p.z) - p.r : Math.max(Math.abs(x - p.x) - p.w / 2, Math.abs(z - p.z) - p.d / 2); if (out <= 0) low = Math.max(low, p.sink); else if (out < 0.35) rim = Math.max(rim, Math.sin(out / 0.35 * Math.PI) * p.sink * 0.22); } return low ? -low : rim;
}
export const grouped = (v) => Math.round(v) < 10000 ? String(Math.round(v)) : String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, "\u00a0");
export const nearNumber = (v, right) => Math.abs(v - right) <= Math.abs(right) * 0.005;

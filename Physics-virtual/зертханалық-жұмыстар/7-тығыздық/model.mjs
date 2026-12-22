/* Масса (г), көлем (см³), тығыздық (г/см³). Барлық сан осы жерден алынады. */
export const DENSITY = { алтын: 19.3, мыс: 8.9, темір: 7.8, пирит: 5, базальт: 3, алюминий: 2.7, кварц: 2.6, "тұзды су": 1.2, қарағай: 0.5 };
const body = (name, volume) => ({ name, volume, mass: Math.round(DENSITY[name] * volume * 10) / 10 });
export const BLOCK = { ...body("базальт", 5 * 4 * 2), size: [5, 4, 2] };
export const STONE = body("пирит", 30);
export const CUBES = [body("темір", 8), body("қарағай", 8)];
export const BRINE = body("тұзды су", 50);
export const GLASS = 80;
export const SAMPLES = [body("темір", 20), body("алюминий", 20), body("мыс", 10), body("алтын", 10), body("пирит", 30)];
export const WEIGHTS = [100, 50, 20, 20, 10, 5, 2, 2, 1], BIG = 5;
export const WATER = 50, FULL = 100;
export const density = (m, v) => m / v;
export const sum = (on) => on.reduce((s, i) => s + WEIGHTS[i], 0);
/* Белгілі массаны теңестіретін гірлердің нөмірлері */
export function pickWeights(mass) { const { used } = WEIGHTS.reduce((r, w, i) => (w <= r.left + 1e-9 ? { left: r.left - w, used: [...r.used, i] } : r), { left: mass, used: [] }); return used; }
/* Иіннің еңкеюі, радиан: оң сан — сол жақ ауыр */
export const tilt = (left, right) => Math.tanh((left - right) / 25) * 0.2;
export const near = (v, target) => Math.abs(v - target) < 1e-6;

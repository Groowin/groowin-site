/* Еркін түсу. Есепке ыңғайлы болу үшін Жерде g = 10 м/с² деп алынған (дәлірек мәні 9,8). */
export const TOP = 45, LOW = 5, STEP = 5;
export const WORLDS = { earth: { name: "Жер", g: 10, drag: 4 }, mars: { name: "Марс", g: 3.7, drag: 0 }, moon: { name: "Ай", g: 1.6, drag: 0 } };
export const makeDrop = (d) => ({ world: "earth", h: 45, feather: false, ...d });
export const gravity = (d) => WORLDS[d.world].g;
export const fallen = (d, t) => Math.min(d.h, gravity(d) * t * t / 2);
export const fallTime = (d) => Math.sqrt(2 * d.h / gravity(d));
export const speedAt = (d, t) => gravity(d) * t;
/* Қауырсын: ауада тез арада тұрақты 4 м/с-қа жетеді, ауасыз жерде таспен бірдей түседі */
export const featherFallen = (d, t) => { const u = WORLDS[d.world].drag, g = gravity(d); return Math.min(d.h, u ? u * u / g * Math.log(Math.cosh(g * t / u)) : g * t * t / 2); };
export const featherTime = (d) => { const u = WORLDS[d.world].drag, g = gravity(d); return u ? u / g * Math.acosh(Math.exp(d.h * g / (u * u))) : fallTime(d); };
export const endTime = (d) => (d.feather ? Math.max(fallTime(d), featherTime(d)) : fallTime(d));
/* Әр бүтін секундтағы суреті: [t, түскен жолы, жылдамдығы] */
export const seconds = (d, upTo = fallTime(d)) => Array.from({ length: Math.floor(Math.min(upTo, fallTime(d)) + 1e-6) + 1 }, (_, t) => [t, fallen(d, t), speedAt(d, t)]);
export const snapHeight = (h) => Math.min(TOP, Math.max(0, Math.round(h / STEP) * STEP));
export const near = (v, target, gap = 1e-6) => Math.abs(v - target) <= gap;

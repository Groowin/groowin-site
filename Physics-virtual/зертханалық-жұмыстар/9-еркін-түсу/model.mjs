/* Еркін түсу: ауасыз жерде h = g·t²/2. Қауырсынға ауаның кедергісі жылдамдықтың квадратына пропорционал. */
export const TOP = 40, LOW = 5, BEAT = 0.5;
export const PLACES = { air: { name: "Жер", g: 9.8, limit: 5 }, vacuum: { name: "Жер, ауасыз", g: 9.8, limit: 0 }, mars: { name: "Марс", g: 3.7, limit: 0 }, moon: { name: "Ай", g: 1.6, limit: 0 } };
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const fallTime = (g, h) => Math.sqrt(2 * h / g);
export const fallen = (g, h, t) => Math.min(h, g * t * t / 2);
export const speedAt = (g, h, t) => (t <= fallTime(g, h) ? g * t : 0);
/* limit — қауырсынның ауадағы ең үлкен жылдамдығы; 0 болса, ауа жоқ */
export const featherFallen = (g, h, t, limit) => (limit ? Math.min(h, limit * limit / g * Math.log(Math.cosh(g * t / limit))) : fallen(g, h, t));
export const featherTime = (g, h, limit) => (limit ? limit / g * Math.acosh(Math.exp(h * g / (limit * limit))) : fallTime(g, h));
export const featherSpeed = (g, h, t, limit) => (t > featherTime(g, h, limit) ? 0 : limit ? limit * Math.tanh(g * t / limit) : g * t);
/* Әр жарты секунд сайынғы биіктіктері */
export const beats = (g, h, upTo) => Array.from({ length: Math.floor(Math.min(upTo, fallTime(g, h)) / BEAT + 1e-6) + 1 }, (_, i) => h - fallen(g, h, i * BEAT));

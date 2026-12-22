/* Құрғақ үйкеліс. Ұзындық — сахна бірлігі, күш — ньютон. Тыныштық үйкелісінің ең үлкен мәні сырғанау үйкелісіне тең деп алынды. */
export const GRAV = 10, CRATE = 20, SACK = 10, STIFF = 80, ROPE_MAX = 90;
export const SURFACES = { wood: { name: "Ағаш", mu: 0.3 }, rubber: { name: "Резеңке", mu: 0.6 }, steel: { name: "Болат", mu: 0.2 }, oil: { name: "Майлы болат", mu: 0.05 }, cart: { name: "Арба", mu: 0.02 } };
export const press = (kg) => kg * GRAV;
export const friction = (surface, kg) => SURFACES[surface].mu * press(kg);
/* Қол жәшікті серіппелі динамометр арқылы тартады: күш μN-ге жеткенше жәшік орнында тұрады */
export function tow(crate, hand, limit) { const stretch = Math.min(Math.max(0, hand - crate), limit / STIFF); return { crate: Math.max(crate, hand - stretch), force: stretch * STIFF }; }
export const within = (v, a, b) => Math.min(b, Math.max(a, v));
export const same = (a, b, d = 0.006) => Math.abs(a - b) <= d;
/* Екі кедір-бұдыр бет: пішіні синустардың қосындысы, арасы ең биік бұдырлары тигенше жабылады */
const bump = (u) => 5 * Math.sin(u * 0.21) + 3.4 * Math.sin(u * 0.47 + 1) + 1.8 * Math.sin(u * 0.93 + 2);
export function contact(shift, half, film = 0) { const us = Array.from({ length: Math.round(half) + 1 }, (_, i) => -half + i * 2), low = us.map(bump), top = us.map((u) => -bump((u - shift) * 1.13 + 40)); let gap = -99, at = 0; us.forEach((u, i) => { if (Math.abs(u) < half * 0.62 && low[i] + top[i] > gap) { gap = low[i] + top[i]; at = i; } }); return { us, low, up: top.map((v, i) => Math.max(gap - v, low[i]) + film), touch: film ? null : [us[at], low[at]] }; }

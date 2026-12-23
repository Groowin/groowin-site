/* Тұтқыр сұйық: түскен шар, Стокс күші, температура, ламинарлық және турбуленттік ағын. СИ бірліктері */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const G = 9.8, STEEL = 7800, DEEP = 0.3;
export const LIQUIDS = { water: { name: "Су", rho: 1000, eta: 0.001, form: 0.44 }, glycerin: { name: "Глицерин", rho: 1260, eta: 1, form: 0 }, honey: { name: "Бал", rho: 1400, eta: 10, form: 0 } };
/* Бал жылыған сайын сұйылады: әр 20 °C-та 8 есе */
export const honeyEta = (t) => LIQUIDS.honey.eta * Math.pow(8, -(t - 20) / 20);
const volume = (r) => 4 / 3 * Math.PI * r ** 3;
export const weight = (r) => STEEL * G * volume(r);
export const buoyancy = (r, rho) => rho * G * volume(r);
/* Стокс күші; суда артындағы құйынның кедергісі де қосылады */
export const drag = (r, v, q) => 6 * Math.PI * q.eta * r * v + q.form * q.rho * Math.PI * r * r * v * v / 2;
/* Тұрақты жылдамдық: ауырлық = Архимед + кедергі */
export function steadySpeed(r, q) { const a = q.form * q.rho * Math.PI * r * r / 2, b = 6 * Math.PI * q.eta * r, c = weight(r) - buoyancy(r, q.rho); return a ? (Math.sqrt(b * b + 4 * a * c) - b) / (2 * a) : c / b; }
/* Бір қадам: теңдеудің дәл жақындауы арқылы, сондықтан қою балда да орнықты */
export function sink(ball, r, q, dt) { const end = steadySpeed(r, q), hold = STEEL * volume(r) * end / (weight(r) - buoyancy(r, q.rho)), v = end + (ball.v - end) * Math.exp(-dt / hold), y = Math.min(DEEP, ball.y + (ball.v + v) / 2 * dt); return { y, v: y >= DEEP ? 0 : v }; }
/* Құтының шүмегі: Пуазейль ағыны, л/с емес — мл/с. Кесе 100 мл */
export const TAP = { r: 0.006, len: 0.03, head: 0.15 }, CUP_ML = 100;
export const tapFlow = (eta) => Math.PI * TAP.r ** 4 * LIQUIDS.honey.rho * G * TAP.head / (8 * eta * TAP.len) * 1e6;
/* Құбыр ағыны: диаметрі 2 см, v — см/с */
export const PIPES = { water: { name: "Су", rho: 1000, eta: 0.001 }, oil: { name: "Май", rho: 920, eta: 0.06 } }, BORE = 0.02, CRITICAL = 2300;
export const reynolds = (cm, q) => q.rho * cm / 100 * BORE / q.eta;
/* 0 — қабат-қабат тыныш ағын, 1 — толық құйынды */
export const chaos = (re) => clamp((re - CRITICAL) / 2200, 0, 1);
/* Құбырдағы жылдамдық үлесі: ламинарда парабола, турбулентте жазыңқы */
export const layerSpeed = (k, mess) => 2 * (1 - k * k) * (1 - mess) + 1.22 * Math.pow(Math.max(0, 1 - Math.abs(k)), 1 / 7) * mess;

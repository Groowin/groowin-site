/* Механикалық жұмыс пен қуат. Ұзындық — м, масса — кг, күш — Н, жұмыс — Дж, қуат — Вт */
export const G = 10, WAY = 4, ROOF = 4, CRATE = 50, RISE = 3, BELT = 4;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const weight = (m) => m * G;
/* A = F·s·cos α; нөлге жақын сан қатесі толық нөл болады */
export function work(force, way, angle = 0) { const a = force * way * Math.cos(angle * Math.PI / 180); return Math.abs(a) < 1e-6 ? 0 : a; }
/* Көтеру жұмысы тек биіктікке байланысты */
export const liftWork = (m, height) => work(weight(m), height);
export const power = (a, t) => (t > 0 ? a / t : 0);
/* Қуаты тұрақты қозғалтқыш: N = F·v */
export const speedBy = (n, force) => n / force;
export const timeFor = (n, force, way) => force * way / n;
/* Норияның секундына көтеретін астығы, кг: N = (m/t)·g·h, сондықтан жүкке емес, қуатқа байланысты */
export const grainRate = (n) => n / (G * BELT);
/* Жүріп өткен жол: нүктелер тізбегінің ұзындығы */
export const pathLength = (pts) => pts.reduce((sum, p, i) => (i ? sum + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);

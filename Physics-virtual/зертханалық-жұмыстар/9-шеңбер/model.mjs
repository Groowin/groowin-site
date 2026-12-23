/* Шеңбер бойымен бірқалыпты қозғалыс. r — метр, nu — жиілік, Гц */
export const R = { min: 0.05, max: 0.3 }, NU = { min: 0, max: 2 }, G = 9.8;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const omega = (nu) => 2 * Math.PI * nu;
export const speed = (nu, r) => omega(nu) * r;
export const pull = (nu, r) => omega(nu) ** 2 * r;
export const period = (nu) => (nu > 0 ? 1 / nu : Infinity);
export const point = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
/* Жанаманың бағыты: dir = 1 — сағат тіліне қарсы */
export const tangent = (a, dir) => [-Math.sin(a) * dir, Math.cos(a) * dir];
/* Дөңгелектен үзілген тамшы: алғашқы жылдамдығы жанаманың бойымен, сосын ауырлық күші иеді */
export const drop = (d, t) => [d.x + d.vx * t, d.y + d.vy * t - G * t * t / 2];
/* Екі бұрыштың ең қысқа айырмасы */
export const turnBetween = (a, b) => { const d = (b - a) % (2 * Math.PI); return d > Math.PI ? d - 2 * Math.PI : d < -Math.PI ? d + 2 * Math.PI : d; };

/* Жай механизмдер: иіндік, блок, шығыр. Күш — Н, иін — м, момент — Н·м; тетіктердің салмағы мен үйкеліс ескерілмейді */
export const G = 10, BAR = 3, STRONG = 500, RISE = 0.5, DRUM = 0.1, DEEP = 0.7;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const weight = (m) => m * G;
export const moment = (f, l) => f * l;
/* −1 — сол жақ басады, 0 — тепе-тең, 1 — оң жақ басады */
export const heavier = (left, right) => (Math.abs(left - right) < 0.01 ? 0 : left > right ? -1 : 1);
/* Сүймен: жүкке дейінгі иін l1, қолға дейінгісі BAR − l1 */
export const handForce = (m, l1) => weight(m) * l1 / (BAR - l1);
/* Блок: жүк n арқанға ілінген — күш n есе аз, жол n есе ұзын */
export const ropeForce = (m, n) => weight(m) / n;
export const ropeWay = (h, n) => h * n;
/* Шығыр: F·R = P·r */
export const crankForce = (m, R) => weight(m) * DRUM / R;
export const turnsFor = (h) => h / (2 * Math.PI * DRUM);
export const crankWay = (h, R) => h * R / DRUM;

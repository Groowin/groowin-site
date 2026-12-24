/* Еріксіз тербеліс, резонанс */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2, G = 9.8;
/* Алтыбақан: арқаны 2,5 м. Итеру – қысқа соққы, бұрыштық жылдамдыққа қосылады */
export const ROPE = 2.5, FADE = 0.05, PUSH = 0.26, own = (l) => TAU * Math.sqrt(l / G);
export function sway({ a, w }, l, fade, drive, dt) { const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n; for (let i = 0; i < n; i++) { w += (-G / l * Math.sin(a) - 2 * fade * w + drive) * h; a += w * h; } return { a, w }; }
/* Бартон маятниктері: ортақ арқалықты ауыр маятник тербейді. Ұзындықтары, м */
export const LENGTHS = [0.3, 0.45, 0.7, 1, 1.4], BEAM = 0.09, SOFT = 0.1, beamPush = (driver, l) => BEAM * driver * G / l;
/* Ғимарат: меншікті жиілігі қабат санына байланысты, f₀ ≈ 10/N */
export const ownF = (floors) => 10 / floors, DAMP = 0.04, BASE = 0.028;
/* Табаны қозғалған ғимарат, қаласа – төбесінде шар-демпфер (mass – ғимарат массасының үлесі) */
export function shake(q, f0, acc, dt, mass = 0) { const o = TAU * f0, n = Math.max(1, Math.ceil(dt / 0.003)), h = dt / n; let { u, v, d, e } = q; for (let i = 0; i < n; i++) { const back = mass ? mass * (o * o * d + 2 * 0.06 * o * e) : 0, au = -o * o * u - 2 * DAMP * o * v - acc + back; v += au * h; u += v * h; if (mass) { e += (-o * o * d - 2 * 0.06 * o * e - au - acc) * h; d += e * h; } } return { u, v, d, e }; }
export const still = () => ({ u: 0, v: 0, d: 0, e: 0 });

/* Шеңбер бойымен бірқалыпты қозғалыс. Сағат тілімен айналады. Оқушы есебінде π ≈ 3. */
export const TAU = Math.PI * 2, EDGE = 0.3, NEAR = 0.05, R_STEP = 0.05, PERIOD = 2, G = 10, AIM_STEP = Math.PI / 12, W_MAX = 9;
export const omega = (T) => TAU / T;
export const speed = (r, T) => omega(T) * r;
export const pull = (r, T) => speed(r, T) ** 2 / r;
/* φ бұрышындағы нүкте және сағат тілімен айналғандағы жанама бағыты */
export const spot = (r, phi) => [r * Math.cos(phi), r * Math.sin(phi)];
export const tangent = (phi) => phi - Math.PI / 2;
export const inward = (phi) => phi + Math.PI;
/* Екі бұрыштың ең қысқа айырмасы: −π … π */
export const turn = (a, b) => { const d = (a - b) % TAU; return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d; };
export const sameWay = (a, b) => Math.abs(turn(a, b)) < AIM_STEP / 2;
export const snapAim = (a) => Math.round(a / AIM_STEP) * AIM_STEP;
export const snapRadius = (r) => Math.min(EDGE, Math.max(NEAR, Math.round(r / R_STEP) * R_STEP));
/* Шеттен үзілген тамшы: жанамамен ұшады, аздап төмен түседі */
export const drop = (r, phi, T, t) => { const [x, y] = spot(r, phi), v = speed(r, T), a = tangent(phi); return [x + v * Math.cos(a) * t, y + v * Math.sin(a) * t - G * t * t / 2]; };
export const near = (v, target, gap = 1e-6) => Math.abs(v - target) <= gap;

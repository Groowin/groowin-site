/* Маятниктер, гармоникалық тербеліс */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2;
export const WORLDS = { earth: { name: "Жер", g: 9.8 }, mars: { name: "Марс", g: 3.7 }, moon: { name: "Ай", g: 1.6 } };
export const threadT = (l, g) => TAU * Math.sqrt(l / g), springT = (m, k) => TAU * Math.sqrt(m / k), stretch = (m, k) => 9.8 * m / k;
/* Жіпті маятник: a – бұрыш, w – бұрыштық жылдамдық, drag – өшу коэффициенті, 1/с */
export function swing({ a, w }, l, g, drag, dt) { const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n; for (let i = 0; i < n; i++) { w += (-g / l * Math.sin(a) - 2 * drag * w) * h; a += w * h; } return { a, w }; }
export function bounce({ x, v }, m, k, dt) { const n = Math.max(1, Math.ceil(dt / 0.002)), h = dt / n; for (let i = 0; i < n; i++) { v -= k / m * x * h; x += v * h; } return { x, v }; }
/* 1 кг жүк, 1 м жіп: энергия, Дж */
export const energyOf = ({ a, w }, l = 1, g = 9.8, m = 1) => ({ p: m * g * l * (1 - Math.cos(a)), k: m * (w * l) ** 2 / 2 });
export const MEDIA = { none: { name: "Ауасыз", drag: 0 }, air: { name: "Ауа", drag: 0.05 }, water: { name: "Су", drag: 0.45 } };
/* Айналған шардың көлеңкесі: x = A·cos φ */
export const shadow = (r, phi) => r * Math.cos(phi);

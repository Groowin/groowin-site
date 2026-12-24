/* Жартылай өткізгіштер: жұптар, қоспа, p–n ауысу, күн батареясы */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const COLS = 7, ROWS = 4, STEP = 0.6, LEFT = -1.8, LOW = 1;
export const site = (i) => [LEFT + (i % COLS) * STEP, LOW + Math.floor(i / COLS) * STEP];
/* Өткізгіштік бөлме температурасымен салыстырғанда: exp(B(1/T₀ − 1/T)) */
export const thermal = (t) => Math.exp(3500 * (1 / 293 - 1 / (t + 273)));
export const pairs = (t, light) => clamp(Math.round(1.6 * thermal(t)) + (light ? 10 : 0), 0, 24);
export const kiloohm = (t, light, doped) => 10 / (thermal(t) + (light ? 9 : 0) + doped * 40);
/* Қоспа атомының сыртқы электрондары */
export const DOPE = { P: { name: "Фосфор", outer: 5, type: "n" }, B: { name: "Бор", outer: 3, type: "p" } };
export const nearest = (x, y, taken) => Array.from({ length: COLS * ROWS }, (_, i) => i).filter((i) => !taken.includes(i)).map((i) => ({ i, d: Math.hypot(site(i)[0] - x, site(i)[1] - y) })).sort((a, b) => a.d - b.d)[0];
/* Кремний диод пен 100 Ом шам, А */
const LEAK = 1e-9, SLOPE = 0.05; export const LAMP = 100;
export function diode(U) { if (U <= 0) return LEAK * (Math.exp(U / SLOPE) - 1); let lo = 0, hi = U; for (let i = 0; i < 60; i++) { const v = (lo + hi) / 2; if (LEAK * (Math.exp(v / SLOPE) - 1) > (U - v) / LAMP) hi = v; else lo = v; } return (U - lo) / LAMP; }
export const gap = (U) => clamp(0.34 - 0.3 * Math.min(U, 1) + (U < 0 ? 0.16 * -U : 0), 0.04, 0.95);
/* Күн батареясы: ток Күн биіктігінің синусына пропорционал */
export const PEAK = 8, solar = (deg, cloudy) => PEAK * Math.max(0, Math.sin(deg * Math.PI / 180)) * (cloudy ? 0.2 : 1);

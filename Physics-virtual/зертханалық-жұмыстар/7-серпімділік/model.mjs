/* Гук заңы. Ұзындық өзгерісі x — сантиметрмен, қатаңдық k — Н/м, күш — ньютонмен. */
export const G10 = 10, LIMIT = 28, PULL_MAX = 40, PUSH_MAX = -8, SOFTER = 0.25;
export const SPRINGS = { thin: { name: "Жіңішке", k: 100, wire: 0.02 }, mid: { name: "Орташа", k: 200, wire: 0.03 }, thick: { name: "Жуан", k: 400, wire: 0.048 } };
export const weight = (kg) => kg * G10;
export const stretch = (k, force) => force / k * 100;
/* Серпімділік шегіне дейін F = k·x, одан әрі график жатыңқы болады */
export const loading = (k, x) => (x <= LIMIT ? k * x : k * LIMIT + k * SOFTER * (x - LIMIT)) / 100;
/* Шектен асқан серіппеде қалып қоятын ұзару */
export const leftover = (k, peak) => (peak <= LIMIT ? 0 : peak - stretch(k, loading(k, peak)));
export const elastic = (k, x, peak = 0) => (peak <= LIMIT || x >= peak ? loading(k, x) : k * (x - leftover(k, peak)) / 100);
/* Берілген күшке сәйкес ұзару: серпімділік шегінен асқан серіппеде де дұрыс */
export function rest(k, force, peak = 0) { let lo = -40, hi = PULL_MAX; if (elastic(k, hi, peak) <= force) return hi; for (let i = 0; i < 48; i++) { const mid = (lo + hi) / 2; if (elastic(k, mid, peak) < force) lo = mid; else hi = mid; } return (lo + hi) / 2; }
/* Жүк ілінген серіппенің өшетін тербелісі */
export function swing({ x, v }, goal, dt) { const h = dt / 4; for (let i = 0; i < 4; i++) { v += ((goal - x) * 150 - v * 4.6) * h; x += v * h; } return Math.abs(goal - x) < 0.12 && Math.abs(v) < 0.6 ? { x: goal, v: 0 } : { x, v }; }
export const bound = (v, a, b) => Math.min(b, Math.max(a, v));
export const close = (a, b, d = 0.01) => Math.abs(a - b) <= d;

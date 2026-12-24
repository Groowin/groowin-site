/* Идеал сұйықтың ағыны: үздіксіздік, Бернулли заңы, қанат, ыдыстағы тесік. Аудан — см², жылдамдық — м/с, қысым — Па */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const G = 9.8, WATER = 1000, AIR = 1.25, WIDE = 12, STILL = 70;
/* Түтіктің x нүктесіндегі ауданы (x — көрініс бірлігі): ортасы тарылған, жиектері тегіс */
export const NECK = { half: 0.55, slope: 0.85, end: 2.9 };
export function areaAt(x, throat) { const d = (Math.abs(x) - NECK.half) / NECK.slope, k = clamp(d, 0, 1), s = k * k * (3 - 2 * k); const r = Math.sqrt(throat) + (Math.sqrt(WIDE) - Math.sqrt(throat)) * s; return r * r; }
export const speedAt = (v1, area) => v1 * WIDE / area;
/* Бернулли: p + ρv²/2 = тұрақты; still — тыныш судың қысымы, Па */
export const dynamic = (v, rho = WATER) => rho * v * v / 2;
export const staticAt = (v1, area) => WATER * G * STILL / 100 - dynamic(speedAt(v1, area)) + dynamic(v1);
export const columnCm = (pa) => pa / (WATER * G) * 100;
/* Көлемі бірдей үлестердің орны: q — түтік басынан бергі көлем үлесі (0…1) */
export function volumeTable(throat, n = 240) { const x = [], q = []; let sum = 0; for (let i = 0; i <= n; i++) { const at = -NECK.end + 2 * NECK.end * i / n; if (i) sum += areaAt(at - NECK.end / n, throat); x.push(at); q.push(sum); } return { x, q: q.map((v) => v / sum), total: sum * 2 * NECK.end / n }; }
export function placeOf(table, share) { const { q, x } = table; let lo = 0, hi = q.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (q[m] > share) hi = m; else lo = m; } return x[lo] + (x[hi] - x[lo]) * (share - q[lo]) / (q[hi] - q[lo] || 1); }
/* Қанат: Жуковский профилі. Ауданы 1 м², өз салмағы WING */
export const FOIL = { cx: -0.09, cy: 0.1 }, WING = 600; FOIL.r = Math.hypot(1 - FOIL.cx, FOIL.cy); FOIL.beta = Math.asin(FOIL.cy / FOIL.r);
export const liftCoef = (deg) => 8 * Math.PI * FOIL.r / 4 * Math.sin(deg * Math.PI / 180 + FOIL.beta);
export const liftForce = (v, deg) => dynamic(v, AIR) * liftCoef(deg);
const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], div = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
export const foilPoint = (z) => { const i = div([1, 0], z); return [z[0] + i[0], z[1] + i[1]]; };
export const foilShape = (n = 90) => Array.from({ length: n }, (_, i) => { const a = -FOIL.beta + i / n * 2 * Math.PI; return foilPoint([FOIL.cx + FOIL.r * Math.cos(a), FOIL.cy + FOIL.r * Math.sin(a)]); });
/* ζ жазықтығындағы бөлшектің жылдамдығы мен профиль жанындағы ағын жылдамдығы (алыстағысы 1) */
function drift(z, al) { const u = [z[0] - FOIL.cx, z[1] - FOIL.cy], R2 = FOIL.r ** 2, gam = 2 * FOIL.r * Math.sin(al + FOIL.beta), w0 = [Math.cos(al), -Math.sin(al)], far = div([R2 * Math.cos(al), R2 * Math.sin(al)], mul(u, u)), swirl = div([0, gam], u), W = [w0[0] - far[0] + swirl[0], w0[1] - far[1] + swirl[1]], iz = div([1, 0], mul(z, z)), dz = [1 - iz[0], -iz[1]], v = div(W, dz), back = div([v[0], -v[1]], dz); return { move: back, v }; }
export const flowSpeed = (z, deg) => Math.hypot(...drift(z, deg * Math.PI / 180).v);
/* Түтін жолы: бірдей уақыт аралығындағы нүктелер, ағын көлденең болатындай бұрылған */
export function smokeLine(start, deg, steps = 170, dt = 0.05) {
  const al = deg * Math.PI / 180, c = Math.cos(al), s = Math.sin(al), out = []; let z = [start[0] * c - start[1] * s, start[0] * s + start[1] * c];
  for (let i = 0; i < steps; i++) { const p = foilPoint(z); out.push([p[0] * c + p[1] * s, -p[0] * s + p[1] * c]); for (let k = 0; k < 2; k++) { const a = drift(z, al).move, m = [z[0] + a[0] * dt / 4, z[1] + a[1] * dt / 4], b = drift(m, al).move; z = [z[0] + b[0] * dt / 2, z[1] + b[1] * dt / 2]; const u = [z[0] - FOIL.cx, z[1] - FOIL.cy], n = Math.hypot(...u); if (n < FOIL.r * 1.004) z = [FOIL.cx + u[0] / n * FOIL.r * 1.004, FOIL.cy + u[1] / n * FOIL.r * 1.004]; } }
  return out;
}
/* Ыдыстағы тесік: h — су бетінен тереңдігі, y — жерден биіктігі, м */
export const STAND = 1.2, TALL = 2;
export const jetSpeed = (h) => Math.sqrt(2 * G * Math.max(0, h));
export const jetRange = (h, y) => jetSpeed(h) * Math.sqrt(2 * y / G);

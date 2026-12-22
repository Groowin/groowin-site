/* Температура, ішкі энергия, жылу берілудің үш түрі. SI бірліктері, температура °C */
export const ROOM = 20, HOT = 80, ZERO = 273;
/* Бірдей екі су массасы жылу алмасады, қосынды энергия сақталады */
export const EXCHANGE = 0.32;
export function exchange([a, b], dt, k = EXCHANGE) { const d = (a - b) / 2 * (1 - Math.exp(-2 * k * dt)); return [a - d, b + d]; }
/* Мыс тиынды үйкеу: F·s жұмысы ішкі энергияға айналады */
export const RUB_FORCE = 30, COIN = 0.01, C_COPPER = 400, COIN_LOSS = 0.02, WARM = 35;
export const rubbed = (t, path) => t + RUB_FORCE * path / (COIN * C_COPPER);
export const cooled = (t, dt, k = COIN_LOSS) => ROOM + (t - ROOM) * Math.exp(-k * dt);
/* Өзек бойымен жылу өткізу. Мыс, темір, ағаш */
export const RODS = { copper: { d: 1.1e-4, k: 400 }, iron: { d: 2.2e-5, k: 80 }, wood: { d: 1.5e-7, k: 0.15 } }, ROD_L = 0.16, ROD_R = 0.004, CELLS = 32, AIR = 12, MELT = 55, BLOCK = 230, BEADS = [0.2, 0.4, 0.6, 0.8], FASTER = 8, HEAT_TIME = 75;
export const coldRod = () => Array(CELLS).fill(ROOM);
/* Айқын емес схема (Томас әдісі), сондықтан кез келген қадамда тұрақты. dt — нақты секунд */
export function heatRod(t, { d, k }, end, dt) {
  const h = ROD_L / CELLS, r = d * dt / (h * h), loss = 2 * AIR * d / (k * ROD_R) * dt, n = t.length, up = [], out = []; for (let i = 0; i < n; i++) { const left = i ? r : 2 * r, right = i < n - 1 ? r : 0, own = 1 + left + right + loss; let rhs = t[i] + loss * ROOM + (i ? 0 : left * end), m = own; if (i) { m = own - left * up[i - 1]; rhs += left * out[i - 1]; } up.push(right / m); out.push(rhs / m); } for (let i = n - 2; i >= 0; i--) out[i] += up[i] * out[i + 1]; return out;
}
export const rodAt = (t, part) => t[Math.min(CELLS - 1, Math.floor(part * CELLS))];
/* Пештің үстіндегі жылы ауа ағыны: x — ортасынан қашықтық, y — биіктік (м) */
export const draught = (x, y) => (y < 0 ? 0 : Math.exp(-((x / 0.17) ** 2)) * Math.exp(-y / 0.9));
/* Сәуле шығару: пештен d (м) қашықтықтағы банканың қызуы */
export const ABSORB = { black: 0.95, white: 0.2 }, SHINE = 0.5, TIN_LOSS = 0.06;
export const tinStep = (t, name, d, dt) => cooled(t + ABSORB[name] * SHINE / (d * d) * dt, dt, TIN_LOSS);
/* Лупадағы бөлшектің тербеліс амплитудасы (радиусы 1 дөңгелекте) */
export const jiggle = (t) => 0.012 + 0.018 * Math.sqrt(Math.max(0, t - ROOM) / 20);
export const kelvin = (t) => t + ZERO;
export const comma = (v, n = 1) => String(Math.round(v * 10 ** n) / 10 ** n).replace(".", ",").replace("-", "−");
export const isNear = (v, r, e = 0.002) => Math.abs(v - r) <= Math.abs(r) * e;

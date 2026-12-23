/* Температура, жылу өткізгіштік, конвекция, сәуле шығару, жылулық тепе-теңдік. SI бірліктері, температура °C */
export const ROOM = 20, ZERO = 273, kelvin = (t) => t + ZERO, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* Термометр өз температурасын көрсетеді: ортамен теңескенше күту керек */
export const settle = (t, around, dt, k = 1.1) => around + (t - around) * Math.exp(-k * dt);
/* Өзек бойымен жылу өткізу. Мыс, темір, ағаш */
export const RODS = { copper: { d: 1.1e-4, k: 400 }, iron: { d: 2.2e-5, k: 80 }, wood: { d: 1.5e-7, k: 0.15 } }, ROD_L = 0.16, ROD_R = 0.004, CELLS = 32, AIR = 12, MELT = 55, BEADS = [0.2, 0.4, 0.6, 0.8], FASTER = 8;
export const coldRod = () => Array(CELLS).fill(ROOM);
/* Айқын емес схема (Томас әдісі), сондықтан кез келген қадамда тұрақты. dt — нақты секунд */
export function heatRod(t, { d, k }, end, dt) {
  const h = ROD_L / CELLS, r = d * dt / (h * h), loss = 2 * AIR * d / (k * ROD_R) * dt, n = t.length, up = [], out = []; for (let i = 0; i < n; i++) { const left = i ? r : 2 * r, right = i < n - 1 ? r : 0, own = 1 + left + right + loss; let rhs = t[i] + loss * ROOM + (i ? 0 : left * end), m = own; if (i) { m = own - left * up[i - 1]; rhs += left * out[i - 1]; } up.push(right / m); out.push(rhs / m); } for (let i = n - 2; i >= 0; i--) out[i] += up[i] * out[i + 1]; return out;
}
export const rodAt = (t, part) => t[Math.min(CELLS - 1, Math.floor(part * CELLS))];
/* Су бағаны: төменнен жоғары қарай қабаттар. Астыңғы қабат жылырақ болса, көтеріліп араласады */
export const LAYERS = 24, COLD = 15, HEATER = 95, HEAT_IN = 95, stillWater = () => Array(LAYERS).fill(COLD), heaterCell = (h) => clamp(Math.floor(h * LAYERS), 0, LAYERS - 1);
export function overturn(t) { const parts = []; for (const v of t) { parts.push({ sum: v, n: 1 }); while (parts.length > 1 && parts.at(-2).sum / parts.at(-2).n > parts.at(-1).sum / parts.at(-1).n) { const top = parts.pop(), low = parts.pop(); parts.push({ sum: top.sum + low.sum, n: top.n + low.n }); } } return parts.flatMap((p) => Array(p.n).fill(p.sum / p.n)); }
export function warmWater(t, h, on, dt) { const k = heaterCell(h), next = t.map((v, i) => v + 0.12 * dt * ((t[i - 1] ?? v) + (t[i + 1] ?? v) - 2 * v)); if (on) next[k] += HEAT_IN * Math.max(0, (HEATER - t[k]) / (HEATER - COLD)) * dt; return overturn(next.map((v) => Math.min(HEATER, v))); }
/* Сәуле шығару: қыздырғыштан d (м) қашықтықтағы банка. Қара бет сәулені көп жұтады */
export const ABSORB = { black: 0.95, white: 0.2 }, SHINE = 0.5, TIN_LOSS = 0.06;
export const tinStep = (t, name, d, on, dt) => { const end = ROOM + (on ? ABSORB[name] * SHINE / (d * d * TIN_LOSS) : 0); return end + (t - end) * Math.exp(-TIN_LOSS * dt); };
/* Жылулық тепе-теңдік: ыстық пен салқын су */
export const balance = (m1, t1, m2, t2) => (m1 * t1 + m2 * t2) / (m1 + m2);
export function exchange([a, b], m1, m2, dt, k = 0.55) { const end = balance(m1, a, m2, b), f = Math.exp(-k * dt); return [end + (a - end) * f, end + (b - end) * f]; }

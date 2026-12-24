/* Энергия: потенциалдық, кинетикалық, серпімді, сақталу заңы. Ұзындық — м, масса — кг, энергия — Дж */
export const G = 10, FRICTION = 60, START_X = -9, HILL_X = 1.5, END_X = 9.6;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const potential = (m, h) => m * G * h;
export const kinetic = (m, v) => m * v * v / 2;
export const elastic = (k, x) => k * x * x / 2;
export const speedOf = (m, e) => Math.sqrt(Math.max(0, 2 * e / m));
/* Қада: топырақтың кедергісі тұрақты, сондықтан бату тереңдігі энергияға пропорционал */
export const SOIL = 10000, sinkOf = (m, h) => potential(m, h) / SOIL;
/* Арба кірпішті итеріп тоқтайды: үйкеліс күші тұрақты */
export const BLOCK = 1000, pushOf = (m, v) => kinetic(m, v) / BLOCK;
/* Серіппелі ұшырғыш: доп массасы BALL; биіктік қысылған орыннан есептеледі */
export const BALL = 0.4, launchHeight = (k, x) => elastic(k, x) / (BALL * G);
export function springStep(b, k, dt) { let { y, v } = b; const n = Math.max(1, Math.ceil(dt * 2400)), d = dt / n; for (let i = 0; i < n; i++) { const a = (y < 0 ? -k * y / BALL : 0) - G; v += a * d; y += v * d; } return { y, v }; }
/* Рельс: бақылау нүктелерін косинус толқыны жалғайды, төбе мен ойпатта рельс көлденең */
export const nodes = (h1, h2) => [[START_X, h1], [-3.5, 0], [HILL_X, h2], [6, 0], [END_X, 0]];
export function track(x, h1, h2) { const p = nodes(h1, h2); if (x <= p[0][0]) return h1; for (let i = 1; i < p.length; i++) if (x <= p[i][0]) { const [a, ya] = p[i - 1], [b, yb] = p[i]; return ya + (yb - ya) * (1 - Math.cos((x - a) / (b - a) * Math.PI)) / 2; } return 0; }
export function slope(x, h1, h2) { const p = nodes(h1, h2); for (let i = 1; i < p.length; i++) if (x >= p[i - 1][0] && x <= p[i][0]) { const [a, ya] = p[i - 1], [b, yb] = p[i]; return (yb - ya) * Math.sin((x - a) / (b - a) * Math.PI) * Math.PI / (b - a) / 2; } return 0; }
/* Арбаны x орнынан жібергендегі күйі; heat — үйкелістен бөлінген жылу */
export const released = (x, h1, h2) => { const at = Math.max(START_X, x); return { x: at, v: x <= START_X + 0.12 ? 0.7 : 0, heat: 0, top: track(at, h1, h2), still: 0, done: false }; };
const SUB = 1 / 720, REST = 0.65;
export function roll(c, m, h1, h2, rough, dt) {
  let { x, v, heat, still } = c; const total = potential(m, c.top), n = Math.max(1, Math.round(dt / SUB)), d = dt / n;
  for (let i = 0; i < n && still < 0.4 && x < END_X; i++) {
    const k = slope(x, h1, h2), q = Math.sqrt(1 + k * k), before = v; v -= G * k / q * d; x = Math.max(START_X, x + v / q * d); if (rough) heat = Math.min(total, heat + FRICTION * Math.abs(v) * d);
    /* Сан қатесі жиналмасын: жылдамдық толық энергиядан қайта есептеледі */
    const left = total - heat - potential(m, track(x, h1, h2)); if (left > 0.004 * total) v = Math.sign(v || before) * speedOf(m, left); else if (rough) v -= Math.sign(v) * Math.min(Math.abs(v), FRICTION / m * d); still = Math.abs(v) < REST && track(x, h1, h2) < 0.012 && (rough || total < 1) ? still + d : 0;
  }
  if (still >= 0.4) { v = 0; heat = total - potential(m, track(x, h1, h2)); }
  return { ...c, x, v, heat, still, done: x >= END_X || still >= 0.4 };
}

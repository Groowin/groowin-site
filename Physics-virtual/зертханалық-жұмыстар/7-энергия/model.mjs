/* Роликті тау: арба рельс бойымен сырғиды. Ұзындық — м, масса — кг, энергия — Дж */
export const G = 10, CART = 100, FRICTION = 60, START_X = -9, HILL_X = 1.5, END_X = 9.6, TALL = 7;
/* Бақылау нүктелері; араларын косинус толқыны жалғайды, сондықтан төбе мен ойпатта рельс көлденең */
export const nodes = (h1, h2) => [[START_X, h1], [-3.5, 0], [HILL_X, h2], [6, 0], [END_X, 0]];
export function track(x, h1, h2) { const p = nodes(h1, h2); if (x <= p[0][0]) return h1; for (let i = 1; i < p.length; i++) if (x <= p[i][0]) { const [a, ya] = p[i - 1], [b, yb] = p[i]; return ya + (yb - ya) * (1 - Math.cos((x - a) / (b - a) * Math.PI)) / 2; } return 0; }
export function slope(x, h1, h2) { const p = nodes(h1, h2); for (let i = 1; i < p.length; i++) if (x >= p[i - 1][0] && x <= p[i][0]) { const [a, ya] = p[i - 1], [b, yb] = p[i]; return (yb - ya) * Math.sin((x - a) / (b - a) * Math.PI) * Math.PI / (b - a) / 2; } return 0; }
export const potential = (m, h) => m * G * h;
export const kinetic = (m, v) => m * v * v / 2;
export const speedOf = (m, e) => Math.sqrt(Math.max(0, 2 * e / m));
/* Арбаны орнынан итеріп жібергендегі күйі; heat — үйкелістен бөлінген жылу */
export const launched = (h1) => ({ x: START_X + 0.12, v: 0.25, heat: 0, top: h1, still: 0, turned: false, passed: false, done: false });
const SUB = 1 / 720, REST = 0.05;
export function roll(c, m, h1, h2, rough, dt) {
  let { x, v, heat, still, turned } = c; const total = potential(m, h1), n = Math.max(1, Math.round(dt / SUB)), d = dt / n;
  for (let i = 0; i < n && still < 0.4 && x < END_X; i++) {
    const k = slope(x, h1, h2), q = Math.sqrt(1 + k * k), before = v; v -= G * k / q * d; x = Math.max(START_X, x + v / q * d); const way = Math.abs(v) * d; if (rough) heat = Math.min(total, heat + FRICTION * way);
    /* Сан қатесі жиналмасын: жылдамдық толық энергиядан қайта есептеледі */
    const left = total - heat - potential(m, track(x, h1, h2)); if (left > 0.004 * total) v = Math.sign(v || before) * speedOf(m, left); if (before > 0 && v < 0) turned = true; still = rough && Math.abs(v) < REST + 0.6 && track(x, h1, h2) < 0.03 ? still + d : 0;
  }
  if (still >= 0.4) { v = 0; heat = total - potential(m, track(x, h1, h2)); }
  return { ...c, x, v, heat, still, turned, passed: c.passed || x > HILL_X + 0.4, done: x >= END_X || still >= 0.4 };
}
export const comma = (v, n = 1) => String(Math.round(v * 10 ** n) / 10 ** n).replace(".", ",").replace("-", "−");
export const isNear = (v, r, e = 0.005) => Math.abs(v - r) <= Math.abs(r) * e;

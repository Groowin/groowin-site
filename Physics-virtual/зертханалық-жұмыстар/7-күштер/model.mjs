/* Күш — [оңға, жоғары] құраушылары, ньютон; бұрыш — градус */
export const TRACK = 1.05, CART = 2, SLIP = 0.09;
export const sumForces = (list) => list.reduce(([a, b], [x, y]) => [a + x, b + y], [0, 0]);
export const strength = ([x, y]) => Math.hypot(x, y);
export const polar = (f, degrees) => { const a = degrees * Math.PI / 180; return [f * Math.cos(a), f * Math.sin(a)]; };
export const heading = ([x, y]) => (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
/* Екі бағыттың арасындағы бұрыш, 0…180° */
export const between = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
/* Косинустар теоремасы: екі күштің қорытқысы */
export const resultant = (f1, f2, angle) => Math.sqrt(Math.max(0, f1 * f1 + f2 * f2 + 2 * f1 * f2 * Math.cos(angle * Math.PI / 180)));
/* Бір түзудің бойы: same — бірінші күш те оңға қарайды */
export const alongLine = (f1, f2, same) => (same ? f1 + f2 : f2 - f1);
/* Арба: { x, v }, тежегіш жіберілген соң R бағытында үдей қозғалып, рельстің шетінде тоқтайды */
export function roll({ x, v }, r, dt) { const next = v + r / CART * dt * 0.16, to = x + (v + next) / 2 * dt; return Math.abs(to) >= TRACK ? { x: Math.sign(to) * TRACK, v: 0, end: true } : { x: to, v: next, end: false }; }
/* Үстелдегі сақина: күштер теңеспесе, R жаққа ығысады (ең көбі 0,55) */
export function ringShift(forces) { const r = sumForces(forces), n = strength(r); return n < 0.15 ? [0, 0] : r.map((v) => v / n * Math.min(0.55, n * SLIP)); }
export const balancing = (forces) => sumForces(forces).map((v) => -v);
export const snap = (v, step) => Math.round(v / step) * step;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

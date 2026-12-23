/* Айналмалы қозғалыс: инерция моменті, импульс моменті, домалау, гироскоп. SI бірліктері, g = 10 */
export const G = 10, DRUM = 0.2, CORD = 1.6;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* Өске r қашықтықтағы екі гір */
export const inertia = (m, r) => 2 * m * r * r;
export const torque = (F) => F * DRUM;
export const angular = (F, m, r) => torque(F) / inertia(m, r);
/* Бау ширатылған барабан: θ бұрылғанда бау DRUM·θ тарқайды */
export function wind({ turn, w }, eps, dt) { const next = w + eps * dt; return { turn: turn + (w + next) / 2 * dt, w: next }; }
/* Айналмалы үстел: өз инерция моменті BODY, екі гір M_HAND */
export const BODY = 0.8, M_HAND = 2.5, REACH = [0.2, 0.8];
export const standInertia = (r) => BODY + inertia(M_HAND, r);
export const standSpin = (L, r) => L / standInertia(r);
export const spinEnergy = (L, r) => L * L / (2 * standInertia(r));
/* Домалау: I = k·m·R², a = g·sin α / (1 + k) */
export const RACERS = { ball: 0.4, disk: 0.5, hoop: 1 }, TRACK = 4;
export const rolling = (deg, k) => G * Math.sin(deg * Math.PI / 180) / (1 + k);
export const travel = (deg, k, t) => Math.min(TRACK, rolling(deg, k) * t * t / 2);
export const finish = (deg, k) => Math.sqrt(2 * TRACK / rolling(deg, k));
/* Гироскоп: Ω = m·g·d / (I·ω); WEAK-тен баяу айналса, құлайды */
export const WHEEL = { m: 2, R: 0.25 }, WEAK = 10;
export const wheelInertia = () => WHEEL.m * WHEEL.R ** 2;
export const precession = (w, d) => WHEEL.m * G * d / (wheelInertia() * w);

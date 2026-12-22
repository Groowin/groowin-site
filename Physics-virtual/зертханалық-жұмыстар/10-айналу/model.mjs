/* Инерция моменті мен импульс моменті. SI бірліктері */
export const M_ROD = 2, REACHES = [0.25, 0.5, 0.75, 1], FORCE = 10, PULL = 0.8;
/* Екі гирі өстен r қашықтықта; өзектің массасы ескерілмейді */
export const rodInertia = (r) => 2 * M_ROD * r * r;
/* Бау s жолға тартылды: F·s = I·ω²/2 */
export const spinAfterPull = (r, s = PULL) => Math.sqrt(2 * FORCE * s / rodInertia(r));
/* Өнерпаз: денесі мен қолдағы екі гирі */
export const BODY = 0.8, M_HAND = 2.5, OUT = 0.8, IN = 0.2, MOMENTUM = 8;
export const actorInertia = (r) => BODY + 2 * M_HAND * r * r;
export const actorSpin = (r) => MOMENTUM / actorInertia(r);
export const reachFor = (w) => Math.sqrt((MOMENTUM / w - BODY) / (2 * M_HAND));
/* Жарыс: k = I / (mR²); домалап түскендегі үдеу */
export const SHAPES = { disk: 0.5, hoop: 1 }, SLOPE = 0.2, TRACK = 4, G = 10;
export const rolling = (k) => G * Math.sin(SLOPE) / (1 + k);
export const travel = (k, t) => Math.min(TRACK, rolling(k) * t * t / 2);
export const finish = (k) => Math.sqrt(2 * TRACK / rolling(k));
export const nearestReach = (v) => REACHES.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
export const comma = (v, n = 1) => String(Math.round(v * 10 ** n) / 10 ** n).replace(".", ",").replace("-", "−");
export const isNear = (v, r, e = 0.005) => Math.abs(v - r) <= Math.abs(r) * e;

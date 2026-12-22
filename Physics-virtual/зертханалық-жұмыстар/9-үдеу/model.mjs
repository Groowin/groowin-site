/* Көлбеу науадағы шар. Науа 1,75 м; сырғанамай домалайтын шар үшін a = (5/7)·9,8·h/1,75 = 4h.
   s — шардың алдыңғы шетінің таспадағы орны (м), төмен қарай өседі. */
export const TROUGH = 1.75, TAPE = 1.6, HEIGHTS = [0.05, 0.1, 0.15, 0.2], PUSHES = [0.4, 0.6, 0.8], REACTION = 0.5;
export const accel = (h) => 4 * h;
/* run: { h — науа ұшының биіктігі, s0, v0 (жоғары қарай теріс), stop — цилиндр орны } */
export const makeRun = (r) => ({ h: 0.05, s0: 0, v0: 0, stop: TAPE, ...r });
export const speedAt = (r, t) => r.v0 + accel(r.h) * t;
export const placeAt = (r, t) => r.s0 + r.v0 * t + accel(r.h) * t * t / 2;
/* Төменге — цилиндрге жеткенше; жоғарыға — тоқтағанша */
export const endTime = (r) => { const a = accel(r.h); if (r.v0 < 0) { const turn = -r.v0 / a, up = r.v0 * r.v0 / (2 * a); return up <= r.s0 + 1e-9 ? turn : (-r.v0 - Math.sqrt(r.v0 * r.v0 - 2 * a * r.s0)) / a; } return Math.sqrt(2 * Math.max(0, r.stop - r.s0) / a); };
/* Әр секундтағы суреті: [t, s, v] */
export const seconds = (r, upTo = endTime(r)) => Array.from({ length: Math.floor(upTo + 1e-6) + 1 }, (_, t) => [t, placeAt(r, t), speedAt(r, t)]);
export const snap = (v, step) => Math.round(v / step) * step;
export const nearest = (list, v) => list.reduce((best, q) => (Math.abs(q - v) < Math.abs(best - v) ? q : best));
export const near = (v, target, gap = 1e-6) => Math.abs(v - target) <= gap;
export const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
export const labAccel = (s, t) => 2 * s / (t * t);
/* Оқушы өз уақытымен есептейді: екі таңбаға дөңгелектесе де қабылданады */
export const labAnswer = (v, s, t) => near(v, labAccel(s, t), 0.0101);
export const timingFits = (t, r) => near(t, endTime(r), REACTION);

/* Екі санақ жүйесі: платформа (қозғалмайды) және вагон (V жылдамдықпен жүреді).
   Барлық орын — t уақытының функциясы. Ұзындық метрмен, уақыт секундпен. */
export const WAGON = 8, TRAIN_SPEED = 2, TIME = 4, G = 10, TOSS = 5, HAND = 1, EDGE_GAP = 0.6;
/* run: { V — пойыз, v — жолаушының вагонға қатысты жылдамдығы, from — вагондағы бастапқы орны, T — ұзақтығы, start — вагонның бастапқы орны } */
export const makeRun = (r) => ({ V: TRAIN_SPEED, v: 0, from: 1, T: TIME, start: 0, ...r });
export const trainAt = (r, t) => r.start + r.V * t;
export const inWagon = (r, t) => r.from + r.v * t;
export const onPlatform = (r, t) => trainAt(r, t) + inWagon(r, t);
export const shift = (r) => onPlatform(r, r.T) - onPlatform(r, 0);
export const speed = (r) => shift(r) / r.T;
/* Жолаушы вагоннан шығып кетпейтін ең ұзақ уақыт (жарты секундқа дейін дәл) */
export const safeTime = (v) => (v === 0 ? TIME : Math.min(TIME, Math.floor((WAGON - 2 * EDGE_GAP) / Math.abs(v) * 2) / 2));
export const FLIGHT = 2 * TOSS / G;
export const ballHeight = (t) => HAND + TOSS * t - G * t * t / 2;
export const RUNS = { sit: makeRun({}), ahead: makeRun({ v: 1 }), back: makeRun({ v: -1, from: 5 }), still: makeRun({ v: -2, from: 7, T: 3 }), ball: makeRun({ from: 2.6, T: FLIGHT, start: 3.4 }) };
export const near = (v, target) => Math.abs(v - target) < 1e-6;

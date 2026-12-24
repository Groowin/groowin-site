/* Екі санақ жүйесі: станция және вагон. Метр, секунд. X — вагон ортасы (станцияға қатысты), s — арбаның вагондағы орны, 0–8 м */
export const WAGON = 8, EDGE = 1.1, FIELD = 18, HALF_TRACK = 5, WINDOW = 12, G = 9.8, TOSS = 4.2, MUZZLE = 1.9;
export const startOf = (V, v) => ({ X: V >= 0 ? -4.6 : 4.6, s: v >= 0 ? EDGE + 0.1 : WAGON - EDGE - 0.1 });
export const trolleyX = ({ X, s }) => X - WAGON / 2 + s;
/* Станциядағы метрлік белгілер сол жақ шеттен саналады */
export const mark = (x) => x + FIELD / 2;
export const add = (V, v) => V + v;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const blockedAt = ({ X, s }) => (s <= EDGE + 1e-9 || s >= WAGON - EDGE - 1e-9 ? "trolley" : Math.abs(X) >= HALF_TRACK - 1e-9 ? "wagon" : "");
export const step = (p, V, v, dt) => ({ X: clamp(p.X + V * dt, -HALF_TRACK, HALF_TRACK), s: clamp(p.s + v * dt, EDGE, WAGON - EDGE) });
/* Жоғары атылған доп: горизонталь жылдамдығы арбаның жылдамдығына тең болып қалады */
export const ballY = (t) => MUZZLE + TOSS * t - G * t * t / 2;
export const flight = 2 * TOSS / G;
/* Санақ жүйесінің ығысуы: view — station, wagon, trolley */
export const offset = (view, p) => (view === "station" ? 0 : view === "wagon" ? p.X : trolleyX(p));

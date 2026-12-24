/* Аспалы жол: 60 м арқан, кабина екі бағытта да жүреді. s — төменгі станциядан қашықтығы (м), t — секунд */
export const LENGTH = 60, V_MAX = 6, WINDOW = 40, BEAT = 5;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const step = (s, v, dt) => clamp(s + v * dt, 0, LENGTH);
/* Станцияға тірелді: әрі қарай жүрмейді */
export const blocked = (s, v) => (v > 0 && s >= LENGTH) || (v < 0 && s <= 0);
/* Жүрген жол — барлық жүрісінің қосындысы, кері жүрсе де өседі */
export const path = (points) => points.reduce((sum, p, i) => sum + (i ? Math.abs(p[1] - points[i - 1][1]) : 0), 0);
export const average = (points) => { const t = points.length ? points.at(-1)[0] - points[0][0] : 0; return t > 0 ? path(points) / t : 0; };

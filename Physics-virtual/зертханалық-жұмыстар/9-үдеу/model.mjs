/* Көлбеу науадағы болат шар. Науа 1,75 м; сырғанамай домалайтын шар үшін a = (5/7)·g·sinα.
   s — шардың науа бойымен орны (м), төмен қарай өседі. v0 жоғары қарай теріс. */
export const TROUGH = 1.75, TAPE = 1.6, H = { min: 0.02, max: 0.2 }, PUSH_MAX = 1.2, BEAT = 0.5, G = 9.8;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const accel = (h) => 5 / 7 * G * h / TROUGH;
export const speedAt = (r, t) => r.v0 + accel(r.h) * t;
export const placeAt = (r, t) => r.s0 + r.v0 * t + accel(r.h) * t * t / 2;
/* Шар науаның жоғарғы шетінен шығып кетпейтін ең үлкен итеру */
export const pushLimit = (s0, h) => Math.min(PUSH_MAX, Math.sqrt(2 * accel(h) * Math.max(0, s0)) * 0.97);
export const makeRun = (s0, v0, h) => ({ s0, h, v0: v0 < 0 ? -Math.min(-v0, pushLimit(s0, h)) : Math.min(v0, PUSH_MAX) });
/* Төменгі тіреуішке жеткен уақыты */
export const endTime = (r) => { const a = accel(r.h); return (-r.v0 + Math.sqrt(r.v0 * r.v0 + 2 * a * Math.max(0, TAPE - r.s0))) / a; };
/* Жоғарғы бұрылу нүктесінің уақыты; төмен қарай жіберілсе — 0 */
export const turnTime = (r) => Math.max(0, -r.v0 / accel(r.h));
/* Әр жарты секунд сайынғы орындары */
export const beats = (r, upTo) => Array.from({ length: Math.floor(Math.min(upTo, endTime(r)) / BEAT + 1e-6) + 1 }, (_, i) => placeAt(r, i * BEAT));

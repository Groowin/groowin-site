/* Лақтырылған дене: алға бірқалыпты, тігінен еркін түсу. g = 10 м/с² (дәлірек 9,8). */
export const G = 10, TOWER = 20, FIELD = 60, STEP = 5, V_MAX = 30, UP_MAX = 20;
/* shot: { vx, vy, h — бастапқы биіктік } */
export const makeShot = (s) => ({ vx: 0, vy: 0, h: 0, ...s });
export const flight = (s) => (s.vy + Math.sqrt(s.vy * s.vy + 2 * G * s.h)) / G;
export const at = (s, t) => ({ x: s.vx * t, y: Math.max(0, s.h + s.vy * t - G * t * t / 2), vx: s.vx, vy: s.vy - G * t });
export const range = (s) => s.vx * flight(s);
export const peak = (s) => s.h + s.vy * s.vy / (2 * G);
export const seconds = (s, upTo = flight(s)) => Array.from({ length: Math.floor(Math.min(upTo, flight(s)) + 1e-6) + 1 }, (_, t) => ({ t, ...at(s, t) }));
/* Жол бөгеген дуалға тиетін сәт; асып кетсе — null */
export const hitWall = (s, wall) => { if (!wall || s.vx <= 0) return null; const t = wall.x / s.vx; return t < flight(s) && at(s, t).y < wall.h ? t : null; };
const snap = (v) => Math.round(v / STEP) * STEP, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* Кері тартудан жылдамдық: 5 м/с-тан қадам, алаңнан асырмайды */
export const aim = (vx, vy, h) => { if (h > 0) return { vx: clamp(snap(vx), 0, V_MAX), vy: 0 }; const up = clamp(snap(vy), 0, UP_MAX); return { vx: clamp(snap(vx), 0, up ? Math.min(20, Math.floor(FIELD * G / (2 * up) / STEP) * STEP) : 20), vy: up }; };
export const near = (v, target, gap = 1e-6) => Math.abs(v - target) <= gap;

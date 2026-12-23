/* Лақтырылған дене: көлденеңінен бірқалыпты, тігінен еркін түсу. shot: { v, angle — градус, h — бастапқы биіктік } */
export const G = 9.8, SPEED = { min: 4, max: 22 }, H_MAX = 10, BEAT = 0.5;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rad = (d) => d * Math.PI / 180;
export const vx = (s) => s.v * Math.cos(rad(s.angle));
export const vy = (s, t = 0) => s.v * Math.sin(rad(s.angle)) - G * t;
export const flight = (s) => (vy(s) + Math.sqrt(vy(s) ** 2 + 2 * G * s.h)) / G;
export const at = (s, t) => [vx(s) * t, Math.max(0, s.h + vy(s) * t - G * t * t / 2)];
export const range = (s) => vx(s) * flight(s);
export const peak = (s) => s.h + vy(s) ** 2 / (2 * G);
export const beats = (s, upTo) => Array.from({ length: Math.floor(Math.min(upTo, flight(s)) / BEAT + 1e-6) + 1 }, (_, i) => at(s, i * BEAT));
/* Зеңбірек ұңғысы қолға қарай бұрылады: dx, dy — топсадан қолға дейін */
export const aim = (dx, dy) => clamp(Math.round(Math.atan2(Math.max(0, dy), Math.max(0.001, dx)) * 180 / Math.PI), 0, 90);

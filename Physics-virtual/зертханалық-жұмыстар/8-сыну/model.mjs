/* Жарықтың сынуы */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), RAD = Math.PI / 180;
export const MEDIA = { water: { name: "Су", n: 1.33 }, glass: { name: "Шыны", n: 1.5 }, diamond: { name: "Алмас", n: 2.42 } };
/* sin α · from = sin β · to; толық шағылса – null. Бұрыштар градуспен */
export const bend = (angle, from, to) => { const s = Math.sin(angle * RAD) * from / to; return s >= 1 ? null : Math.asin(s) / RAD; };
export const limit = (n) => Math.asin(1 / n) / RAD;
/* Шағылған жарықтың үлесі (Френель, поляризацияланбаған жарық) */
export const mirrored = (angle, from, to) => { const b = bend(angle, from, to); if (b === null) return 1; const c = Math.cos(angle * RAD), d = Math.cos(b * RAD), s = (from * c - to * d) / (from * c + to * d), p = (from * d - to * c) / (from * d + to * c); return (s * s + p * p) / 2; };
/* Су бетіндегі сәуле өтетін нүкте: x бойынша екіге бөліп іздеу */
export const surfaceHit = (thing, eye, level, n) => { let a = thing[0], b = eye[0]; const gap = (x) => { const under = Math.hypot(x - thing[0], level - thing[1]), over = Math.hypot(eye[0] - x, eye[1] - level); return n * (x - thing[0]) / under - (eye[0] - x) / over; }; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (gap(m) > 0) b = m; else a = m; } return (a + b) / 2; };
/* Көз көретін орын: көзге келген сәуленің жалғасы мен заттың үстіндегі тік сызықтың қиылысы */
export const seenAt = (thing, eye, level, n) => { const x = surfaceHit(thing, eye, level, n), k = (eye[1] - level) / (eye[0] - x); return [thing[0], level - (x - thing[0]) * k]; };
/* Жарық талшығы: түзу бөлігі STRAIGHT, әрі қарай қисықтығы k доға */
export const FIBRE = { n: 1.5, half: 0.24, straight: 1.3, arc: 2.7 };
const placeOn = (s, k) => { if (s <= FIBRE.straight || k < 1e-4) return { p: [s, 0], a: 0 }; const u = (s - FIBRE.straight) * k; return { p: [FIBRE.straight + Math.sin(u) / k, (1 - Math.cos(u)) / k], a: u }; };
export const middle = (s, k) => placeOn(s, k);
/* Нүктенің талшықтағы орны: along – бойымен, off – осьтен ауытқуы */
const locate = ([x, y], k) => { if (x <= FIBRE.straight || k < 1e-4) return { along: x, off: y, a: 0 }; const cy = 1 / k, dx = x - FIBRE.straight, dy = y - cy, r = Math.hypot(dx, dy); let u = Math.atan2(dx, -dy); if (u < 0) u += Math.PI * 2; return { along: FIBRE.straight + u / k, off: cy - r, a: u }; };
export function guide(launch, k) {
  const step = 0.008, end = FIBRE.straight + FIBRE.arc, crit = limit(FIBRE.n), points = [[0, 0]]; let p = [0, 0], dir = launch * RAD, bounces = 0, least = 90;
  for (let i = 0; i < 4000; i++) {
    const q = [p[0] + Math.cos(dir) * step, p[1] + Math.sin(dir) * step], at = locate(q, k); if (at.along >= end) return { points: [...points, q], out: dir / RAD, through: true, bounces, least };
    if (Math.abs(at.off) > FIBRE.half) { const side = Math.sign(at.off), slip = dir - at.a, hit = 90 - Math.abs(Math.asin(Math.sin(slip))) / RAD; points.push(p); least = Math.min(least, hit); if (hit < crit) { const b = bend(hit, FIBRE.n, 1); return { points, out: at.a / RAD + side * (90 - b), through: false, bounces, least }; } dir = at.a - slip; bounces += 1; p = [p[0] + Math.cos(dir) * step * 0.5, p[1] + Math.sin(dir) * step * 0.5]; } else p = q;
  }
  return { points: [...points, p], out: dir / RAD, through: false, bounces, least };
}

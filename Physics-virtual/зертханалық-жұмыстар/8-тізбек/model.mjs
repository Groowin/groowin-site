/* Тізбектеп, параллель жалғау, Кирхгоф ережелері. В, Ом, А */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* Шамдар: r – кедергі, on – патронда тұр ма */
export function seriesLamps(U, lamps) { const whole = lamps.every((l) => l.on), R = lamps.reduce((s, l) => s + l.r, 0), I = whole ? U / R : 0; return { R: whole ? R : Infinity, I, each: lamps.map((l) => ({ I, U: I * l.r, P: I * I * l.r })) }; }
export function parallelLamps(U, lamps) { const each = lamps.map((l) => ({ I: l.on ? U / l.r : 0, U: l.on ? U : 0, P: l.on ? U * U / l.r : 0 })), I = each.reduce((s, e) => s + e.I, 0); return { R: I ? U / I : Infinity, I, each }; }
/* Түйін: кірген ток екі тармаққа бөлінеді */
export const node = (U, Ra, Rb) => ({ Ia: U / Ra, Ib: U / Rb, I: U / Ra + U / Rb });
/* Контур: екі батарея, екі кедергі; heights – төрт бұрыштың потенциалы */
export function loop(E1, E2, R1, R2) { const I = (E1 + E2) / (R1 + R2); return { I, U1: I * R1, U2: I * R2, heights: [0, E1, E1 - I * R1, E1 - I * R1 + E2] }; }
/* Сынық бойымен s ∈ [0,1] нүктесі */
export function along(pts, s) { const seg = pts.slice(1).map((p, i) => Math.hypot(...p.map((v, k) => v - pts[i][k]))); let left = (((s % 1) + 1) % 1) * seg.reduce((a, b) => a + b, 0); for (let i = 0; i < seg.length; i++) { if (left <= seg[i] && seg[i]) return pts[i].map((v, k) => v + (pts[i + 1][k] - v) * left / seg[i]); left -= seg[i]; } return pts.at(-1); }

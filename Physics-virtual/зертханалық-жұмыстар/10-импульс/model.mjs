/* Ғарыштағы денелер бір түзу бойымен қозғалады: оң бағыт — оңға. Масса — кг, жылдамдық — м/с (станцияға қатысты), импульс — кг·м/с */
export const PUSH = 0.5, MAN = 100, TANK = 20, WRENCH = 2, BAG = 50, SHIP = 100, PORTION = 10, PORTIONS = 5, JET = 9, HATCH_WAY = 5, HATCH_TIME = 7;
export const momentum = (m, v) => m * v;
/* Лақтырғанда қосынды импульс нөл болып қалады */
export const recoil = (thrower, item, u) => -item * u / thrower;
/* Итеру PUSH секунд созылады: жылдамдық нөлден бірқалыпты өседі, әрі қарай тұрақты */
export const ramp = (t) => Math.min(1, Math.max(0, t) / PUSH);
export const travel = (t) => (t < PUSH ? Math.max(0, t) ** 2 / (2 * PUSH) : t - PUSH / 2);
export const joined2 = (a, va, b, vb) => (a * va + b * vb) / (a + b);
/* A мен B түйісетін сәт; gap — орталықтарының түйіскендегі арасы. Қуып жетпесе — Infinity */
export function meeting(xa, va, xb, vb, gap) { const way = xb - xa - gap, fast = va - vb; if (fast <= 0) return Infinity; const s = way / fast; return s < PUSH / 2 ? Math.sqrt(2 * PUSH * s) : s + PUSH / 2; }
export function docking(d, t) { const { xa, va, ma, xb, vb, mb, gap } = d, tc = meeting(xa, va, xb, vb, gap); if (t < tc) return { a: xa + va * travel(t), b: xb + vb * travel(t), va: va * ramp(t), vb: vb * ramp(t), linked: false, since: 0 }; const v = joined2(ma, va, mb, vb), b = xb + vb * travel(tc) + v * (t - tc); return { a: b - gap, b, va: v, vb: v, linked: true, since: t - tc }; }
/* Кеме бір порция газ шығарады; газдың жылдамдығы порция шығар алдындағы кемеге қатысты JET */
export const burst = (s) => ({ v: s.v + PORTION * JET / (s.m - PORTION), m: s.m - PORTION, left: s.left - 1, gas: s.v - JET });
/* Люкке дейінгі уақыт; теріс жаққа кетсе — Infinity. side: люк жағы, −1 не 1 */
export const reachTime = (v, side) => (v * side > 0 ? HATCH_WAY / Math.abs(v) + PUSH / 2 : Infinity);
export const comma = (v, n = 1) => String(Math.round(v * 10 ** n) / 10 ** n).replace(".", ",").replace("-", "−");
export const isNear = (v, r, e = 0.005) => Math.abs(v - r) <= Math.abs(r) * e;

/* Иіндік пен блок. Күш — Н, иін — м, күш моменті — Н·м; тақтайдың, блоктың салмағы мен үйкеліс ескерілмейді */
export const G = 10, ADULT = 60, CHILD = 30, CHEST = 75, THRONE = 90, HAND_MAX = 400, REACH = 3, STEP = 0.25, MOON = 200, CASTLE = 500, PULL_MAX = 300, LIFT = 1.5;
export const weight = (m) => m * G;
export const moment = (f, l) => f * l;
/* Екі жақтың моменті тең бе: −1 — сол жақ басады, 0 — тепе-тең, 1 — оң жақ басады */
export const heavier = (left, right) => (Math.abs(left - right) < 0.5 ? 0 : left > right ? -1 : 1);
export const armFor = (load, l1, force) => load * l1 / force;
export const needed = (load, l1, l2) => load * l1 / l2;
export const canLift = (load, l1, l2) => needed(load, l1, l2) <= HAND_MAX + 1e-9;
/* Жүк неше арқанға ілінген: жылжымайтын блокта 1, жылжымалыда 2 */
export const strands = (kind) => (kind === "moving" ? 2 : 1);
export const ropeForce = (load, kind) => load / strands(kind);
export const ropeWay = (h, kind) => h * strands(kind);
export const work = (f, s) => f * s;
export const snap = (l, low = STEP, high = REACH) => Math.min(high, Math.max(low, Math.round(l / STEP) * STEP));
export const comma = (v, n = 2) => String(Math.round(v * 10 ** n) / 10 ** n).replace(".", ",").replace("-", "−");
export const isNear = (v, r, e = 0.005) => Math.abs(v - r) <= Math.abs(r) * e;

/* Паскаль заңы, сұйық бағанының қысымы, қатынас ыдыстар, гидравликалық пресс, шлюз. Күш — Н, аудан — см², қысым — Па */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const G = 9.8;
export const FLUIDS = { oil: { name: "Май", rho: 900, color: "#d9a02c", opacity: 0.5 }, water: { name: "Су", rho: 1000, color: "#2f93b8", opacity: 0.45 }, glycerin: { name: "Глицерин", rho: 1260, color: "#c98fb0", opacity: 0.42 } };
export const pascals = (force, cm2) => force * 1e4 / cm2;
export const columnPressure = (rho, h) => rho * G * h;
/* U тәрізді түтік: шекарадан жоғары су мен май бағандарының қысымы тең; ұзындықтар — см */
export const LIGHT = 800, WATER = 1000, FILL = 20;
export const waterOver = (oil) => oil * LIGHT / WATER;
export const tubeLevels = (oil) => { const d = waterOver(oil); return { left: FILL + d / 2, right: FILL - d / 2, top: FILL - d / 2 + oil }; };
/* Гидравликалық пресс: бір басқанда кіші поршень STROKE см жүреді */
export const PRESS = { small: 10, car: 12000, stroke: 40, top: 20, beat: 0.45 };
export const pressForce = (force, big) => force * big / PRESS.small;
export const canLift = (force, big) => pressForce(force, big) >= PRESS.car;
export const liftPerStroke = (big) => PRESS.stroke * PRESS.small / big;
/* Шлюз камерасы: жоғарғы не төменгі сумен қатынасады, деңгейлер теңелгенде ғана қақпа ашылады */
export const LOCK = { low: 0.8, high: 2.7, rate: 0.55 };
export const lockLevel = (level, side, dt) => { if (side === "shut") return level; const goal = LOCK[side], d = goal - level; return Math.abs(d) <= LOCK.rate * dt ? goal : level + Math.sign(d) * LOCK.rate * dt; };
export const gateOpen = (level, side) => side !== "shut" && level === LOCK[side];
export const DOCK = { gate: 2.1, half: 0.95, end: 5 };
/* Кеме қай аралықта жүре алады: жабық қақпадан өтпейді */
export function boatRange(x, open) {
  const { gate, half, end } = DOCK, free = gate + half, room = gate - half - 0.12, where = x < -gate ? "high" : x > gate ? "low" : "in";
  const left = where === "high" ? -end : where === "in" ? (open === "high" ? -end : -room) : open === "low" ? -room : free, right = where === "low" ? end : where === "in" ? (open === "low" ? end : room) : open === "high" ? room : -free;
  return [left, right];
}
/* Қақпа аузында кеме тұрса, қақпаны жабуға болмайды */
export const inDoor = (x) => Math.abs(Math.abs(x) - DOCK.gate) < DOCK.half + 0.05;
export const boatLevel = (x, level) => (x < -DOCK.gate ? LOCK.high : x > DOCK.gate ? LOCK.low : level);

/* Паскаль заңы, гидравликалық пресс, қатынас ыдыстар. Күш — Н, аудан — см², қысым — Па */
export const PRESS = { small: 10, big: 400, car: 12000, stroke: 40 };
export const pascals = (force, cm2) => force * 10000 / cm2;
export const pressForce = (force, small, big) => force * big / small;
export const neededForce = (load, small, big) => load * small / big;
export const liftOf = (stroke, small, big) => stroke * small / big;
/* Қатынас ыдыстар: a, b — деңгей, A, B — табан ауданы */
export const evenLevel = (a, b, A, B) => (a * A + b * B) / (A + B);
export const flowStep = (a, b, A, B, share) => { const m = evenLevel(a, b, A, B); return Math.abs(a - b) < 0.004 ? [m, m] : [a + (m - a) * share, b + (m - b) * share]; };
/* U тәрізді түтік: су мен май, шекарадан жоғары бағандардың қысымы тең */
export const WATER = 1000, OIL = 800, TUBE = 30;
export const waterOver = (oil) => oil * OIL / WATER;
export const tubeLevels = (oil) => { const d = waterOver(oil); return { left: TUBE + d / 2, right: TUBE - d / 2, top: TUBE - d / 2 + oil }; };
export const LOCK = { low: 0.7, high: 3.1 };
/* Кеме: тұмсығы солға қараған; қақпалар жоғарғы су жаққа (солға) ашылады */
export const DOCK = { gate: 3.2, bow: 1.5, stern: 1.3, leaf: 2.2 };
const standsIn = (boat, from, to) => boat - DOCK.bow < to && boat + DOCK.stern > from;
export const doorBusy = (boat, side) => (side === "low" ? standsIn(boat, DOCK.gate - DOCK.leaf, DOCK.gate + 0.2) : standsIn(boat, -DOCK.gate - DOCK.leaf, -DOCK.gate + 0.2));
/* Кеме қай аралықта жүре алады: жабық қақпадан өтпейді */
export function boatRange(s) {
  const { gate, bow, stern } = DOCK, inLow = s.boat > gate, inHigh = s.boat < -gate;
  const min = inLow && !s.low ? gate + 0.2 + bow : !inHigh && !s.high ? -gate + 0.2 + bow : -6.4, max = inHigh && !s.high ? -gate - 0.2 - stern : !inLow && !s.low ? gate - 0.2 - stern : 6.2; return [min, max];
}
export const poolAt = (s) => (s.boat > DOCK.gate ? LOCK.low : s.boat < -DOCK.gate ? LOCK.high : s.level);
/* Шлюз ережесі: бос жол — "", әйтпесе не бөгет екені айтылады */
export function lockRule(what, s) {
  const { low, high, valve, drain, level, boat } = s, full = Math.abs(level - LOCK.high) < 0.03, empty = Math.abs(level - LOCK.low) < 0.03;
  if ((what === "low" || what === "high") && doorBusy(boat, what)) return "Кеме қақпаның жолында тұр. Алдымен кемені жылжыт.";
  if (what === "low" && !low) { if (valve || high) return "Жоғарыдан су келіп тұр. Алдымен кран мен жоғарғы қақпаны жап."; if (!empty) return "Камерадағы су биік. Су қақпаны қысып тұр, ашылмайды."; }
  if (what === "high" && !high) { if (drain) return "Су төменге ағып жатыр. Алдымен төменгі кранды жап."; if (!full) return "Жоғарғы су биік, камерадағы су төмен. Деңгейлер теңелмейінше қақпа ашылмайды."; }
  if (what === "valve" && !valve) { if (low) return "Төменгі қақпа ашық: су ағып кетеді. Алдымен оны жап."; if (drain) return "Төменгі кран ашық: су ағып кетеді. Алдымен оны жап."; }
  if (what === "drain" && !drain && (high || valve)) return "Жоғарыдан су келіп тұр. Алдымен жоғарғы қақпа мен кранды жап."; return "";
}
export const closeTo = (v, r) => Math.abs(v - r) <= Math.abs(r) * 0.005;
export const spaced = (v) => { const s = String(Math.round(v)); return s.length < 5 ? s : s.replace(/\B(?=(\d{3})+$)/g, "\u00a0"); };

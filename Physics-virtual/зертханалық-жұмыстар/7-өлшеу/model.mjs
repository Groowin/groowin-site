/* Өлшеу есебі. Барлық ұзындық — мм. */
export const RULER = 160;
export const RULERS = { coarse: { division: 5 }, fine: { division: 1 } };
export const PLATE = 63;
export const JARS = { A: 6.4, B: 6.7, C: 7.0 };
export const NEED = 6.7;
export const SCREW = { turns: 12, length: 18 };
export const maxError = (division) => division / 2;
export const averageSize = (length, count) => length / count;
export const errorOfOne = (division, count) => maxError(division) / count;
export const near = (value, target, tolerance) => Number.isFinite(value) && Math.abs(value - target) <= tolerance + 1e-9;
/* xs — моншақтардың сол шеттері. Біріншісі тірекке тиіп, қалғандары кішкене саңылаумен түседі; толық қатар сызғыштан аспайды */
export function addBead(xs, d, capacity, random) {
  const end = xs.length ? xs.at(-1) + d : 0, left = capacity - xs.length; if (left <= 0) return xs;
  const slack = Math.max(0, RULER - 4 - end - left * d) / left; const gap = xs.length ? Math.min(0.15 + random() * 1.1, slack) : 0; return [...xs, end + gap];
}
/* Итергіштің сол қыры p-ға келгенде моншақтар сол жақтағы тірекке қарай жылжиды */
export function pushRow(xs, d, p) {
  const out = [...xs]; let limit = Math.max(p, xs.length * d);
  for (let i = out.length; i--;) { out[i] = Math.min(out[i], limit - d); limit = out[i]; }
  return out;
}
export const rowEnd = (xs, d) => (xs.length ? xs.at(-1) + d : 0);
export const looseness = (xs, d) => rowEnd(xs, d) - xs.length * d;
/* Ұя 6,7 мм моншаққа арналған: кішісі түсіп қалады, үлкені сыймайды */
export const fit = (d) => (d < NEED - 0.15 ? "small" : d > NEED + 0.15 ? "large" : "right");

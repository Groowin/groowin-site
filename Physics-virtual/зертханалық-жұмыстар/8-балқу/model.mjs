/* Балқу және қатаю. Бірліктер: °C, кг, Дж, Вт, с. Зат күйі алған жылуы q арқылы анықталады */
export const ROOM = 20, HEATER_MAX = 800, COOLER = -40, AIR_LOSS = 0.3;
/* from — бастапқы, melt — балқу, top — қорғаныс температурасы; solid, liquid — c, Дж/(кг·°C); fuse — λ, Дж/кг; тығыздық, кг/дм³; grip — суытқышпен жылу алмасуы, Вт/°C; speed — уақыттың бастапқы жылдамдығы */
export const MATTER = {
  ice: { name: "Мұз", wet: "су", from: -20, melt: 0, top: 60, solid: 2100, liquid: 4200, fuse: 340000, dense: 0.9, denseWet: 1, grip: 4, speed: 20 },
  naphthalene: { name: "Нафталин", wet: "сұйық нафталин", from: ROOM, melt: 80, top: 130, solid: 1300, liquid: 1760, fuse: 151000, dense: 1.16, denseWet: 0.98, grip: 4, speed: 10 },
  tin: { name: "Қалайы", wet: "сұйық қалайы", from: ROOM, melt: 232, top: 350, solid: 230, liquid: 250, fuse: 59000, dense: 7.3, denseWet: 7, grip: 1, speed: 5 },
  lead: { name: "Қорғасын", wet: "сұйық қорғасын", from: ROOM, melt: 327, top: 450, solid: 140, liquid: 140, fuse: 25000, dense: 11.3, denseWet: 10.7, grip: 1, speed: 2 },
  zinc: { name: "Мырыш", wet: "сұйық мырыш", from: ROOM, melt: 420, top: 560, solid: 400, liquid: 480, fuse: 112000, dense: 7.1, denseWet: 6.6, grip: 1, speed: 10 },
};
export const warmUp = (k, m) => MATTER[k].solid * m * (MATTER[k].melt - MATTER[k].from);
export const fusion = (k, m) => MATTER[k].fuse * m;
/* q — бастапқы күйден бергі жылу; t — температура, part — сұйық бөлігі 0…1 */
export function stateAt(k, q, m) {
  const s = MATTER[k], a = warmUp(k, m), b = fusion(k, m);
  if (q <= a) return { t: s.from + q / (s.solid * m), part: 0 };
  if (q < a + b) return { t: s.melt, part: (q - a) / b };
  return { t: s.melt + (q - a - b) / (s.liquid * m), part: 1 };
}
export function heatAt(k, t, m) { const s = MATTER[k]; return t <= s.melt ? s.solid * m * (t - s.from) : warmUp(k, m) + fusion(k, m) + s.liquid * m * (t - s.melt); }
/* Затқа 1 секундта келетін жылу. Орны: heater — қыздырғыш, cooler — суытқыш, stand не air — ауа */
export const flow = (k, place, power, t) => (place === "heater" ? power : place === "cooler" ? MATTER[k].grip * (COOLER - t) : 0) + AIR_LOSS * (ROOM - t);
const STEP = 0.1;
export function advance(k, m, q, place, power, dt) { for (let left = dt; left > 1e-9; left -= STEP) q += flow(k, place, power, stateAt(k, q, m).t) * Math.min(STEP, left); return q; }
/* Қазір не болып жатыр: графиктің түсі мен түсіндірмесі осыдан шығады */
export function phaseOf(part, rate) { if (Math.abs(rate) < 0.5) return "still"; const up = rate > 0; if (part > 0 && part < 1) return up ? "melting" : "freezing"; return part >= 1 ? (up ? "liquidUp" : "liquidDown") : up ? "solidUp" : "solidDown"; }
export const comma = (v, n = 1) => v.toFixed(n).replace(".", ",").replace("-", "−");

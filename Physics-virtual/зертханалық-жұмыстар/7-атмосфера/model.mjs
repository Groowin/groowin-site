/* Атмосфералық қысым: стақан, жарты шарлар, Торричелли түтігі, биіктік, манометр, сорғы. Қысым — Па, ұзындық — м */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const G = 9.8, AIR = { pa: 101300, mm: 760, scale: 8000 }, PEAK = 7010;
/* Биіктеген сайын ауа сирейді: шамамен экспонента */
export const thin = (h) => Math.exp(-h / AIR.scale);
export const paAt = (h) => AIR.pa * thin(h);
export const mmAt = (h) => AIR.mm * thin(h);
export const bagSwell = (h) => 1 / thin(h);
export const boilAt = (h) => 100 - h / 300;
/* Стақан: ауаның қағазды басатын күші мен судың салмағы */
export const CUP = { cm2: 40, water: 0.3 };
export const airForce = (cm2, pa = AIR.pa) => pa * cm2 / 1e4;
/* Жарты шарлар: air — ішінде қалған ауаның үлесі */
export const BALL = 100;
export const holdForce = (air) => (1 - air) * airForce(BALL);
/* Торричелли: түтік ұзындығы 1 м. Бағанның тік биіктігі және қиғаш түтіктегі ұзындығы */
export const FILLS = { mercury: { name: "Сынап", rho: 13600 }, water: { name: "Су", rho: 1000 } }, TUBE = 1;
export const freeColumn = (rho) => AIR.pa / (rho * G);
export const columnIn = (rho, angle, open) => { if (open) return 0; return Math.min(TUBE * Math.cos(angle), freeColumn(rho)); };
/* U манометр: артық қысым — деңгей айырмасы */
export const gaugeRise = (dp, rho) => dp / (rho * G);
/* Поршеньді сорғы. base — цилиндрдің су бетінен биіктігі; ауа суды LIMIT метрге дейін ғана көтереді */
export const LIMIT = 10.3, GAIN = 4.5, SPAN_M = 1;
export const wellStart = (base) => ({ base, level: 0, pos: 0, out: 0, up: false, wet: false });
export const canPump = (base) => base + SPAN_M <= LIMIT;
export function pumpMove(s, pos) {
  const d = pos - s.pos; if (!d) return { ...s, up: false }; if (d < 0) return { ...s, pos, up: false, wet: s.level >= s.base && canPump(s.base) };
  const top = Math.min(s.base, LIMIT); if (s.level < top) return { ...s, pos, up: true, level: Math.min(top, s.level + d * GAIN) };
  return { ...s, pos, up: true, out: s.wet ? Math.min(1, s.out + d / 4) : s.out };
}

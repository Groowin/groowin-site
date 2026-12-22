/* Атмосфералық қысым: барометр, манометр, сорғы. g = 10 Н/кг, қалыпты қысым 100 000 Па ≈ 760 мм сынап */
export const AIR = { pa: 100000, mm: 760, perCm: 10, scale: 8000 }, PEAK = 7010, BALL_CM2 = 100, PUMPS = 4;
/* Биіктеген сайын ауа сирейді: шамамен экспонента */
export const mmAt = (h) => AIR.mm * Math.exp(-h / AIR.scale);
/* Жұмсақ қалтаның көлемі сыртқы қысымға кері пропорционал */
export const bagSwell = (h) => AIR.mm / mmAt(h);
/* n рет сорғаннан кейін шарда қалған ауаның үлесі */
export const airLeft = (n) => (n >= PUMPS ? 0 : 1 - n / PUMPS);
export const holdForce = (left) => (1 - left) * AIR.perCm * BALL_CM2;
/* Сұйық манометр: h — деңгей айырмасы, см */
export const gaugePa = (cm) => 1000 * 10 * cm / 100;
/* Поршеньді сорғы. base — сорғының су бетінен биіктігі, м; atm — ауа суды көтере алатын шек */
export const LIMIT = 10, STROKE_M = 2, GAIN = 5;
export const wellStart = (base) => ({ base, level: 0, pos: 0, out: 0, up: false, wet: false });
export const canPump = (base) => base + STROKE_M <= LIMIT;
export function pumpMove(s, pos) {
  const d = pos - s.pos; if (!d) return s; if (d < 0) return { ...s, pos, up: false };
  if (s.level < Math.min(s.base, LIMIT)) { const level = Math.min(s.base, LIMIT, s.level + d * GAIN); return { ...s, pos, up: true, level, wet: s.wet || (level >= s.base && canPump(s.base)) }; }
  return { ...s, pos, up: true, out: s.wet ? Math.min(1, s.out + d / 3) : s.out };
}
export const digits = (v) => { const s = String(Math.round(v)); return s.length < 5 ? s : s.replace(/\B(?=(\d{3})+$)/g, "\u00a0"); };
export const isNear = (v, r) => Math.abs(v - r) <= Math.abs(r) * 0.005;
/* Сорғыны жылжытса, түтіктегі судың шеті сәл түседі: келесі тартқанда толады */
export const moveRig = (s, base) => ({ ...s, base, level: Math.min(s.level, base - 0.5), wet: false });

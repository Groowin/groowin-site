/* Идеал газ: p = nkT, газ заңдары, pV = (m/M)RT. SI бірліктері; қысым кПа-мен қайтады */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), K0 = 273, R = 8.31, BOLTZ = 1.38e-23, ROOM_T = 293;
export const GASES = { helium: { M: 0.004 }, nitrogen: { M: 0.028 }, carbon: { M: 0.044 } };
/* 1. Ыдыс 10 л, әр шарик 10²² молекула */
export const BALL = 1e22, BOX = 0.01, dense = (count) => count * BALL / BOX, kinetic = (count, T) => dense(count) * BOLTZ * T / 1000, speedOf = (kind, T) => Math.sqrt(3 * R * T / GASES[kind].M);
/* 2. Изотерма: work = pV, Дж; V мл */
export const boyle = (work, V) => work / (V * 1e-6) / 1000;
/* 3. Изобара: V = V₀T/T₀ */
export const PLACES_T = { nitro: 77, ice: 273, air: ROOM_T, hot: 363 }, charles = (V0, T) => V0 * T / ROOM_T;
/* 4. Изохора: p = p₀T/T₀, клапан 250 кПа-да ашылады */
export const VALVE = 250, tight = (p0, T) => p0 * T / ROOM_T, warmFlask = (T, near, dt) => { const goal = ROOM_T + 330 * near; return T + (goal - T) * (1 - Math.exp(-0.16 * dt)); }, vent = (p0, T) => Math.min(p0, VALVE * ROOM_T / T);
/* 5. Әуе шары: қабығы ашық, ішкі қысым сыртқымен тең */
export const HULL = 2200, AIR_M = 0.029, SHELL = 300, MAN = 80, G = 9.8, P_AIR = 101300, airRho = (T, p = P_AIR) => p * AIR_M / (R * T), airMass = (T) => airRho(T) * HULL;
export const lift = (Tout, high = 0) => airRho(Tout) * Math.exp(-high / 8000) * HULL * G, weight = (Tin, men, high = 0) => (airRho(Tin) * Math.exp(-high / 8000) * HULL + SHELL + MAN * men) * G;
/* Осы жолаушымен көтерілетін ішкі температура */
export const floatT = (Tout, men) => { const need = airRho(Tout) - (SHELL + MAN * men) / HULL; return P_AIR * AIR_M / (R * need); };
export function sail(s, { burn, men, Tout }, dt) {
  const Tin = clamp(s.Tin + (burn ? 9 : 0) * dt - (s.Tin - Tout) * 0.04 * dt, Tout, 400), body = weight(Tin, men, s.high) / G, a = (lift(Tout, s.high) - weight(Tin, men, s.high) - 160 * s.v * Math.abs(s.v)) / (body * 1.4), v = s.v + a * dt * 3, high = s.high + v * dt * 4;
  return high <= 0 ? { Tin, v: Math.max(0, v), high: 0 } : { Tin, v, high };
}

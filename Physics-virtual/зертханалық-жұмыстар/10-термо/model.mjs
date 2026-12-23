/* Термодинамика заңдары мен жылу қозғалтқыштары. SI бірліктері */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), K0 = 273;
/* 1. Цилиндрдегі екі атомды газ: 10 л, 100 кПа, 300 К */
export const T_START = 300, V_START = 10, NR = 1000 / T_START, CV = 2.5 * NR, SHOVEL = 500, Q_MAX = 2000;
export function firstLaw(mode, Q, V = V_START) {
  if (mode === "fixed") return { T: T_START + Q / CV, V: V_START, dU: Q, A: 0, Q };
  if (mode === "free") { const dT = Q / (CV + NR), A = NR * dT; return { T: T_START + dT, V: V_START * (1 + dT / T_START), dU: CV * dT, A, Q }; }
  const T = T_START * (V_START / V) ** 0.4, dU = CV * (T - T_START); return { T, V, dU, A: -dU, Q: 0 };
}
/* 2. Ауа шақпағы: тез сығылса қызады, баяу сығылса жылуы қабырғаға кетеді */
export const COTTON = 505, ROOM = 293, squeeze = (T, from, to, dt) => { const hot = T * (from / to) ** 0.4; return ROOM + (hot - ROOM) * Math.exp(-1.1 * dt); };
/* 3. Төрт тактілі қозғалтқыш: phi 0…4π */
export const TACTS = ["suck", "press", "burn", "out"], tactOf = (phi) => TACTS[Math.floor((((phi % (4 * Math.PI)) + 4 * Math.PI) % (4 * Math.PI)) / Math.PI) % 4], CRANK = 0.42, ROD = 1.25;
/* Поршень саусағының біліктен биіктігі; phi = 0 – жоғарғы шеткі нүкте */
export const pinY = (phi) => CRANK * Math.cos(phi) + Math.sqrt(ROD * ROD - (CRANK * Math.sin(phi)) ** 2);
/* 4. Идеал жылу машинасы */
export const carnot = (hot, cold) => 1 - cold / hot, PORTION = 1000, share = (hot, cold) => { const A = PORTION * carnot(hot, cold); return { Q1: PORTION, A, Q2: PORTION - A }; };
/* 5. Тоңазытқыш: work – компрессор қуаты, Вт */
export const CRANK_W = 60, gain = (box, back) => clamp(0.35 * box / Math.max(6, back - box + 8), 0.8, 4);
export function fridge(s, work, dt) { const Q2 = work * gain(s.box, s.back), Q1 = Q2 + work; return { box: s.box + (-Q2 / 90 + (ROOM - s.box) * 0.06) * dt, back: s.back + (Q1 / 90 + (ROOM - s.back) * 0.14) * dt, Q1, Q2, work }; }

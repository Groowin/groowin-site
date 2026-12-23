/* Газдағы және вакуумдағы ток */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* Жалын иондаған ауа: ток алдымен кернеумен өседі, кейін қанығады, мкА */
export const FLAME_MAX = 8, flameCurrent = (kV, ionised) => (ionised ? FLAME_MAX * (1 - Math.exp(-kV / 1.6)) : 0);
/* Құрғақ ауаның тесілуі: шамамен 30 кВ/см */
export const BREAK = 30, sparks = (kV, cm) => kV >= BREAK * cm;
/* Сиретілген газ: қысым мм сын. бағ. */
export const AIR = 760, FLOOR = 0.5, stroke = (p) => Math.max(FLOOR, p * 0.35), shine = (p) => clamp(Math.log(100 / p) / Math.log(50), 0, 1);
export const GAS = { ne: { name: "Неон", color: "#ff4a1f" }, ar: { name: "Аргон", color: "#a566ff" }, he: { name: "Гелий", color: "#ffb58a" } };
/* Вакуумда электрон тек қызған катодтан ұшып, плюс анодқа ұмтылады */
export const beam = (hot, plus) => hot > 0.55 && plus;
/* Магнит шоқты бұрады: жақындаған сайын күштірек */
export const bend = (distance, pole) => pole * 0.62 / (1 + (Math.max(0, distance) / 0.55) ** 2);

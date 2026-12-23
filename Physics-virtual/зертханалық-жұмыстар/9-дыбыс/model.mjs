/* Дыбыс */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2, AIR_V = 340;
/* Домбыра: екі ішек те 50 Н күшпен керілген; mu – 1 метрінің массасы, кг/м */
export const PULL = 50, OPEN = 0.6, STRINGS = { thin: { name: "Жіңішке", mu: 0.0009 }, thick: { name: "Жуан", mu: 0.0016 } }, pitch = (l, mu) => Math.sqrt(PULL / mu) / (2 * l);
/* Қоңырау қалпағы: насостың бір жүрісі ауаның төрттен бірін шығарады; естілетін қаттылық ауа үлесіне тәуелді */
export const STROKE = 0.75, LEAST = 0.01, heard = (p) => clamp(p ** 0.7, 0, 1);
/* Жаңғырық */
export const echoTime = (s) => 2 * s / AIR_V, APART = 0.1;
/* Бір шеті жабық құбыр: ауа бағанының ұзындығы l, м. Қаттылығы 0…1 */
export const FORKS = { f1: 440, f2: 523, f3: 659 }, EDGE = 0.05, loudness = (l, f) => EDGE / Math.sqrt(Math.cos(TAU * f / AIR_V * l) ** 2 + EDGE * EDGE), quarter = (f) => AIR_V / f / 4;
export const order = (l, f) => { const n = l / quarter(f); return loudness(l, f) > 0.55 ? 2 * Math.round((n - 1) / 2) + 1 : 0; };

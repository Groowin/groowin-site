/* Өлшеу. Барлық ұзындық — мм. div — бөлік құны, spread — қайта өлшегендегі шашырау */
export const TOOLS = { ruler: { name: "Сызғыш", div: 1, digits: 0, spread: 0.55, max: 40 }, caliper: { name: "Штангенциркуль", div: 0.1, digits: 1, spread: 0.07, max: 40 }, micro: { name: "Микрометр", div: 0.01, digits: 2, spread: 0.009, max: 25 } };
export const THINGS = { ring: { name: "Сақина", d: 21.36 }, bead: { name: "Моншақ", d: 6.72 }, wire: { name: "Күміс сым", d: 1.24 } };
/* Аспаптың көрсетуі: ең жақын бөлікке дейін */
export const reading = (gap, div) => Math.round(gap / div) * div;
/* Аспап қателігі — бөлік құнының жартысы */
export const toolError = (div) => div / 2;
export const mean = (list) => list.reduce((s, v) => s + v, 0) / list.length;
export const relative = (error, value) => error / value * 100;
/* Бұйымды қайта қойғанда өлшем сәл өзгереді; random — 0..1 */
export const placedSize = (d, spread, random) => d + (random() + random() - 1) * spread;
/* Нониустің негізгі шкаламен дәл беттескен сызығы, 0–9 */
export const vernierLine = (gap) => Math.round(reading(gap, 0.1) * 10) % 10;
/* Микрометр: гильзадағы жарты миллиметрлік сызықтар мен барабан бөлігі */
export const screw = (gap) => { const n = Math.round(gap * 100); return { half: Math.floor(n / 50) * 0.5, drum: n % 50 }; };

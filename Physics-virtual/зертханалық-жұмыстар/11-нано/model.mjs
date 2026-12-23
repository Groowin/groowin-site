/* Нанотехнология: масштаб, бет ауданы, туннельдік ток, нанотүтікше, кванттық нүкте */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* Өлшемдер, м */
export const THINGS = { hair: ["шаш", 8e-5], blood: ["қан жасушасы", 8e-6], germ: ["бактерия", 1.5e-6], virus: ["вирус", 1e-7], dna: ["ДНҚ жібі", 2e-9], atom: ["көміртек атомы", 1.5e-10] };
export const LOG = [-4, -9.5], sizeAt = (u) => 10 ** (LOG[0] + (LOG[1] - LOG[0]) * u), whereIs = (size) => (Math.log10(size) - LOG[0]) / (LOG[1] - LOG[0]);
/* Қыры 8 нм текше n бөлікке бөлінгенде: бөлік қыры және жалпы бет ауданы, нм² */
export const EDGE = 8, pieceEdge = (n) => EDGE / n, totalArea = (n) => 6 * EDGE * EDGE * n;
/* Туннельдік ток, нА: шығу жұмысы 4,5 эВ, d = 0,5 нм болғанда 1 нА */
export const KAPPA = 5.12 * Math.sqrt(4.5), tunnel = (d) => Math.exp(-2 * KAPPA * (d - 0.5));
/* Графен: байланыс ұзындығы 0,142 нм; (m, 0) түтікшенің диаметрі, нм */
export const tubeWidth = (m) => m * Math.sqrt(3) * 0.142 / Math.PI;
/* CdSe кванттық нүктесінің диаметрі (нм) мен жұту шыңы (нм): тәжірибелік қисық */
export const dotSize = (w) => 1.6122e-9 * w ** 4 - 2.6575e-6 * w ** 3 + 1.6242e-3 * w ** 2 - 0.4277 * w + 41.57;
export const dotWave = (d) => { let [a, b] = [450, 660]; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (dotSize(m) < d) a = m; else b = m; } return (a + b) / 2; };

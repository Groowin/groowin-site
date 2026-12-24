/* Кристалл және аморфты денелер */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* 1. Мыс купоросының ерігіштігі, 100 г суға грамм */
const SOLVE = [[0, 23.1], [20, 32], [40, 44.6], [60, 61.8], [80, 83.8]];
export function solubility(t) { const i = clamp(SOLVE.findIndex(([x]) => x >= t), 1, SOLVE.length - 1), [a, p] = SOLVE[i - 1], [b, q] = SOLVE[i]; return p + (q - p) * (t - a) / (b - a); }
export const T_HOT = 70, T_COLD = 20, grown = (t) => Math.max(0, solubility(T_HOT) - solubility(t));
/* 2. Торлар: түйіндер мен байланыстар */
const near = (list, reach) => list.flatMap((a, i) => list.slice(i + 1).flatMap((b, j) => Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2]) < reach ? [[i, i + 1 + j]] : []));
const dice = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
function salt() { const list = []; for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) for (let z = -2; z <= 2; z++) list.push({ p: [x, y, z].map((v) => v * 0.5), k: (x + y + z) & 1 }); return { list, links: near(list, 0.52) }; }
function diamond(shake = 0) { const r = dice(17), base = [[0, 0, 0], [0, 2, 2], [2, 0, 2], [2, 2, 0], [1, 1, 1], [1, 3, 3], [3, 1, 3], [3, 3, 1]], list = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) for (const b of base) { const p = [b[0] + i * 4, b[1] + j * 4, b[2] + k * 4]; if (Math.max(...p.map(Math.abs)) <= 3) list.push({ p: p.map((v) => v * 0.36), k: 0 }); } const links = near(list, 0.65), tied = [...new Set(links.flat())], at = new Map(tied.map((n, i) => [n, i])); return { list: tied.map((n) => ({ ...list[n], p: list[n].p.map((v) => v + (r() - 0.5) * shake) })), links: links.map(([a, b]) => [at.get(a), at.get(b)]) }; }
function graphite() { const list = [], a = 0.42; for (let l = -1; l <= 1; l++) for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) for (const s of [0, 1]) { const x = (i + j / 2) * a * Math.sqrt(3) + (l & 1 ? a * 0.86 : 0), z = j * a * 1.5 + s * a + (l & 1 ? a * 0.5 : 0) - a / 2; if (Math.hypot(x, z) < 1.4) list.push({ p: [x, l * 0.85, z], k: 0 }); } return { list, links: near(list, a * 1.05) }; }
export const LATTICES = { salt: salt(), diamond: diamond(), graphite: graphite(), glass: diamond(0.62) };
/* Торлану бұзылуы: тұз 801 °C-та күрт балқиды, шыны біртіндеп жұмсарады; алмас пен графит 1000 °C-қа шыдайды (ауасыз ортада) */
export const SALT_MELT = 801, loose = (kind, t) => kind === "salt" ? (t >= SALT_MELT ? 1 : 0) : kind === "glass" ? clamp((t - 550) / 450, 0, 1) * 0.7 : 0;
export const shiver = (t) => 0.0022 * Math.sqrt(t + 273);
/* 4. Қыздыру: қалайы 232 °C-та бірден балқиды, шайыр (канифоль) 60 °C-тан бастап біртіндеп жұмсарады */
export const TIN_MELT = 232, sagRate = (t) => t < 45 ? 0 : Math.min(1.6, 0.012 * Math.exp((t - 60) / 14));
/* 5. Балауыздың еруі: гипс пластинасы жылуды бір бағытта жақсырақ өткізеді */
export const spot = (kind, time) => { const r = 0.62 * (1 - Math.exp(-time / 2.2)); return kind === "gypsum" ? [r * 1.2, r * 0.8] : [r, r]; };

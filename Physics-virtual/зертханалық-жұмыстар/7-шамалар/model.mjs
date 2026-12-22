/* Көл торы: 1 шаршы = 100 м. x — шығысқа, y — солтүстікке. */
export const CELL = 100, PIER = 6;
export const WALKERS = { father: { name: "Әке", foot: 0.3 }, child: { name: "Бала", foot: 0.2 } };
export const DIRS = { N: [0, 1], E: [1, 0], S: [0, -1], W: [-1, 0] };
export const DIR_NAMES = { N: "солтүстікке", E: "шығысқа", S: "оңтүстікке", W: "батысқа" };
export const ROCK = [1, 3], CHEST = [4, 3], BOUNDS = { x: [-2, 5], y: [-2, 5] };
export const footCount = (length, foot) => Math.round(length / foot);
export const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
export const vector = (dir, meters) => DIRS[dir].map((v) => v * meters / CELL + 0);
export const total = (moves) => moves.reduce((p, [d, m]) => add(p, vector(d, m)), [0, 0]);
export const magnitude = ([x, y]) => Math.hypot(x, y) * CELL;
export const pathLength = (moves) => moves.reduce((s, [, m]) => s + m, 0);
export const RING = 200;
export const inLake = ([x, y]) => x >= BOUNDS.x[0] && x <= BOUNDS.x[1] && y >= BOUNDS.y[0] && y <= BOUNDS.y[1] && Math.hypot(x - 1.5, y - 1.25) <= 4.4;
/* Бастапқы нүктеден бірдей қашықтықтағы сегіз орын */
export const ringPoints = (meters) => Array.from({ length: 8 }, (_, i) => i * Math.PI / 4).map((a) => [Math.cos(a), Math.sin(a)].map((v) => Number((v * meters / CELL).toFixed(6)) + 0));
/* Бір түзудің бойындағы көрсеткілер бірін-бірі жаппауы үшін қай қадамды қанша ысыру керек */
const vertical = (d) => DIRS[d][0] === 0;
export const sideShift = (moves, i) => (i > 0 && vertical(moves[i][0]) === vertical(moves[i - 1][0]) ? 0.2 * i : 0);
/* Жол бойындағы бірінші кедергі: жартас не жаға. Кедергісіз болса null */
export function blocked(moves) {
  let p = [0, 0];
  for (const [d, m] of moves) for (let k = 0; k < m / CELL; k++) { p = add(p, DIRS[d]); if (p[0] === ROCK[0] && p[1] === ROCK[1]) return { at: p, by: "rock" }; if (!inLake(p)) return { at: p, by: "shore" }; }
  return null;
}
export const same = (a, b) => a[0] === b[0] && a[1] === b[1];
export const near = (v, target) => Math.abs(v - target) < 1e-6;
export const fmtInt = (v) => String(Math.round(v));

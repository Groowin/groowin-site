/* Механикалық толқындар */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2;
/* Арқан: ұзындығы 6 м, 1 метрінің массасы 0,5 кг */
export const LONG = 6, CELLS = 120, MU = 0.5, speed = (F) => Math.sqrt(F / MU), rope = () => ({ y: new Array(CELLS + 1).fill(0), v: new Array(CELLS + 1).fill(0) });
/* Бас ұшы – y0 (қол не қозғалтқыш). fixed: шеті бекітілген, әйтпесе толқын шағылмай өтіп кетеді */
export function wave(s, y0, c, fade, fixed, dt) {
  const dx = LONG / CELLS, n = Math.max(1, Math.ceil(dt * c / (dx * 0.6))), h = dt / n, k = (c / dx) ** 2; let { y, v } = s; const from = y[0];
  for (let q = 1; q <= n; q++) { const w = v.slice(), z = y.slice(); z[0] = from + (y0 - from) * q / n; for (let i = 1; i < CELLS; i++) { w[i] += (k * (y[i - 1] - 2 * y[i] + y[i + 1]) - fade * v[i]) * h; } for (let i = 1; i < CELLS; i++) z[i] = y[i] + w[i] * h; z[CELLS] = fixed ? 0 : y[CELLS] - c * h / dx * (y[CELLS] - y[CELLS - 1]); y = z; v = w; } return { y, v };
}
/* Науадағы су: әр нүктенің тербелісі A·cos ωt + B·sin ωt. 1 бірлік – 10 см */
export const LEFT = -2.3, WALL = -0.7, WAVE_V = 0.9, spread = (r) => 1 / Math.sqrt(1 + 1.6 * r);
export function pair(x, z, gap, lam, both) { const k = TAU / lam; let A = 0, B = 0; for (const s of both ? [-1, 1] : [-1]) { const r = Math.hypot(x - LEFT, z - s * gap / 2), a = spread(r); A += a * Math.cos(k * r); B += a * Math.sin(k * r); } return [A, B]; }
export const pathGap = (x, z, gap) => Math.abs(Math.hypot(x - LEFT, z + gap / 2) - Math.hypot(x - LEFT, z - gap / 2));
export function slit(x, z, width, lam) {
  const k = TAU / lam, a = 0.75; if (x <= WALL) return [a * Math.cos(k * (x - LEFT)), a * Math.sin(k * (x - LEFT))];
  const n = Math.max(3, Math.ceil(width / lam * 8)), h = width / n; let A = 0, B = 0; for (let i = 0; i < n; i++) { const dz = z - (-width / 2 + (i + 0.5) * h), r = Math.max(0.06, Math.hypot(x - WALL, dz)), g = (x - WALL + 0.02) / r / Math.sqrt(r), p = k * (r + WALL - LEFT) - Math.PI / 4; A += g * Math.cos(p); B += g * Math.sin(p); } const m = a * h / Math.sqrt(lam); return [A * m, B * m];
}
export const size = ([A, B]) => Math.hypot(A, B);

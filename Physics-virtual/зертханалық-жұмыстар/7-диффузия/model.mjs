/* Зат бөлшектері: күйлері, броундық қозғалыс, диффузия, өзара әсер. Ыдыстың өлшемі шартты бірлікте */
export const BOX = { x: 1.5, y: 2.2, z: 0.7 }, GRAIN = 0.13, COUNT = { solid: 100, liquid: 100, gas: 26 }, FLOOR_GAP = 0.02;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* Бөлшектердің орташа жылдамдығы √T-ға пропорционал, 20 °C-та 1 */
export const heat = (c) => Math.sqrt((c + 273) / 293);
const ROWS = { x: 10, z: 2, y: 5 }, near2 = (rnd, w) => (rnd() * 2 - 1) * w;
export const lattice = () => { const out = [], dx = 2 * (BOX.x - GRAIN) / (ROWS.x - 1), dz = 0.62; for (let j = 0; j < ROWS.y; j++) for (let k = 0; k < ROWS.z; k++) for (let i = 0; i < ROWS.x; i++) out.push([-BOX.x + GRAIN + i * dx, GRAIN + FLOOR_GAP + j * 0.27, (k - 0.5) * dz]); return out; };
/* Қатты мен сұйықтың үсті: піспек бұдан төмен түспейді. Газ үш есеге дейін сығылады */
export const LOWEST = { solid: 0.62, liquid: 0.7, gas: 0.33 };
export function createGrains(kind, rnd = Math.random) {
  const sites = lattice(), v0 = kind === "gas" ? 1.7 : 0.7, list = Array.from({ length: COUNT[kind] }, (_, i) => { const u = near2(rnd, 1), a = rnd() * 6.28, s = Math.sqrt(1 - u * u); return { p: kind === "gas" ? [near2(rnd, BOX.x - GRAIN), GRAIN + rnd() * (BOX.y - 2 * GRAIN), near2(rnd, BOX.z - GRAIN)] : [...sites[i]], home: sites[i], v: [s * Math.cos(a) * v0, u * v0, s * Math.sin(a) * v0], f: [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28] }; }); let time = 0;
  const walls = (g, top) => { const lim = [BOX.x - GRAIN, 0, BOX.z - GRAIN]; for (const k of [0, 2]) if (Math.abs(g.p[k]) > lim[k]) { g.p[k] = Math.sign(g.p[k]) * lim[k]; g.v[k] = -Math.sign(g.p[k]) * Math.abs(g.v[k]); } if (g.p[1] < GRAIN) { g.p[1] = GRAIN; g.v[1] = Math.abs(g.v[1]); } if (g.p[1] > top - GRAIN) { g.p[1] = Math.max(GRAIN, top - GRAIN); g.v[1] = -Math.abs(g.v[1]); } };
  function apart() { const min = 2 * GRAIN; for (let i = 0; i < list.length; i++) for (let j = 0; j < i; j++) { const a = list[i], b = list[j], dx = a.p[0] - b.p[0], dy = a.p[1] - b.p[1], dz = a.p[2] - b.p[2], d2 = dx * dx + dy * dy + dz * dz; if (d2 >= min * min || d2 < 1e-9) continue; const d = Math.sqrt(d2), push = (min - d) / 2, u = [dx / d, dy / d, dz / d], w = (a.v[0] - b.v[0]) * u[0] + (a.v[1] - b.v[1]) * u[1] + (a.v[2] - b.v[2]) * u[2]; for (let k = 0; k < 3; k++) { a.p[k] += u[k] * push; b.p[k] -= u[k] * push; if (w < 0) { a.v[k] -= u[k] * w; b.v[k] += u[k] * w; } } } }
  return { list, step(dt, hot = 1, top = BOX.y) {
    time += dt; if (kind === "solid") { for (const g of list) for (let k = 0; k < 3; k++) g.p[k] = g.home[k] + 0.026 * hot * hot * Math.sin(time * (15 + k * 2) + g.f[k]); return; }
    const s = v0 * hot; for (const g of list) { if (kind === "liquid") { for (let k = 0; k < 3; k++) g.v[k] += (rnd() - 0.5) * s * 0.5; g.v[1] -= 3.2 * dt; } const now = Math.hypot(...g.v) || 1, keep = s / now; for (let k = 0; k < 3; k++) { g.v[k] *= keep; g.p[k] += g.v[k] * dt; } if (kind === "liquid" && g.p[1] > 1.32) g.p[1] -= 2.4 * dt; walls(g, top); }
    apart(); for (const g of list) walls(g, top);
  } };
}
/* Броундық қозғалыс: ірі түйір пен көрінбейтін дерлік молекулалар; серпімді соқтығыс */
export const SMALL = 110, TINY = 0.05, dustMass = (r) => 9 * (r / 0.26) ** 3;
export function createBrown(rnd = Math.random) {
  const speed = 2.6, dust = { p: [0, BOX.y / 2, 0], v: [0, 0, 0], hits: 0 }, list = Array.from({ length: SMALL }, () => { const u = near2(rnd, 1), a = rnd() * 6.28, s = Math.sqrt(1 - u * u); return { p: [near2(rnd, 1) * BOX.x, rnd() * BOX.y, near2(rnd, 1) * BOX.z], v: [s * Math.cos(a) * speed, u * speed, s * Math.sin(a) * speed] }; });
  const wall = (o, r) => { const lo = [-BOX.x + r, r, -BOX.z + r], hi = [BOX.x - r, BOX.y - r, BOX.z - r]; for (let k = 0; k < 3; k++) { if (o.p[k] < lo[k]) { o.p[k] = lo[k]; o.v[k] = Math.abs(o.v[k]); } if (o.p[k] > hi[k]) { o.p[k] = hi[k]; o.v[k] = -Math.abs(o.v[k]); } } };
  return { list, dust, step(dt, hot, r, held = false) {
    const M = dustMass(r), n = Math.max(1, Math.ceil(dt / 0.012)), d = dt / n; for (let q = 0; q < n; q++) { if (!held) for (let k = 0; k < 3; k++) dust.p[k] += dust.v[k] * d; wall(dust, r); for (const o of list) { const now = Math.hypot(...o.v) || 1, keep = 1 + (speed * hot / now - 1) * 0.2; for (let k = 0; k < 3; k++) { o.v[k] *= keep; o.p[k] += o.v[k] * d; } wall(o, TINY); const g = [0, 1, 2].map((k) => o.p[k] - dust.p[k]), L = Math.hypot(...g), R = r + TINY; if (L >= R || L < 1e-6) continue; const u = g.map((x) => x / L), w = u.reduce((a, x, k) => a + x * (o.v[k] - dust.v[k]), 0); for (let k = 0; k < 3; k++) o.p[k] = dust.p[k] + u[k] * R; if (w >= 0) continue; dust.hits += 1; const j = 2 * w / (1 + 1 / M); for (let k = 0; k < 3; k++) { o.v[k] -= j * u[k]; if (!held) dust.v[k] += j * u[k] / M; } } }
  } };
}
/* Судың тұтқырлығы, мПа·с; диффузия жылдамдығы D ~ T/η, 20 °C-та 1 */
export const thickness = (c) => 0.02414 * 10 ** (247.8 / (c + 133.15));
export const spreadRate = (c) => (c + 273.15) / thickness(c) / (293.15 / thickness(20));
/* Түптегі бояудың h (0…1) биіктіктегі мөлшері; соңында барлық жерде 1 */
export function dye(h, tau) { if (tau <= 0) return 0; let c = 1; for (let n = 1; n < 60; n++) { const k = n * Math.PI, e = Math.exp(-k * k * tau); if (e < 1e-5) break; c += 2 * e * Math.cos(k * h); } return Math.max(0, c); }
export const evenness = (tau) => (tau <= 0 ? 0 : dye(1, tau) / dye(0, tau));
/* Екі молекула: r — r₀-мен өлшенген арақашықтық. Оң — тебілу, теріс — тартылу */
export const STIFF = 3, FAR = 2.1;
export const between = (r) => { const e = Math.exp(-STIFF * (r - 1)); return 4 * (e * e - e); };
export function bond({ r, v }, dt) { let x = r, w = v; const n = Math.max(1, Math.ceil(dt * 240)), d = dt / n; for (let i = 0; i < n; i++) { w += (between(x) * 9 - 8 * w) * d; x += w * d; } return { r: x, v: w }; }

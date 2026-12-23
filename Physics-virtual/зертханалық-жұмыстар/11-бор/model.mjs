/* Бор постулаттары, Франк–Герц тәжірибесі. Энергия – эВ, толқын – нм */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), RY = 13.6, HC = 1239.84, TOP = 5;
export const level = (n) => -RY / n ** 2, gap = (a, b) => Math.abs(level(a) - level(b)), waveOf = (ev) => HC / ev, seen = (nm) => nm >= 390 && nm <= 760;
/* Фотон энергиясы дәл келсе – деңгей нөмірі; 13,6 эВ-тан асса – "free"; әйтпесе 0 */
export const TOL = 0.08, target = (from, ev) => { if (ev >= -level(from)) return "free"; for (let n = from + 1; n <= TOP; n++) if (Math.abs(gap(from, n) - ev) <= TOL) return n; return 0; };
/* Сынап буы: электрон 4,9 эВ-ты бір-ақ береді */
export const HG = 4.9, HG_LINE = 253, hits = (U) => Math.floor(U / HG + 1e-9);
const passing = (U) => { const rest = U - HG * Math.max(0, hits(U)); return U <= 0 ? 0 : clamp((rest - 0.5) / 2.6, 0, 1); };
export const current = (U) => { let s = 0; for (let i = -4; i <= 4; i++) s += passing(U + i * 0.09); return 100 * (U / 15) ** 0.8 * (0.14 + 0.86 * s / 9) * (U > 0.05 ? 1 : 0); };
/* Орбитадағы толқын: шеңберге N толқын сыйса; бүтін болса, өзімен-өзі тұтасады */
export const closes = (N) => Math.abs(N - Math.round(N)) < 0.03;

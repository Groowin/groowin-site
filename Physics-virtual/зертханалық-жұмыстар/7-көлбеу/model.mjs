/* Көлбеу жазықтық: қайық пирске шығады. SI бірліктері, күш динамометрдегідей 10 Н-ға дейін дөңгеленеді */
export const WEIGHT = 600, HEIGHT = 1, LENGTHS = [2, 2.5, 3, 4], MAX = 450, MU = { skid: Math.SQRT2 / 4, wheels: Math.SQRT2 / 16 };
export const slope = (L) => Math.asin(HEIGHT / L);
export const foot = (L) => Math.sqrt(L * L - HEIGHT * HEIGHT);
export const ideal = (L) => WEIGHT * HEIGHT / L;
export const rub = (L, way) => Math.round(MU[way] * WEIGHT * Math.cos(slope(L)) / 10) * 10;
export const pull = (L, way) => Math.round(ideal(L) + rub(L, way));
export const useful = () => WEIGHT * HEIGHT;
export const spent = (L, way) => pull(L, way) * L;
export const efficiency = (L, way) => useful() / spent(L, way) * 100;
export const canPull = (L, way) => pull(L, way) <= MAX;
export const nearestLength = (v) => LENGTHS.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
/* Қайық нүкте деп алынады: s жолға s · h / l биіктік сәйкес */
export const risen = (s, L) => s * HEIGHT / L;
/* Қайықтың ортасы: s — арқанның тартылған ұзындығы. Алдымен көлбеумен, соңында пирс үстімен жүреді */
export const BOAT = 1.6;
export function pose(s, L) { const a = slope(L), c = s + BOAT / 2; if (c <= L) return { x: -foot(L) + c * Math.cos(a), y: c * Math.sin(a), a }; const over = c - L, k = Math.min(1, over / 0.45); return { x: over, y: HEIGHT, a: a * (1 - k * k * (3 - 2 * k)) }; }
export const comma = (v, n = 1) => String(Math.round(v * 10 ** n) / 10 ** n).replace(".", ",").replace("-", "−");
export const isNear = (v, r, e = 0.005) => Math.abs(v - r) <= Math.abs(r) * e;

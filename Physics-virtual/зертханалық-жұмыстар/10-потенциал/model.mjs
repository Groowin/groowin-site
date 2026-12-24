/* Гаусс теоремасы, потенциал, біртекті өріс. Заряд – нКл, қашықтық – м */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), K_E = 9e9, EPS = 8.85e-12;
/* 1. Ағын: тек бет ішіндегі зарядтарға байланысты, В·м */
export const inside = (list, r) => list.filter((c) => Math.hypot(c.x, c.y) < r), flux = (list, r) => inside(list, r).reduce((s, c) => s + c.q, 0) * 1e-9 / EPS;
/* 2. Потенциал, В. Заряд жазықтықтан GAP биіктікте деп алынған, сондықтан шың шексіз емес */
export const GAP = 0.05, potential = (list, x, y) => list.reduce((s, c) => s + K_E * c.q * 1e-9 / Math.hypot(x - c.x, y - c.y, GAP), 0);
/* 3. Жұмыс: тек бастапқы және соңғы нүктеге байланысты, нДж (заряд – нКл) */
export const work = (q, from, to) => q * (from - to);
/* 4. Біртекті өріс: E = U / d; майлы тамшы ауырлық пен электр күшінің арасында */
export const G = 9.8, DROP_M = 4e-15, DROP_Q = 5 * 1.6e-19, evenField = (U, d) => U / d, dropAccel = (U, d) => DROP_Q * evenField(U, d) / DROP_M - G, balance = (d) => DROP_M * G * d / DROP_Q;

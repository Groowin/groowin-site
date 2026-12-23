/* Электрмагниттік тербелістер. Контур мәндері нақты: Гн, Ф, Кл, А; көріністе уақыт 200 есе баяулатылған */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2, SLOW = 200, U0 = 100;
export const period = (L, C) => TAU * Math.sqrt(L * C), energies = ({ q, i }, L, C) => ({ e: q * q / (2 * C), m: L * i * i / 2 });
/* feed – транзисторлы қоректендіру: ток бір бағытта жүргенде ғана ашылып, жоғалған энергияны толтырады */
export const FEED = 260, opened = (s, C, L, on) => on && s.i > 0 && (() => { const w = energies(s, L, C); return w.e + w.m < full(C); })(), full = (C) => C * U0 * U0 / 2;
export function contour(s, L, C, R, dt, on = false) { const n = Math.max(1, Math.ceil(dt / 2e-5)), h = dt / n; let { q, i } = s, heat = 0; for (let k = 0; k < n; k++) { const w = q * q / (2 * C) + L * i * i / 2, gain = on && i > 0 ? FEED * Math.max(0, 1 - w / full(C)) : 0; heat += R * i * i * h; i += (-q / C - R * i + gain * i) / L * h; q += i * h; } return { q, i, heat }; }
/* Терменвокс: қол мен антенна – сыйымдылығы өте аз конденсатор. d – ара қашықтық, м */
export const TL = 253.3e-6, TC = 100e-12, HAND = 0.0235e-12, NEAR = 0.1, FAR = 0.9, handC = (d) => HAND * (1 / d - 1 / FAR), waveF = (d) => 1 / (TAU * Math.sqrt(TL * (TC + handC(d)))), soundF = (d) => waveF(FAR) - waveF(d);
export function placeFor(f) { let a = NEAR, b = FAR; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (soundF(m) > f) a = m; else b = m; } return (a + b) / 2; }

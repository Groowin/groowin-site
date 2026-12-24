/* Толқын ұзындығының түсі: CIE 1931 қисықтарының жуықтауы, сызықтық RGB */
const bell = (x, m, a, b) => Math.exp(-0.5 * ((x - m) / (x < m ? a : b)) ** 2), inUnit = (v) => Math.min(1, Math.max(0, v));
export const cieRgb = (nm) => { const X = 1.056 * bell(nm, 599.8, 37.9, 31) + 0.362 * bell(nm, 442, 16, 26.7) - 0.065 * bell(nm, 501.1, 20.4, 26.2), Y = 0.821 * bell(nm, 568.8, 46.9, 40.5) + 0.286 * bell(nm, 530.9, 16.3, 31.1), Z = 1.217 * bell(nm, 437, 11.8, 36) + 0.681 * bell(nm, 459, 26, 13.8); return [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z]; };
/* Ең жарық құраушысы 1-ге тең; көрінетін аймақтың шетінде реңк өзгермейді, тек күңгірттенеді */
export const spectral = (nm) => { const c = cieRgb(Math.min(645, Math.max(425, nm))).map((v) => Math.max(0, v)), top = Math.max(...c, 1e-6), dim = nm > 650 ? 1 - (nm - 650) / 130 : nm < 420 ? 0.6 + (nm - 390) / 75 : 1; return c.map((v) => v / top * Math.min(1, Math.max(0.4, dim))); };
/* Сызықтық RGB → 0–255 */
export const css = (c) => c.map((v) => Math.round(255 * inUnit(v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)));

/* Дисперсия мен интерференция */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), RAD = Math.PI / 180;
/* Коши формуласы: n = A + B/λ², λ – микрометр */
export const GLASS = { crown: { name: "Крон", A: 1.5046, B: 0.0042 }, flint: { name: "Флинт", A: 1.728, B: 0.01342 }, water: { name: "Су", A: 1.324, B: 0.0031 } }, RED_NM = 656, VIOLET_NM = 410, index = (kind, nm) => GLASS[kind].A + GLASS[kind].B / (nm / 1000) ** 2;
/* Толқын ұзындығының түсі: CIE 1931 қисықтарының жуықтауы, сызықтық RGB */
const bell = (x, m, a, b) => Math.exp(-0.5 * ((x - m) / (x < m ? a : b)) ** 2);
const raw = (nm) => { const X = 1.056 * bell(nm, 599.8, 37.9, 31) + 0.362 * bell(nm, 442, 16, 26.7) - 0.065 * bell(nm, 501.1, 20.4, 26.2), Y = 0.821 * bell(nm, 568.8, 46.9, 40.5) + 0.286 * bell(nm, 530.9, 16.3, 31.1), Z = 1.217 * bell(nm, 437, 11.8, 36) + 0.681 * bell(nm, 459, 26, 13.8); return [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z]; };
export const spectral = (nm) => { const c = raw(nm).map((v) => Math.max(0, v)), top = Math.max(...c, 1e-6), dim = nm > 650 ? 1 - (nm - 650) / 130 : nm < 420 ? 0.6 + (nm - 390) / 75 : 1; return c.map((v) => v / top * clamp(dim, 0.4, 1)); };
export const css = (c) => c.map((v) => Math.round(255 * clamp(v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055, 0, 1)));
/* Снелл заңы векторлық түрде: d – бағыт, m – сәулеге қарсы нормаль, r = n₁/n₂ */
const dot = (a, b) => a[0] * b[0] + a[1] * b[1], along = (p, d, t) => [p[0] + d[0] * t, p[1] + d[1] * t];
export const bendRay = (d, m, r) => { const c = -dot(d, m), k = 1 - r * r * (1 - c * c); if (k < 0) return null; const q = r * c - Math.sqrt(k); return [r * d[0] + q * m[0], r * d[1] + q * m[1]]; };
/* Призма: төбесіндегі бұрыш APEX, turn – бұрылуы (градус), сәуле көлденең, y = 0 */
export const APEX = 45, SIDE = 1.35;
export const corners = (turn) => { const h = SIDE * Math.cos(APEX / 2 * RAD), w = SIDE * Math.sin(APEX / 2 * RAD), c = Math.cos(turn * RAD), s = Math.sin(turn * RAD); return [[0, h * 0.55], [-w, -h * 0.45], [w, -h * 0.45]].map(([x, y]) => [x * c - y * s, x * s + y * c]); };
const strike = (p, d, pts) => { let best = null; for (let i = 0; i < 3; i++) { const a = pts[i], b = pts[(i + 1) % 3], e = [b[0] - a[0], b[1] - a[1]], den = d[0] * e[1] - d[1] * e[0]; if (Math.abs(den) < 1e-9) continue; const q = [a[0] - p[0], a[1] - p[1]], t = (q[0] * e[1] - q[1] * e[0]) / den, u = (q[0] * d[1] - q[1] * d[0]) / den; if (t > 1e-6 && u >= 0 && u <= 1 && (!best || t < best.t)) { const l = Math.hypot(...e); let m = [e[1] / l, -e[0] / l]; if (dot(m, d) > 0) m = [-m[0], -m[1]]; best = { t, m, face: i }; } } return best; };
/* → { hit, exit, angle } ; angle – шыққан сәуленің көлденеңге бұрышы, градус; null – шықпайды */
export const prism = (turn, n) => { const pts = corners(turn), start = [-3, 0], d = [1, 0], a = strike(start, d, pts), hit = along(start, d, a.t), inner = bendRay(d, a.m, 1 / n), b = strike(hit, inner, pts), exit = along(hit, inner, b.t), out = bendRay(inner, b.m, n); return { hit, exit, angle: out ? Math.atan2(out[1], out[0]) / RAD : null, face: b.face }; };
/* Тамшы: радиусы 1, сәуле b биіктігінде → екі рет сынып, бір рет шағылады */
export const drop = (b, n) => { const s = Math.sqrt(1 - b * b), p0 = [-s, b], d1 = bendRay([1, 0], p0, 1 / n), t1 = -2 * dot(p0, d1), p1 = along(p0, d1, t1), k = 2 * dot(d1, p1), d2 = [d1[0] - k * p1[0], d1[1] - k * p1[1]], p2 = along(p1, d2, -2 * dot(p1, d2)), out = bendRay(d2, [-p2[0], -p2[1]], n); return { points: [p0, p1, p2], out, angle: Math.atan2(-out[1], -out[0]) / RAD }; };
export const bow = (n) => { let best = 0, at = 0; for (let b = 0; b < 1; b += 0.002) { const a = drop(b, n).angle; if (a > best) { best = a; at = b; } } return { angle: best, b: at }; };
/* Юнг тәжірибесі: y, d – мм, L – м, λ – нм */
export const LASER = { red: 650, green: 530, blue: 450 }, step = (nm, d, L) => nm * L / d / 1000, gap = (y, nm, d, L) => y / step(nm, d, L), light = (diff) => Math.cos(Math.PI * diff) ** 2;
/* Сабын қабыршағы: алдыңғы бетте жарты толқын жоғалады; u: 0 – төменгі шеті, 1 – жоғарғы шеті */
export const FILM_N = 1.33, film = (d, nm) => Math.sin(2 * Math.PI * FILM_N * d / nm) ** 2, thick = (u, thin) => { const top = 420 * (1 - thin) ** 2, low = 950 - 330 * thin; return low + (top - low) * u ** 0.85; };
const WHITE = [0, 1, 2].map((i) => { let s = 0; for (let l = 400; l <= 700; l += 10) s += raw(l)[i]; return s; });
export const filmTone = (d, light) => { if (light !== "white") return spectral(LASER[light]).map((v) => v * film(d, LASER[light])); const c = [0, 0, 0]; for (let l = 400; l <= 700; l += 10) { const f = film(d, l), q = raw(l); for (let i = 0; i < 3; i++) c[i] += q[i] * f; } return c.map((v, i) => clamp(v / WHITE[i], 0, 1)); };

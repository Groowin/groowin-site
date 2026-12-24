/* Көлбеу жазықтық: күштер, үйкеліс, күштен ұту, ПӘК. Күш — Н, ұзындық — м, g = 10 Н/кг */
export const G = 10, HEIGHT = 1, BOAT = 1.6;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const radians = (d) => d * Math.PI / 180;
export const degrees = (r) => r * 180 / Math.PI;
export const along = (m, deg) => m * G * Math.sin(radians(deg));
export const press = (m, deg) => m * G * Math.cos(radians(deg));
/* Беттің үйкеліс коэффициенті; tg α > μ болса, дене сырғанайды */
export const MU = { ice: 0.05, wood: 0.3, rubber: 0.6 };
export const slides = (deg, mu) => Math.tan(radians(deg)) > mu + 1e-9;
export const limitAngle = (mu) => degrees(Math.atan(mu));
export const sliding = (deg, mu) => Math.max(0, G * (Math.sin(radians(deg)) - mu * Math.cos(radians(deg))));
/* Тыныш тұрса, үйкеліс сырғытушы күшке тең, сырғанаса — μN */
export const friction = (m, deg, mu) => Math.min(along(m, deg), mu * press(m, deg));
/* Биіктігі HEIGHT пирске ұзындығы L тақтаймен шығару */
export const ROLL = { skid: 0.35, wheels: 0.09 };
export const slope = (L) => Math.asin(HEIGHT / L);
export const foot = (L) => Math.sqrt(L * L - HEIGHT * HEIGHT);
export const ideal = (m, L) => m * G * HEIGHT / L;
export const pull = (m, L, way) => ideal(m, L) + ROLL[way] * m * G * Math.cos(slope(L));
export const useful = (m) => m * G * HEIGHT;
export const spent = (m, L, way) => pull(m, L, way) * L;
export const efficiency = (L, way) => useful(1) / spent(1, L, way) * 100;
/* Қайықтың ортасы: алдымен тақтаймен, соңында пирс үстімен */
export function pose(s, L) { const a = slope(L), c = s + BOAT / 2; if (c <= L) return { x: -foot(L) + c * Math.cos(a), y: c * Math.sin(a), a }; const over = c - L, k = Math.min(1, over / 0.45); return { x: over, y: HEIGHT, a: a * (1 - k * k * (3 - 2 * k)) }; }

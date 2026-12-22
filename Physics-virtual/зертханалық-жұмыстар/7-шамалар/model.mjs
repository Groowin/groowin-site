/* Көл картасындағы векторлар. Ұзындық — метр, x шығысқа, y солтүстікке; бұрыш шығыстан сағат тіліне қарсы, градус */
export const RAD = Math.PI / 180, LONGEST = 500, STEP_M = 10;
/* Бастапқы нүктеден картаның шетіне дейін */
export const AREA = { x: [-400, 1000], y: [-320, 580] };
export const polar = (len, deg) => [len * Math.cos(deg * RAD), len * Math.sin(deg * RAD)];
export const size = ([x, y]) => Math.hypot(x, y);
export const angle = ([x, y]) => (Math.atan2(y, x) / RAD + 360) % 360;
export const plus = (a, b) => [a[0] + b[0], a[1] + b[1]];
/* Екі вектордың арасындағы бұрыш, 0–180° */
export const between = (d1, d2) => { const d = Math.abs(d1 - d2) % 360; return d > 180 ? 360 - d : d; };
/* Арасындағы бұрышқа байланысты қосындының модулі */
export const sumSize = (a, b, deg) => Math.sqrt(Math.max(0, a * a + b * b + 2 * a * b * Math.cos(deg * RAD)));
export const inside = ([x, y]) => x >= AREA.x[0] && x <= AREA.x[1] && y >= AREA.y[0] && y <= AREA.y[1];
/* Вектор картадан шығып кетсе, қысқартылады; екінші вектормен қосындысы да сыюы керек */
export function trim(len, deg, other = [0, 0]) { let n = Math.min(LONGEST, Math.max(0, Math.round(len / STEP_M) * STEP_M)); while (n > 0 && !(inside(polar(n, deg)) && inside(plus(polar(n, deg), other)))) n -= STEP_M; return n; }
/* Қайық: алдымен a, сосын b бойымен. s — жүрген жолы */
export const boatAt = (a, b, s) => { const la = size(a), lb = size(b); if (s <= la) return a.map((v) => (la ? v * s / la : 0)); const k = lb ? Math.min(1, (s - la) / lb) : 0; return [a[0] + b[0] * k, a[1] + b[1] * k]; };

/* Жұлдызды аспан, тәулік, жыл мезгілі, Ай фазасы. Бұрыштар градуспен */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), RAD = Math.PI / 180, YEAR = 365.24, MONTH = 29.53, TILT = 23.44;
/* Жұлдыздар: [тік шарықтау (сағат), еңістік, жұлдыздық шама] */
export const STARS = { dubhe: [11.06, 61.75, 1.8], merak: [11.03, 56.38, 2.4], phecda: [11.9, 53.69, 2.4], megrez: [12.26, 57.03, 3.3], alioth: [12.9, 55.96, 1.8], mizar: [13.4, 54.93, 2.2], alkaid: [13.79, 49.31, 1.9], polaris: [2.53, 89.26, 1.6], yildun: [17.54, 86.59, 4.2], umie: [16.77, 82.04, 4.2], umiz: [15.73, 77.79, 4.2], umih: [16.29, 75.76, 4.6], pherkad: [15.35, 71.83, 3], kochab: [14.85, 74.16, 2.1], caph: [0.15, 59.15, 2.3], schedar: [0.675, 56.54, 2.2], casg: [0.945, 60.72, 2.4], ruchbah: [1.43, 60.24, 2.7], segin: [1.91, 63.67, 3.4], deneb: [20.69, 45.28, 1.25], sadr: [20.37, 40.26, 2.2], cygd: [19.75, 45.13, 2.9], gienah: [20.77, 33.97, 2.5], albireo: [19.51, 27.96, 3.1], vega: [18.62, 38.78, 0.1], capella: [5.28, 46, 0.1], menk: [5.99, 44.95, 1.9], mirfak: [3.41, 49.86, 1.8], algol: [3.14, 40.96, 2.1], arcturus: [14.26, 19.18, 0], alderamin: [21.31, 62.59, 2.5], cepb: [21.48, 70.56, 3.2], cepg: [23.66, 77.63, 3.2], cepi: [22.83, 66.2, 3.5], cepz: [22.18, 58.2, 3.4], eltanin: [17.94, 51.49, 2.2], rastaban: [17.51, 52.3, 2.8], castor: [7.58, 31.89, 1.6], pollux: [7.76, 28.03, 1.1] };
export const LINES = [["dubhe", "merak", "phecda", "megrez", "dubhe"], ["megrez", "alioth", "mizar", "alkaid"], ["polaris", "yildun", "umie", "umiz", "umih", "pherkad", "kochab", "umiz"], ["caph", "schedar", "casg", "ruchbah", "segin"], ["deneb", "sadr", "albireo"], ["cygd", "sadr", "gienah"], ["alderamin", "cepb", "cepg", "cepi", "cepz", "alderamin"]];
/* day – көктемгі күн теңелуінен (21 наурыз) кейінгі тәулік; hour – жергілікті күн уақыты */
export const starTime = (day, hour) => (24 * day / YEAR + 12 + hour) % 24;
/* Солтүстікке қарағанда: жұлдыздың полюс айналасындағы бұрышы, 90° – тік жоғары, сағат тіліне қарсы өседі */
export const skyAngle = (ra, sidereal) => 90 + (sidereal - ra) * 15;
export const declination = (day) => TILT * Math.sin(2 * Math.PI * day / YEAR), noonHeight = (lat, day) => 90 - Math.abs(lat - declination(day));
export const dayLength = (lat, day) => 24 / Math.PI * Math.acos(clamp(-Math.tan(lat * RAD) * Math.tan(declination(day) * RAD), -1, 1));
/* Дүниежүзілік уақыт → Күн төбеде тұрған бойлық */
export const noonLongitude = (utc) => (12 - utc) * 15, moonLit = (age) => (1 - Math.cos(2 * Math.PI * age / MONTH)) / 2;
const MONTHS = [["қаңтар", 31], ["ақпан", 28], ["наурыз", 31], ["сәуір", 30], ["мамыр", 31], ["маусым", 30], ["шілде", 31], ["тамыз", 31], ["қыркүйек", 30], ["қазан", 31], ["қараша", 30], ["желтоқсан", 31]];
export const dateOf = (day) => { let n = (Math.round(day) + 79) % 365; for (const [name, len] of MONTHS) { if (n < len) return `${n + 1}\u00a0${name}`; n -= len; } return ""; };

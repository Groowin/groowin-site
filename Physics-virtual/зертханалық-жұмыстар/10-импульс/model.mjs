/* Импульс, соқтығыс, кері тебілу, реактивті қозғалыс. Масса — кг, жылдамдық — м/с, импульс — кг·м/с; оң бағыт — оңға */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const momentum = (m, v) => m * v;
/* Күш импульсі: F·Δt = m·Δv */
export const speedAfter = (force, t, m) => force * t / m;
/* Серпімсіз соқтығыс: екеуі бірге кетеді; серпімді: импульс те, кинетикалық энергия да сақталады */
export function collide(m1, v1, m2, v2, kind) { if (kind === "join") { const u = (m1 * v1 + m2 * v2) / (m1 + m2); return [u, u]; } return [((m1 - m2) * v1 + 2 * m2 * v2) / (m1 + m2), ((m2 - m1) * v2 + 2 * m1 * v1) / (m1 + m2)]; }
/* Тыныш тұрған екі дене серіппеден ажырайды: импульстері тең, бағыттары қарама-қарсы */
export const kick = (p, m1, m2) => [-p / m1, p / m2];
/* Циолковский формуласы. Зымыранның құр массасы DRY, т; u мен нәтиже — км/с */
export const DRY = 10, ORBIT = 7.9, BURN = 8;
export const rocketSpeed = (u, fuel, burnt) => u * Math.log((DRY + fuel) / (DRY + fuel - burnt));

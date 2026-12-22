/* Күш — [оңға, жоғары] құраушылары, ньютон. Сахнада 300 Н = 1 бірлік. */
export const NEWTONS = 300, SLACK = 1.2;
export const sumForces = (list) => list.reduce(([a, b], [x, y]) => [a + x, b + y], [0, 0]);
export const strength = ([x, y]) => Math.hypot(x, y);
export const polar = (f, degrees) => { const a = degrees * Math.PI / 180; return [f * Math.cos(a), f * Math.sin(a)]; };
export const heading = ([x, y]) => (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
/* Екі күштің арасындағы бұрыш, 0…180° */
export const angleBetween = (a, b) => { const d = Math.abs(heading(a) - heading(b)); return d > 180 ? 360 - d : d; };
export const forceGap = (a, b) => strength([a[0] - b[0], a[1] - b[1]]);
export const nearNumber = (a, b, d = 0.5) => Math.abs(a - b) <= d;
/* Серіппедегі сақина R бағытында R-ге пропорционал жылжиды, қададағысы орнында тұрады */
export const ringAt = (forces, pinned) => (pinned ? [0, 0] : sumForces(forces).map((v) => v / NEWTONS));
/* Арқанның ұшы: сақинадан күш бағытымен, күш өскен сайын алысырақ */
export const handAt = (ring, f) => { const n = strength(f) || 1, reach = SLACK + strength(f) / NEWTONS; return [ring[0] + f[0] / n * reach, ring[1] + f[1] / n * reach]; };
/* handAt-тың кері амалы: қол тұрған жерден күшті табады */
export function pullFrom(hand, others, pinned, max = 600) {
  const [cx, cy] = ringAt(others, pinned), d = [hand[0] - cx, hand[1] - cy], n = strength(d) || 1, f = Math.min(max, Math.max(50, (n - SLACK) * NEWTONS / (pinned ? 1 : 2))); return [d[0] / n * f, d[1] / n * f];
}
/* Тек бағыты өзгеретін арқан: 15° сайын тоқтайды */
export const turned = (hand, ring, f, [from, to]) => { let a = heading([hand[0] - ring[0], hand[1] - ring[1]]); if (a > 270) a = 0; return polar(f, Math.min(to, Math.max(from, Math.round(a / 15) * 15))); };
/* Арба арқанындағы балалар: side −1 сол жақ, 1 оң жақ */
export const cartForces = (people) => people.filter((p) => p.side).map((p) => [p.side * p.f, 0]);

/* Механикалық жұмыс және қуат. Ұзындық — м, масса — кг, уақыт — с */
export const G = 10, SACK = 20, BED = 1.5, WAY = 4, PULL = 100, RUB = 100, STEEP = 60, WINCH = 750, LOAD = 100, LIFT = 3, HAND_SPEED = 1.4, FALL_SPEED = 3;
export const weight = (m) => m * G;
/* A = F·s·cos α; нөлге жақын қателік толық нөл болады */
export function work(force, way, angle = 0) { const a = force * way * Math.cos(angle * Math.PI / 180); return Math.abs(a) < 1e-9 ? 0 : a; }
/* Көтеру жұмысы тек биіктікке байланысты: жолы қисық болса да, қол дірілдесе де бірдей */
export const liftWork = (m, height) => work(weight(m), height);
export const power = (a, t) => (t > 0 ? a / t : 0);
/* Қуаты тұрақты шығыр: жүк ауыр болса, баяу көтереді */
export const hoistSpeed = (m) => WINCH / weight(m);
/* Қап қолға ілеседі, бірақ шекті жылдамдықтан аспайды */
export function chase(from, to, cap, dt) { const dx = to.x - from.x, dy = to.y - from.y, d = Math.hypot(dx, dy), step = cap * dt; return d <= step ? { x: to.x, y: to.y } : { x: from.x + dx / d * step, y: from.y + dy / d * step }; }
export const EDGE = -0.4, TOP = 2.05, LEFT = -2.4, RIGHT = 0.8, REST = 0.45;
/* Жүк машинасының қабырғасы: қорабынан төмен тұрған қап ішке өте алмайды */
export function barrier(from, to) { const low = from.y < BED; return { x: Math.min(low ? EDGE : RIGHT, Math.max(LEFT, to.x)), y: Math.min(TOP, Math.max(from.x > EDGE ? BED : 0, to.y)) }; }
export const overBed = (p) => p.x > 0;
export const comma = (v, n = 1) => String(Math.round(v * 10 ** n) / 10 ** n).replace(".", ",").replace("-", "−");
export const isNear = (v, r, e = 0.005) => Math.abs(v - r) <= Math.abs(r) * e;

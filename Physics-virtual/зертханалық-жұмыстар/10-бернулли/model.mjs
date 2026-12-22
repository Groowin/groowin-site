/* Идеал сұйықтың ағыны. Арна: кең жері 12 см², ені тұрақты, сондықтан биіктігі ауданға тура пропорционал */
export const WIDE = 12, TIGHT = 3.5, G = 10, WATER = 1000, AIR = 1.25, STILL_CM = 90, ROOF = { area: 50, weight: 45000 }, TANK = { stand: 1.5, water: 2, min: 0.2, max: 1.7 };
/* Су ағыны: S·v = тұрақты; v1 — кең жердегі жылдамдық, м/с */
export const speedAt = (v1, area) => v1 * WIDE / area;
/* Екі жердегі қысым айырмасы, Па: ρ(v₂² − v₁²)/2 */
export const dropPa = (v1, area) => WATER * (speedAt(v1, area) ** 2 - v1 ** 2) / 2;
export const dropCm = (v1, area) => dropPa(v1, area) / (WATER * G) * 100;
export const columnCm = (v1, area) => STILL_CM - dropCm(v1, area);
/* Шатырдың үстіндегі жел: қысым ρv²/2-ге кемиді, астындағы тынық ауа жоғары итереді */
export const windPa = (v) => AIR * v * v / 2;
export const liftN = (v) => windPa(v) * ROOF.area;
export const flies = (v) => liftN(v) > ROOF.weight;
/* Бөшкедегі тесік: h — су бетінен тереңдігі, м */
export const jetSpeed = (h) => Math.sqrt(2 * G * h);
export const jetY = (h) => TANK.stand + TANK.water - h;
export const jetRange = (h) => jetSpeed(h) * Math.sqrt(2 * jetY(h) / G);
export const digits = (v) => { const s = String(Math.round(v)); return s.length < 5 ? s : s.replace(/\B(?=(\d{3})+$)/g, "\u00a0"); };
export const comma = (v, n = 1) => String(Math.round(v * 10 ** n) / 10 ** n).replace(".", ",");
export const isNear = (v, r) => Math.abs(v - r) <= Math.abs(r) * 0.005;

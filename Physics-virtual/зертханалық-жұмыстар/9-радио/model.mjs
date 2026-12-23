/* Электромагниттік толқындар, радиобайланыс */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2, LIGHT = 3e8;
/* 1. Көріністің 1 бірлігі – 0,75 м; толқын баяулатылған: секундына 2,2 бірлік */
export const METRE = 0.75, SEEN_V = 2.2, STEP = 1 / 60, CELLS = 152, lengthOf = (mhz) => LIGHT / (mhz * 1e6), seenRate = (mhz) => SEEN_V / (lengthOf(mhz) / METRE);
/* Заряд серіппелі ілінген дене сияқты қолға ереді; өріс оның үдеуіне пропорционал */
const FOLLOW = 13;
export const follow = (q, goal, dt) => { const a = FOLLOW * FOLLOW * (goal - q.y) - 2 * FOLLOW * q.v, v = q.v + a * dt; return { y: q.y + v * dt, v, a }; };
export const feed = (trace, value) => [value, ...trace.slice(0, -1)];
/* 2. Тор сымдары мен қабылдағыштың бұрышы тік бағыттан есептеледі. Сымға параллель өріс өтпейді */
const rad = (d) => d * Math.PI / 180;
export const passed = (wall, grid) => wall === "metal" ? { amp: 0, dir: 0 } : wall === "wood" ? { amp: 0.95, dir: 0 } : wall === "grid" ? { amp: Math.abs(Math.sin(rad(grid))), dir: grid - 90 } : { amp: 1, dir: 0 };
export const received = (wall, grid, turn) => { const p = passed(wall, grid); return (p.amp * Math.cos(rad(turn - p.dir))) ** 2; };
/* 3. Радиостанциялар, кГц; контурдың резонансы */
export const STATIONS = [{ name: "Домбыра", khz: 680 }, { name: "Вальс", khz: 1000 }, { name: "Марш", khz: 1360 }], BAND = [550, 1550], WIDTH = 22;
export const caught = (khz, station) => 1 / (1 + ((khz - station.khz) / WIDTH) ** 2);
export const nearest = (khz) => STATIONS.reduce((a, b) => (Math.abs(b.khz - khz) < Math.abs(a.khz - khz) ? b : a));
/* 4. Радар */
export const KM = 50, echoMs = (km) => 2 * km * 1000 / LIGHT * 1000;

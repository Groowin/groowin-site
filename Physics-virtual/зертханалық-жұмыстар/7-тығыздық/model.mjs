/* Масса (г), көлем (см³), тығыздық (г/см³). 1 мл = 1 см³ */
export const MATTER = { iron: { name: "Темір", rho: 7.8 }, copper: { name: "Мыс", rho: 8.9 }, aluminium: { name: "Алюминий", rho: 2.7 }, basalt: { name: "Базальт", rho: 3 }, pine: { name: "Қарағай", rho: 0.5 } };
export const LIQUIDS = { water: { name: "Су", rho: 1 }, brine: { name: "Тұзды су", rho: 1.2 }, oil: { name: "Май", rho: 0.9 } };
export const POUR = 60, FULL = 120, AREA = 8, SIZE = { min: 8, max: 40 };
/* Керн — жерден бұрғылап алынған цилиндр үлгі, қимасы 8 см² */
export const volumeOf = (length) => AREA * length;
export const massOf = (matter, volume) => MATTER[matter].rho * volume;
/* Дененің сұйыққа батқан бөлігі: жеңілі қалқиды */
export const sunk = (rho, liquid) => Math.min(1, rho / liquid);
/* Мензурканың көрсетуі. pressed — қалқыған денені сыммен толық батырған кез */
export const level = (matter, volume, liquid, pressed = false) => POUR + volume * (pressed ? 1 : sunk(MATTER[matter].rho, LIQUIDS[liquid].rho));
export const density = (mass, volume) => mass / volume;
/* Таразының көрсетуі: 0,1 г-ға дейін */
export const scale = (g) => Math.round(g * 10) / 10;

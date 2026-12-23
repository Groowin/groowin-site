/* ЭҚК, токтың жұмысы мен қуаты, Джоуль–Ленц заңы */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), MAINS = 220;
/* Толық тізбек: I = ε / (R + r), U = ε − I·r */
export function source(emf, r, R, on = true) { const I = on ? emf / (R + r) : 0; return { I, U: emf - I * r, lost: I * r, useful: I * I * R, heat: I * I * r }; }
/* Асхана құралдары, Вт */
export const TOOLS = [{ id: "lamp", name: "Шам", P: 60 }, { id: "fan", name: "Желдеткіш", P: 40 }, { id: "kettle", name: "Шәйнек", P: 1800 }, { id: "heater", name: "Жылытқыш", P: 1500 }];
export const power = (on) => TOOLS.reduce((s, t, i) => s + (on[i] ? t.P : 0), 0), amps = (P) => P / MAINS, kilowattHours = (P, seconds) => P * seconds / 3.6e6, trips = (P, limit) => amps(P) > limit;
/* Джоуль–Ленц: Дж */
export const WIRES = { nichrome: { name: "Нихром", R: 27 }, copper: { name: "Мыс", R: 0.45 } }, joule = (I, R, t) => I * I * R * t, TOAST = 60000;

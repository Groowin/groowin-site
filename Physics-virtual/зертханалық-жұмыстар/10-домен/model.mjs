/* Заттың магниттік қасиеттері */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* Магнит өрісі қашықтыққа қарай әлсірейді, шартты бірлік */
export const near = (d) => 2 / (1 + (Math.max(0, d) / 0.2) ** 2);
/* Гистерезис: зат өрістің Hc-ден артық өзгерісіне ғана ілеседі. s – «жадтағы» өріс */
export const METAL = { iron: { name: "Темір", hc: 0.01 }, steel: { name: "Болат", hc: 0.62 } };
export const follow = (s, H, kind) => Math.max(H - METAL[kind].hc, Math.min(H + METAL[kind].hc, s));
export const magnetised = (s) => Math.tanh(s / 0.5);
export const CLIPS = 5, clips = (m) => Math.round(Math.abs(m) * CLIPS);
/* Кюри нүктесі, °C; спонтан магниттелу T → Tк кезінде жоғалады */
export const CURIE = { ni: { name: "Никель", t: 358 }, fe: { name: "Темір", t: 770 }, co: { name: "Кобальт", t: 1120 } }, FLAME = 1000, ROOM = 20;
export const order = (T, kind) => { const k = (T + 273) / (CURIE[kind].t + 273); return k >= 1 ? 0 : Math.sqrt(1 - k); };
export const STOP = 0.42;
export function pendulum(s, { kind, burner, magnet = 0.42 }, dt) { let { a, w, T } = s; const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let i = 0; i < n; i++) { const heat = clamp(1.35 - Math.abs(a - burner) / 0.12, 0, 1); T += heat > 0 ? (FLAME * heat - T) * 0.34 * h * (T < FLAME * heat ? 1 : 0.7) : (ROOM - T) * 0.17 * h; const gap = Math.max(0, magnet - a); w += (-9 * Math.sin(a) + order(T, kind) * 4 / (0.2 + gap * 4) - 1.6 * w) * h; a += w * h; if (a > STOP) { a = STOP; w = Math.min(0, w * -0.12); } } return { a, w, T }; }
/* Салыстырмалы магнит өтімділігі */
export const STUFF = { fe: { name: "Темір", kind: "ferro", mu: "≈ 5000" }, al: { name: "Алюминий", kind: "para", mu: "1,00002" }, bi: { name: "Висмут", kind: "dia", mu: "0,99983" } };
/* Ілулі үлгінің ауытқуы: + магнитке қарай, − магниттен әрі. Al мен Bi ауытқуы көріну үшін үлкейтілген */
export const pull = (id, d) => { const k = 1 / (1 + (Math.max(0, d) / 0.55) ** 2); return { ferro: d < 0.75 ? d : 0.12 * k, para: 0.17 * k, dia: -0.17 * k }[STUFF[id].kind]; };
export const BITS = 16, bits = (tape) => tape.map((v) => (v > 0 ? "1" : "0")).join("");

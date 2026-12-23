/* Қатты дененің қысымы: күш — Н, аудан — дм² (жәшік), м² (доңғалақ), см² (қазық); қысым — Па */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const BLOCK = 180, PLATE = 200, PLATES = 5;
/* Тастың үш қыры: ені × биіктігі × тереңдігі, дм */
export const POSES = { wide: [3, 1, 2], side: [3, 2, 1], tall: [1, 3, 2] };
export const footArea = ([w, , d]) => w * d;
export const pressure = (force, m2) => force / m2;
/* Іздің тереңдігі, см: құм нығыздала берген сайын баяулайды */
export const sinkDepth = (p) => 1.4 * Math.sqrt(p / 1000);
/* Жолсыз көліктің бір дөңгелегі: жанасу ауданы, м² */
export const WHEELS = { track: { name: "Шынжыр табан", area: 0.5, width: 0.34 }, wide: { name: "Кең шина", area: 0.08, width: 0.34 }, slim: { name: "Тар шина", area: 0.02, width: 0.14 } };
/* Қазық тақырға 2 МПа-дан бастап енеді; тереңдігі — см */
export const CLAY = 2e6;
export const pegPressure = (force, cm2) => force * 1e4 / cm2;
export const pegDepth = (p) => (p <= CLAY ? 0 : Math.min(26, 5.4 * Math.log2(p / CLAY)));
/* Құм бетінің биіктігі: басылған жері төмен, шеті сәл көтеріңкі. print: { x, z, w, d } не { x, z, r }; cone — үшкір қазықтың көлбеуі; sink — бірлікпен */
export function sandHeight(x, z, prints) {
  let low = 0, rim = 0; for (const p of prints) { if (!p.sink) continue; if (p.cone) { const far = Math.hypot(x - p.x, z - p.z); if (far < p.r) low = Math.max(low, p.sink - far * p.cone); else if (far < p.r + 0.35) rim = Math.max(rim, Math.sin((far - p.r) / 0.35 * Math.PI) * Math.min(0.09, p.sink * 0.1)); continue; } const out = p.r ? Math.hypot(x - p.x, z - p.z) - p.r : Math.max(Math.abs(x - p.x) - p.w / 2, Math.abs(z - p.z) - p.d / 2); if (out <= 0) low = Math.max(low, p.sink); else if (out < 0.35) rim = Math.max(rim, Math.sin(out / 0.35 * Math.PI) * p.sink * 0.22); } return low ? -low : rim;
}

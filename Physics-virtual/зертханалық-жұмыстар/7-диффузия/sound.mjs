import { createAudio } from "../ортақ/audio.mjs";
/* Шайхана: самаурын гүілі мен кесе сыңғыры */
const teahouse = (a) => { const hum = () => { if (a.ready && !document.hidden) { a.burst(260, 160, 2.4, 0.012); if (Math.random() < 0.3) { const f = 1900 + Math.random() * 700; a.tone("sine", f, f, 0.35, 0.012, 0.5); } } setTimeout(hum, 2200); }; setTimeout(hum, 600); };
export function createSound() { const a = createAudio(teahouse); return Object.assign(a, { press: () => a.tone("sine", 190, 150, 0.07, 0.05), stop: () => a.tone("triangle", 130, 90, 0.12, 0.1), knock: () => a.tone("sine", 900 + Math.random() * 500, 800, 0.025, 0.012), drop() { a.tone("sine", 620, 1250, 0.09, 0.09); a.tone("sine", 540, 1050, 0.09, 0.06, 0.1); }, snap() { a.tone("triangle", 420, 640, 0.09, 0.07); } }); }

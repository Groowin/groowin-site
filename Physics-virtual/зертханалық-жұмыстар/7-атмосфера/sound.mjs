import { createAudio } from "../ортақ/audio.mjs";
/* Шыңның желі */
const wind = (a) => { const gust = () => { if (a.ready && !document.hidden) a.burst(260 + Math.random() * 180, 520, 2.6, 0.014, 0.6); setTimeout(gust, 3200 + Math.random() * 3000); }; setTimeout(gust, 900); };
export function createSound() { const a = createAudio(wind); return Object.assign(a, { hiss() { a.burst(2600, 1400, 0.22, 0.045); }, drop() { a.burst(1300, 600, 0.14, 0.05); }, spill() { a.burst(1500, 400, 0.7, 0.1); }, step() { a.burst(700, 300, 0.07, 0.05); }, knock() { a.tone("sine", 160, 90, 0.16, 0.12); }, pop() { a.tone("sine", 90, 40, 0.3, 0.2); a.burst(900, 200, 0.3, 0.12); }, squeeze() { a.tone("sine", 210, 190, 0.08, 0.03); } }); }

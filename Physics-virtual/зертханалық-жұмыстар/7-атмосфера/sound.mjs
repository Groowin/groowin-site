import { createAudio } from "../ортақ/audio.mjs";
/* Тау желі */
const gale = (a) => { const blow = () => { if (a.ready && !document.hidden) { a.burst(520, 300, 2.8, 0.024, 0.6); a.burst(900, 1300, 1.8, 0.008, 4); } setTimeout(blow, 2500 + Math.random() * 2200); }; setTimeout(blow, 800); };
export function createSound() { const a = createAudio(gale); return Object.assign(a, { hiss: () => a.burst(3200, 1600, 0.35, 0.05), pop() { a.burst(900, 180, 0.3, 0.22); a.tone("sine", 210, 60, 0.25, 0.16); }, clink: () => a.tone("triangle", 1900, 1500, 0.12, 0.05), gulp() { a.tone("sine", 240, 420, 0.16, 0.06); a.burst(700, 400, 0.2, 0.05); }, step: () => a.burst(1500, 700, 0.09, 0.04) }); }

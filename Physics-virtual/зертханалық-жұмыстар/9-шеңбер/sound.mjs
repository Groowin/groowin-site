import { createAudio } from "../ортақ/audio.mjs";
/* Велотрек: алыстан зырылдап өткен велосипедтер */
const hall = (a) => { const pass = () => { if (a.ready && !document.hidden) { a.burst(300, 900, 0.9, 0.018, 0.8); setTimeout(() => a.burst(900, 250, 1.1, 0.018, 0.8), 850); } setTimeout(pass, 6000 + Math.random() * 6000); }; setTimeout(pass, 2500); };
export function createSound() { const a = createAudio(hall); return Object.assign(a, { ratchet: () => a.burst(2600, 2100, 0.025, 0.05, 3), stick: () => a.tone("triangle", 420, 520, 0.07, 0.08), splash() { a.burst(1700, 700, 0.18, 0.1, 1.4); a.tone("sine", 900, 1500, 0.09, 0.06); }, lap: () => a.tone("sine", 990, 985, 0.12, 0.08) }); }

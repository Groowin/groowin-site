import { createAudio } from "../ортақ/audio.mjs";
/* Әншіқұмның гүрілі мен жел */
const dune = (a) => { const hum = () => { if (a.ready && !document.hidden) { a.tone("sine", 92, 86, 3.4, 0.04); a.tone("sine", 138, 131, 3, 0.014); a.burst(420, 260, 2.6, 0.012, 0.5); } setTimeout(hum, 5600 + Math.random() * 3800); }; setTimeout(hum, 1000); };
export function createSound() { const a = createAudio(dune); return Object.assign(a, { thud(p = 9000) { a.tone("sine", 120, 45, 0.22, 0.14); a.burst(700, 240, 0.25, Math.min(0.15, 0.05 + p / 90000)); }, clank() { a.tone("triangle", 640, 420, 0.12, 0.07); a.burst(2200, 900, 0.06, 0.05, 2); }, roll: () => a.burst(480, 260, 0.14, 0.05), dig: () => a.burst(300, 160, 0.1, 0.06) }); }

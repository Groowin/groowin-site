import { createAudio } from "../ортақ/audio.mjs";
/* Әншіқұмның гүрілі мен жел */
const dune = (a) => { const hum = () => { if (a.ready && !document.hidden) { a.tone("sine", 92, 86, 3.4, 0.05); a.tone("sine", 138, 131, 3, 0.018); a.burst(420, 260, 2.6, 0.012, 0.5); } setTimeout(hum, 5200 + Math.random() * 3800); }; setTimeout(hum, 1000); };
export function createSound() { const a = createAudio(dune); return Object.assign(a, { thud(p) { a.tone("sine", 120, 45, 0.22, 0.16); a.burst(700, 240, 0.25, Math.min(0.16, 0.05 + p / 90000)); }, step() { a.burst(900, 380, 0.09, 0.05); }, turn() { a.burst(500, 900, 0.18, 0.05); }, creak() { a.tone("triangle", 180, 150, 0.12, 0.05); }, dig() { a.burst(300, 160, 0.12, 0.08); } }); }

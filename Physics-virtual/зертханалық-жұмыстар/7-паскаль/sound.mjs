import { createAudio } from "../ортақ/audio.mjs";
/* Ертістің суы */
const river = (a) => { const wave = () => { if (a.ready && !document.hidden) a.burst(300 + Math.random() * 200, 700, 1.8, 0.012, 0.5); setTimeout(wave, 2400 + Math.random() * 2200); }; setTimeout(wave, 900); };
export function createSound() { const a = createAudio(river); return Object.assign(a, { splash() { a.burst(1500, 700, 0.16, 0.05); }, press() { a.tone("sine", 95, 120, 0.2, 0.06); }, gate() { a.tone("triangle", 110, 70, 0.5, 0.07); a.burst(400, 200, 0.5, 0.05); }, valve() { a.tone("triangle", 320, 260, 0.14, 0.05); a.tone("triangle", 260, 320, 0.14, 0.04); }, horn() { a.tone("sawtooth", 146, 146, 0.9, 0.04); a.tone("sawtooth", 185, 185, 0.9, 0.03); } }); }

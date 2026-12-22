import { createAudio } from "../ортақ/audio.mjs";
/* Кешкі жел */
const wind = (a) => { const blow = () => { if (a.ready && !document.hidden) a.burst(240, 420, 1.8, 0.012); setTimeout(blow, 4200 + Math.random() * 3800); }; setTimeout(blow, 1200); };
export function createSound() { const a = createAudio(wind); return Object.assign(a, { thud() { a.tone("sine", 120, 60, 0.18, 0.16); a.burst(300, 120, 0.12, 0.05); }, snowStep() { a.burst(1500, 900, 0.07, 0.03); }, roll() { a.burst(420, 340, 0.1, 0.025); }, motor() { a.tone("sawtooth", 88, 92, 0.22, 0.018); }, lever() { a.tone("square", 420, 260, 0.06, 0.04); } }); }

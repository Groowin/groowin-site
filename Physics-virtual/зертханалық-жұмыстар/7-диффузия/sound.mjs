import { createAudio } from "../ортақ/audio.mjs";
/* Шайхана: домбыра шертілгендей сирек әуен */
const tune = (a) => { const NOTES = [196, 294, 262, 294, 330, 294, 262, 220]; let i = 0; const beat = () => { if (a.ready && !document.hidden) { const f = NOTES[i % 8]; a.tone("triangle", f, f * 0.995, 0.28, 0.011); } i++; setTimeout(beat, i % 16 ? 380 : 5200); }; setTimeout(beat, 1500); };
export function createSound() { const a = createAudio(tune); return Object.assign(a, { grain() { a.burst(4200, 3000, 0.07, 0.02); }, plop() { a.tone("sine", 320, 760, 0.13, 0.05); }, found() { a.tone("sine", 660, 990, 0.16, 0.035); }, clink() { a.tone("sine", 2100, 1900, 0.2, 0.02); } }); }

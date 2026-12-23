import { createAudio } from "../ортақ/audio.mjs";
/* Өзен шуылы */
const river = (a) => { const flow = () => { if (a.ready && !document.hidden) a.burst(620, 420, 3, 0.02, 0.5); setTimeout(flow, 2400 + Math.random() * 900); }; setTimeout(flow, 800); };
export function createSound() { const a = createAudio(river); return Object.assign(a, { pump() { a.burst(500, 220, 0.3, 0.09); a.tone("sine", 160, 90, 0.2, 0.06); }, creak: () => a.tone("sawtooth", 95, 70, 0.4, 0.025), gate() { a.tone("triangle", 85, 55, 0.7, 0.1); a.burst(300, 160, 0.7, 0.08); }, pour: () => a.burst(1100, 600, 0.22, 0.05), horn() { for (const f of [196, 247]) a.tone("sawtooth", f, f, 0.7, 0.03); } }); }

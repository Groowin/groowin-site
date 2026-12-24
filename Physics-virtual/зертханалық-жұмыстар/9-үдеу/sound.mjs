import { createAudio } from "../ортақ/audio.mjs";
/* Киіз үй: от сытыры */
const hearth = (a) => { const fire = () => { if (a.ready && !document.hidden) a.burst(1500 + Math.random() * 1600, 500, 0.05, 0.016, 2); setTimeout(fire, 300 + Math.random() * 1000); }; fire(); };
export function createSound() { const a = createAudio(hearth); return Object.assign(a, { roll: (v) => a.burst(190 + v * 420, 130 + v * 260, 0.13, 0.03 + Math.min(1, v) * 0.06, 1.4), tick: () => a.tone("sine", 1250, 1240, 0.06, 0.03), lift: () => a.burst(800, 420, 0.06, 0.05), hit() { a.tone("triangle", 700, 420, 0.16, 0.12); a.burst(900, 300, 0.1, 0.12, 1); } }); }
